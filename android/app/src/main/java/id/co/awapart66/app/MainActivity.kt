package id.co.awapart66.app

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.webkit.WebResourceError
import android.webkit.WebResourceResponse
import android.widget.ProgressBar
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import android.widget.LinearLayout
import android.widget.TextView
import android.graphics.Color
import android.view.Gravity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowCompat
import android.app.AlertDialog
import androidx.activity.ComponentActivity

class MainActivity : ComponentActivity() {
    private var uploadCallback: ValueCallback<Array<Uri>>? = null
    private lateinit var webView: WebView
    private lateinit var nav: LinearLayout
    private lateinit var header: TextView
    private lateinit var offline: TextView
    private lateinit var progress: ProgressBar
    private val handler = Handler(Looper.getMainLooper())
    private var failed = false
    private lateinit var splash: android.widget.FrameLayout
    private var firstPaint = true
    private fun revealPage() {
        if (failed) return
        progress.visibility = View.GONE
        if (firstPaint) {
            firstPaint = false
            splash.animate().alpha(0f).setDuration(220).withEndAction {
                splash.visibility = View.GONE
            }.start()
        }
    }
    private val host = "awapart66.com"
    private lateinit var chooser: LinearLayout
    private lateinit var roleBar: LinearLayout
    private var access = ""
    private var shownNav = ""
    private val navy = Color.rgb(17,29,51)
    private val gold = Color.rgb(198,154,66)
    private fun dp(n: Int) = (n * resources.displayMetrics.density + 0.5f).toInt()
    private val homeUrl = "https://awapart66.com/"
    private fun openHome() { webView.loadUrl(homeUrl) }
    private val uploadRequest = 6102


    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        com.google.firebase.messaging.FirebaseMessaging.getInstance().subscribeToTopic("aw66_release_updates")
                if (applicationInfo.flags and
            android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE != 0
        ) {
            com.google.firebase.messaging.FirebaseMessaging
                .getInstance().token
                .addOnSuccessListener { token ->
                    android.app.AlertDialog.Builder(this)
                        .setTitle("FCM Test Token")
                        .setMessage(token)
                        .setPositiveButton("Salin Token") { _, _ ->
                            val clipboard = getSystemService(
                                android.content.Context.CLIPBOARD_SERVICE
                            ) as android.content.ClipboardManager

                            clipboard.setPrimaryClip(
                                android.content.ClipData.newPlainText(
                                    "FCM Token", token
                                )
                            )
                        }
                        .setNegativeButton("Tutup", null)
                        .show()
                }
        }

                val notificationManager = getSystemService(
            android.content.Context.NOTIFICATION_SERVICE
        ) as android.app.NotificationManager

        if (android.os.Build.VERSION.SDK_INT >= 26) {
            val channel = android.app.NotificationChannel(
                "awapart_notifications_v542",
                "AWAPART 66 Notifications",
                android.app.NotificationManager.IMPORTANCE_HIGH
            )
            channel.enableVibration(true)
            channel.vibrationPattern = longArrayOf(0, 250, 150, 350)
            channel.setSound(Uri.parse("android.resource://$packageName/${R.raw.aw66_alert}"), android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION).build())
            notificationManager.createNotificationChannel(channel)
        }

        if (android.os.Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(
                android.Manifest.permission.POST_NOTIFICATIONS
            ) != android.content.pm.PackageManager.PERMISSION_GRANTED
        ) {
            requestPermissions(
                arrayOf(android.Manifest.permission.POST_NOTIFICATIONS),
                6601
            )
        }

        webView = WebView(this)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.useWideViewPort = true
        webView.settings.loadWithOverviewMode = false
        webView.settings.cacheMode = android.webkit.WebSettings.LOAD_NO_CACHE
        webView.settings.allowFileAccess = false
        webView.settings.allowContentAccess = true
        webView.settings.mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
        webView.settings.javaScriptCanOpenWindowsAutomatically = false
        webView.settings.allowFileAccessFromFileURLs = false
        webView.settings.allowUniversalAccessFromFileURLs = false
        webView.settings.setSupportMultipleWindows(false)
        android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(webView, false)
        if (android.os.Build.VERSION.SDK_INT >= 26) webView.settings.safeBrowsingEnabled = true
        WebView.setWebContentsDebuggingEnabled(false)
        webView.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView, url: String) {
                super.onPageFinished(view, url)
                if (Uri.parse(url).host != host || Uri.parse(url).scheme != "https" || failed) return
                revealPage()
                if (Uri.parse(url).path == "/customer.html") {
                    view.evaluateJavascript("""(function(){let s=document.getElementById('aw-mobile-premium');if(!s){s=document.createElement('style');s.id='aw-mobile-premium';document.head.appendChild(s);}s.textContent='@media(max-width:720px){body{overflow-x:hidden}img{max-width:100%} .hero{min-height:0!important;padding:16px!important} .hero h1{font-size:clamp(22px,6vw,30px)!important} .unit-card,.room-card{min-width:0!important;border-radius:14px!important} .unit-card img,.room-card img{max-height:210px;object-fit:cover} .unit-card h2,.room-card h2{font-size:18px!important} input,select,textarea{max-width:100%;box-sizing:border-box}}';})();""", null)
                }
            }
            override fun onPageCommitVisible(view: WebView, url: String) {
                if (Uri.parse(url).scheme == "https" && Uri.parse(url).host == host) revealPage()
            }
            override fun onPageStarted(view: WebView, url: String, favicon: android.graphics.Bitmap?) {
                failed = false
                nav.visibility = View.GONE
                header.visibility = View.GONE
                offline.visibility = View.GONE
                progress.visibility = View.VISIBLE
            }
            override fun onReceivedSslError(view: WebView, handler: android.webkit.SslErrorHandler, error: android.net.http.SslError) {
                handler.cancel()
                showOffline()
            }
            override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                if (request.isForMainFrame) showOffline()
            }
            override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, errorResponse: WebResourceResponse) {
                if (request.isForMainFrame && errorResponse.statusCode >= 400) showOffline()
            }
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val uri = request.url
                return if (uri.scheme == "https" && uri.host == host) {
                    false
                } else {
                    if (!request.isForMainFrame || !request.hasGesture()) return true
                    Toast.makeText(this@MainActivity, "Tautan eksternal dibuka melalui browser.", Toast.LENGTH_SHORT).show()
                    val intent = Intent(Intent.ACTION_VIEW, uri)
                    if (uri.scheme == "https" || uri.scheme == "mailto") {
                        try { startActivity(intent) } catch (_: android.content.ActivityNotFoundException) {}
                    }
                    true
                }
            }
        }
        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                uploadCallback?.onReceiveValue(null)
                uploadCallback = filePathCallback
                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "*/*"
                    putExtra(Intent.EXTRA_MIME_TYPES, arrayOf("image/jpeg", "image/png", "image/webp", "application/pdf"))
                }
                try { startActivityForResult(intent, uploadRequest) } catch (_: android.content.ActivityNotFoundException) {
                    uploadCallback?.onReceiveValue(null)
                    uploadCallback = null
                }
                return true
            }
        }
        WindowCompat.setDecorFitsSystemWindows(window, false)
        WindowCompat.getInsetsController(window, window.decorView).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = false
        }
        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(navy)
        }
        ViewCompat.setOnApplyWindowInsetsListener(layout) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime())
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }
        header = TextView(this).apply {
            text = "AWAPART 66  •  APARTMENT RENTAL"
            setTextColor(gold)
            textSize = 13f
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(16),0,dp(16),0)
            setTypeface(null, android.graphics.Typeface.BOLD)
        }
        layout.addView(header, LinearLayout.LayoutParams(-1,dp(44)))
        header.visibility = View.GONE
        progress = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply { isIndeterminate = true }
        layout.addView(progress, LinearLayout.LayoutParams(-1,dp(3)))
        offline = TextView(this).apply {
            text = "Koneksi bermasalah. Ketuk untuk mencoba lagi."
            setTextColor(gold); gravity = Gravity.CENTER; setPadding(dp(20),dp(24),dp(20),dp(24))
            visibility = View.GONE
            setOnClickListener { webView.reload() }
        }
        layout.addView(offline)
        layout.addView(webView, LinearLayout.LayoutParams(-1,0,1f))
        nav = LinearLayout(this).apply { setBackgroundColor(navy) }
        nav.visibility = View.GONE
        layout.addView(nav)
        if (applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE != 0) {
            val aiPreview = android.widget.Button(this).apply {
                text = "SMART AI • Preview"
                setTextColor(navy)
                backgroundTintList = android.content.res.ColorStateList.valueOf(gold)
                setOnClickListener {
                    AlertDialog.Builder(this@MainActivity)
                        .setTitle("SMART AI CENTER")
                        .setMessage("Preview offline — tanpa akses akun atau data bisnis. Pilih contoh divisi.")
                        .setItems(arrayOf("General Manager", "Customer Service", "Marketing", "Finance", "Operations & HR", "IT Developer", "Security & Audit")) { _, index ->
                            val names = arrayOf("General Manager", "Customer Service", "Marketing", "Finance", "Operations & HR", "IT Developer", "Security & Audit")
                            AlertDialog.Builder(this@MainActivity)
                                .setTitle(names[index])
                                .setMessage("Mode simulasi. Mesin AI dan autentikasi produksi belum terhubung.")
                                .setPositiveButton("Tutup", null)
                                .show()
                        }
                        .setNegativeButton("Kembali", null)
                        .show()
                }
            }
            layout.addView(aiPreview, LinearLayout.LayoutParams(-1, dp(48)))
        }
        val root = android.widget.FrameLayout(this)
        root.addView(layout, android.widget.FrameLayout.LayoutParams(-1, -1))
        splash = android.widget.FrameLayout(this).apply {
            setBackgroundColor(navy)
            isClickable = true
            val stack = LinearLayout(this@MainActivity).apply {
                orientation = LinearLayout.VERTICAL
                gravity = Gravity.CENTER
                val logo = android.widget.ImageView(this@MainActivity).apply {
                    setImageResource(R.drawable.logo)
                    scaleType = android.widget.ImageView.ScaleType.FIT_CENTER
                    contentDescription = "AWAPART 66"
                }
                addView(logo, LinearLayout.LayoutParams(dp(100), dp(100)))
                addView(TextView(this@MainActivity).apply {
                    text = "AWAPART 66"
                    textSize = 24f
                    setTextColor(gold)
                    gravity = Gravity.CENTER
                    setPadding(0, dp(16), 0, dp(8))
                })
                addView(TextView(this@MainActivity).apply {
                    text = "Stay Easy, Live Better."
                    setTextColor(Color.WHITE)
                    textSize = 14f
                    gravity = Gravity.CENTER
                })
                addView(ProgressBar(this@MainActivity).apply {
                    indeterminateTintList = android.content.res.ColorStateList.valueOf(gold)
                }, LinearLayout.LayoutParams(dp(28), dp(28)).apply { topMargin = dp(24) })
            }
            addView(stack, android.widget.FrameLayout.LayoutParams(-1, -1))
        }
        root.addView(splash, android.widget.FrameLayout.LayoutParams(-1, -1))
        setContentView(root)
        handler.postDelayed({ if (!isDestroyed && firstPaint) { firstPaint = false; splash.visibility = View.GONE } }, 8000)
        ViewCompat.requestApplyInsets(layout)
        if (savedInstanceState == null || webView.restoreState(savedInstanceState) == null) openHome()
    }

    private val pushSync = object : Runnable {
        override fun run() {
            if (isFinishing || isDestroyed) return
            val uri = Uri.parse(webView.url ?: "")
            if (uri.scheme == "https" && uri.host == host && (uri.path == "/portal.html" || uri.path == "/customer.html")) {
                com.google.firebase.messaging.FirebaseMessaging.getInstance().token.addOnSuccessListener { token ->
                    if (isDestroyed || isFinishing) return@addOnSuccessListener
                    val quoted = org.json.JSONObject.quote(token)
                    webView.evaluateJavascript("""(async function(){if(location.origin!=='https://awapart66.com')return;let a;if(location.pathname==='/customer.html')a={role:'customer',token:localStorage.getItem('aw66.customer')};else if(location.pathname==='/portal.html')a=JSON.parse(localStorage.getItem('aw66.portal.'+(new URLSearchParams(location.search).get('access')||'default'))||'null');if(!a||!a.token||!['admin','owner','customer'].includes(a.role))return;await fetch('/api/'+a.role+'/push/register',{method:'POST',headers:{Authorization:'Bearer '+a.token,'Content-Type':'application/json'},body:JSON.stringify({token:$quoted})});})().catch(()=>{});""", null)
                }
            }
            handler.postDelayed(this, 15000)
        }
    }
    override fun onResume() {
        super.onResume()
        handler.removeCallbacks(pushSync)
        handler.post(pushSync)
    }
    override fun onPause() {
        handler.removeCallbacks(pushSync)
        super.onPause()
    }
    private fun jump(id: String) {
        val quoted = org.json.JSONObject.quote(id)
        webView.evaluateJavascript("document.getElementById($quoted)?.scrollIntoView({behavior:'smooth'})", null)
    }
    private fun showOffline() {
        failed = true
        firstPaint = false
        splash.animate().cancel()
        splash.visibility = View.GONE
        nav.visibility = View.GONE
        header.visibility = View.GONE
        progress.visibility = View.GONE
        offline.visibility = View.VISIBLE
    }
    override fun onDestroy() {
        uploadCallback?.onReceiveValue(null)
        uploadCallback = null
        webView.destroy()
        super.onDestroy()
    }
    override fun onSaveInstanceState(outState: Bundle) {
        webView.saveState(outState)
        super.onSaveInstanceState(outState)
    }

    @Deprecated("Deprecated by Android; retained for WebView file chooser compatibility")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == uploadRequest) {
            val result = if (resultCode == RESULT_OK) data?.data?.let { arrayOf(it) } else null
            uploadCallback?.onReceiveValue(result)
            uploadCallback = null
        }
    }

    @Deprecated("Use Android back dispatcher in a future update")
    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
    }
}
