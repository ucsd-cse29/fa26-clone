// Rare Cinnamoroll in the margins.
// Every second the page is visible, roll a small chance to pop a tiny,
// square-cropped Cinnamoroll gif into the empty space beside the lab text.
// It stays until it is clicked. Clicking it opens the prize page and starts a
// 5-minute cooldown before another one can appear.
//
// Until it has been clicked once, Cinnamoroll says "Try clicking me!". Every
// appearance after that first click, a recycling bin captioned "Open
// me" shows up in the opposite margin and Cinnamoroll says "Try
// dragging me".
// Clicking the bin opens its lid. Cinnamoroll can then be picked up and
// thrown: it flies under gravity, bounces off the window edges and the bin,
// and rolls along the bottom. Landing it in the open bin gets rid of it for
// good. All state lives in localStorage so it spans page loads.
(function () {
    // Only run on the week 10 page, alongside the skeleton.
    if (!/\/week10\/(index\.html)?$/.test(location.pathname)) return;

    var CHANCE = 1;           // per check: ~40s on the page on average
    var CHECK_EVERY_MS = 1000;
    var COOLDOWN_MS = 5 * 60 * 1000;  // no new one for 5 min after a click
    var FADE_MS = 400;
    var SIZE = 44;            // px, square
    var R = SIZE / 2;         // Cinnamoroll is treated as a circle this big
    var PAD = 12;             // min gap from the text and from the window edge
    var CAPTION_H = 34;       // room reserved above the bin for its caption
    var CAPTION_MAX_W = 120;  // widest a caption is allowed to get
    var BIN_TEST_MODE = false; // true: show the bin every time, for testing
    // After the first click, the drag-and-bin version is guaranteed to show
    // by this long after that click (as long as the lab page is open then).
    var DRAG_BY_MS = 14 * 60 * 1000;

    // Physics, in px and seconds.
    var GRAVITY = 2100;
    var AIR_DRAG = 0.04;      // fraction of speed lost per second in the air
    var BOUNCE_WALL = 0.4;    // fraction of speed kept off the window sides
    var BOUNCE_FLOOR = 0.25;  // ... off the bottom of the window
    var BOUNCE_BIN = 0.3;     // ... off the bin
    var ROLL_FRICTION = 3.5;  // how fast rolling along the floor slows down
    var MAX_THROW = 2600;     // fastest a throw can start, px/s
    var THROW_BOOST = 0.6;    // launch speed as a fraction of hand speed
    var HEFT = 14;            // how tightly it follows the cursor while held;
                              // lower = heavier, lags further behind
    var SPIN = 0.25;          // spin on release, deg/s per px/s sideways
    var STILL_MS = 150;       // pointer this still before release = a drop
    var SUBSTEPS = 4;         // physics steps per frame, for stable collisions
    var CATCH = 8;            // px of slack either side of the bin's opening
    var DRAG_START = 5;       // px the pointer must move before it's a drag

    var KEY_CLICKED = "cinnamoroll-last-clicked";
    var KEY_KILLED = "cinnamoroll-killed";
    var KEY_DRAG_SHOWN = "cinnamoroll-drag-shown";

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
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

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

    // Small caption text. --fg/--bg come from whichever mdBook theme is active
    // (light, rust, coal, navy, ayu), so it always contrasts with the page,
    // and the halo in the background color keeps it legible over anything.
    function makeCaption(text) {
        var el = document.createElement("div");
        el.textContent = text;
        el.style.cssText =
            "height:" + CAPTION_H + "px;display:flex;align-items:flex-end;justify-content:center;" +
            "padding-bottom:3px;box-sizing:border-box;text-align:center;" +
            "font:600 11px/1.15 'Open Sans', system-ui, sans-serif;" +
            "color:var(--fg, #000);text-shadow:0 0 3px var(--bg, #fff), 0 0 3px var(--bg, #fff);" +
            "pointer-events:none;user-select:none;";
        return el;
    }

    // A small recycling bin drawn in the page's text color, so it reads on
    // every mdBook theme. The lid is its own group so it can flip open.
    var BIN_SVG =
        '<svg viewBox="0 0 44 44" width="' + SIZE + '" height="' + SIZE + '" aria-hidden="true" ' +
        'style="display:block;overflow:visible;fill:none;stroke:currentColor;stroke-width:2.2;' +
        'stroke-linecap:round;stroke-linejoin:round;">' +
        '<g class="cinna-lid" style="transform-box:fill-box;transform-origin:0% 100%;' +
        'transition:transform 220ms cubic-bezier(.3,1.6,.6,1);">' +
        '<path d="M9 11h26"/><path d="M18 11V7.5h8V11"/></g>' +
        '<path d="M11.5 15h21l-2 23h-17z" style="fill:rgba(76,175,80,0.28);"/>' +
        // Three chasing arrows: the recycling mark.
        '<g style="stroke-width:1.8;">' +
        '<path d="M19.2 23.2l2.8-4.4 2.8 4.4"/><path d="M24.8 23.2l-1.5-.2"/>' +
        '<path d="M26.4 26.2l1.8 3.2h-5"/><path d="M28.2 29.4l.6-1.4"/>' +
        '<path d="M21 29.4h-5.2l2-3.2"/><path d="M17.8 26.2l1.5.3"/></g>' +
        '</svg>';

    function makeBin(side, y) {
        var w = Math.max(SIZE, Math.min(CAPTION_MAX_W, side.right - side.left));
        var x = rand(side.left, side.right - w);

        var wrap = document.createElement("div");
        wrap.style.cssText =
            "position:fixed;left:" + x + "px;top:" + (y - CAPTION_H) + "px;width:" + w + "px;" +
            "display:flex;flex-direction:column;align-items:center;justify-content:flex-end;" +
            "z-index:999;opacity:0;transition:opacity " + FADE_MS + "ms ease;" +
            "color:var(--fg, #000);pointer-events:none;";

        var caption = makeCaption("Open me");

        var bin = document.createElement("button");
        bin.type = "button";
        bin.title = "Open me";
        bin.setAttribute("aria-label", "Open the recycling bin");
        bin.setAttribute("aria-pressed", "false");
        bin.style.cssText =
            "width:" + SIZE + "px;height:" + SIZE + "px;padding:0;margin:0;border:0;" +
            "background:none;color:inherit;cursor:pointer;flex:none;pointer-events:auto;";
        bin.innerHTML = BIN_SVG;

        var lid = bin.querySelector(".cinna-lid");
        var b = { wrap: wrap, caption: caption, bin: bin, lid: lid, open: false };
        // Clicking the bin flips the lid open (or shut again).
        bin.addEventListener("click", function () {
            b.open = !b.open;
            lid.style.transform = b.open ? "rotate(-50deg)" : "";
            bin.setAttribute("aria-pressed", String(b.open));
        });

        wrap.appendChild(caption);
        wrap.appendChild(bin);
        return b;
    }

    // Collision boxes for the bin in viewport px, read from where it sits on
    // screen. With the lid shut the top is the lid; with it open the top of
    // the body is an opening Cinnamoroll can drop through.
    function binBoxes(b) {
        var r = b.bin.getBoundingClientRect();
        var s = r.width / 44;  // SVG units to px
        return {
            body: { l: r.left + 11.5 * s, r: r.left + 32.5 * s, t: r.top + 15 * s, b: r.top + 38 * s },
            shut: { l: r.left + 9 * s, r: r.left + 35 * s, t: r.top + 7.5 * s, b: r.top + 38 * s }
        };
    }

    // Lets Cinnamoroll be picked up and thrown, with a small physics engine
    // driving it after release. Calls onCaught once it lands in the open bin.
    function makeThrowable(btn, hint, b, startX, startY, onCaught) {
        var s = {
            x: startX + R, y: startY + R,  // center
            vx: 0, vy: 0,
            a: 0, w: 0,                    // angle and spin, degrees and deg/s
            lift: 1                        // scale while held
        };
        var dragging = false, moved = false, running = false, done = false;
        var grabX = 0, grabY = 0, downX = 0, downY = 0;
        var samples = [];
        var vel = { x: 0, y: 0 };      // smoothed pointer velocity, px/s
        var target = { x: 0, y: 0 };   // where the cursor wants it while held
        var holdLast = 0;
        var boxes = null;
        var restFor = 0;
        var last = 0;

        function render() {
            btn.style.transform =
                "translate(" + (s.x - R) + "px," + (s.y - R) + "px) " +
                "rotate(" + s.a + "deg) scale(" + s.lift + ")";
        }
        render();

        function bounds() {
            return { l: 0, r: document.documentElement.clientWidth, t: 0, b: window.innerHeight };
        }

        // Circle against a box: push out along the contact normal, reflect
        // the normal part of the velocity, and turn some of the sliding into
        // spin so it looks like it grips and rolls.
        function collideBox(box, bounce) {
            var px = clamp(s.x, box.l, box.r), py = clamp(s.y, box.t, box.b);
            var dx = s.x - px, dy = s.y - py;
            var d2 = dx * dx + dy * dy;
            if (d2 >= R * R) return false;
            var nx, ny, d = Math.sqrt(d2);
            if (d === 0) { nx = 0; ny = -1; } else { nx = dx / d; ny = dy / d; }
            s.x += nx * (R - d);
            s.y += ny * (R - d);
            var vn = s.vx * nx + s.vy * ny;
            if (vn < 0) {
                s.vx -= (1 + bounce) * vn * nx;
                s.vy -= (1 + bounce) * vn * ny;
                var tx = -ny, ty = nx;
                var vt = s.vx * tx + s.vy * ty;
                s.vx -= vt * 0.15 * tx;
                s.vy -= vt * 0.15 * ty;
                s.w = (vt / R) * (180 / Math.PI);
            }
            return ny < -0.7;  // resting on top of it
        }

        function step(dt) {
            var W = bounds();
            var onGround = false;

            s.vy += GRAVITY * dt;
            var drag = Math.max(0, 1 - AIR_DRAG * dt);
            s.vx *= drag;
            s.vy *= drag;
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.a += s.w * dt;

            // Into the bin: falling, over the opening, bottom reaching the rim.
            if (b.open && s.vy > 0 &&
                s.x > boxes.body.l - CATCH && s.x < boxes.body.r + CATCH &&
                s.y <= boxes.body.t && s.y + R >= boxes.body.t) {
                return "caught";
            }
            if (collideBox(b.open ? boxes.body : boxes.shut, BOUNCE_BIN)) onGround = true;

            if (s.y + R > W.b) {
                s.y = W.b - R;
                if (s.vy > 0) s.vy = -s.vy * BOUNCE_FLOOR;
                if (Math.abs(s.vy) < 60) s.vy = 0;
                onGround = true;
            }
            if (s.y - R < W.t) {
                s.y = W.t + R;
                if (s.vy < 0) s.vy = -s.vy * BOUNCE_WALL;
            }
            if (s.x - R < W.l) {
                s.x = W.l + R;
                if (s.vx < 0) { s.vx = -s.vx * BOUNCE_WALL; s.w *= -0.6; }
            }
            if (s.x + R > W.r) {
                s.x = W.r - R;
                if (s.vx > 0) { s.vx = -s.vx * BOUNCE_WALL; s.w *= -0.6; }
            }

            if (onGround) {
                // Rolling: friction bleeds off speed and the spin matches
                // the distance covered, so it doesn't skate.
                s.vx *= Math.exp(-ROLL_FRICTION * dt);
                s.w = (s.vx / R) * (180 / Math.PI);
            } else {
                s.w *= Math.exp(-0.3 * dt);
            }

            var still = onGround && Math.abs(s.vx) < 6 && Math.abs(s.vy) < 6;
            restFor = still ? restFor + dt : 0;
            return restFor > 0.3 ? "asleep" : null;
        }

        function frame(t) {
            if (!running) return;
            // The frame's timestamp can be a touch earlier than the moment
            // physics started; never step backwards.
            var dt = clamp((t - last) / 1000, 0, 1 / 30);
            last = Math.max(last, t);
            var h = dt / SUBSTEPS, result = null;
            for (var i = 0; i < SUBSTEPS && !result; i++) result = step(h);
            render();
            if (result === "caught") { running = false; done = true; onCaught(s); return; }
            if (result === "asleep") { running = false; s.vx = s.vy = s.w = 0; return; }
            requestAnimationFrame(frame);
        }

        function startPhysics() {
            boxes = binBoxes(b);
            restFor = 0;
            if (running) return;
            running = true;
            last = performance.now();
            requestAnimationFrame(frame);
        }

        // While held, Cinnamoroll trails the cursor instead of sticking to
        // it, easing toward it every frame, so it feels like it has weight.
        function holdFrame(t) {
            if (!dragging || !moved) return;
            var dt = clamp((t - holdLast) / 1000, 0, 1 / 30);
            holdLast = Math.max(holdLast, t);
            var f = 1 - Math.exp(-HEFT * dt);
            s.x += (target.x - s.x) * f;
            s.y += (target.y - s.y) * f;
            // Tilt toward the direction it's being swung, like a held object.
            s.a += (clamp(vel.x * 0.01, -25, 25) - s.a) * f;
            render();
            requestAnimationFrame(holdFrame);
        }

        btn.addEventListener("pointerdown", function (e) {
            if (done || e.button > 0) return;
            e.preventDefault();
            btn.setPointerCapture(e.pointerId);
            running = false;           // catch it mid-air
            dragging = true;
            moved = false;
            downX = e.clientX; downY = e.clientY;
            grabX = e.clientX - s.x; grabY = e.clientY - s.y;
            samples = [{ t: e.timeStamp, x: e.clientX, y: e.clientY }];
            vel.x = vel.y = 0;
        });

        btn.addEventListener("pointermove", function (e) {
            if (!dragging) return;
            if (!moved) {
                if (Math.hypot(e.clientX - downX, e.clientY - downY) < DRAG_START) return;
                moved = true;
                s.lift = 1.15;
                btn.style.boxShadow = "0 10px 20px rgba(0,0,0,0.35)";
                btn.style.cursor = "grabbing";
                if (hint) { hint.style.opacity = "0"; }
                holdLast = performance.now();
                requestAnimationFrame(holdFrame);
            }
            var W = bounds();
            target.x = clamp(e.clientX - grabX, W.l + R, W.r - R);
            target.y = clamp(e.clientY - grabY, W.t + R, W.b - R);
            // Track how fast the hand is moving, smoothed so one jittery
            // event doesn't decide the throw.
            var prev = samples[samples.length - 1];
            var mdt = (e.timeStamp - prev.t) / 1000;
            if (mdt > 0.001) {
                var k = clamp(mdt / 0.04, 0.2, 1);
                vel.x += ((e.clientX - prev.x) / mdt - vel.x) * k;
                vel.y += ((e.clientY - prev.y) / mdt - vel.y) * k;
            }
            samples.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
            while (samples.length > 2 && e.timeStamp - samples[0].t > 80) samples.shift();
        });

        function release(e) {
            if (!dragging) return;
            dragging = false;
            if (!moved) return;        // a plain click; the click handler takes it
            s.lift = 1;
            btn.style.boxShadow = "";
            btn.style.cursor = "grab";
            // Keep the hand's momentum: launch at the speed it was moving over
            // the last ~80ms (or the smoothed speed, whichever is faster, so
            // easing off right at release doesn't kill the throw). Only a
            // pointer held still before letting go counts as a plain drop.
            var first = samples[0], lastS = samples[samples.length - 1];
            var span = (lastS.t - first.t) / 1000;
            var vx = vel.x, vy = vel.y;
            if (span > 0.005) {
                var wx = (lastS.x - first.x) / span, wy = (lastS.y - first.y) / span;
                if (Math.hypot(wx, wy) > Math.hypot(vx, vy)) { vx = wx; vy = wy; }
            }
            if (e.timeStamp - lastS.t > STILL_MS) vx = vy = 0;
            vx *= THROW_BOOST; vy *= THROW_BOOST;
            var speed = Math.hypot(vx, vy);
            if (speed > MAX_THROW) { vx *= MAX_THROW / speed; vy *= MAX_THROW / speed; }
            s.vx = vx; s.vy = vy;
            s.w = s.vx * SPIN;
            startPhysics();
        }
        btn.addEventListener("pointerup", release);
        btn.addEventListener("pointercancel", release);

        return {
            // True if the last press was a drag, so the click that follows
            // shouldn't count as claiming the prize.
            wasDrag: function () { var m = moved; moved = false; return m; }
        };
    }

    // Cinnamoroll has gone in the bin: shrink it down inside, snap the lid
    // shut, wobble, say goodbye, and never show it again.
    function finishKill(btn, hint, b, s) {
        setNum(KEY_KILLED, 1);
        btn.style.pointerEvents = "none";
        btn.style.boxShadow = "";
        btn.style.zIndex = "998";      // behind the bin, so it drops inside
        if (hint) hint.remove();
        var boxes = binBoxes(b);
        var cx = (boxes.body.l + boxes.body.r) / 2;
        var sink = btn.animate([
            { transform: btn.style.transform },
            { transform: "translate(" + (cx - R) + "px," + (boxes.body.t - R + 6) + "px) rotate(" + (s.a + 90) + "deg) scale(0.4)", offset: 0.5 },
            { transform: "translate(" + (cx - R) + "px," + (boxes.body.t - R + 18) + "px) rotate(" + (s.a + 160) + "deg) scale(0.15)", opacity: 0 }
        ], { duration: 380, easing: "ease-in", fill: "forwards" });

        sink.onfinish = function () {
            btn.remove();
            b.open = false;
            b.lid.style.transform = "";
            b.bin.animate([
                { transform: "rotate(0)" }, { transform: "rotate(-9deg)" },
                { transform: "rotate(7deg)" }, { transform: "rotate(-4deg)" },
                { transform: "rotate(0)" }
            ], { duration: 450, delay: 160, easing: "ease-out" });
            b.caption.textContent = "Goodbye, cinamoroll";
            b.bin.disabled = true;
            setTimeout(function () {
                b.wrap.style.opacity = "0";
                setTimeout(function () { b.wrap.remove(); }, FADE_MS);
            }, 1600);
        };
    }

    function show() {
        var sides = freeMargins();
        if (!sides.length) return;
        // The first click (which sets KEY_CLICKED) unlocks the bin.
        var clickedBefore = getNum(KEY_CLICKED) > 0;
        var wantBin = BIN_TEST_MODE || clickedBefore;

        // Cinnamoroll gets a random side; the bin needs the other one. If only
        // one side has room this time, skip the bin (it'll show next time).
        var i = Math.floor(Math.random() * sides.length);
        var side = sides[i];
        var binSide = wantBin && sides.length === 2 ? sides[1 - i] : null;

        // Room above for a caption: the bin's, or Cinnamoroll's own hint.
        var y = pickY(CAPTION_H);
        if (y === null) return;
        var x = rand(side.left, side.right - SIZE);
        showing = true;

        var btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("aria-label", "Cinnamoroll");
        // Placed with transform (left/top stay 0) so the physics can move it.
        btn.style.cssText =
            "position:fixed;left:0;top:0;transform:translate(" + x + "px," + y + "px);" +
            "width:" + SIZE + "px;height:" + SIZE + "px;padding:0;margin:0;" +
            "border:0;background:none;cursor:pointer;overflow:hidden;" +
            "border-radius:4px;z-index:1000;opacity:0;touch-action:none;user-select:none;" +
            "transition:opacity " + FADE_MS + "ms ease,box-shadow 150ms ease;";

        var img = new Image();
        img.alt = "";
        img.draggable = false;
        // object-fit:cover crops the rectangular gif to a centered square.
        img.style.cssText =
            "display:block;width:100%;height:100%;max-width:none;" +
            "object-fit:cover;margin:0;border:0;pointer-events:none;";
        btn.appendChild(img);

        var b = binSide ? makeBin(binSide, y) : null;
        var hint = null, throwable = null;
        var hintText = b ? "Try dragging me" : (!clickedBefore ? "Try clicking me!" : null);
        if (hintText) {
            // The hint sits above Cinnamoroll, centered on it.
            hint = makeCaption(hintText);
            hint.style.position = "fixed";
            hint.style.left = (x + R - CAPTION_MAX_W / 2) + "px";
            hint.style.top = (y - CAPTION_H) + "px";
            hint.style.width = CAPTION_MAX_W + "px";
            hint.style.zIndex = "999";
            hint.style.opacity = "0";
            hint.style.transition = "opacity " + FADE_MS + "ms ease";
        }
        if (b) {
            btn.style.cursor = "grab";
            throwable = makeThrowable(btn, hint, b, x, y, function (s) {
                finishKill(btn, hint, b, s);
            });
        }

        btn.addEventListener("click", function () {
            if (throwable && throwable.wasDrag()) return;
            setNum(KEY_CLICKED, Date.now());
            btn.remove();
            if (b) b.wrap.remove();
            if (hint) hint.remove();
            showing = false;
            claimPrize();
        });

        img.onload = function () {
            // Attached to <html> so mdBook's wrappers can't break position:fixed,
            // and so the active theme's colors still apply.
            var html = document.documentElement;
            html.appendChild(btn);
            if (b) html.appendChild(b.wrap);
            if (hint) html.appendChild(hint);
            if (b) setNum(KEY_DRAG_SHOWN, 1);
            // Fade in, then stay put until clicked.
            requestAnimationFrame(function () {
                btn.style.opacity = "1";
                if (b) b.wrap.style.opacity = "1";
                if (hint) hint.style.opacity = "1";
            });
        };
        img.onerror = function () { showing = false; };
        img.src = GIFS[Math.floor(Math.random() * GIFS.length)];
    }

    var timer = setInterval(function () {
        if (getNum(KEY_KILLED)) { clearInterval(timer); return; }
        if (showing || document.hidden) return;
        var clicked = getNum(KEY_CLICKED);
        var sinceClick = Date.now() - clicked;
        if (sinceClick < COOLDOWN_MS) return;
        // The first click has happened but the drag version hasn't shown
        // yet, and time's nearly up: show it now instead of rolling, so it
        // lands within 15 minutes of that click.
        var overdue = clicked > 0 && !getNum(KEY_DRAG_SHOWN) && sinceClick >= DRAG_BY_MS;
        if (overdue || Math.random() < CHANCE) show();
    }, CHECK_EVERY_MS);
})();
