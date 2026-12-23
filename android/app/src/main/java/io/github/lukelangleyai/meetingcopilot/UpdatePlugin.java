package io.github.lukelangleyai.meetingcopilot;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * App updates from GitHub Releases. This is the only thing in the app that uses the internet:
 * check() asks GitHub for the latest release (no data about the user or their meetings is sent), and
 * install() downloads that release's APK and hands it to Android's installer, which asks the user first.
 * Android only installs it over this app if it's signed with the same key, so a tampered APK can't get in.
 */
@CapacitorPlugin(name = "Update")
public class UpdatePlugin extends Plugin {

    private static final String REPO = "lukelangleyai/meeting-copilot";
    private static final String LATEST = "https://api.github.com/repos/" + REPO + "/releases/latest";
    private static final String ASSET_PREFIX = "https://github.com/" + REPO + "/releases/download/";
    private static final long MAX_APK = 60L * 1024 * 1024;
    private final ExecutorService io = Executors.newSingleThreadExecutor();

    /** { available, current, latest?, notes?, url? } */
    @PluginMethod
    public void check(PluginCall call) {
        io.execute(() -> {
            try {
                new File(new File(getContext().getCacheDir(), "updates"), "update.apk").delete();   // last update's download, now installed
                String current = currentVersion();
                JSONObject rel = new JSONObject(new String(get(LATEST, 512 * 1024), StandardCharsets.UTF_8));
                String latest = rel.optString("tag_name", "").replaceFirst("^v", "");
                String url = null;
                JSONArray assets = rel.optJSONArray("assets");
                for (int i = 0; assets != null && i < assets.length(); i++) {
                    String u = assets.getJSONObject(i).optString("browser_download_url", "");
                    if (u.startsWith(ASSET_PREFIX) && u.endsWith(".apk")) { url = u; break; }
                }
                JSObject ret = new JSObject();
                ret.put("current", current);
                ret.put("available", url != null && newer(latest, current));
                ret.put("latest", latest);
                ret.put("url", url);
                String notes = rel.optString("body", "");
                ret.put("notes", notes.length() > 600 ? notes.substring(0, 600) : notes);
                call.resolve(ret);
            } catch (Exception e) {
                call.reject("Couldn't check for updates", "OFFLINE", e);
            }
        });
    }

    /** Downloads the APK at url (must be this repo's release) and opens Android's installer. { started }, { needsPermission } or { busy } (a meeting is on).
        ask (default true): if installs from this app aren't allowed yet, open Android's setting for it; false just reports it. */
    @PluginMethod
    public void install(PluginCall call) {
        String url = call.getString("url", "");
        if (!url.startsWith(ASSET_PREFIX) || !url.endsWith(".apk")) { call.reject("Not an update from this app's releases"); return; }
        PackageManager pm = getContext().getPackageManager();
        if (!pm.canRequestPackageInstalls()) {
            if (!call.getBoolean("ask", true)) { JSObject ret = new JSObject(); ret.put("needsPermission", true); call.resolve(ret); return; }
            Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getActivity().startActivity(i);
            JSObject ret = new JSObject(); ret.put("needsPermission", true); call.resolve(ret);
            return;
        }
        io.execute(() -> {
            try {
                File dir = new File(getContext().getCacheDir(), "updates");
                dir.mkdirs();
                File apk = new File(dir, "update.apk");
                download(url, apk);
                if (!sameSigner(pm, apk)) { apk.delete(); call.reject("That update isn't signed like this app, so it wasn't installed"); return; }
                if (SpeechHub.running) {   // a meeting was started while it downloaded: installing would end the listening
                    JSObject wait = new JSObject(); wait.put("busy", true); call.resolve(wait); return;
                }
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk);
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(uri, "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getActivity().startActivity(i);
                JSObject ret = new JSObject(); ret.put("started", true); call.resolve(ret);
            } catch (Exception e) {
                call.reject("Download failed — check your connection and try again", "OFFLINE", e);
            }
        });
    }

    private String currentVersion() throws Exception {
        return getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0).versionName;
    }

    /** "0.10.0" > "0.9.1"; anything unparsable is never newer. */
    static boolean newer(String latest, String current) {
        int[] a = parse(latest), b = parse(current);
        if (a == null || b == null) return false;
        for (int i = 0; i < 3; i++) if (a[i] != b[i]) return a[i] > b[i];
        return false;
    }
    private static int[] parse(String v) {
        String[] p = v.split("[.-]");
        if (p.length < 3) return null;
        try { return new int[] { Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2]) }; }
        catch (NumberFormatException e) { return null; }
    }

    private boolean sameSigner(PackageManager pm, File apk) throws Exception {
        PackageInfo mine = pm.getPackageInfo(getContext().getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
        PackageInfo theirs = pm.getPackageArchiveInfo(apk.getPath(), PackageManager.GET_SIGNING_CERTIFICATES);
        if (theirs == null || !getContext().getPackageName().equals(theirs.packageName) || theirs.signingInfo == null) return false;
        Signature[] a = mine.signingInfo.getApkContentsSigners(), b = theirs.signingInfo.getApkContentsSigners();
        return Arrays.equals(a, b);
    }

    private static HttpURLConnection open(String url) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(20000);
        c.setRequestProperty("Accept", "application/vnd.github+json");
        c.setRequestProperty("User-Agent", "meeting-copilot-android");
        c.setInstanceFollowRedirects(true);   // release assets redirect to GitHub's download host (https → https)
        if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
        if (!"https".equals(c.getURL().getProtocol())) throw new Exception("not https");
        return c;
    }

    private static byte[] get(String url, int max) throws Exception {
        HttpURLConnection c = open(url);
        try (InputStream in = c.getInputStream(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buf = new byte[8192]; int n, total = 0;
            while ((n = in.read(buf)) > 0) { total += n; if (total > max) throw new Exception("too big"); out.write(buf, 0, n); }
            return out.toByteArray();
        } finally { c.disconnect(); }
    }

    private void download(String url, File to) throws Exception {
        HttpURLConnection c = open(url);
        long size = c.getContentLengthLong();
        if (size > MAX_APK) throw new Exception("too big");
        try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(to)) {
            byte[] buf = new byte[65536]; int n; long total = 0; int lastPct = -5;
            while ((n = in.read(buf)) > 0) {
                total += n; if (total > MAX_APK) throw new Exception("too big");
                out.write(buf, 0, n);
                int pct = size > 0 ? (int) (total * 100 / size) : -1;
                if (pct >= lastPct + 5 || (pct == 100 && lastPct != 100)) { lastPct = pct; JSObject p = new JSObject(); p.put("percent", pct); notifyListeners("progress", p); }
            }
        } finally { c.disconnect(); }
    }
}
