package io.github.lukelangleyai.meetingcopilot;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Plan links: an agent sends a link with the plan after '#'. Tapping it (or sharing it to the app) lands here.
 * The page asks with take(); a "link" event says one has arrived while the app was open. The page checks and
 * shows the plan before anything loads, so this only passes the text along.
 */
@CapacitorPlugin(name = "Link")
public class LinkPlugin extends Plugin {

    private static final Pattern PLAN_LINK = Pattern.compile("https?://\\S*#plan=1\\.[A-Za-z0-9_-]+");
    private static final int MAX_LEN = 30000;
    private String pending = null;

    @Override
    public void load() {
        Intent intent = getActivity().getIntent();
        pending = fromIntent(intent);
        if (pending != null) getActivity().setIntent(new Intent(Intent.ACTION_MAIN));   // don't offer it again after a rotation
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        String url = fromIntent(intent);
        if (url == null) return;
        pending = url;
        notifyListeners("link", new JSObject());
    }

    /** The link waiting to be shown, once: { url } or {}. */
    @PluginMethod
    public void take(PluginCall call) {
        JSObject ret = new JSObject();
        if (pending != null) ret.put("url", pending);
        pending = null;
        call.resolve(ret);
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
