package in.budgetree.hr;

import android.app.Activity;
import android.Manifest;
import android.content.ActivityNotFoundException;
import android.content.pm.PackageManager;
import android.webkit.GeolocationPermissions;
import android.webkit.PermissionRequest;
import android.content.Intent;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Budgetree HR employee app.
 * Serves the bundled web app from assets/www under https://app.budgetree.in so it runs fully offline,
 * with storage, file uploads, downloads (via share sheet) and native back navigation.
 */
public class MainActivity extends Activity {
    private static final String HOST = "app.budgetree.in";
    private static final String START = "https://" + HOST + "/app/";
    private static final int FILE_REQ = 41;
    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private AssetManager assets;

    private static final Map<String, String> MIME = new HashMap<>();
    static {
        MIME.put("html", "text/html"); MIME.put("js", "application/javascript"); MIME.put("css", "text/css");
        MIME.put("json", "application/json"); MIME.put("txt", "text/x-component"); MIME.put("svg", "image/svg+xml");
        MIME.put("png", "image/png"); MIME.put("jpg", "image/jpeg"); MIME.put("ico", "image/x-icon");
        MIME.put("woff2", "font/woff2"); MIME.put("woff", "font/woff"); MIME.put("webmanifest", "application/manifest+json");
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        assets = getAssets();
        Window w = getWindow();
        w.setStatusBarColor(Color.parseColor("#F6F7F5"));
        w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#F6F7F5"));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        s.setGeolocationEnabled(true);
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (!HOST.equals(u.getHost())) return null;
                return serve(u.getPath());
            }
            @SuppressWarnings("deprecation") @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                Uri u = Uri.parse(url);
                if (HOST.equals(u.getHost())) return false;
                openExternal(u);
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest r) {
                runOnUiThread(new Runnable() { public void run() {
                    if (has(Manifest.permission.CAMERA)) r.grant(r.getResources());
                    else { pendingCam = r; requestPermissions(new String[]{Manifest.permission.CAMERA}, CAM_REQ); }
                }});
            }
            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
                if (has(Manifest.permission.ACCESS_FINE_LOCATION)) cb.invoke(origin, true, false);
                else { geoOrigin = origin; geoCb = cb; requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, GEO_REQ); }
            }
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                try { startActivityForResult(p.createIntent(), FILE_REQ); }
                catch (ActivityNotFoundException e) { fileCb = null; return false; }
                return true;
            }
        });
        setContentView(web);
        if (!has(Manifest.permission.CAMERA) || !has(Manifest.permission.ACCESS_FINE_LOCATION))
            requestPermissions(new String[]{Manifest.permission.CAMERA, Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, START_REQ);
        if (state != null) web.restoreState(state); else web.loadUrl(START);
    }

    private static final int CAM_REQ = 71, GEO_REQ = 72, START_REQ = 70;
    private PermissionRequest pendingCam;
    private String geoOrigin;
    private GeolocationPermissions.Callback geoCb;

    private boolean has(String p) { return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        boolean ok = res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED;
        if (code == CAM_REQ && pendingCam != null) { if (ok) pendingCam.grant(pendingCam.getResources()); else pendingCam.deny(); pendingCam = null; }
        if (code == GEO_REQ && geoCb != null) { geoCb.invoke(geoOrigin, ok, false); geoCb = null; }
    }

    private WebResourceResponse serve(String path) {
        if (path == null || path.isEmpty() || path.equals("/")) path = "/index.html";
        String p = path.startsWith("/") ? path.substring(1) : path;
        String[] tries = p.endsWith("/") ? new String[]{p + "index.html"} : new String[]{p, p + "/index.html", p + ".html"};
        for (String t : tries) {
            try {
                InputStream in = assets.open("www/" + t);
                String ext = t.contains(".") ? t.substring(t.lastIndexOf('.') + 1).toLowerCase() : "html";
                String mime = MIME.containsKey(ext) ? MIME.get(ext) : "application/octet-stream";
                WebResourceResponse r = new WebResourceResponse(mime, "UTF-8", in);
                Map<String, String> h = new HashMap<>();
                h.put("Cache-Control", "no-cache");
                r.setResponseHeaders(h);
                return r;
            } catch (IOException ignored) { }
        }
        try {
            WebResourceResponse r = new WebResourceResponse("text/html", "UTF-8", assets.open("www/404.html"));
            r.setStatusCodeAndReasonPhrase(404, "Not Found");
            return r;
        } catch (IOException e) { return null; }
    }

    private void openExternal(Uri u) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); }
        catch (ActivityNotFoundException e) { Toast.makeText(this, "No app found to open this link", Toast.LENGTH_SHORT).show(); }
    }

    /** Lets the web app hand files (payslips, statements) to Android's share sheet. */
    public class Bridge {
        @JavascriptInterface
        public void save(final String name, final String content) {
            runOnUiThread(new Runnable() { public void run() {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_SUBJECT, name);
                i.putExtra(Intent.EXTRA_TEXT, content);
                startActivity(Intent.createChooser(i, "Save or share " + name));
            }});
        }
        @JavascriptInterface
        public String platform() { return "android"; }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == FILE_REQ && fileCb != null) {
            fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
            fileCb = null;
            return;
        }
        super.onActivityResult(req, res, data);
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
}
