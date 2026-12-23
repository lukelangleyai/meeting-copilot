package io.github.lukelangleyai.meetingcopilot;

import android.content.Intent;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(SpeechPlugin.class);
        registerPlugin(LinkPlugin.class);
        registerPlugin(UpdatePlugin.class);
        // Opened again from the recent apps, or after Android closed it: it hands over the same message again (a plan,
        // see LinkPlugin), and that one has been dealt with.
        if (savedInstanceState != null || (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0)
            setIntent(new Intent(Intent.ACTION_MAIN));
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Back: ask the page first. It steps back to Home from the other screens, asks before dropping plan
        // changes, and won't leave a meeting by accident. On Home it says no, and Android leaves the app as usual.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                WebView w = getBridge() == null ? null : getBridge().getWebView();
                if (w == null) { leave(); return; }
                w.evaluateJavascript("!!(window.mcBack && window.mcBack())", handled -> { if (!"true".equals(handled)) leave(); });
            }
            private void leave() {
                setEnabled(false);
                getOnBackPressedDispatcher().onBackPressed();
                setEnabled(true);
            }
        });
    }
}
