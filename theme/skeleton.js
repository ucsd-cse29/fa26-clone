// Rare skeleton jumpscare while scrolling.
// Each ~250ms of active scrolling rolls a small chance to play the animation.
// After the first sighting there is a cooldown with zero chance, then it
// becomes much rarer. State is kept in localStorage so it spans page loads.
(function () {
    // Only run on the week 10 page.
    if (!/\/week10\/(index\.html)?$/.test(location.pathname)) return;

    var FIRST_CHANCE = 1;        // ~75s of scrolling on average
    var LATER_CHANCE = 1 / 3000;       // ~12 min of scrolling on average
    var COOLDOWN_MS = 30 * 60 * 1000;  // no repeats for 30 min after a showing
    var ROLL_EVERY_MS = 250;
    var RUN_MS = 2260;                 // one right-to-left pass inside the animation
    var CROSS_MS = 1000;               // time to cross the screen
    var KEY = "skeleton-last-seen";

    var root = typeof path_to_root !== "undefined" ? path_to_root : "";
    var src = root + "assets/skeleton-run.webp";
    var lastRoll = 0;
    var playing = false;

    function getLastSeen() {
        try { return parseInt(localStorage.getItem(KEY), 10) || 0; } catch (e) { return 0; }
    }
    function setLastSeen(t) {
        try { localStorage.setItem(KEY, String(t)); } catch (e) {}
    }

    function play() {
        playing = true;
        setLastSeen(Date.now());

        // Pinned to the viewport (position:fixed) so it stays on screen while
        // the student scrolls. The animation already has the skeleton running
        // right-to-left across its frame, one pass every RUN_MS. Sliding the
        // whole image left at the same time speeds it up so the skeleton
        // crosses the screen, top right to left edge, in CROSS_MS.
        var img = new Image();
        img.alt = "";
        img.setAttribute("aria-hidden", "true");
        var w = window.innerWidth;
        var h = w * 281 / 498;
        // The skeleton sits ~95px down in the 281px-tall frame; line its head
        // up just under mdBook's top menu bar.
        var bar = document.getElementById("menu-bar");
        var barH = bar ? bar.getBoundingClientRect().bottom : 0;
        var top = Math.max(0, barH) - h * 95 / 281;
        var slide = w * (1 - CROSS_MS / RUN_MS);
        // Every frame of the animation has a ~2px dark edge baked in; clip a
        // few source pixels off each side so no black border shows.
        var trim = 3 * w / 498;
        img.style.cssText =
            "position:fixed;left:0;top:" + top + "px;" +
            "width:" + w + "px;height:" + h + "px;max-width:none;margin:0;border:0;" +
            "clip-path:inset(" + trim + "px);" +
            "pointer-events:none;z-index:1000;will-change:transform;";
        img.onload = function () {
            // Attached to <html>, outside mdBook's page wrappers, so no
            // transformed ancestor can stop position:fixed from pinning it.
            document.documentElement.appendChild(img);
            img.animate(
                [{ transform: "translateX(0)" }, { transform: "translateX(" + -slide + "px)" }],
                { duration: CROSS_MS, easing: "linear", fill: "forwards" }
            );
            // Belt and braces: every frame, pull it back to the same spot on
            // screen in case scrolling still moves it.
            var done = false;
            (function pin() {
                if (done) return;
                var drift = img.getBoundingClientRect().top - top;
                if (Math.abs(drift) > 0.5) {
                    img.style.top = (parseFloat(img.style.top) - drift) + "px";
                }
                requestAnimationFrame(pin);
            })();
            setTimeout(function () { done = true; img.remove(); playing = false; }, CROSS_MS + 100);
        };
        img.onerror = function () { playing = false; };
        // Fresh URL each time so the one-shot animation starts from the top.
        img.src = src + "?t=" + Date.now();
    }

    window.addEventListener("scroll", function () {
        var now = Date.now();
        if (playing || now - lastRoll < ROLL_EVERY_MS) return;
        lastRoll = now;

        var lastSeen = getLastSeen();
        var chance;
        if (!lastSeen) chance = FIRST_CHANCE;
        else if (now - lastSeen < COOLDOWN_MS) return;
        else chance = LATER_CHANCE;

        if (Math.random() < chance) play();
    }, { passive: true });
})();
