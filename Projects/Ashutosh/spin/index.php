<?php $host = isset($_SERVER['HTTP_HOST']) ? preg_replace('/[^A-Za-z0-9.\-]/', '', $_SERVER['HTTP_HOST']) : 'yojnavacancy.com'; ?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex">
    <title>Free Fire Lucky Spin – Just for Fun | Diamond Guide</title>
    <meta
        name="description"
        content="Play our Free Fire lucky spin wheel just for fun — diamonds shown are not real. Learn the safe, official ways to get real Free Fire diamonds, skins, and redeem codes." />
    <link
        data-n-head="ssr"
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

        h1 {
            margin: 14px 0 4px;
            font-size: 1.85rem;
            background: linear-gradient(135deg, #80deea, #29b6f6, #7fd4ff);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
            color: transparent;
        }

        .hero-sub {
            color: var(--muted);
            font-size: 0.95rem;
        }

        /* --- Wheel Styles --- */
        .wheel-box {
            position: relative;
            overflow: hidden;
            padding-top: 8px;
        }

        .pointer {
            width: 0;
            height: 0;
            border-left: 16px solid transparent;
            border-right: 16px solid transparent;
            border-top: 30px solid var(--ice);
            position: absolute;
            top: 30px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 10;
            filter: drop-shadow(0 0 8px rgba(127, 212, 255, 0.9));
        }

        #wheel {
            width: 320px;
            height: 320px;
            border-radius: 50%;
            border: 8px solid #0e2233;
            box-shadow:
                0 0 0 3px rgba(127, 212, 255, 0.35),
                0 0 40px rgba(41, 182, 246, 0.45),
                0 18px 50px rgba(0, 0, 0, 0.55);
            transition: transform 5s cubic-bezier(0.17, 0.67, 0.24, 1.01);
            margin: 30px auto;
        }

        .spin-btn {
            margin-top: 20px;
            padding: 15px 52px;
            font-size: 1.2rem;
            font-family: "Exo 2", sans-serif;
            font-weight: 800;
            letter-spacing: 1px;
            background: var(--grad);
            color: white;
            border: none;
            border-radius: 999px;
            cursor: pointer;
            box-shadow: 0 10px 30px rgba(41, 182, 246, 0.40);
            transition: transform 0.15s ease, box-shadow 0.15s ease;
        }

        .spin-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 14px 36px rgba(41, 182, 246, 0.55);
        }

        .spin-btn:disabled {
            background: #1c3a52;
            box-shadow: none;
            opacity: 0.7;
            cursor: default;
            transform: none;
        }

        /* --- Content Section --- */
        .content-section {
            margin-top: 50px;
            text-align: left;
            background: linear-gradient(180deg, var(--surface2), var(--surface));
            border: 1px solid var(--border);
            border-radius: 18px;
            box-shadow: 0 14px 44px rgba(0, 0, 0, 0.35);
            padding: 26px 22px;
            line-height: 1.65;
        }

        .content-section h2 {
            color: var(--ice);
            margin: 20px 0 10px;
            font-size: 1.2rem;
        }

        .content-section h2:first-child {
            margin-top: 0;
        }

        .content-section p {
            margin-bottom: 15px;
            color: var(--muted);
        }

        .content-section a {
            color: var(--frost);
        }

        .content-section strong {
            color: var(--text);
        }

        hr {
            border: 0;
            border-top: 1px solid var(--border);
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
            <h1>&#10052; Free Fire Lucky Spin &#10052;</h1>
            <p class="hero-sub">Just for fun &mdash; spin the frozen loot wheel!</p>
        </header>

        <div class="wheel-box">
            <div class="pointer"></div>
            <canvas id="wheel" width="320" height="320"></canvas>
        </div>

        <button class="spin-btn" id="spinBtn" onclick="spin()">SPIN NOW</button>

        <div id="status" style="margin-top: 20px; color: #5d7f99">Ready to Play</div>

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

        <hr style="margin: 40px 0;" />

        <article class="content-section">
            <h2>How to Get Free Fire Diamonds Safely (Legit Methods)</h2>
            <p>
                Diamonds are the premium currency in Garena Free Fire, used for skins,
                bundles, characters, and the Booyah Pass. There is no hack or generator
                that gives unlimited diamonds &mdash; anything promising that is a scam.
                This guide explains the genuine, safe ways players actually earn or get
                diamonds without risking their account.
            </p>
            <h2>1. Official Diamond Top-Up</h2>
            <p>
                The most reliable way to get diamonds is the in-game Top-Up Centre or
                Garena&rsquo;s official top-up site. Garena often runs first-time top-up
                bonuses and festival offers that give extra diamonds and exclusive
                rewards for the same price, so it&rsquo;s worth checking before you buy.
            </p>
            <h2>2. Redeem Codes</h2>
            <p>
                Garena regularly releases official redeem codes on the Free Fire Reward
                website and its social channels. These can give diamonds, skins, or
                vouchers for free. Codes expire quickly and are limited, so redeem them
                early using your in-game account on the official rewards page only.
            </p>
            <h2>3. Events, Booyah Pass &amp; Free Rewards</h2>
            <p>
                In-game events, login rewards, the free tier of the Booyah Pass, and
                special web events frequently hand out diamonds, vouchers, and skins.
                Logging in daily and finishing event missions is the most consistent
                free path to rewards over time.
            </p>
            <h2>4. Legit Reward Apps</h2>
            <p>
                Trusted apps like Google Opinion Rewards give Play Store credit for
                answering short surveys, which you can then use to top up diamonds
                officially. It&rsquo;s slow but completely safe and against no rules.
            </p>
            <h2>Avoid Diamond &ldquo;Hacks&rdquo; and Generators</h2>
            <p>
                Tools claiming &ldquo;unlimited diamonds,&rdquo; &ldquo;99999 diamond
                hack,&rdquo; or asking for your password can get your account banned or
                stolen. Garena never gives diamonds through third-party generators. Stick
                to official top-up, redeem codes, and in-game events to keep your account
                safe.
            </p>
        </article>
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
        let isSpinning = false;
        let currentRotation = 0;
        const wheelCanvas = document.getElementById("wheel");
        const status = document.getElementById("status");
        const spinBtn = document.getElementById("spinBtn");
        const ctx = wheelCanvas.getContext("2d");

        const discounts = ["100", "500", "750", "1000", "1500", "2000"];
        const colors = [
            "#4fc3f7",
            "#1565c0",
            "#80deea",
            "#0d47a1",
            "#29b6f6",
            "#123a63",
        ];

        let arc = Math.PI / (discounts.length / 2);

        // Draw Wheel
        function drawWheel() {
            for (let i = 0; i < discounts.length; i++) {
                ctx.beginPath();
                ctx.fillStyle = colors[i];
                ctx.moveTo(160, 160);
                ctx.arc(160, 160, 160, arc * i, arc * (i + 1));
                ctx.lineTo(160, 160);
                ctx.fill();

                ctx.save();
                ctx.translate(160, 160);
                ctx.rotate(arc * (i + 0.5));
                ctx.fillStyle = "#fff";
                ctx.font = "bold 20px 'Exo 2', Arial";
                ctx.fillText(discounts[i], 60, 10);
                ctx.restore();
            }
        }
        drawWheel();

        let rotation = 0;

        function spin() {
            if (isSpinning) return;
            isSpinning = true;
            spinBtn.disabled = true;
            status.innerText = "Wheel is spinning...";
            let randomSpin = Math.floor(Math.random() * 360) + 2000;
            rotation += randomSpin;

            wheelCanvas.style.transform = `rotate(${rotation}deg)`;
            setTimeout(() => {
                status.innerText = "Opening your surprise...";
                setTimeout(() => {
                    window.location.href = "/collect-diamonds/?surprise=1";
                }, 700);
            }, 5000);
        }

        // reset the wheel state when returning to the page (browser back / bfcache)
        window.addEventListener('pageshow', function(){
            isSpinning = false;
            if (spinBtn) spinBtn.disabled = false;
            if (status) status.innerText = "Ready to Play";
        });
    </script>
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
</body>

</html>
