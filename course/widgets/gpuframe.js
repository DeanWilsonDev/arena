(function () {
    var controls = document.getElementById("gpu-controls");
    var readout = document.getElementById("gpu-readout");
    var diagram = document.getElementById("gpu-diagram");
    if (!controls || !readout || !diagram) {
        return;
    }
    var tools = window.NoxCourse;
    var steps = [
        { call: "SDL_AcquireGPUCommandBuffer", note: "A new, empty command buffer. Nothing runs on the GPU yet.", record: "", image: "none" },
        { call: "SDL_WaitAndAcquireGPUSwapchainTexture", note: "Waits until the window has a free image, then lends it to you. It may be null (minimised): then cancel and skip the frame.", record: "", image: "got" },
        { call: "EnsureDepthTexture", note: "A depth image of the same size exists, rebuilt only if the window size changed.", record: "", image: "depth" },
        { call: "SDL_BeginGPURenderPass", note: "Open the pass: colour and depth are both cleared.", record: "begin pass (clear colour, clear depth)", image: "cleared" },
        { call: "SDL_BindGPUGraphicsPipeline", note: "Choose shaders, vertex layout and depth test.", record: "bind pipeline", image: "cleared" },
        { call: "SDL_BindGPUVertexBuffers", note: "Attach the cube vertex buffer to slot 0.", record: "bind vertex buffer", image: "cleared" },
        { call: "DrawBox (floor)", note: "Push 128 bytes of matrices, then draw 36 vertices from firstVertex 0.", record: "push uniforms; draw 36 from 0", image: "floor" },
        { call: "DrawBox (player)", note: "Push the player's matrices, draw 36 vertices from firstVertex 36.", record: "push uniforms; draw 36 from 36", image: "player" },
        { call: "SDL_EndGPURenderPass", note: "Close the pass. Still nothing has been drawn: it is all recorded.", record: "end pass", image: "player" },
        { call: "SDL_SubmitGPUCommandBuffer", note: "Now the GPU runs the list and presents the image.", record: "submit", image: "shown" }
    ];
    var basic = controls.getAttribute("data-mode") === "basic";
    if (basic) {
        steps = [
            { call: "SDL_AcquireGPUCommandBuffer", note: "A new, empty command buffer. Nothing runs on the GPU yet.", record: "", image: "none" },
            { call: "SDL_WaitAndAcquireGPUSwapchainTexture", note: "Waits until the window has a free image, then lends it to you. It may be null (minimised): then cancel and skip the frame.", record: "", image: "got" },
            { call: "SDL_BeginGPURenderPass", note: "Open the pass. Its colour target is the window's image, cleared to the colour you chose.", record: "begin pass (clear colour)", image: "cleared" },
            { call: "SDL_EndGPURenderPass", note: "Close the pass. There is nothing to draw yet, so the pass only clears.", record: "end pass", image: "cleared" },
            { call: "SDL_SubmitGPUCommandBuffer", note: "Now the GPU runs the list and presents the image.", record: "submit", image: "shown" }
        ];
    }
    var position = 0;

    var next = document.createElement("button");
    next.type = "button";
    next.className = "btn primary";
    next.textContent = "Next";
    var back = document.createElement("button");
    back.type = "button";
    back.className = "btn";
    back.textContent = "Back";
    var restart = document.createElement("button");
    restart.type = "button";
    restart.className = "btn";
    restart.textContent = "Restart";
    controls.appendChild(back);
    controls.appendChild(next);
    controls.appendChild(restart);

    function box(x, y, width, height, label, fill, textColor) {
        return '<rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" rx="6" fill="' + fill + '" stroke="' + tools.color("--border") + '"/>' +
            '<text x="' + (x + 8) + '" y="' + (y + 18) + '" fill="' + textColor + '" font-size="12" font-family="sans-serif">' + tools.escapeHtml(label) + "</text>";
    }

    function draw() {
        var text = tools.color("--text");
        var muted = tools.color("--muted");
        var panel = tools.color("--panel") || "transparent";
        var accent = tools.color("--accent");
        var recorded = [];
        for (var index = 0; index <= position; index++) {
            if (steps[index].record) {
                recorded.push(steps[index].record);
            }
        }
        var html = box(10, 10, 360, 150, "Command buffer (recorded so far)", panel, muted);
        recorded.slice(-6).forEach(function (line, row) {
            html += '<text x="22" y="' + (44 + row * 18) + '" fill="' + text + '" font-size="12" font-family="monospace">' + (recorded.length - Math.min(6, recorded.length) + row + 1) + ". " + tools.escapeHtml(line) + "</text>";
        });
        var image = steps[position].image;
        var stage = ["none", "got", "depth", "cleared", "floor", "player", "shown"].indexOf(image);
        html += box(390, 10, 170, 150, "Colour image", panel, muted);
        var colourFill = stage < 1 ? "none" : stage < 3 ? "#888" : "#222a3a";
        if (stage >= 1) {
            html += '<rect x="402" y="40" width="146" height="100" fill="' + colourFill + '" stroke="' + tools.color("--border") + '"/>';
        }
        if (!basic && stage >= 4) {
            html += '<rect x="410" y="100" width="130" height="30" fill="#59596a"/>';
        }
        if (!basic && stage >= 5) {
            html += '<rect x="460" y="76" width="26" height="26" fill="' + accent + '"/>';
        }
        if (!basic) {
            html += box(580, 10, 170, 150, "Depth image", panel, muted);
        }
        if (!basic && stage >= 2) {
            html += '<rect x="592" y="40" width="146" height="100" fill="' + (stage >= 3 ? "#ffffff" : "#888") + '" stroke="' + tools.color("--border") + '"/>';
            html += '<text x="600" y="150" fill="' + muted + '" font-size="11" font-family="sans-serif">' + (stage >= 3 ? "cleared to 1.0" : "exists") + "</text>";
        }
        diagram.innerHTML = html;
        var step = steps[position];
        readout.textContent = "Step " + (position + 1) + " of " + steps.length + ": " + step.call + "\n" + step.note;
        back.disabled = position === 0;
        next.disabled = position === steps.length - 1;
    }

    next.addEventListener("click", function () {
        position = Math.min(position + 1, steps.length - 1);
        draw();
    });
    back.addEventListener("click", function () {
        position = Math.max(position - 1, 0);
        draw();
    });
    restart.addEventListener("click", function () {
        position = 0;
        draw();
    });
    draw();
})();
