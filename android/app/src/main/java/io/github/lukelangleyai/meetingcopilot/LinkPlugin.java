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
    private String pending = null;       // a plan link
    private String pendingText = null;   // or shared text with no link in it: maybe a plain-text plan

    @Override
    public void load() {
        Intent intent = getActivity().getIntent();
        pending = fromIntent(intent);
        pendingText = pending == null ? sharedText(intent) : null;
        if (pending != null || pendingText != null) getActivity().setIntent(new Intent(Intent.ACTION_MAIN));   // don't offer it again after a rotation
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        String url = fromIntent(intent), text = url == null ? sharedText(intent) : null;
        if (url == null && text == null) return;
        pending = url; pendingText = text;
        notifyListeners("link", new JSObject());
    }

    /** What's waiting to be shown, once: { url } or { text } or {}. */
    @PluginMethod
    public void take(PluginCall call) {
        JSObject ret = new JSObject();
        if (pending != null) ret.put("url", pending);
        else if (pendingText != null) ret.put("text", pendingText);
        pending = null; pendingText = null;
        call.resolve(ret);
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

    private static String sharedText(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return null;
        String text = intent.getStringExtra(Intent.EXTRA_TEXT);
        return text == null || text.trim().isEmpty() || text.length() > MAX_LEN ? null : text;
    }

    private static String fromIntent(Intent intent) {
        if (intent == null) return null;
        String text = null;
        if (Intent.ACTION_VIEW.equals(intent.getAction())) text = intent.getDataString();
        else if (Intent.ACTION_SEND.equals(intent.getAction())) text = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (text == null || text.length() > MAX_LEN) return null;
        Matcher m = PLAN_LINK.matcher(text);
        return m.find() ? m.group() : null;
    }
}
