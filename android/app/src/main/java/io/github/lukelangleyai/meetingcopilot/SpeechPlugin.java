package io.github.lukelangleyai.meetingcopilot;

import android.Manifest;
import android.content.Intent;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** The web app's door to the listening service: start, stop, and lines heard. */
@CapacitorPlugin(
    name = "Speech",
    permissions = {
        @Permission(alias = "microphone", strings = { Manifest.permission.RECORD_AUDIO }),
        @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS })
    }
)
public class SpeechPlugin extends Plugin implements SpeechHub.Listener {

    @Override
    public void load() { SpeechHub.setListener(this); }

    @PluginMethod
    public void start(PluginCall call) {
        SpeechHub.lang = call.getString("lang", "en-AU");
        java.util.ArrayList<String> hints = new java.util.ArrayList<>();
        com.getcapacitor.JSArray a = call.getArray("hints");
        if (a != null) for (int k = 0; k < a.length() && hints.size() < 40; k++) {
            String h = a.optString(k, "").trim();
            if (!h.isEmpty() && h.length() <= 40) hints.add(h);
        }
        SpeechHub.hints = hints;
        if (getPermissionState("microphone") != PermissionState.GRANTED) {
            requestPermissionForAlias("microphone", call, "afterMic");
            return;
        }
        afterMic(call);
    }

    @PermissionCallback
    private void afterMic(PluginCall call) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) { call.reject("not-allowed", "not-allowed"); return; }
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) {
            requestPermissionForAlias("notifications", call, "afterNotifications");   // the "Notes running" notification
            return;
        }
        begin(call);
    }

    @PermissionCallback
    private void afterNotifications(PluginCall call) { begin(call); }   // works without it, the notification just stays hidden

    private void begin(PluginCall call) {
        Intent i = new Intent(getContext(), SpeechService.class);
        getContext().startForegroundService(i);
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getContext().stopService(new Intent(getContext(), SpeechService.class));
        call.resolve();
    }

    /** Lines heard after `seq` in run `run`: catches up on anything said while the page was paused.
        A different run means listening started afresh since the page last looked, so every line is new. */
    @PluginMethod
    public void since(PluginCall call) {
        long seq = SpeechHub.run.equals(call.getString("run", "")) ? call.getLong("seq", 0L) : 0L;
        JSArray arr = new JSArray();
        for (SpeechHub.Line l : SpeechHub.since(seq)) {
            JSObject o = new JSObject(); o.put("seq", l.seq); o.put("text", l.text); arr.put(o);
        }
        JSObject ret = new JSObject(); ret.put("lines", arr); ret.put("running", SpeechHub.running); ret.put("run", SpeechHub.run);
        call.resolve(ret);
    }

    @Override public void onLine(String run, long seq, String text) { JSObject o = new JSObject(); o.put("run", run); o.put("seq", seq); o.put("text", text); notifyListeners("line", o); }
    @Override public void onPartial(String text) { JSObject o = new JSObject(); o.put("text", text); notifyListeners("partial", o); }
    @Override public void onLevel(float rms) { JSObject o = new JSObject(); o.put("rms", rms); notifyListeners("level", o); }
    @Override public void onState(String state, String detail) { JSObject o = new JSObject(); o.put("state", state); o.put("detail", detail); notifyListeners("state", o); }
}
