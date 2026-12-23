package io.github.lukelangleyai.meetingcopilot;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotEquals;
import static org.junit.Assert.assertTrue;

import java.util.ArrayList;
import java.util.List;
import org.junit.Before;
import org.junit.Test;

/** What was heard, kept for the page: every line once, in order, and only ever for the meeting it was said in. */
public class SpeechHubTest {
    private static final class Page implements SpeechHub.Listener {
        final List<String> got = new ArrayList<>();
        @Override public void onLine(String key, String run, SpeechHub.Line l) { got.add(key + ":" + l.text); }
        @Override public void onPartial(String text) {}
        @Override public void onState(String state, String detail) { got.add(state + "/" + detail); }
    }

    private static String text(List<SpeechHub.Line> lines) {
        StringBuilder all = new StringBuilder();
        for (SpeechHub.Line l : lines) all.append(all.length() > 0 ? "|" : "").append(l.text);
        return all.toString();
    }
    private static void start(String meeting) { SpeechHub.listenTo(meeting); SpeechHub.running = true; }

    @Before public void quiet() { SpeechHub.running = false; SpeechHub.setListener(null); SpeechHub.gone(); SpeechHub.listenTo("nobody"); }

    @Test public void aPageThatWasAwayGetsWhatItMissedOnce() {
        start("m1"); SpeechHub.line("one", 100);
        long had = SpeechHub.since("m1", "", 0).get(0).seq; String run = SpeechHub.run();
        SpeechHub.line("two", 200); SpeechHub.line("three", 300);
        List<SpeechHub.Line> missed = SpeechHub.since("m1", run, had);
        assertEquals("two|three", text(missed)); assertEquals(200, missed.get(0).at);
        assertEquals("", text(SpeechHub.since("m1", run, missed.get(1).seq)));
    }

    @Test public void lineNumbersFromAnotherRunMeanNothing() {
        start("m1"); SpeechHub.line("one", 100);
        assertEquals("one", text(SpeechHub.since("m1", "from before the app was restarted", 9999)));
    }

    @Test public void oneMeetingsWordsNeverReachAnother() {
        start("m1"); SpeechHub.line("first client", 100);
        assertEquals("", text(SpeechHub.since("m2", SpeechHub.run(), 0))); assertFalse(SpeechHub.isFor("m2"));
        SpeechHub.running = false; start("m2"); SpeechHub.line("second client", 200);
        assertEquals("second client", text(SpeechHub.since("m2", "", 0)));
        assertEquals("", text(SpeechHub.since("m1", "", 0)));
    }

    @Test public void startingAgainWhileListeningCarriesOn() {
        start("m1"); String run = SpeechHub.run(); SpeechHub.line("one", 100);
        SpeechHub.listenTo("m1");
        assertEquals(run, SpeechHub.run()); assertEquals("one", text(SpeechHub.since("m1", "", 0)));
        SpeechHub.listenTo("m2");   // a different meeting: a clean slate, though the mic stays on
        assertNotEquals(run, SpeechHub.run()); assertEquals("", text(SpeechHub.since("m2", "", 0)));
    }

    @Test public void afterItStopsTheLastWordsAreStillThere() {
        start("m1"); SpeechHub.line("one", 100); SpeechHub.running = false;
        assertEquals("one", text(SpeechHub.since("m1", "", 0)));
    }

    @Test public void onlySoManyLinesAreKept() {
        start("m1"); for (int i = 0; i < SpeechHub.MAX_LINES + 5; i++) SpeechHub.line("line " + i, i);
        List<SpeechHub.Line> all = SpeechHub.since("m1", "", 0);
        assertEquals(SpeechHub.MAX_LINES, all.size()); assertEquals("line 5", all.get(0).text);
    }

    @Test public void aNewPageHearsHowThingsStandAndTheOldOneCantSilenceIt() {
        Page old = new Page(), fresh = new Page(); start("m1");
        SpeechHub.setListener(old); SpeechHub.state("listening", "");
        SpeechHub.setListener(fresh); SpeechHub.dropListener(old);   // Android can open the new page before it closes the old
        SpeechHub.repeatState(); SpeechHub.line("hello", 1);
        assertEquals("[listening/]", old.got.toString()); assertEquals("[listening/, m1:hello]", fresh.got.toString());
        SpeechHub.dropListener(fresh); SpeechHub.line("nobody here", 2);
        assertEquals(2, fresh.got.size());
    }

    @Test public void stopAnswersOnceTheMicIsFree() {
        List<String> log = new ArrayList<>();
        SpeechHub.whenGone(() -> log.add("wasn't on"));
        assertTrue(SpeechHub.comingUp()); assertFalse(SpeechHub.comingUp());
        SpeechHub.whenGone(() -> log.add("free"));
        assertEquals("[wasn't on]", log.toString());
        SpeechHub.gone(); SpeechHub.gone();
        assertEquals("[wasn't on, free]", log.toString());
    }
}
