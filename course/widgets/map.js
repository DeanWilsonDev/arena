(function () {
    var holder = document.getElementById("map-svg-holder");
    var detail = document.getElementById("map-detail");
    if (!holder || !detail) {
        return;
    }
    var steps = [
        {
            name: "HandleEvents",
            job: "1. Read input",
            reads: ["SDL's event queue"],
            writes: ["state"],
            text: "Drains SDL's event queue with SDL_PollEvent until it is empty. A quit event or Escape sets state.quitRequested, P toggles state.paused, and every key down or key up sets or clears a flag in state.held. It does not move anything in the game.",
            code: "ArenaGame:::HandleEvents(state);"
        },
        {
            name: "Advance",
            job: "2. Measure time",
            reads: ["SDL's performance counter", "clock"],
            writes: ["clock"],
            text: "Reads the performance counter, subtracts the reading from last frame and divides by counts per second. The result is elapsedSeconds. The reading is stored back in clock for the next frame. Run then caps it at 0.1 seconds.",
            code: "elapsedSeconds := Math:::min(ArenaGame:::Advance(clock), ArenaGame:::LONGEST_FRAME_SECONDS);"
        },
        {
            name: "Game:::Update",
            job: "3. Update the world",
            reads: ["state.held", "elapsedSeconds"],
            writes: ["game"],
            text: "The whole game: move the player, tick timers, fire, move bullets and enemies, resolve hits, change phase. It never calls SDL, so it can run in a test with no window. It is skipped while paused.",
            code: "Game:::Update(game, state.held, elapsedSeconds);"
        },
        {
            name: "BuildScene",
            job: "4a. List what to draw",
            reads: ["game"],
            writes: ["a new Array of DrawableBox"],
            text: "Turns the game state into a flat list of boxes: the floor, each enemy, each bullet, the player. Each box has a centre, a size and a material (which colour). It only reads game.",
            code: "scene := ArenaGame:::BuildScene(game);"
        },
        {
            name: "DrawFrame",
            job: "4b. Draw it",
            reads: ["scene", "renderer"],
            writes: ["renderer (depth texture on resize)", "the swapchain image"],
            text: "Acquires a command buffer and the window's swapchain image, begins a render pass that clears colour and depth, then for each box pushes its matrices and draws 36 vertices. Ends the pass and submits. Lessons 2 and 5 go through it call by call.",
            code: "drawn := ArenaGame:::DrawFrame(renderer, scene);"
        },
        {
            name: "delete scene",
            job: "5. Clean up the frame",
            reads: [],
            writes: ["frees the scene array"],
            text: "The scene array was allocated this frame, so it is deleted this frame. Nothing is kept between frames except renderer, clock, state and game.",
            code: "delete scene;"
        }
    ];
    var width = 760;
    var boxWidth = 112;
    var boxHeight = 54;
    var gap = (width - 20 - steps.length * boxWidth) / (steps.length - 1);
    var svgNamespace = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNamespace, "svg");
    svg.setAttribute("viewBox", "0 0 " + width + " 190");
    svg.setAttribute("width", "100%");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "One frame: HandleEvents, Advance, Update, BuildScene, DrawFrame, delete scene, then back to the top");
    var groups = [];

    function node(name, attributes, text) {
        var element = document.createElementNS(svgNamespace, name);
        for (var key in attributes) {
            element.setAttribute(key, attributes[key]);
        }
        if (text !== undefined) {
            element.textContent = text;
        }
        return element;
    }

    var defs = node("defs", {});
    var marker = node("marker", { id: "arrow", viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto" });
    marker.appendChild(node("path", { d: "M0,0 L10,5 L0,10 z", fill: "currentColor" }));
    defs.appendChild(marker);
    svg.appendChild(defs);
    svg.style.color = "var(--muted)";

    steps.forEach(function (step, index) {
        var x = 10 + index * (boxWidth + gap);
        var group = node("g", { tabindex: "0", style: "cursor:pointer", role: "button", "aria-label": step.name });
        group.appendChild(node("rect", { x: x, y: 20, width: boxWidth, height: boxHeight, rx: 10, fill: "var(--surface)", stroke: "var(--border)", "stroke-width": 2 }));
        group.appendChild(node("text", { x: x + boxWidth / 2, y: 43, "text-anchor": "middle", fill: "var(--text)", "font-size": 13, "font-weight": 700 }, step.name));
        group.appendChild(node("text", { x: x + boxWidth / 2, y: 62, "text-anchor": "middle", fill: "var(--muted)", "font-size": 11 }, step.job));
        if (index < steps.length - 1) {
            svg.appendChild(node("line", { x1: x + boxWidth + 2, y1: 47, x2: x + boxWidth + gap - 3, y2: 47, stroke: "currentColor", "stroke-width": 2, "marker-end": "url(#arrow)" }));
        }
        group.addEventListener("click", function () {
            select(index);
        });
        group.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                select(index);
            }
        });
        svg.appendChild(group);
        groups.push(group);
    });

    var lastX = 10 + (steps.length - 1) * (boxWidth + gap) + boxWidth / 2;
    var firstX = 10 + boxWidth / 2;
    svg.appendChild(node("path", { d: "M" + lastX + ",76 L" + lastX + ",120 L" + firstX + ",120 L" + firstX + ",80", fill: "none", stroke: "currentColor", "stroke-width": 2, "marker-end": "url(#arrow)" }));
    svg.appendChild(node("text", { x: width / 2, y: 140, "text-anchor": "middle", fill: "var(--muted)", "font-size": 12 }, "while !state.quitRequested: round again, about sixty times a second"));
    var dataY = 165;
    var dataNames = ["renderer", "clock", "state", "game"];
    dataNames.forEach(function (name, index) {
        var x = 130 + index * 150;
        svg.appendChild(node("rect", { x: x, y: dataY - 14, width: 110, height: 24, rx: 12, fill: "var(--accent-soft)", stroke: "var(--accent)" }));
        svg.appendChild(node("text", { x: x + 55, y: dataY + 3, "text-anchor": "middle", fill: "var(--text)", "font-size": 12 }, name));
    });
    holder.appendChild(svg);

    function select(index) {
        groups.forEach(function (group, groupIndex) {
            group.firstChild.setAttribute("stroke", groupIndex === index ? "var(--accent)" : "var(--border)");
            group.firstChild.setAttribute("fill", groupIndex === index ? "var(--accent-soft)" : "var(--surface)");
        });
        var step = steps[index];
        detail.textContent = "";
        var title = document.createElement("strong");
        title.textContent = step.job + ": " + step.name;
        detail.appendChild(title);
        var paragraph = document.createElement("p");
        paragraph.textContent = step.text;
        detail.appendChild(paragraph);
        var code = document.createElement("p");
        var codeElement = document.createElement("code");
        codeElement.textContent = step.code;
        code.appendChild(codeElement);
        detail.appendChild(code);
        var reads = document.createElement("p");
        reads.appendChild(document.createTextNode("Reads: "));
        (step.reads.length ? step.reads : ["nothing"]).forEach(function (name) {
            var badge = document.createElement("span");
            badge.className = "badge";
            badge.textContent = name;
            reads.appendChild(badge);
            reads.appendChild(document.createTextNode(" "));
        });
        detail.appendChild(reads);
        var writes = document.createElement("p");
        writes.appendChild(document.createTextNode("Writes: "));
        step.writes.forEach(function (name) {
            var badge = document.createElement("span");
            badge.className = "badge ok";
            badge.textContent = name;
            writes.appendChild(badge);
            writes.appendChild(document.createTextNode(" "));
        });
        detail.appendChild(writes);
    }

    select(0);
})();
