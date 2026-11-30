// Rare skeleton jumpscare while scrolling.
// Each ~250ms of active scrolling rolls a small chance to play the GIF.
// After the first sighting there is a cooldown with zero chance, then it
// becomes much rarer. State is kept in localStorage so it spans page loads.
(function () {
    // Only run on the week 10 page.
    if (!/\/week10\/(index\.html)?$/.test(location.pathname)) return;

    var FIRST_CHANCE = 1 / 300;        // ~75s of scrolling on average
    var LATER_CHANCE = 1 / 3000;       // ~12 min of scrolling on average
    var COOLDOWN_MS = 30 * 60 * 1000;  // no repeats for 30 min after a showing
    var ROLL_EVERY_MS = 250;
    var GIF_MS = 8410;                 // length of one loop of the GIF
    var KEY = "skeleton-last-seen";

    var root = typeof path_to_root !== "undefined" ? path_to_root : "";
    var src = root + "assets/skeleton-run.gif";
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

        var img = new Image();
        img.alt = "";
        img.style.cssText =
            "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);" +
            "width:min(90vw,900px);height:auto;z-index:99999;pointer-events:none;" +
            "box-shadow:0 0 0 100vmax rgba(0,0,0,.6);border-radius:6px;";
        img.onload = function () {
            document.body.appendChild(img);
            setTimeout(function () { img.remove(); playing = false; }, GIF_MS);
        };
        img.onerror = function () { playing = false; };
        img.src = src;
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
