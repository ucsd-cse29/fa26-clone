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
    var ANIM_MS = 4520;                // ends after the skeleton's second run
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
        var main = document.querySelector("#mdbook-content main, .content main, main");
        if (!main) return;
        playing = true;
        setLastSeen(Date.now());

        // Placed inside the page content at the spot currently on screen, so it
        // scrolls with the text like any other element. Transparent, no frame.
        var img = new Image();
        img.alt = "";
        img.setAttribute("aria-hidden", "true");
        if (getComputedStyle(main).position === "static") main.style.position = "relative";
        var box = main.getBoundingClientRect();
        var w = box.width;
        var h = w * 281 / 498;
        var top = window.innerHeight / 2 - box.top - h / 2;
        img.style.cssText =
            "position:absolute;left:0;top:" + Math.max(0, top) + "px;" +
            "width:100%;height:auto;margin:0;border:0;pointer-events:none;z-index:1;";
        img.onload = function () {
            main.appendChild(img);
            setTimeout(function () { img.remove(); playing = false; }, ANIM_MS);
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
