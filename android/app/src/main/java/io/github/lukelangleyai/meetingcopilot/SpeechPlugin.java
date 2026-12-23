package io.github.lukelangleyai.meetingcopilot;

import android.Manifest;
import android.content.Intent;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import java.util.ArrayList;

/**
 * The web app's door to the listening service: start, stop, and lines heard. The page asks for the microphone first
 * (requestPermissions, which every Capacitor plugin has), so it can say what it's waiting for.
 */
@CapacitorPlugin(
    name = "Speech",
    permissions = {
        @Permission(alias = "microphone", strings = { Manifest.permission.RECORD_AUDIO }),
        @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS })   // "Notes running". Works without it, just hidden
    }
)
public class SpeechPlugin extends Plugin implements SpeechHub.Listener {

    @Override
    public void load() { SpeechHub.setListener(this); SpeechService.clearStoppedNote(getContext()); }

    @Override
    protected void handleOnDestroy() { SpeechHub.dropListener(this); }

    /** Starts listening to a meeting (key). If it's listening to it already, it carries on. */
    @PluginMethod
    public void start(PluginCall call) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) { call.reject("not-allowed", "not-allowed"); return; }
        SpeechHub.lang = call.getString("lang", "en-AU");
        ArrayList<String> hints = new ArrayList<>();
        JSArray a = call.getArray("hints");
        if (a != null) for (int k = 0; k < a.length() && hints.size() < 40; k++) {
            String h = a.optString(k, "").trim();
            if (!h.isEmpty() && h.length() <= 40) hints.add(h);
        }
        SpeechHub.hints = hints;
        boolean fresh = SpeechHub.comingUp();
        // Not startForegroundService: that one crashes the app if it's stopped again before it has got going
        try { getContext().startService(new Intent(getContext(), SpeechService.class).putExtra(SpeechService.MEETING, call.getString("key", ""))); }
        catch (RuntimeException e) {   // Android only lets an app that's on the screen turn the mic on
            if (fresh) SpeechHub.gone();
            call.reject("background", "background"); return;
        }
        call.resolve();
    }

    /** Stops listening. Answers once the mic is free, so a new start can't get mixed up with this stop. */
    @PluginMethod
    public void stop(PluginCall call) {
        getContext().stopService(new Intent(getContext(), SpeechService.class));
        SpeechHub.whenGone(call::resolve);
    }

    /** Lines heard in a meeting (key) after number seq of run: catches up on anything said while the page was paused or gone. */
    @PluginMethod
    public void since(PluginCall call) {
        String key = call.getString("key", "");
        JSArray lines = new JSArray();
        for (SpeechHub.Line l : SpeechHub.since(key, call.getString("run", ""), call.getLong("seq", 0L))) lines.put(json(l));
        boolean mine = SpeechHub.isFor(key);
        call.resolve(new JSObject().put("lines", lines).put("run", mine ? SpeechHub.run() : "").put("mine", mine).put("running", SpeechHub.running));
    }

    private static JSObject json(SpeechHub.Line l) { return new JSObject().put("seq", l.seq).put("at", l.at).put("text", l.text); }

    @Override public void onLine(String key, String run, SpeechHub.Line l) { notifyListeners("line", json(l).put("key", key).put("run", run)); }
    @Override public void onPartial(String text) { notifyListeners("partial", new JSObject().put("text", text)); }
    @Override public void onState(String state, String detail) { notifyListeners("state", new JSObject().put("state", state).put("detail", detail)); }
}
