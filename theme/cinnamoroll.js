// Rare Cinnamoroll in the margins.
// Every second the page is visible, roll a small chance to pop a tiny,
// square-cropped Cinnamoroll gif into the empty space beside the lab text.
// It stays until it is clicked. Clicking it opens the prize page and starts a
// 5-minute cooldown before another one can appear.
//
// From the second appearance on, a recycling bin captioned "Kill cinamoroll?"
// shows up in the opposite margin. Clicking the bin tosses Cinnamoroll into it
// and Cinnamoroll never appears again. All state lives in localStorage so it
// spans page loads.
(function () {
    // Only run on the week 10 page, alongside the skeleton.
    if (!/\/week10\/(index\.html)?$/.test(location.pathname)) return;

    var CHANCE = 1;           // per check: ~40s on the page on average
    var CHECK_EVERY_MS = 1000;
    var COOLDOWN_MS = 5 * 60 * 1000;  // no new one for 5 min after a click
    var FADE_MS = 400;
    var SIZE = 44;            // px, square
    var PAD = 12;             // min gap from the text and from the window edge
    var CAPTION_H = 34;       // room reserved above the bin for its caption
    var BIN_MAX_W = 120;      // widest the caption is allowed to get
    var BIN_FROM_SHOWING = 2; // bin first appears on this appearance
    var BIN_TEST_MODE = true; // true: show the bin every time, for testing

    var KEY_CLICKED = "cinnamoroll-last-clicked";
    var KEY_SEEN = "cinnamoroll-times-seen";
    var KEY_KILLED = "cinnamoroll-killed";

    var root = typeof path_to_root !== "undefined" ? path_to_root : "";
    var GIFS = [
        "cinamoroll2.gif",
        "cinnamoroll-bathing-cute-eating-usagif.gif",
        "cinnamoroll-sanrio.gif",
        "cinnamoroll1.gif"
    ].map(function (f) { return root + "week10/assets/" + f; });
    var PRIZE = root + "week10/candy.html";

    var showing = false;

    function getNum(key) {
        try { return parseInt(localStorage.getItem(key), 10) || 0; } catch (e) { return 0; }
    }
    function setNum(key, n) {
        try { localStorage.setItem(key, String(n)); } catch (e) {}
    }

    if (getNum(KEY_KILLED)) return;

    function rand(min, max) { return min + Math.random() * (max - min); }

    // The empty margins beside <main> that are wide enough for the gif, each
    // as {left, right} in viewport px. Empty if the window is too narrow or
    // the sidebar is eating the space.
    function freeMargins() {
        var content = document.getElementById("mdbook-content") || document.getElementById("content");
        var main = content && content.querySelector("main");
        if (!main) return [];
        var m = main.getBoundingClientRect();
        var c = content.getBoundingClientRect();
        var right = Math.min(c.right, document.documentElement.clientWidth);
        var need = SIZE + 2 * PAD;
        var sides = [];
        if (m.left - c.left >= need) sides.push({ left: c.left + PAD, right: m.left - PAD });
        if (right - m.right >= need) sides.push({ left: m.right + PAD, right: right - PAD });
        return sides;
    }

    function pickY(reserveAbove) {
        var bar = document.getElementById("mdbook-menu-bar") || document.getElementById("menu-bar");
        var top = Math.max(0, bar ? bar.getBoundingClientRect().bottom : 0) + PAD + reserveAbove;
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

    // A small recycling bin drawn in the page's text color, so it reads on
    // every mdBook theme. The lid is its own group so it can flip open.
    var BIN_SVG =
        '<svg viewBox="0 0 44 44" width="' + SIZE + '" height="' + SIZE + '" aria-hidden="true" ' +
        'style="display:block;overflow:visible;fill:none;stroke:currentColor;stroke-width:2.2;' +
        'stroke-linecap:round;stroke-linejoin:round;">' +
        '<g class="cinna-lid" style="transform-box:fill-box;transform-origin:0% 100%;">' +
        '<path d="M9 11h26"/><path d="M18 11V7.5h8V11"/></g>' +
        '<path d="M11.5 15h21l-2 23h-17z" style="fill:rgba(76,175,80,0.28);"/>' +
        // Three chasing arrows: the recycling mark.
        '<g style="stroke-width:1.8;">' +
        '<path d="M19.2 23.2l2.8-4.4 2.8 4.4"/><path d="M24.8 23.2l-1.5-.2"/>' +
        '<path d="M26.4 26.2l1.8 3.2h-5"/><path d="M28.2 29.4l.6-1.4"/>' +
        '<path d="M21 29.4h-5.2l2-3.2"/><path d="M17.8 26.2l1.5.3"/></g>' +
        '</svg>';

    function makeBin(side, y) {
        var w = Math.max(SIZE, Math.min(BIN_MAX_W, side.right - side.left));
        var x = rand(side.left, side.right - w);

        var wrap = document.createElement("div");
        wrap.style.cssText =
            "position:fixed;left:" + x + "px;top:" + (y - CAPTION_H) + "px;width:" + w + "px;" +
            "display:flex;flex-direction:column;align-items:center;justify-content:flex-end;" +
            "z-index:999;opacity:0;transition:opacity " + FADE_MS + "ms ease;" +
            "color:var(--fg, #000);";

        var caption = document.createElement("div");
        caption.textContent = "Kill cinamoroll?";
        // --fg/--bg come from whichever mdBook theme is active (light, rust,
        // coal, navy, ayu), so the text always contrasts with the page. The
        // halo in the background color keeps it legible over anything behind.
        caption.style.cssText =
            "height:" + CAPTION_H + "px;display:flex;align-items:flex-end;justify-content:center;" +
            "padding-bottom:3px;box-sizing:border-box;text-align:center;" +
            "font:600 11px/1.15 'Open Sans', system-ui, sans-serif;" +
            "color:var(--fg, #000);text-shadow:0 0 3px var(--bg, #fff), 0 0 3px var(--bg, #fff);";

        var bin = document.createElement("button");
        bin.type = "button";
        bin.title = "Kill cinamoroll?";
        bin.setAttribute("aria-label", "Yes, kill cinamoroll");
        bin.style.cssText =
            "width:" + SIZE + "px;height:" + SIZE + "px;padding:0;margin:0;border:0;" +
            "background:none;color:inherit;cursor:pointer;flex:none;";
        bin.innerHTML = BIN_SVG;

        wrap.appendChild(caption);
        wrap.appendChild(bin);
        return { wrap: wrap, caption: caption, bin: bin };
    }

    // Arc Cinnamoroll over into the bin, spinning and shrinking, then close
    // the lid with a little wobble and mark it gone for good.
    function toss(btn, b) {
        setNum(KEY_KILLED, 1);
        btn.style.pointerEvents = "none";
        b.wrap.style.pointerEvents = "none";

        var from = btn.getBoundingClientRect();
        var to = b.bin.getBoundingClientRect();
        var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
        var dy = (to.top + to.height * 0.3) - (from.top + from.height / 2);
        var lift = Math.min(160, 60 + Math.abs(dx) * 0.15);

        var lid = b.bin.querySelector(".cinna-lid");
        lid.animate(
            [{ transform: "rotate(0)" }, { transform: "rotate(-40deg)" }],
            { duration: 200, easing: "ease-out", fill: "forwards" }
        );

        var flight = btn.animate([
            { transform: "translate(0,0) rotate(0) scale(1)" },
            { transform: "translate(" + dx / 2 + "px," + (Math.min(0, dy) / 2 - lift) + "px) rotate(360deg) scale(0.85)", offset: 0.45 },
            { transform: "translate(" + dx + "px," + dy + "px) rotate(720deg) scale(0.35)", opacity: 1, offset: 0.9 },
            { transform: "translate(" + dx + "px," + (dy + 10) + "px) rotate(740deg) scale(0.2)", opacity: 0 }
        ], { duration: 1000, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });

        flight.onfinish = function () {
            btn.remove();
            lid.animate(
                [{ transform: "rotate(-40deg)" }, { transform: "rotate(0)" }],
                { duration: 160, easing: "ease-in", fill: "forwards" }
            );
            b.bin.animate([
                { transform: "rotate(0)" }, { transform: "rotate(-9deg)" },
                { transform: "rotate(7deg)" }, { transform: "rotate(-4deg)" },
                { transform: "rotate(0)" }
            ], { duration: 450, delay: 140, easing: "ease-out" });
            b.caption.textContent = "Goodbye, cinamoroll";
            setTimeout(function () {
                b.wrap.style.opacity = "0";
                setTimeout(function () { b.wrap.remove(); }, FADE_MS);
            }, 1600);
        };
    }

    function show() {
        var sides = freeMargins();
        if (!sides.length) return;
        var seen = getNum(KEY_SEEN) + 1;
        var wantBin = BIN_TEST_MODE || seen >= BIN_FROM_SHOWING;

        // Cinnamoroll gets a random side; the bin needs the other one. If only
        // one side has room this time, skip the bin (it'll show next time).
        var i = Math.floor(Math.random() * sides.length);
        var side = sides[i];
        var binSide = wantBin && sides.length === 2 ? sides[1 - i] : null;

        var y = pickY(binSide ? CAPTION_H : 0);
        if (y === null) return;
        var x = rand(side.left, side.right - SIZE);
        showing = true;

        var btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("aria-label", "Cinnamoroll");
        btn.style.cssText =
            "position:fixed;left:" + x + "px;top:" + y + "px;" +
            "width:" + SIZE + "px;height:" + SIZE + "px;padding:0;margin:0;" +
            "border:0;background:none;cursor:pointer;overflow:hidden;" +
            "border-radius:4px;z-index:1000;opacity:0;" +
            "transition:opacity " + FADE_MS + "ms ease;";

        var img = new Image();
        img.alt = "";
        // object-fit:cover crops the rectangular gif to a centered square.
        img.style.cssText =
            "display:block;width:100%;height:100%;max-width:none;" +
            "object-fit:cover;margin:0;border:0;pointer-events:none;";
        btn.appendChild(img);

        var b = binSide ? makeBin(binSide, y) : null;

        btn.addEventListener("click", function () {
            setNum(KEY_CLICKED, Date.now());
            btn.remove();
            if (b) b.wrap.remove();
            showing = false;
            claimPrize();
        });
        if (b) b.bin.addEventListener("click", function () { toss(btn, b); });

        img.onload = function () {
            setNum(KEY_SEEN, seen);
            // Attached to <html> so mdBook's wrappers can't break position:fixed,
            // and so the active theme's colors still apply.
            document.documentElement.appendChild(btn);
            if (b) document.documentElement.appendChild(b.wrap);
            // Fade in, then stay put until clicked.
            requestAnimationFrame(function () {
                btn.style.opacity = "1";
                if (b) b.wrap.style.opacity = "1";
            });
        };
        img.onerror = function () { showing = false; };
        img.src = GIFS[Math.floor(Math.random() * GIFS.length)];
    }

    var timer = setInterval(function () {
        if (getNum(KEY_KILLED)) { clearInterval(timer); return; }
        if (showing || document.hidden) return;
        if (Date.now() - getNum(KEY_CLICKED) < COOLDOWN_MS) return;
        if (Math.random() < CHANCE) show();
    }, CHECK_EVERY_MS);
})();
