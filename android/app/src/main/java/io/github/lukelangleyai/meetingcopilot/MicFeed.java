package io.github.lukelangleyai.meetingcopilot;

import android.annotation.SuppressLint;
import android.content.Context;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioRecord;
import android.media.AudioRecordingConfiguration;
import android.media.MediaRecorder;
import android.os.ParcelFileDescriptor;
import android.os.SystemClock;
import android.system.ErrnoException;
import android.system.Os;
import android.system.OsConstants;
import android.util.Log;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;

/**
 * Holds the mic open for the whole meeting and hands the sound to Android's speech recogniser through a pipe,
 * one pipe per recogniser session. The recogniser can end a session (after a long quiet spell, say) and a new one
 * starts on a new pipe, but the mic itself never switches off and on. Sound heard between two sessions is held
 * (up to a few seconds) and given to the next one, so words said during the changeover aren't lost.
 * Sound only passes through memory: nothing is written to storage.
 *
 * It also knows when the app is deaf: another app has the mic (Android then sends silence), the mic has died, or the
 * recogniser has stopped taking the sound.
 *
 * Debug builds only: if files/mic-test.wav exists (16 kHz, mono, 16-bit), it's played in place of the mic, so
 * the emulator can be tested with real speech.
 */
final class MicFeed {
    /** Called from the mic's own thread or the main one. */
    interface Listener {
        void onMic(boolean hearing);   // false: a call or another app has the mic, or it has gone. It comes back by itself
        void onStuck();                // the recogniser hasn't taken any sound for a while
    }

    static final int RATE = 16000;
    private static final String TAG = "MCSpeech";
    private static final int GAP_MAX = RATE * 2 * 3;   // bytes held between sessions: 3 seconds
    private static final long STUCK_MS = 10000;        // the pipe holds two seconds: full for this long means nobody's reading

    private final Context ctx;
    private final Listener listener;
    private final Object micLock = new Object();
    private AudioRecord rec;
    private InputStream testWav;
    private Thread reader;
    private volatile boolean on = false;
    private boolean hearing = true;
    private ParcelFileDescriptor out;          // the current session's pipe (non-blocking), or null between sessions
    private long fullSince = 0;                // when that pipe filled up, or 0
    private final byte[] gap = new byte[GAP_MAX];
    private int gapLen = 0;

    MicFeed(Context ctx, Listener listener) { this.ctx = ctx; this.listener = listener; }

    /** Opens the mic. False if it can't (then the recogniser uses the mic itself, as before). */
    boolean start() {
        try {
            File wav = new File(ctx.getExternalFilesDir(null), "mic-test.wav");
            if ((ctx.getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0 && wav.canRead()) {
                testWav = new FileInputStream(wav); testWav.skip(44);
                Log.i(TAG, "mic: test file");
            } else if (!openMic()) return false;
        } catch (IOException e) { return false; }
        on = true;
        reader = new Thread(this::pump, "mic-feed");
        reader.start();
        return true;
    }

    @SuppressLint("MissingPermission")   // RECORD_AUDIO is granted before the service starts
    private boolean openMic() {
        synchronized (micLock) {
            closeMic();
            try {
                int min = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
                rec = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, RATE, AudioFormat.CHANNEL_IN_MONO,
                        AudioFormat.ENCODING_PCM_16BIT, Math.max(min * 4, RATE));
                if (rec.getState() == AudioRecord.STATE_INITIALIZED) {
                    rec.registerAudioRecordingCallback(ctx.getMainExecutor(), shared);
                    rec.startRecording(); return true;
                }
            } catch (RuntimeException e) { }
            Log.i(TAG, "mic: can't open"); closeMic(); return false;
        }
    }

    private void closeMic() {
        synchronized (micLock) {
            if (rec == null) return;
            try { rec.unregisterAudioRecordingCallback(shared); } catch (RuntimeException e) { }
            try { rec.stop(); } catch (RuntimeException e) { }
            rec.release(); rec = null;
        }
    }

    // Two apps can hold the mic at once, but Android gives the sound to one of them. When that's a call, we get silence.
    private final AudioManager.AudioRecordingCallback shared = new AudioManager.AudioRecordingCallback() {
        @Override public void onRecordingConfigChanged(List<AudioRecordingConfiguration> all) {
            for (AudioRecordingConfiguration c : all) tell(!c.isClientSilenced());
        }
    };

    private void tell(boolean now) {
        synchronized (this) { if (!on || hearing == now) return; hearing = now; }
        Log.i(TAG, now ? "mic: hearing again" : "mic: taken or gone");
        listener.onMic(now);
    }

    /** A new pipe for the next recogniser session: give the returned end to the recogniser. */
    synchronized ParcelFileDescriptor newSession() throws IOException {
        endSession();
        ParcelFileDescriptor[] p = ParcelFileDescriptor.createPipe();
        try { Os.fcntlInt(p[1].getFileDescriptor(), OsConstants.F_SETFL, OsConstants.O_NONBLOCK); }   // never wait on a slow recogniser
        catch (ErrnoException e) { p[0].close(); p[1].close(); throw new IOException(e); }
        out = p[1];
        if (gapLen > 0) { int n = gapLen; gapLen = 0; write(gap, n); }   // what was said during the changeover
        return p[0];
    }

    /** The session ended: close its pipe. Sound from now on is held for the next session. */
    synchronized void endSession() {
        fullSince = 0;
        if (out != null) { try { out.close(); } catch (IOException e) { } out = null; }
    }

    void stop() {
        on = false;
        endSession();
        if (reader != null) { reader.interrupt(); reader = null; }
        closeMic();
        if (testWav != null) { try { testWav.close(); } catch (IOException e) { } testWav = null; }
    }

    private void pump() {
        byte[] buf = new byte[RATE / 10 * 2];   // 100 ms
        while (on) {
            int n;
            try {
                if (testWav != null) {   // real time, then silence once the file ends
                    n = testWav.read(buf);
                    if (n <= 0) { java.util.Arrays.fill(buf, (byte) 0); n = buf.length; }
                    Thread.sleep(100);
                } else {
                    AudioRecord r = rec;
                    n = r == null ? AudioRecord.ERROR : r.read(buf, 0, buf.length);
                }
                if (n <= 0) {   // the mic died (Android's sound system restarted, say): open it again, trying once a second
                    if (!on) return;
                    tell(false); Thread.sleep(1000);
                    synchronized (micLock) { if (on && openMic()) tell(true); }
                    continue;
                }
            } catch (InterruptedException | IOException e) { return; }
            boolean stuck;
            synchronized (this) {
                write(buf, n);
                stuck = fullSince > 0 && SystemClock.elapsedRealtime() - fullSince > STUCK_MS;
                if (stuck) fullSince = 0;   // say it once
            }
            if (stuck && on) listener.onStuck();
        }
    }

    // Into the current pipe; what doesn't fit (or has no pipe) is held for the next session. Caller holds the lock.
    private void write(byte[] buf, int n) {
        if (out == null) { hold(buf, n); return; }
        int off = 0;
        try { while (off < n) { off += Os.write(out.getFileDescriptor(), buf, off, n - off); fullSince = 0; } }
        catch (ErrnoException e) {
            if (e.errno == OsConstants.EAGAIN) {   // recogniser behind: drop this bit rather than wait
                if (fullSince == 0) fullSince = SystemClock.elapsedRealtime();
                return;
            }
            endSession();   // recogniser closed its end: hold for the next session
            byte[] rest = java.util.Arrays.copyOfRange(buf, off, n); hold(rest, rest.length);
        } catch (java.io.InterruptedIOException e) { }
    }

    private void hold(byte[] buf, int n) {   // keep the latest GAP_MAX bytes
        if (n >= GAP_MAX) { System.arraycopy(buf, n - GAP_MAX, gap, 0, GAP_MAX); gapLen = GAP_MAX; return; }
        if (gapLen + n > GAP_MAX) { int drop = gapLen + n - GAP_MAX; System.arraycopy(gap, drop, gap, 0, gapLen - drop); gapLen -= drop; }
        System.arraycopy(buf, 0, gap, gapLen, n); gapLen += n;
    }
}
