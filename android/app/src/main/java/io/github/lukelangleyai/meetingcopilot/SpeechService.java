package io.github.lukelangleyai.meetingcopilot;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioFormat;
import android.os.ParcelFileDescriptor;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.util.Log;
import java.util.ArrayList;

/**
 * Keeps listening while a meeting runs, even when another app is in front or the screen is off.
 * Runs as a foreground service (Android requires the notification while the mic is in use).
 * Uses Android's speech recogniser, on the phone itself where the phone supports it.
 * On Android 13+ it runs one long "segmented" session, so the mic stays on and each phrase comes back
 * as it ends. Where that isn't supported it falls back to restarting after every phrase or pause
 * (which briefly turns the mic off and on). Only text comes back; no audio is kept.
 *
 * Android 13+: the app holds the mic itself for the whole meeting (MicFeed) and pipes the sound to the recogniser.
 * The recogniser still ends sessions now and then (after a quiet spell, or each phrase where it can't do long
 * sessions), but the mic no longer switches off and on, and words said during a changeover are kept. If the
 * recogniser won't take piped sound, it goes back to using the mic itself.
 *
 * It tells the page how it's going: "listening" only once the recogniser says it's ready, "error" when it can't hear
 * (and it keeps trying), "stopped" when it's over. It stops when the app is swiped away: with no screen there's nothing
 * to show that it's listening.
 */
public class SpeechService extends Service {
    static final String ACTION_STOP = "io.github.lukelangleyai.meetingcopilot.STOP";
    static final String MEETING = "meeting";   // the start intent's extra: which meeting to listen to
    private static final String CHANNEL = "listening";
    private static final int NOTE_ID = 1, STOPPED_ID = 2;

    private final Handler main = new Handler(Looper.getMainLooper());
    private SpeechRecognizer recognizer;
    private boolean onDevice = false;
    private boolean triedCloudFallback = false;
    private int fails = 0;                 // in a row
    private boolean deaf = false;          // a call or another app has the mic, or it has gone
    private static final String TAG = "MCSpeech";   // logs say what the recogniser did, never what was said
    private static final long SESSION_MS = 30L * 60 * 1000;   // a segmented session's length; a new one follows straight on
    private boolean segmented = Build.VERSION.SDK_INT >= 33;
    private long sessionStartedAt = 0;
    private int quickSegmentedFails = 0;   // segmented sessions that failed straight away, in a row
    private MicFeed feed;                  // the mic, held open by the app (Android 13+), or null
    private ParcelFileDescriptor feedEnd;  // the pipe end handed to the session being started
    private int quickFeedFails = 0;        // piped sessions that failed straight away, in a row

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            SpeechHub.state("stopped", "notification");
            stopSelf();
            return START_NOT_STICKY;
        }
        try { startInForeground(); }
        catch (RuntimeException e) {   // Android won't turn the mic on for an app that isn't on the screen
            Log.i(TAG, "can't start: " + e.getClass().getSimpleName());
            stopSelf(); return START_NOT_STICKY;   // onDestroy tells the page
        }
        String meeting = intent == null ? null : intent.getStringExtra(MEETING);
        SpeechHub.listenTo(meeting == null ? "" : meeting);
        if (SpeechHub.running) { SpeechHub.repeatState(); return START_NOT_STICKY; }   // the page was closed and is back
        SpeechHub.running = true;
        clearStoppedNote(this);
        createRecognizer(SpeechRecognizer.isOnDeviceRecognitionAvailable(this));
        if (Build.VERSION.SDK_INT >= 33) { feed = new MicFeed(this, micNews); if (!feed.start()) feed = null; }
        Log.i(TAG, feed != null ? "mic held by the app" : "mic held by the recogniser");
        listen();
        return START_NOT_STICKY;   // if Android kills it, don't restart on its own: the meeting may be over
    }

    /** Swiped away from the recent apps. What was heard is saved in the app; say that it stopped, in case that wasn't meant. */
    @Override
    public void onTaskRemoved(Intent rootIntent) {
        if (SpeechHub.running) getSystemService(NotificationManager.class).notify(STOPPED_ID, note()
            .setContentTitle("Notes stopped").setContentText("The app was closed. Tap to carry on with the meeting.").setAutoCancel(true).build());
        stopSelf();
    }

    static void clearStoppedNote(android.content.Context c) { c.getSystemService(NotificationManager.class).cancel(STOPPED_ID); }

    private final MicFeed.Listener micNews = new MicFeed.Listener() {
        @Override public void onMic(boolean hearing) { main.post(() -> {
            if (!SpeechHub.running) return;
            deaf = !hearing;
            if (deaf) SpeechHub.state("error", "busy"); else sayListening();
        }); }
        @Override public void onStuck() { main.post(() -> {
            if (!SpeechHub.running) return;
            Log.i(TAG, "recogniser stuck: a new one");
            if (feed != null) feed.endSession();
            SpeechHub.state("error", "service");
            createRecognizer(onDevice); retry();
        }); }
    };

    private void startInForeground() {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm.getNotificationChannel(CHANNEL) == null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "While taking notes", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            ch.setLockscreenVisibility(Notification.VISIBILITY_SECRET);
            nm.createNotificationChannel(ch);
        }
        Intent stop = new Intent(this, SpeechService.class).setAction(ACTION_STOP);
        PendingIntent stopPi = PendingIntent.getService(this, 1, stop, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n = note()
            .setContentTitle("Notes running")
            .addAction(new Notification.Action.Builder(null, "Stop", stopPi).build())
            .setOngoing(true)
            .build();
        startForeground(NOTE_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
    }

    /** A notification that opens the app when tapped and never shows on a locked screen. */
    private Notification.Builder note() {
        Intent open = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return new Notification.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_notes)
            .setContentIntent(PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT))
            .setVisibility(Notification.VISIBILITY_SECRET)
            .setCategory(Notification.CATEGORY_SERVICE);
    }

    private void createRecognizer(boolean wantOnDevice) {
        if (recognizer != null) { recognizer.destroy(); recognizer = null; }
        onDevice = wantOnDevice;
        recognizer = onDevice ? SpeechRecognizer.createOnDeviceSpeechRecognizer(this) : SpeechRecognizer.createSpeechRecognizer(this);
        recognizer.setRecognitionListener(listener);
    }

    private Intent recogniseIntent() {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, SpeechHub.lang);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        // Names and numbers from the plan ("Example Ave", "31a"), so the recogniser leans towards them. One that
        // doesn't support hints ignores them.
        if (Build.VERSION.SDK_INT >= 33 && !SpeechHub.hints.isEmpty())
            i.putStringArrayListExtra(RecognizerIntent.EXTRA_BIASING_STRINGS, new ArrayList<>(SpeechHub.hints));
        i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, onDevice);
        // give people time to pause mid-thought before the recogniser calls it a phrase
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 2000);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1500);
        closeFeedEnd();
        if (feed != null) {
            try { feedEnd = feed.newSession(); } catch (java.io.IOException e) { feedEnd = null; }
        }
        if (feedEnd != null) {
            i.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, feedEnd);
            i.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1);
            i.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, AudioFormat.ENCODING_PCM_16BIT);
            i.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, MicFeed.RATE);
        }
        if (segmented) {
            // one session that hands back each phrase as a segment, instead of stopping after one: with piped sound it
            // runs until the pipe closes, otherwise for SESSION_MS
            if (feedEnd != null) i.putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION, RecognizerIntent.EXTRA_AUDIO_SOURCE);
            else {
                i.putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION, RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS);
                i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, SESSION_MS);
            }
        }
        return i;
    }

    private void listen() {
        if (!SpeechHub.running || recognizer == null) return;
        sessionStartedAt = System.currentTimeMillis();
        Intent intent = recogniseIntent();
        Log.i(TAG, "start " + (onDevice ? "on-device" : "cloud") + (segmented ? " segmented" : " single") + (feedEnd != null ? " piped" : "") + " hints " + SpeechHub.hints.size());
        try { recognizer.startListening(intent); }
        catch (RuntimeException e) { retry(); }
        // our copy of the pipe end is closed once the session is under way (startListening sends it a moment later)
    }

    private void closeFeedEnd() {
        if (feedEnd != null) { try { feedEnd.close(); } catch (java.io.IOException e) { } feedEnd = null; }
    }

    /** "online": this recogniser needs the internet, so without it the page won't take our word for it. */
    private void sayListening() { SpeechHub.state("listening", onDevice ? "" : "online"); }

    /** Can't hear, and trying again. One hiccup goes unmentioned: it's usually over in a tenth of a second. */
    private void trouble(String what) {
        if (fails > 0) SpeechHub.state("error", what);
        retry();
    }

    private void retry() {
        if (!SpeechHub.running) return;
        main.removeCallbacks(again);
        fails++;
        long delay = fails <= 1 ? 100 : Math.min(5000, 250L * fails * fails);
        main.postDelayed(again, delay);
    }
    private final Runnable again = this::listen;

    private final RecognitionListener listener = new RecognitionListener() {
        @Override public void onReadyForSpeech(Bundle params) { closeFeedEnd(); onReady(); }
        private void onReady() { Log.i(TAG, "ready"); if (!deaf) sayListening(); }
        @Override public void onBeginningOfSpeech() {}
        @Override public void onRmsChanged(float rmsdB) {}
        @Override public void onBufferReceived(byte[] buffer) {}   // audio buffers are ignored, never stored
        @Override public void onEndOfSpeech() {}
        @Override public void onPartialResults(Bundle partial) {
            String t = first(partial);
            if (t != null) SpeechHub.partial(t);
        }
        @Override public void onSegmentResults(Bundle results) {   // segmented session: a phrase ended, still listening
            fails = 0; quickSegmentedFails = 0; quickFeedFails = 0;
            String t = first(results);
            if (t != null) SpeechHub.line(t, System.currentTimeMillis());
            SpeechHub.partial("");
        }
        @Override public void onEndOfSegmentedSession() {
            Log.i(TAG, "session end");
            if (feed != null) feed.endSession();
            SpeechHub.partial("");
            main.post(SpeechService.this::listen);
        }
        @Override public void onResults(Bundle results) {
            fails = 0; quickFeedFails = 0;
            if (feed != null) feed.endSession();
            // a segmented session that ended after one phrase means this recogniser doesn't do them: stop asking
            if (segmented && System.currentTimeMillis() - sessionStartedAt < SESSION_MS - 5000) { segmented = false; Log.i(TAG, "no segmented sessions here"); }
            String t = first(results);
            if (t != null) SpeechHub.line(t, System.currentTimeMillis());
            SpeechHub.partial("");
            main.post(SpeechService.this::listen);
        }
        @Override public void onError(int error) {
            if (!SpeechHub.running) return;
            Log.i(TAG, "error " + error);
            if (feed != null) feed.endSession();
            boolean quick = System.currentTimeMillis() - sessionStartedAt < 1500;
            // piped sound refused straight away twice running (not just silence or no network): let the recogniser use
            // the mic itself, as before
            boolean benign = error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT
                    || error == SpeechRecognizer.ERROR_NETWORK || error == SpeechRecognizer.ERROR_NETWORK_TIMEOUT
                    || error == SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED || error == SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE
                    || error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS;
            if (feed != null && quick && !benign && ++quickFeedFails >= 2) {
                if (onDevice && !triedCloudFallback) {   // the on-device recogniser may not take piped sound: try the other one first
                    Log.i(TAG, "piped sound not taken on-device: trying cloud");
                    triedCloudFallback = true; quickFeedFails = 0; createRecognizer(false);
                    main.post(SpeechService.this::listen); return;
                }
                Log.i(TAG, "piped sound not taken here: recogniser uses the mic");
                feed.stop(); feed = null;
                main.post(SpeechService.this::listen); return;
            }
            if (!quick) quickFeedFails = 0;
            // segmented sessions that fail straight away twice running: this recogniser doesn't support them, use single
            // phrases. Twice, so one hiccup (a busy recogniser, a notification sound) doesn't lose the steady mic for good.
            boolean notTheMode = error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY || error == SpeechRecognizer.ERROR_TOO_MANY_REQUESTS
                    || error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS
                    || error == SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED || error == SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE
                    || error == SpeechRecognizer.ERROR_NETWORK || error == SpeechRecognizer.ERROR_NETWORK_TIMEOUT;
            if (!quick) quickSegmentedFails = 0;
            else if (segmented && feed == null && !notTheMode && ++quickSegmentedFails >= 2) {
                segmented = false; Log.i(TAG, "no segmented sessions here");
                main.post(SpeechService.this::listen); return;
            }
            switch (error) {
                case SpeechRecognizer.ERROR_NO_MATCH:
                case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                    // just silence: go again. If it keeps giving up instantly, back off, or the mic flicks on and off
                    if (quick) { retry(); return; }
                    fails = 0; main.post(SpeechService.this::listen); return;
                case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                    SpeechHub.state("error", "not-allowed"); stopSelf(); return;
                case SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED:
                case SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE:
                    if (onDevice && !triedCloudFallback) { triedCloudFallback = true; createRecognizer(false); main.post(SpeechService.this::listen); return; }
                    trouble("language"); return;   // no internet, usually: the page knows
                case SpeechRecognizer.ERROR_NETWORK:
                case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
                    SpeechHub.state("error", "network"); retry(); return;
                case SpeechRecognizer.ERROR_AUDIO:   // it holds the mic itself, and a call or another app has it
                    trouble(feed == null ? "busy" : "service"); return;
                case SpeechRecognizer.ERROR_RECOGNIZER_BUSY:
                case SpeechRecognizer.ERROR_TOO_MANY_REQUESTS:
                    if (recognizer != null) recognizer.cancel();
                    trouble("service"); return;
                default:   // client, server, server-disconnected
                    trouble("service");
            }
        }
        @Override public void onEvent(int eventType, Bundle params) {}
    };

    private static String first(Bundle b) {
        if (b == null) return null;
        ArrayList<String> list = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        if (list == null || list.isEmpty()) return null;
        String t = list.get(0) == null ? "" : list.get(0).trim();
        return t.isEmpty() ? null : t;
    }

    @Override
    public void onDestroy() {
        SpeechHub.running = false;
        main.removeCallbacksAndMessages(null);
        if (feed != null) { feed.stop(); feed = null; }
        closeFeedEnd();
        if (recognizer != null) { try { recognizer.cancel(); recognizer.destroy(); } catch (RuntimeException e) { } recognizer = null; }
        SpeechHub.state("stopped", "");
        SpeechHub.gone();
        super.onDestroy();
    }
}
