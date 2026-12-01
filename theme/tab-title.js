// Tab title that misses you.
// When the student switches to another tab, this tab's title changes to a
// random message. When they come back it says "welcome back" for a moment,
// then goes back to the real page title.
(function () {
    // Only run on the week 10 page, alongside the skeleton.
    if (!/\/week10\/(index\.html)?$/.test(location.pathname)) return;
    
    var WELCOME_MS = 1500;
    var MESSAGES = [
        "Segmentation fault (core dumped)",
        "come back, the lab isn't done 😢",
        "free(me) 🥺",
        "zsh: killed     student",
        "while (1) { miss_you(); }",
        "404: student not found",
        "your pointer is dangling 👀",
        "return 0; // ...or are you?",
        "SIGCHLD: the child left 😭",
        "*(you) == NULL"
    ];

    var real = document.title;
    var changed = false;  // true while the title is one of ours
    var lastPick = -1;
    var timer = 0;

    function pick() {
        var i;
        do { i = Math.floor(Math.random() * MESSAGES.length); } while (i === lastPick && MESSAGES.length > 1);
        lastPick = i;
        return MESSAGES[i];
    }

    document.addEventListener("visibilitychange", function () {
        clearTimeout(timer);
        if (document.hidden) {
            // Only remember the title if it is the real one, not "welcome
            // back" from leaving again right after coming back.
            if (!changed) real = document.title;
            document.title = pick();
            changed = true;
        } else {
            document.title = "welcome back 👋";
            timer = setTimeout(function () {
                document.title = real;
                changed = false;
            }, WELCOME_MS);
        }
    });
})();
