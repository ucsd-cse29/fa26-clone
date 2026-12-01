// A bug crawling over the page.
// Every second the page is visible, roll a small chance for a little beetle to
// crawl in from the edge of the window. It wanders over the text, stopping
// now and then, and walks off again if nobody catches it. Clicking it squashes
// it and shows a running count: "bugs fixed: N (bugs introduced: 3N)". After
// each sighting there is a cooldown. State lives in localStorage so it spans
// page loads.
(function () {
    // Only run on the week 10 page, alongside the skeleton.
    if (!/\/week10\/(index\.html)?$/.test(location.pathname)) return;

    // Something crawling across the screen is exactly what reduced motion
    // is asking us not to do.
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var CHANCE = 1 / 90;              // per check: ~1.5 min on a page on average
    var CHECK_EVERY_MS = 1000;
    var COOLDOWN_MS = 2 * 60 * 1000;  // no new bug for 2 min after one shows
    var LIFETIME_MS = 25 * 1000;      // then it heads for the nearest edge
    var TEST_MODE = false;            // true: a bug every time, no cooldown

    var SIZE = 26;          // px, the drawing
    var HIT = 40;           // px, the clickable square around it
    var SPEED = 70;         // px/s while walking
    var WANDER = 6;         // how jittery its turning is
    var MAX_TURN = 3;       // rad/s
    var EDGE = 60;          // px from the window edge where it turns back
    var PAUSE_CHANCE = 0.6; // pauses per second of walking, on average
    var SPLAT_MS = 1800;    // how long the squashed bug and caption stay

    var KEY_SEEN = "bug-last-seen";
    var KEY_FIXED = "bug-fixed-count";

    var showing = false;

    function getNum(key) {
        try { return parseInt(localStorage.getItem(key), 10) || 0; } catch (e) { return 0; }
    }
    function setNum(key, n) {
        try { localStorage.setItem(key, String(n)); } catch (e) {}
    }

    function rand(min, max) { return min + Math.random() * (max - min); }
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
    // Signed smallest angle from a to b, in (-PI, PI].
    function angleTo(a, b) {
        var d = (b - a) % (2 * Math.PI);
        if (d > Math.PI) d -= 2 * Math.PI;
        if (d <= -Math.PI) d += 2 * Math.PI;
        return d;
    }

    // A random point `out` px outside the window, anywhere along its four
    // edges. Picking a distance around the whole border makes every spot,
    // corners included, equally likely.
    function edgePoint(W, H, out) {
        var d = Math.random() * 2 * (W + H);
        if (d < W) return { x: d, y: -out };
        d -= W;
        if (d < H) return { x: W + out, y: d };
        d -= H;
        if (d < W) return { x: W - d, y: H + out };
        return { x: -out, y: H - (d - W) };
    }

    // Leg wiggle. The two sets of legs swing in opposite directions so it
    // looks like it scuttles.
    var style = document.createElement("style");
    style.textContent =
        "@keyframes bug-legs-a { 0%,100% { transform: rotate(-14deg); } 50% { transform: rotate(14deg); } }" +
        "@keyframes bug-legs-b { 0%,100% { transform: rotate(14deg); } 50% { transform: rotate(-14deg); } }" +
        ".bug-legs-a, .bug-legs-b { transform-box: view-box; transform-origin: 16px 16px; }" +
        ".bug-legs-a { animation: bug-legs-a 180ms linear infinite; }" +
        ".bug-legs-b { animation: bug-legs-b 180ms linear infinite; }" +
        ".bug-paused .bug-legs-a, .bug-paused .bug-legs-b { animation-play-state: paused; }" +
        "@media print { .bug-crawler { display: none !important; } }";
    document.head.appendChild(style);

    // A beetle facing right (+x), so rotating by its heading points it the
    // way it walks. Outlines use the page's text color so it shows on every
    // mdBook theme.
    var BUG_SVG =
        '<svg viewBox="0 0 32 32" width="' + SIZE + '" height="' + SIZE + '" aria-hidden="true" ' +
        'style="display:block;overflow:visible;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;fill:none;">' +
        '<g class="bug-legs-a"><path d="M12 11l-3-5"/><path d="M18 21l2 5"/><path d="M10 20l-4 3"/></g>' +
        '<g class="bug-legs-b"><path d="M12 21l-3 5"/><path d="M18 11l2-5"/><path d="M10 12l-4-3"/></g>' +
        '<path d="M26 14l4-4M26 18l4 4"/>' +
        '<ellipse cx="15" cy="16" rx="9" ry="6.5" style="fill:#3c9a3f;"/>' +
        '<path d="M15 9.5v13" style="stroke-width:1;"/>' +
        '<circle cx="25" cy="16" r="3.5" style="fill:#1e5a22;"/>' +
        '</svg>';

    var SPLAT_SVG =
        '<svg viewBox="0 0 32 32" width="' + SIZE + '" height="' + SIZE + '" aria-hidden="true" ' +
        'style="display:block;overflow:visible;">' +
        '<path d="M16 6l2 6 6-3-3 6 6 2-6 2 3 6-6-3-2 6-2-6-6 3 3-6-6-2 6-2-3-6 6 3z" ' +
        'style="fill:#8bc34a;stroke:currentColor;stroke-width:1;stroke-linejoin:round;"/>' +
        '</svg>';

    // Small caption text, the same look as the Cinnamoroll captions.
    function makeCaption(text, x, y) {
        var el = document.createElement("div");
        el.className = "bug-crawler";
        el.textContent = text;
        el.style.cssText =
            "position:fixed;left:" + x + "px;top:" + y + "px;transform:translate(-50%,-100%);" +
            "white-space:nowrap;font:600 12px/1.2 'Open Sans', system-ui, sans-serif;" +
            "color:var(--fg, #000);text-shadow:0 0 3px var(--bg, #fff), 0 0 3px var(--bg, #fff);" +
            "pointer-events:none;user-select:none;z-index:1000;opacity:1;transition:opacity 400ms ease;";
        return el;
    }

    function spawn() {
        showing = true;
        setNum(KEY_SEEN, Date.now());

        var W = document.documentElement.clientWidth, H = window.innerHeight;

        // Start just off a random spot on any edge, corners included, facing a
        // random point inside the window so it comes in at an angle.
        var start = edgePoint(W, H, HIT);
        var s = { x: start.x, y: start.y, a: 0, turn: 0 };
        s.a = Math.atan2(rand(0.25, 0.75) * H - s.y, rand(0.25, 0.75) * W - s.x);
        var exit = null;  // where it walks off to, picked once it is time to go

        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bug-crawler";
        btn.title = "a bug!";
        btn.setAttribute("aria-label", "Squash the bug");
        btn.style.cssText =
            "position:fixed;left:0;top:0;width:" + HIT + "px;height:" + HIT + "px;" +
            "display:flex;align-items:center;justify-content:center;" +
            "padding:0;margin:0;border:0;background:none;color:var(--fg, #000);" +
            "cursor:crosshair;z-index:999;will-change:transform;";
        btn.innerHTML = BUG_SVG;

        var born = performance.now();
        var last = born;
        var pausedUntil = 0;
        var done = false;

        function render() {
            btn.style.transform =
                "translate(" + (s.x - HIT / 2) + "px," + (s.y - HIT / 2) + "px) rotate(" + s.a + "rad)";
        }

        function finish() {
            done = true;
            btn.remove();
            showing = false;
        }

        function frame(now) {
            if (done) return;
            var dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            W = document.documentElement.clientWidth;
            H = window.innerHeight;
            var leaving = now - born > LIFETIME_MS;

            if (now < pausedUntil) {
                btn.classList.add("bug-paused");
            } else {
                btn.classList.remove("bug-paused");
                if (!leaving && Math.random() < PAUSE_CHANCE * dt) {
                    pausedUntil = now + rand(300, 1200);
                }

                // Wander: the turn rate drifts randomly, so the path curves
                // smoothly instead of zigzagging.
                s.turn = clamp(s.turn + rand(-1, 1) * WANDER * dt, -MAX_TURN, MAX_TURN);
                s.a += s.turn * dt;

                // Steer: back toward the middle when near an edge, or out of
                // the window through a random edge once it is time to go.
                var want = null;
                if (leaving) {
                    // Aim well past the edge so it walks straight through
                    // instead of circling a point right on the line.
                    if (!exit) exit = edgePoint(W, H, 4 * HIT);
                    want = Math.atan2(exit.y - s.y, exit.x - s.x);
                } else if (s.x < EDGE || s.x > W - EDGE || s.y < EDGE || s.y > H - EDGE) {
                    want = Math.atan2(H / 2 - s.y, W / 2 - s.x);
                }
                if (want !== null) s.a += angleTo(s.a, want) * Math.min(1, 3 * dt);

                s.x += Math.cos(s.a) * SPEED * dt;
                s.y += Math.sin(s.a) * SPEED * dt;
            }
            render();

            if (leaving && (s.x < -HIT || s.x > W + HIT || s.y < -HIT || s.y > H + HIT)) {
                finish();
                return;
            }
            requestAnimationFrame(frame);
        }

        btn.addEventListener("click", function () {
            if (done) return;
            done = true;
            btn.disabled = true;
            btn.style.cursor = "default";
            btn.innerHTML = SPLAT_SVG;

            var n = getNum(KEY_FIXED) + 1;
            setNum(KEY_FIXED, n);
            var caption = makeCaption(
                "bugs fixed: " + n + " (bugs introduced: " + 3 * n + ")",
                clamp(s.x, 120, W - 120), Math.max(20, s.y - HIT / 2)
            );
            document.documentElement.appendChild(caption);

            setTimeout(function () {
                btn.style.transition = caption.style.transition = "opacity 400ms ease";
                btn.style.opacity = caption.style.opacity = "0";
            }, SPLAT_MS);
            setTimeout(function () {
                btn.remove();
                caption.remove();
                showing = false;
            }, SPLAT_MS + 450);
        });

        render();
        // Attached to <html>, outside mdBook's page wrappers, so no
        // transformed ancestor can stop position:fixed from pinning it.
        document.documentElement.appendChild(btn);
        requestAnimationFrame(frame);
    }

    setInterval(function () {
        if (showing || document.hidden) return;
        if (!TEST_MODE && Date.now() - getNum(KEY_SEEN) < COOLDOWN_MS) return;
        if (TEST_MODE || Math.random() < CHANCE) spawn();
    }, CHECK_EVERY_MS);
})();
