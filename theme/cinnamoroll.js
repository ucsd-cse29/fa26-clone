// Rare Cinnamoroll in the margins.
// Every second the page is visible, roll a small chance to pop a tiny,
// square-cropped Cinnamoroll gif into the empty space beside the lab text.
// It stays until it is clicked. Clicking it opens the prize page and starts a
// 5-minute cooldown (kept in localStorage so it spans page loads) before
// another one can appear.
(function () {
    // Only run on the week 10 page, alongside the skeleton.
    if (!/\/week10\/(index\.html)?$/.test(location.pathname)) return;

    var CHANCE = 1;      // per check: ~40s on the page on average
    var CHECK_EVERY_MS = 1000;
    var COOLDOWN_MS = 5 * 60 * 1000;  // no new one for 5 min after a click
    var FADE_MS = 400;
    var KEY = "cinnamoroll-last-clicked";
    var SIZE = 44;            // px, square
    var PAD = 12;             // min gap from the text and from the window edge

    var root = typeof path_to_root !== "undefined" ? path_to_root : "";
    var GIFS = [
        "cinamoroll2.gif",
        "cinnamoroll-bathing-cute-eating-usagif.gif",
        "cinnamoroll-sanrio.gif",
        "cinnamoroll1.gif"
    ].map(function (f) { return root + "week10/assets/" + f; });
    var PRIZE = root + "week10/candy.html";

    var showing = false;

    function getLastClicked() {
        try { return parseInt(localStorage.getItem(KEY), 10) || 0; } catch (e) { return 0; }
    }
    function setLastClicked(t) {
        try { localStorage.setItem(KEY, String(t)); } catch (e) {}
    }

    function rand(min, max) { return min + Math.random() * (max - min); }

    // Find an empty margin beside <main> that fits the gif. Returns the
    // viewport x for the gif's left edge, or null if neither side has room
    // (narrow window, or sidebar eating the space).
    function pickX() {
        var content = document.getElementById("mdbook-content") || document.getElementById("content");
        var main = content && content.querySelector("main");
        if (!main || !content) return null;
        var m = main.getBoundingClientRect();
        var c = content.getBoundingClientRect();
        var right = Math.min(c.right, document.documentElement.clientWidth);
        var need = SIZE + 2 * PAD;
        var sides = [];
        if (m.left - c.left >= need) sides.push([c.left + PAD, m.left - PAD - SIZE]);
        if (right - m.right >= need) sides.push([m.right + PAD, right - PAD - SIZE]);
        if (!sides.length) return null;
        var s = sides[Math.floor(Math.random() * sides.length)];
        return rand(s[0], s[1]);
    }

    function pickY() {
        var bar = document.getElementById("mdbook-menu-bar") || document.getElementById("menu-bar");
        var top = Math.max(0, bar ? bar.getBoundingClientRect().bottom : 0) + PAD;
        var bottom = window.innerHeight - PAD - SIZE;
        return bottom > top ? rand(top, bottom) : null;
    }

    function claimPrize() {
        // Browsers only let a script close a tab that a script opened, or a
        // tab with no back history. Try it: if the browser agrees,
        // window.closed flips to true right away, and the prize opens in a new
        // tab as this one goes away.
        window.close();
        if (window.closed) {
            window.open(PRIZE, "_blank", "noopener");
            return;
        }
        // The browser refused (the usual case when the student clicked a link
        // to get here). Turn this tab into the prize page instead, and use
        // replace() so the Back button can't bring the lab back either.
        location.replace(PRIZE);
    }

    function show() {
        var x = pickX(), y = pickY();
        if (x === null || y === null) return;
        showing = true;

        var btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("aria-label", "Cinnamoroll");
        btn.style.cssText =
            "position:fixed;left:" + x + "px;top:" + y + "px;" +
            "width:" + SIZE + "px;height:" + SIZE + "px;padding:0;margin:0;" +
            "border:0;background:none;cursor:pointer;overflow:hidden;" +
            "border-radius:4px;z-index:999;opacity:0;" +
            "transition:opacity " + FADE_MS + "ms ease;";

        var img = new Image();
        img.alt = "";
        // object-fit:cover crops the rectangular gif to a centered square.
        img.style.cssText =
            "display:block;width:100%;height:100%;max-width:none;" +
            "object-fit:cover;margin:0;border:0;pointer-events:none;";
        btn.appendChild(img);
        btn.addEventListener("click", function () {
            setLastClicked(Date.now());
            btn.remove();
            showing = false;
            claimPrize();
        });

        img.onload = function () {
            // Attached to <html> so mdBook's wrappers can't break position:fixed.
            document.documentElement.appendChild(btn);
            // Fade in, then stay put until clicked.
            requestAnimationFrame(function () { btn.style.opacity = "1"; });
        };
        img.onerror = function () { showing = false; };
        img.src = GIFS[Math.floor(Math.random() * GIFS.length)];
    }

    setInterval(function () {
        if (showing || document.hidden) return;
        if (Date.now() - getLastClicked() < COOLDOWN_MS) return;
        if (Math.random() < CHANCE) show();
    }, CHECK_EVERY_MS);
})();
