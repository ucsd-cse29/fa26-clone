// Christmas countdown snowman.
// From December 1 to December 25, a little snowman sits in the bottom-right
// corner of week 10 with a speech bubble saying how many days are left
// until Christmas. Clicking the snowman makes it tell a (bad) programming
// joke for a few seconds. The × on the bubble hides it until tomorrow and
// leaves a small "Click here to bring Christmas back" bubble in its place,
// which brings the snowman back.
// On narrow screens the bubble starts closed so it doesn't cover the text;
// tapping the snowman opens it.
(function () {
    // Only run on the week 10 page, alongside the skeleton.
    if (!/\/week10\/(index\.html)?$/.test(location.pathname)) return;
    
    var TEST_MODE = false;   // true: show it any time of year
    var JOKE_MS = 7000;      // how long a joke stays before the countdown returns
    var NARROW = 700;        // px; below this the bubble starts closed
    var KEY_HIDDEN = "snowman-hidden-day";

    var JOKES = [
        "Make sure to do your SET Evaluations!",
        "Hope your retakes go well!",
        "All I want for Christmas is 0 errors from 0 contexts.",
        "I'm not cold, my memory is just statically allocated ❄️",
        "Naughty list: everyone who forgot to free()."
    ];

    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var christmas = new Date(now.getFullYear(), 11, 25);
    var daysLeft = Math.round((christmas - today) / 86400000);
    if (!TEST_MODE && (now.getMonth() !== 11 || daysLeft < 0)) return;

    var dayKey = today.getFullYear() + "-" + (today.getMonth() + 1) + "-" + today.getDate();
    var hidden = false;
    try { hidden = localStorage.getItem(KEY_HIDDEN) === dayKey; } catch (e) {}

    function countdownText() {
        if (daysLeft === 0) return "Merry Christmas! 🎄";
        if (daysLeft === 1) return "1 day until Christmas! 🎄";
        if (daysLeft < 0) return "Christmas was " + -daysLeft + " days ago 🎄";
        return daysLeft + " days until Christmas! 🎄";
    }

    var style = document.createElement("style");
    style.textContent =
        "@keyframes snowman-bob { 0%,100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }" +
        ".snowman-figure { transform-origin: 50% 100%; animation: snowman-bob 3s ease-in-out infinite; }" +
        "@media (prefers-reduced-motion: reduce) { .snowman-figure { animation: none; } }" +
        "@media print { .snowman-corner, .snowman-restore { display: none !important; } }";
    document.head.appendChild(style);

    // White body with outlines in the page's text color, so it reads on
    // both the light and dark mdBook themes.
    var SNOWMAN_SVG =
        '<svg viewBox="0 0 60 80" width="54" height="72" aria-hidden="true" ' +
        'style="display:block;overflow:visible;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;">' +
        // Stick arms
        '<path d="M20 40L7 31M10 33l-3-5M40 40l13-9M50 33l3-5" style="fill:none;stroke:#7a4420;stroke-width:1.8;"/>' +
        // Body, middle, head
        '<circle cx="30" cy="63" r="15" style="fill:#fff;"/>' +
        '<circle cx="30" cy="40" r="11" style="fill:#fff;"/>' +
        '<circle cx="30" cy="21" r="8" style="fill:#fff;"/>' +
        // Hat
        '<path d="M19 13h22" style="stroke-width:2.6;"/>' +
        '<rect x="23" y="2" width="14" height="11" rx="1" style="fill:#222;"/>' +
        '<rect x="23" y="9" width="14" height="2.5" style="fill:#d32f2f;stroke:none;"/>' +
        // Face
        '<circle cx="27" cy="19.5" r="1.1" style="fill:#222;stroke:none;"/>' +
        '<circle cx="33" cy="19.5" r="1.1" style="fill:#222;stroke:none;"/>' +
        '<path d="M30 22.5l7 1.6-7 1z" style="fill:#ff8f00;stroke:none;"/>' +
        '<path d="M27 26.5q3 2 6 0" style="fill:none;stroke-width:1.1;"/>' +
        // Scarf
        '<rect x="21" y="28" width="18" height="4.5" rx="2" style="fill:#d32f2f;"/>' +
        '<rect x="33" y="30" width="4.5" height="10" rx="1.5" style="fill:#d32f2f;"/>' +
        // Buttons
        '<circle cx="30" cy="38" r="1.2" style="fill:#222;stroke:none;"/>' +
        '<circle cx="30" cy="44" r="1.2" style="fill:#222;stroke:none;"/>' +
        '<circle cx="30" cy="58" r="1.2" style="fill:#222;stroke:none;"/>' +
        '</svg>';

    var wrap = document.createElement("div");
    wrap.className = "snowman-corner";
    wrap.style.cssText =
        "position:fixed;right:16px;bottom:12px;z-index:998;" +
        "display:flex;flex-direction:column;align-items:flex-end;gap:6px;" +
        "color:var(--fg, #000);font:600 12px/1.35 'Open Sans', system-ui, sans-serif;";

    var bubble = document.createElement("div");
    bubble.setAttribute("role", "status");
    bubble.style.cssText =
        "position:relative;max-width:200px;padding:7px 26px 7px 10px;box-sizing:border-box;" +
        "background:var(--bg, #fff);border:1.5px solid currentColor;border-radius:12px;" +
        "box-shadow:0 2px 6px rgba(0,0,0,0.15);margin-right:20px;";

    var text = document.createElement("span");
    text.textContent = countdownText();

    // Little triangle pointing down at the snowman.
    var tail = document.createElement("div");
    tail.style.cssText =
        "position:absolute;right:18px;bottom:-7px;width:11px;height:11px;" +
        "background:var(--bg, #fff);border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;" +
        "transform:rotate(45deg);";

    var close = document.createElement("button");
    close.type = "button";
    close.textContent = "×";
    close.title = "Hide until tomorrow";
    close.setAttribute("aria-label", "Hide the snowman until tomorrow");
    close.style.cssText =
        "position:absolute;top:2px;right:4px;padding:0 4px;margin:0;border:0;background:none;" +
        "color:inherit;font:700 15px/1 system-ui, sans-serif;cursor:pointer;opacity:0.6;";
    close.addEventListener("click", function () {
        try { localStorage.setItem(KEY_HIDDEN, dayKey); } catch (e) {}
        wrap.remove();
        document.documentElement.appendChild(restore);
    });

    // Left in the corner while the snowman is hidden, so it can come back.
    var restore = document.createElement("button");
    restore.type = "button";
    restore.className = "snowman-restore";
    restore.textContent = "Click here to bring Christmas back 🎄";
    restore.setAttribute("aria-label", "Bring the snowman back");
    restore.style.cssText =
        "position:fixed;right:16px;bottom:12px;z-index:998;max-width:200px;padding:7px 10px;margin:0;" +
        "background:var(--bg, #fff);color:var(--fg, #000);border:1.5px solid currentColor;" +
        "border-radius:12px 12px 2px 12px;box-shadow:0 2px 6px rgba(0,0,0,0.15);" +
        "font:600 12px/1.35 'Open Sans', system-ui, sans-serif;text-align:left;cursor:pointer;";
    restore.addEventListener("click", function () {
        try { localStorage.removeItem(KEY_HIDDEN); } catch (e) {}
        restore.remove();
        document.documentElement.appendChild(wrap);
    });

    var snowman = document.createElement("button");
    snowman.type = "button";
    snowman.title = countdownText();
    snowman.setAttribute("aria-label", "Snowman: " + countdownText() + " Click for a joke.");
    snowman.style.cssText =
        "padding:0;margin:0;border:0;background:none;color:inherit;cursor:pointer;";
    var figure = document.createElement("div");
    figure.className = "snowman-figure";
    figure.innerHTML = SNOWMAN_SVG;
    snowman.appendChild(figure);

    // Clicking tells the next joke, then the countdown comes back. If the
    // bubble is closed (narrow screens), the first click just opens it.
    var jokeIndex = Math.floor(Math.random() * JOKES.length);
    var jokeTimer = 0;
    snowman.addEventListener("click", function () {
        if (bubble.style.display === "none") {
            bubble.style.display = "";
            return;
        }
        clearTimeout(jokeTimer);
        text.textContent = JOKES[jokeIndex];
        jokeIndex = (jokeIndex + 1) % JOKES.length;
        jokeTimer = setTimeout(function () { text.textContent = countdownText(); }, JOKE_MS);
    });

    if (window.innerWidth < NARROW) bubble.style.display = "none";

    bubble.appendChild(text);
    bubble.appendChild(close);
    bubble.appendChild(tail);
    wrap.appendChild(bubble);
    wrap.appendChild(snowman);

    // Attached to <html>, outside mdBook's page wrappers, so no transformed
    // ancestor can stop position:fixed from pinning it.
    document.documentElement.appendChild(hidden ? restore : wrap);
})();
