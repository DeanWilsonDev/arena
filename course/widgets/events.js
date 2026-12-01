(function () {
    var buttonHolder = document.getElementById("event-buttons");
    if (!buttonHolder) {
        return;
    }
    var queueView = document.getElementById("event-queue");
    var stateView = document.getElementById("event-state");
    var logView = document.getElementById("event-log");
    var countBadge = document.getElementById("event-count");

    var basic = buttonHolder.getAttribute("data-mode") === "basic";
    var queue = [];
    var state = { quitRequested: false, paused: false, moveForward: false };
    var frame = 0;

    var choices = [
        { label: "W down", event: { type: "SDL_EVENT_KEY_DOWN", key: "SDLK_W", repeat: false } },
        { label: "W up", event: { type: "SDL_EVENT_KEY_UP", key: "SDLK_W", repeat: false } },
        { label: "P down", event: { type: "SDL_EVENT_KEY_DOWN", key: "SDLK_P", repeat: false } },
        { label: "P down (key repeat)", event: { type: "SDL_EVENT_KEY_DOWN", key: "SDLK_P", repeat: true } },
        { label: "Escape down", event: { type: "SDL_EVENT_KEY_DOWN", key: "SDLK_ESCAPE", repeat: false } },
        { label: "Window close", event: { type: "SDL_EVENT_QUIT", key: null, repeat: false } }
    ];

    if (basic) {
        choices = choices.filter(function (choice) {
            return choice.label === "W down" || choice.label === "Escape down" || choice.label === "Window close";
        });
    }

    function describe(event) {
        return event.type + (event.key ? " " + event.key : "") + (event.repeat ? " (repeat)" : "");
    }

    function handle(event) {
        if (event.type === "SDL_EVENT_QUIT") {
            state.quitRequested = true;
            return "quitRequested = true";
        }
        if (event.type === "SDL_EVENT_KEY_DOWN") {
            if (event.key === "SDLK_W" && !basic) {
                state.moveForward = true;
                return "held.moveForward = true";
            }
            if (event.key === "SDLK_ESCAPE") {
                state.quitRequested = true;
                return "quitRequested = true";
            }
            if (event.key === "SDLK_P") {
                if (!event.repeat) {
                    state.paused = !state.paused;
                    return "paused = " + state.paused;
                }
                return "repeat, ignored";
            }
            return "no arm matches: the _ arm does nothing";
        }
        if (event.type === "SDL_EVENT_KEY_UP" && event.key === "SDLK_W") {
            state.moveForward = false;
            return "held.moveForward = false";
        }
        return "no arm matches";
    }

    function paint() {
        queueView.textContent = queue.length === 0 ? "(empty: SDL_PollEvent would return false)" : queue.map(function (event, index) {
            return (index + 1) + ". " + describe(event);
        }).join("\n");
        countBadge.textContent = queue.length + " waiting";
        stateView.textContent = basic ? "quitRequested: " + state.quitRequested : "quitRequested: " + state.quitRequested + "\npaused:        " + state.paused + "\nheld.moveForward: " + state.moveForward;
    }

    function runFrame() {
        frame += 1;
        var lines = ["Frame " + frame + (state.quitRequested ? " (loop already stopped: Run would not get here)" : "") + ": while SDL_PollEvent(event):"];
        if (queue.length === 0) {
            lines.push("  PollEvent returns false at once, nothing to do");
        }
        while (queue.length > 0) {
            var event = queue.shift();
            lines.push("  PollEvent returns true: " + describe(event) + "  ->  " + handle(event));
        }
        lines.push("  PollEvent returns false: HandleEvents returns");
        if (state.quitRequested) {
            lines.push("while !state.quitRequested is now false: the loop ends, Shutdown runs.");
        }
        logView.textContent = lines.join("\n");
        paint();
    }

    choices.forEach(function (choice) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "btn";
        button.textContent = choice.label;
        button.addEventListener("click", function () {
            queue.push({ type: choice.event.type, key: choice.event.key, repeat: choice.event.repeat });
            paint();
        });
        buttonHolder.appendChild(button);
    });
    var run = document.createElement("button");
    run.type = "button";
    run.className = "btn primary";
    run.textContent = "Run one frame";
    run.addEventListener("click", runFrame);
    buttonHolder.appendChild(run);
    var reset = document.createElement("button");
    reset.type = "button";
    reset.className = "btn";
    reset.textContent = "Reset";
    reset.addEventListener("click", function () {
        queue = [];
        state = { quitRequested: false, paused: false, moveForward: false };
        frame = 0;
        logView.textContent = "";
        paint();
    });
    buttonHolder.appendChild(reset);
    logView.textContent = "Push some events, then run a frame.";
    paint();
})();
