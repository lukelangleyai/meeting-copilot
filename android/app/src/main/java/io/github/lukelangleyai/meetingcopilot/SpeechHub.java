package io.github.lukelangleyai.meetingcopilot;

import java.util.ArrayList;
import java.util.List;

/**
 * Shared state between the listening service and the web app's bridge.
 * Finished lines are kept with a sequence number, so lines heard while the app was in the
 * background (when the web page may be paused) can be fetched again when it comes back.
 * Text only: audio is never stored.
 */
final class SpeechHub {
    interface Listener {
        void onLine(String run, long seq, String text);
        void onPartial(String text);
        void onLevel(float rms);
        void onState(String state, String detail);
    }

    static final class Line {
        final long seq; final String text;
        Line(long seq, String text) { this.seq = seq; this.text = text; }
    }

    private static final int MAX_LINES = 2000;
    private static final List<Line> lines = new ArrayList<>();
    private static long nextSeq = 1;
    private static Listener listener;
    static volatile boolean running = false;
    /** Changes every time listening starts afresh, so the page can tell old line numbers from new ones. */
    static volatile String run = "";
    static volatile String lang = "en-AU";
    /** Words from the meeting plan to listen out for (names, house numbers). Android 13+ recognisers may use them. */
    static volatile java.util.ArrayList<String> hints = new java.util.ArrayList<>();

    private SpeechHub() {}

    static synchronized void setListener(Listener l) { listener = l; }

    /** A new listening run: forget the last run's lines. */
    static synchronized void newRun() { lines.clear(); run = java.util.UUID.randomUUID().toString(); }

    static synchronized void line(String text) {
        Line l = new Line(nextSeq++, text);
        lines.add(l);
        if (lines.size() > MAX_LINES) lines.remove(0);
        if (listener != null) listener.onLine(run, l.seq, l.text);
    }

    static synchronized void partial(String text) { if (listener != null) listener.onPartial(text); }

    static synchronized void level(float rms) { if (listener != null) listener.onLevel(rms); }

    static synchronized void state(String state, String detail) { if (listener != null) listener.onState(state, detail); }

    static synchronized List<Line> since(long seq) {
        List<Line> out = new ArrayList<>();
        for (Line l : lines) if (l.seq > seq) out.add(l);
        return out;
    }
}
