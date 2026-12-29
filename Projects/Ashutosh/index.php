<?php $host = isset($_SERVER['HTTP_HOST']) ? preg_replace('/[^A-Za-z0-9.\-]/', '', $_SERVER['HTTP_HOST']) : 'yojnavacancy.com'; ?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex">
    <title>Get Daily Diamonds &ndash; Free Fire Guide | Just for Fun</title>
    <meta
        name="description"
        content="Get daily Free Fire diamond tips, bundle skins, emotes and weapon skins guides — just for fun. Learn the safe, official ways to get real Free Fire rewards." />
    <link
        rel="icon"
        type="image/x-icon"
        href="data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%20100%20100%27%3E%3Cdefs%3E%3ClinearGradient%20id%3D%27g%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%271%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%234fc3f7%27/%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%231565c0%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath%20d%3D%27M50%208%20L88%2042%20L50%2092%20L12%2042%20Z%27%20fill%3D%27url%28%23g%29%27/%3E%3C/svg%3E" />
    <script
        async
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9947594758810491"
        crossorigin="anonymous"></script>

    <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Exo+2:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        /* ===== Frost Ops — Ice Blue Futuristic ===== */
        :root {
            --bg: #081018;
            --surface: #0e2233;
            --surface2: #133049;
            --border: #1e3d58;
            --text: #e9f4ff;
            --muted: #9fc2dc;
            --ice: #7fd4ff;
            --frost: #80deea;
            --primary: #29b6f6;
            --deep: #1565c0;
            --mint: #6ee8a0;
            --warn: #ffb74d;
            --grad: linear-gradient(135deg, #29b6f6, #1565c0);
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: "Inter", system-ui, "Segoe UI", Arial, sans-serif;
            color: var(--text);
            background:
                radial-gradient(760px 460px at 15% -10%, rgba(41, 182, 246, 0.16), transparent 60%),
                radial-gradient(640px 420px at 100% 0%, rgba(21, 101, 192, 0.20), transparent 55%),
                radial-gradient(700px 560px at 50% 115%, rgba(128, 222, 234, 0.08), transparent 60%),
                var(--bg);
            background-attachment: fixed;
            display: flex;
            flex-direction: column;
            align-items: center;
            overflow-x: hidden;
            min-height: 100vh;
        }

        h1, h2, h3 {
            font-family: "Exo 2", "Inter", sans-serif;
            letter-spacing: 0.01em;
        }

        .container {
            max-width: 640px;
            width: 100%;
            text-align: center;
            padding: 0 14px;
        }

        /* --- Hero --- */
        .hero {
            position: relative;
            background:
                radial-gradient(420px 260px at 50% 20%, rgba(41, 182, 246, 0.22), transparent 65%),
                linear-gradient(180deg, #0d1b2c, #0a1420);
            border: 1px solid var(--border);
            border-radius: 20px;
            padding: 36px 20px 34px;
            margin-top: 10px;
            overflow: hidden;
            box-shadow: 0 18px 50px rgba(0, 0, 0, 0.45);
        }

        .hero::before,
        .hero::after {
            content: "\2726";
            position: absolute;
            color: rgba(127, 212, 255, 0.5);
            font-size: 22px;
            animation: twinkle 2.6s ease-in-out infinite;
        }

        .hero::before {
            top: 26px;
            left: 12%;
        }

        .hero::after {
            top: 60px;
            right: 14%;
            font-size: 15px;
            animation-delay: 1.3s;
        }

        @keyframes twinkle {
            0%, 100% { opacity: 0.25; transform: scale(0.8); }
            50% { opacity: 1; transform: scale(1.15); }
        }

        .hero-diamond {
            width: 150px;
            height: 150px;
            margin: 0 auto 6px;
            filter: drop-shadow(0 0 30px rgba(41, 182, 246, 0.75)) drop-shadow(0 0 60px rgba(21, 101, 192, 0.45));
            animation: floaty 3.2s ease-in-out infinite;
        }

        @keyframes floaty {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-9px); }
        }

        @media (prefers-reduced-motion: reduce) {
            .hero-diamond, .hero::before, .hero::after { animation: none; }
        }

        .hero h1 {
            font-size: 2.1rem;
            font-weight: 800;
            line-height: 1.15;
            margin: 10px 0 6px;
            color: #fff;
            text-shadow: 0 0 24px rgba(41, 182, 246, 0.55);
        }

        .hero p.tag {
            color: var(--muted);
            font-size: 0.95rem;
        }

        .start-btn {
            display: block;
            width: 100%;
            max-width: 460px;
            margin: 26px auto 0;
            padding: 17px 20px;
            font-family: "Exo 2", sans-serif;
            font-weight: 800;
            font-size: 1.15rem;
            letter-spacing: 0.06em;
            text-decoration: none;
            color: #fff;
            background: linear-gradient(90deg, #29b6f6, #1565c0, #7c4dff);
            border: none;
            border-radius: 999px;
            cursor: pointer;
            box-shadow: 0 12px 34px rgba(41, 182, 246, 0.45);
            transition: transform 0.15s ease, box-shadow 0.15s ease;
        }

        .start-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 16px 40px rgba(41, 182, 246, 0.6);
        }

        /* --- Info Cards --- */
        .info-card {
            margin-top: 22px;
            text-align: left;
            background: linear-gradient(180deg, var(--surface2), var(--surface));
            border: 1px solid var(--border);
            border-radius: 16px;
            box-shadow: 0 14px 44px rgba(0, 0, 0, 0.35);
            padding: 22px 20px;
            line-height: 1.65;
        }

        .info-card h2 {
            font-size: 1.15rem;
            margin-bottom: 10px;
        }

        .info-card.features h2 {
            color: var(--mint);
        }

        .info-card.howto h2 {
            color: var(--primary);
        }

        .info-card.warning h2 {
            color: var(--warn);
        }

        .info-card.warning {
            border-color: rgba(255, 183, 77, 0.35);
        }

        .info-card p {
            color: var(--muted);
            margin-bottom: 10px;
        }

        .info-card p:last-child {
            margin-bottom: 0;
        }

        .info-card ul {
            margin: 6px 0 6px 26px;
            color: var(--muted);
            line-height: 1.9;
        }

        .info-card li {
            padding-left: 4px;
        }

        .info-card.features li::marker {
            color: var(--mint);
        }

        .info-card.howto li::marker {
            color: var(--primary);
        }

        .info-card strong {
            color: var(--text);
        }

        /* --- Footer Styles --- */
        footer {
            margin-top: 50px;
            padding: 40px 20px;
            width: 100%;
            border-top: 1px solid var(--border);
            text-align: center;
            background-color: #060c13;
        }

        .footer-links {
            margin-bottom: 20px;
            display: flex;
            justify-content: center;
            gap: 20px;
            flex-wrap: wrap;
        }

        .footer-links a {
            color: var(--muted);
            text-decoration: none;
            font-size: 0.9rem;
            transition: color 0.3s ease;
        }

        .footer-links a:hover {
            color: var(--ice);
        }

        .copyright {
            color: #4f6f8a;
            font-size: 0.8rem;
        }

        p.ad-title {
            text-align: center;
            margin: 0;
            text-transform: uppercase;
            color: #5d7f99;
            font-size: 10px;
            line-height: 1.4;
            letter-spacing: 2px;
            padding: 6px 0;
        }

        .disclaimer-box {
            background: rgba(255, 183, 77, 0.06);
            border: 1px solid rgba(255, 183, 77, 0.35);
            border-left: 4px solid var(--warn);
            border-radius: 12px;
            padding: 16px 18px;
            margin: 20px auto;
            max-width: 640px;
            text-align: left;
            color: var(--muted);
            font-size: 0.9rem;
            line-height: 1.6;
        }

        .disclaimer-box strong {
            color: var(--warn);
        }
    </style>
</head>

<body>
    <div class="container">
        <p class="ad-title">Advertisement</p>
        <header>
            <center>
                <ins class="adsbygoogle"
                    style="display: block"
                    data-ad-client="ca-pub-9947594758810491"
                    data-ad-slot="1887154082"
                    data-ad-format="auto"
                    data-full-width-responsive="true"></ins>
                <script>
                    (adsbygoogle = window.adsbygoogle || []).push({});
                </script>
            </center>
        </header>

        <section class="hero">
            <svg class="hero-diamond" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                    <linearGradient id="dg" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stop-color="#aee6ff"/>
                        <stop offset="0.45" stop-color="#4fc3f7"/>
                        <stop offset="1" stop-color="#1565c0"/>
                    </linearGradient>
                    <linearGradient id="dg2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stop-color="#e6f7ff"/>
                        <stop offset="1" stop-color="#7fd4ff"/>
                    </linearGradient>
                </defs>
                <path d="M28 14 L72 14 L90 38 L50 92 L10 38 Z" fill="url(#dg)"/>
                <path d="M28 14 L38 38 L10 38 Z" fill="url(#dg2)" opacity="0.85"/>
                <path d="M72 14 L90 38 L62 38 Z" fill="url(#dg2)" opacity="0.65"/>
                <path d="M38 38 L50 92 L10 38 Z" fill="#1e88e5" opacity="0.75"/>
                <path d="M62 38 L90 38 L50 92 Z" fill="#0d47a1" opacity="0.8"/>
                <path d="M38 38 L62 38 L50 92 Z" fill="#42a5f5" opacity="0.9"/>
                <path d="M28 14 L72 14 L62 38 L38 38 Z" fill="#90dcff" opacity="0.95"/>
            </svg>
            <h1>Get Daily<br>Diamonds</h1>
            <p class="tag">Guides, skins &amp; emotes &mdash; just for fun!</p>
            <a href="/spin/" class="start-btn" id="startBtn">Let&rsquo;s Start</a>
        </section>

        <div class="info-card features">
            <h2>Get Daily Diamonds</h2>
            <ul>
                <li>Easy to use</li>
                <li>Bundle skins</li>
                <li>Emote skins</li>
                <li>Weapon skins</li>
                <li>Help center</li>
            </ul>
        </div>

        <p class="ad-title">Advertisement</p>
        <center>
            <ins class="adsbygoogle"
                style="display:block"
                data-ad-client="ca-pub-9947594758810491"
                data-ad-slot="4321745730"
                data-ad-format="auto"
                data-full-width-responsive="true"></ins>
            <script>
                (adsbygoogle = window.adsbygoogle || []).push({});
            </script>
        </center>

        <div class="info-card howto">
            <h2>How to use Get Daily Diamonds Config Files:</h2>
            <ul>
                <li>Open the FF Fire tool and select the skin or weapon you want to activate.</li>
                <li>Click &ldquo;Activate&rdquo; on the next page.</li>
                <li>Open the game and enjoy your customized skins!</li>
            </ul>
        </div>

        <div class="info-card warning">
            <h2>Disclaimer:</h2>
            <p>This is not an official app; it provides information about Elite Pass Bundles, Emotes, Gun Skins, etc. All content and copyrights in this application belong to their respective owners. The images in this app are collected from their rightful owners. If we have inadvertently violated any copyrights, please let us know, and we will promptly remove the content.</p>
        </div>
    </div>
        <div class="disclaimer-box">
            <strong>&#9888; Disclaimer:</strong> This website is for information and entertainment purposes only. We do <strong>not</strong> provide, sell, or distribute real diamonds, emotes, skins, or any in-game items, and no rewards shown here are real. This site is not affiliated with, endorsed by, or connected to Garena or Free Fire. All trademarks belong to their respective owners. To get real diamonds, always use the official Free Fire in-game store.
        </div>
    <footer>
        <div class="footer-links">
            <a href="https://yojnavacancy.com/privacy.html">Privacy Policy</a>
            <a href="https://yojnavacancy.com/disclaimer.html">Disclaimer</a>
            <a href="https://yojnavacancy.com/cookie-policy.html">Cookie Policy</a>
            <a href="https://yojnavacancy.com/terms.html">Terms of Service</a>
        </div>
        <p class="copyright">
            &copy; <?php echo date('Y'); ?> yojnavacancy.com. All Rights Reserved. <br>
            <small>This site is not affiliated with Garena or Free Fire.</small>
        </p>
    </footer>

    <script>
        document.addEventListener('keydown', function(e) {
            // Disable Ctrl+U
            if (e.ctrlKey && e.key.toLowerCase() === 'u') {
                e.preventDefault();
                return false;
            }

            // Disable Ctrl+Shift+I (Inspect)
            if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'i') {
                e.preventDefault();
                return false;
            }

            // Disable Ctrl+Shift+J (Console)
            if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'j') {
                e.preventDefault();
                return false;
            }

            // Disable Ctrl+S (Save page)
            if (e.ctrlKey && e.key.toLowerCase() === 's') {
                e.preventDefault();
                return false;
            }

            // Disable F12
            if (e.key === 'F12') {
                e.preventDefault();
                return false;
            }
        });

        // Disable right click
        document.addEventListener('contextmenu', function(e) {
            e.preventDefault();
        });
    </script>
    <script>
      window.adsbygoogle = window.adsbygoogle || [];
      const adBreak = adConfig = function(o){ adsbygoogle.push(o); };
      adConfig({
        preloadAdBreaks: 'on',
        sound: 'off',
        onReady: function(){}
      });

      var inProgress=false;
      function goSpin(){ window.location.href='/spin/'; }
      function startFlow(){
        if(inProgress){ return; }
        inProgress=true;
        var done=false, adReady=false;
        function go(){ if(done) return; done=true; goSpin(); }
        // safety net: if the ad system never responds, don't trap the user -> let them through
        var timer=setTimeout(function(){ if(!adReady) go(); }, 3000);
        try {
          adBreak({
            type: 'reward',
            name: 'lets-start',
            beforeReward: function(showAdFn){
              // Ad is available -> show the rewarded ad immediately
              adReady=true; clearTimeout(timer);
              showAdFn();
            },
            adViewed: function(){ clearTimeout(timer); go(); },   // rewarded complete -> navigate automatically
            adDismissed: function(){                               // closed early -> stay, allow trying again
              clearTimeout(timer);
              inProgress=false;
            },
            adBreakDone: function(info){                           // no ad available -> go to next page
              if(info && info.breakStatus!=='viewed' && info.breakStatus!=='dismissed'){ clearTimeout(timer); go(); }
            }
          });
        } catch(err){ clearTimeout(timer); go(); }
      }
      (function(){
        var btn=document.getElementById('startBtn');
        if(btn){ btn.onclick=function(ev){ ev.preventDefault(); startFlow(); }; }
      })();
      // reset the lock when returning to the page (browser back / bfcache)
      window.addEventListener('pageshow', function(){
        inProgress=false;
      });
    </script>
</body>

</html>
