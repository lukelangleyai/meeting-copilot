package io.github.lukelangleyai.meetingcopilot;

import android.content.ComponentName;
import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Plans coming in: a plan link (the plan after '#'), tapped or shared to the app, or a plan written as a plain
 * message and shared to the app (Share → Meeting Copilot). The page asks with take(); a "link" event says one has
 * arrived while the app was open. The page checks and shows the plan before anything loads, so this only passes
 * the text along.
 */
@CapacitorPlugin(name = "Link")
public class LinkPlugin extends Plugin {

    private static final Pattern PLAN_LINK = Pattern.compile("https?://\\S*#plan=1\\.[A-Za-z0-9_-]+");
    private static final int MAX_LEN = 30000;
    private JSObject pending = null;   // { url }, { text } (maybe a plain-text plan) or { tooLong }

    /** Also called with whatever opened the app. */
    @Override
    protected void handleOnNewIntent(Intent intent) {
        JSObject in = read(intent);
        if (in == null) return;
        pending = in;
        notifyListeners("link", new JSObject());
    }

    /** What's waiting to be shown, once: { url }, { text }, { tooLong } or {}. */
    @PluginMethod
    public void take(PluginCall call) {
        JSObject in = pending == null ? new JSObject() : pending;
        pending = null;
        call.resolve(in);
    }

    /** Notes or a follow-up going out: Android's share sheet, so Luke picks the app and sends it himself. Leaves this app off the list. */
    @PluginMethod
    public void share(PluginCall call) {
        String text = call.getString("text", "");
        if (text.isEmpty() || text.length() > 200000) { call.reject("nothing to share"); return; }
        Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
        Intent chooser = Intent.createChooser(send, call.getString("title", "Share"));
        chooser.putExtra(Intent.EXTRA_EXCLUDE_COMPONENTS, new ComponentName[] { new ComponentName(getContext(), MainActivity.class) });
        getActivity().startActivity(chooser);
        call.resolve();
    }

    private static JSObject read(Intent intent) {
        if (intent == null) return null;
        boolean shared = Intent.ACTION_SEND.equals(intent.getAction());
        String text = shared ? intent.getStringExtra(Intent.EXTRA_TEXT) : Intent.ACTION_VIEW.equals(intent.getAction()) ? intent.getDataString() : null;
        if (text == null || text.trim().isEmpty()) return null;
        if (text.length() > MAX_LEN) return new JSObject().put("tooLong", true);
        Matcher m = PLAN_LINK.matcher(text);
        if (m.find()) return new JSObject().put("url", m.group());
        return shared ? new JSObject().put("text", text) : null;
    }
}
