package io.github.lukelangleyai.meetingcopilot;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * What the listening service and the web page share. The service puts each finished line here with a number, the time it
 * was said and the meeting it was said in. The page gets lines as they come, and asks for any it missed (it may have been
 * paused, reloaded or closed). What's heard in one meeting is only ever handed to that meeting.
 * Text only: sound is never stored, and nothing here is written to the phone's storage.
 */
final class SpeechHub {
    interface Listener {
        void onLine(String key, String run, Line line);
        void onPartial(String text);
        void onState(String state, String detail);
    }

    static final class Line {
        final long seq, at; final String text;
        Line(long seq, long at, String text) { this.seq = seq; this.at = at; this.text = text; }
    }

    static final int MAX_LINES = 2000;
    private static final List<Line> lines = new ArrayList<>();
    private static final List<Runnable> waiting = new ArrayList<>();
    private static long nextSeq = 1;
    private static Listener listener;
    private static String key = "";                  // the meeting these lines are from
    private static String run = "";                  // new every time listening starts afresh, so the page can tell old line numbers from new ones
    private static String state = "", detail = "";   // the last thing the service said about itself
    private static boolean up = false;               // from being asked to start until the mic has been let go

    static volatile boolean running = false;
    static volatile String lang = "en-AU";
    /** Words from the meeting plan to listen out for (names, house numbers). Android 13+ recognisers may use them. */
    static volatile List<String> hints = new ArrayList<>();

    private SpeechHub() {}

    static synchronized void setListener(Listener l) { listener = l; }

    /** This page is gone. A new one may have taken over already: leave that one be. */
    static synchronized void dropListener(Listener l) { if (listener == l) listener = null; }

    /** Listening starts for a meeting: a new run, unless it's listening to that one already. */
    static synchronized void listenTo(String meeting) {
        if (running && meeting.equals(key)) return;
        lines.clear(); key = meeting; run = UUID.randomUUID().toString();
    }

    static synchronized void line(String text, long at) {
        Line l = new Line(nextSeq++, at, text);
        lines.add(l);
        if (lines.size() > MAX_LINES) lines.remove(0);
        if (listener != null) listener.onLine(key, run, l);
    }

    static synchronized void partial(String text) { if (listener != null) listener.onPartial(text); }

    static synchronized void state(String s, String d) { state = s; detail = d; if (listener != null) listener.onState(s, d); }

    /** A page that has just been opened doesn't know how things stand. */
    static synchronized void repeatState() { if (listener != null && !state.isEmpty()) listener.onState(state, detail); }

    static synchronized boolean isFor(String meeting) { return meeting.equals(key); }

    static synchronized String run() { return run; }

    /** Lines of this meeting after number seq. Numbers from another run mean nothing here: then it's all of them. */
    static synchronized List<Line> since(String meeting, String lastRun, long seq) {
        List<Line> out = new ArrayList<>();
        if (!meeting.equals(key)) return out;
        for (Line l : lines) if (l.seq > seq || !run.equals(lastRun)) out.add(l);
        return out;
    }

    /** The service has been asked to start. False if it was up already. */
    static synchronized boolean comingUp() { boolean was = up; up = true; return !was; }

    /** The service is gone and the mic is free. */
    static void gone() {
        List<Runnable> now;
        synchronized (SpeechHub.class) { up = false; now = new ArrayList<>(waiting); waiting.clear(); }
        for (Runnable r : now) r.run();
    }

    /** Runs r once the mic is free: now, if it is. */
    static void whenGone(Runnable r) {
        synchronized (SpeechHub.class) { if (up) { waiting.add(r); return; } }
        r.run();
    }
}
