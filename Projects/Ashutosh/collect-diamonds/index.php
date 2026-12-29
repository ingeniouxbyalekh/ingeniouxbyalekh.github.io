<?php $host = isset($_SERVER['HTTP_HOST']) ? preg_replace('/[^A-Za-z0-9.\-]/', '', $_SERVER['HTTP_HOST']) : 'yojnavacancy.com'; ?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex">
    <title>Free Fire Guides Hub &ndash; Diamonds, Skins, Codes &amp; Emotes</title>
    <script>(function(){if(new URLSearchParams(location.search).get("surprise")!=="1"){location.replace("/");}})();</script>

    <meta name="description" content="Your hub for safe, official Free Fire guides — diamond top-up, working redeem codes, free skins, gun skins, and emotes. Pick a guide and learn the real way." />
    <link rel="icon" type="image/x-icon" href="data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%20100%20100%27%3E%3Cdefs%3E%3ClinearGradient%20id%3D%27g%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%271%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%234fc3f7%27/%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%231565c0%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath%20d%3D%27M50%208%20L88%2042%20L50%2092%20L12%2042%20Z%27%20fill%3D%27url%28%23g%29%27/%3E%3C/svg%3E" />
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9947594758810491" crossorigin="anonymous"></script>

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
            margin: 10px 0;
            color: var(--ice);
            font-size: 1.6rem;
        }

        /* --- Gift Card --- */
        .gift-card {
            text-align: center;
            background: linear-gradient(180deg, var(--surface2), var(--surface));
            border: 1px solid rgba(127, 212, 255, 0.4);
            border-radius: 18px;
            box-shadow: 0 0 44px rgba(41, 182, 246, 0.22);
            padding: 32px 22px;
            max-width: 560px;
            margin: 0 auto;
        }

        .collect-btn {
            background: var(--grad);
            color: white;
            border: none;
            padding: 14px 32px;
            border-radius: 999px;
            font-family: "Exo 2", sans-serif;
            font-weight: 700;
            font-size: 1rem;
            cursor: pointer;
            box-shadow: 0 10px 28px rgba(41, 182, 246, 0.35);
            transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.2s;
        }

        .collect-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 14px 34px rgba(41, 182, 246, 0.5);
        }

        .collect-btn:disabled {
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

        .content-section ul,
        .content-section ol {
            margin: 18px 0 18px 36px;
            color: var(--muted);
            line-height: 1.8;
        }

        .content-section li {
            margin-bottom: 10px;
            padding-left: 5px;
        }

        .content-section ul li::marker {
            color: var(--primary);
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
                <ins class="adsbygoogle" style="display: block" data-ad-client="ca-pub-9947594758810491" data-ad-slot="1887154082" data-ad-format="auto" data-full-width-responsive="true"></ins>
                <script>
                    (adsbygoogle = window.adsbygoogle || []).push({});
                </script>
            </center>
            <br>
            <div class="gift-card">
                <div style="font-size:42px;line-height:1;">&#127873;</div>
                <h1 style="margin:12px 0 6px;">Something Special for You!</h1>
                <p style="color:var(--muted);max-width:460px;margin:0 auto 22px;line-height:1.6;">We&rsquo;ve got free guides, working redeem codes, and safe ways to actually get diamonds, skins &amp; emotes. Tap below to reveal them.</p>
                <button id="revealBtn" class="collect-btn" onclick="revealGuides()" style="padding:14px 32px;font-size:1rem;cursor:pointer;">&#127873; Reveal My Gift</button>
            </div>
        </header>

        <hr style="margin: 40px 0;" />

        <article class="content-section">
            <h2>How to Get Free Fire Diamonds Safely (Legit Methods)</h2>
            <p>
                Diamonds are the premium currency in Garena Free Fire, used for skins,
                bundles, characters, and the Booyah Pass. There is no hack or generator
                that gives unlimited diamonds &mdash; anything promising that is a scam.
                This guide covers the genuine, safe ways players actually get diamonds.
            </p>
            <h2>1. Official Diamond Top-Up</h2>
            <p>
                The most reliable way is the in-game Top-Up Centre or Garena&rsquo;s
                official top-up site. Look out for first-time top-up bonuses and festival
                offers that give extra diamonds for the same price.
            </p>
            <h2>2. Redeem Codes &amp; Events</h2>
            <p>
                Garena posts official redeem codes on the Free Fire Reward site and its
                social channels, and in-game events, daily logins, and the free Booyah
                Pass tier regularly give diamonds and vouchers. Redeem codes early, as
                they expire fast.
            </p>
            <h2>Avoid Hacks and Generators</h2>
            <p>
                Tools promising &ldquo;unlimited diamonds&rdquo; or asking for your
                password can get your account banned or stolen. Garena never gives
                diamonds through third-party generators &mdash; stick to official top-up,
                redeem codes, and events.
            </p>
            <hr>
            <h2>About Free Fire &amp; Free Fire MAX</h2>
            <p>
                Garena Free Fire is a fast-paced battle royale where up to 50 players drop onto an
                island and fight to be the last one standing. Matches last around 10 minutes, which
                makes it one of the most popular mobile games in the world. <strong>Free Fire MAX</strong>
                is the upgraded version with better graphics and effects, and it shares the same accounts
                and matches through Firelink, so you keep all your progress.
            </p>
            <p>
                Players collect characters, pets, weapons, and cosmetic skins to build their own style.
                Diamonds and the in-game store unlock premium items, but plenty of rewards are also
                available for free through events, missions, and seasonal passes.
            </p>

            <hr>
            <h2>Free Fire Coupons, Vouchers &amp; Redeem Codes</h2>
            <p>
                Coupons and vouchers are one of the best free ways to unlock items. Garena regularly
                drops 12-character redeem codes during events, tournaments, and collaborations that can
                be exchanged for diamonds, loot crates, character vouchers, and weapon skins.
            </p>
            <ul>
                <li>Redeem official codes only on the Garena Free Fire Rewards site, signed in with your game account.</li>
                <li>Codes are usually region-locked and expire fast &mdash; use them the same day they release.</li>
                <li>Diamond Royale and Weapon Royale vouchers let you spin for skins without spending diamonds.</li>
            </ul>
            <p>
                Check our <a href="/redeem-codes/">latest redeem codes</a> and
                <a href="/diamond-top-up/">diamond top-up guide</a> for current
                working options.
            </p>

            <hr>
            <h2>Elite Pass &amp; Booyah Pass</h2>
            <p>
                The <strong>Booyah Pass</strong> (previously known as the Elite Pass) is a seasonal reward
                track. Every season brings a fresh set of exclusive skins, bundles, emotes, and loot that
                you unlock by earning badges from daily and weekly missions.
            </p>
            <ul>
                <li><strong>Free tier</strong> &mdash; everyone earns rewards just by playing and finishing missions.</li>
                <li><strong>Premium tier</strong> &mdash; a one-time diamond unlock that adds exclusive outfits and extra prizes for the season.</li>
                <li>Completing missions early in the season gives you the most time to reach the top milestone rewards.</li>
            </ul>
            <p>
                If you want premium skins for the lowest cost per item, a season pass is usually better
                value than buying single bundles.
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
  function goGuides(){ window.location.href='/guides/?ok=1'; }
  function revealGuides(){
    if(inProgress){ return; }
    inProgress=true;
    var done=false, adReady=false;
    function go(){ if(done) return; done=true; goGuides(); }
    // safety net: if the ad system never responds, don't trap the user -> let them through
    var timer=setTimeout(function(){ if(!adReady) go(); }, 3000);
    try {
      adBreak({
        type: 'reward',
        name: 'unlock-guides',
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
  // reset the lock when returning to the page (browser back / bfcache)
  window.addEventListener('pageshow', function(){
    inProgress=false;
  });
</script>
</body>

</html>
