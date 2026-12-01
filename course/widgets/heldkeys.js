(function () {
    var canvas = document.getElementById("held-canvas");
    var controls = document.getElementById("held-controls");
    var buttonHolder = document.getElementById("held-buttons");
    var readout = document.getElementById("held-readout");
    if (!canvas) {
        return;
    }
    var tools = window.NoxCourse;
    var context = canvas.getContext("2d");
    var held = { moveLeft: false, moveRight: false, moveForward: false, moveBackward: false };
    var keyMap = { a: "moveLeft", d: "moveRight", w: "moveForward", s: "moveBackward" };
    var normalise = true;
    var player = { x: 0, z: 0 };
    var log = [];
    var distance = 0;
    var seconds = 0;
    var lastTime = null;
    var half = 8;
    var speed = 7;

    var checkLabel = document.createElement("label");
    checkLabel.style.flexDirection = "row";
    checkLabel.style.alignItems = "center";
    checkLabel.style.gap = "6px";
    var check = document.createElement("input");
    check.type = "checkbox";
    check.checked = true;
    check.addEventListener("change", function () { normalise = check.checked; });
    checkLabel.appendChild(check);
    checkLabel.appendChild(document.createTextNode("normalized()"));
    controls.appendChild(checkLabel);
    var reset = document.createElement("button");
    reset.type = "button";
    reset.className = "btn";
    reset.textContent = "Reset";
    reset.addEventListener("click", function () {
        player.x = 0;
        player.z = 0;
        log = [];
        distance = 0;
        seconds = 0;
    });
    controls.appendChild(reset);

    function note(text) {
        log.unshift(text);
        log = log.slice(0, 6);
    }
    function setHeld(field, isDown, source) {
        held[field] = isDown;
        note((isDown ? "KEY_DOWN " : "KEY_UP   ") + source + " -> " + field + " = " + isDown);
    }
    canvas.addEventListener("click", function () { canvas.focus(); });
    canvas.addEventListener("keydown", function (event) {
        var field = keyMap[event.key.toLowerCase()];
        if (!field) {
            return;
        }
        event.preventDefault();
        if (event.repeat) {
            note("KEY_DOWN (repeat) " + event.key.toUpperCase() + " -> flag already true, nothing changes");
            return;
        }
        setHeld(field, true, event.key.toUpperCase());
    });
    canvas.addEventListener("keyup", function (event) {
        var field = keyMap[event.key.toLowerCase()];
        if (field) {
            event.preventDefault();
            setHeld(field, false, event.key.toUpperCase());
        }
    });
    canvas.addEventListener("blur", function () {
        Object.keys(held).forEach(function (field) { held[field] = false; });
        note("window lost focus: flags cleared (the course code does not do this yet)");
    });
    [["W", "moveForward"], ["A", "moveLeft"], ["S", "moveBackward"], ["D", "moveRight"]].forEach(function (pair) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "btn";
        button.textContent = "hold " + pair[0];
        function press() { if (!held[pair[1]]) { setHeld(pair[1], true, pair[0]); } }
        function release() { if (held[pair[1]]) { setHeld(pair[1], false, pair[0]); } }
        button.addEventListener("pointerdown", press);
        button.addEventListener("pointerup", release);
        button.addEventListener("pointerleave", release);
        buttonHolder.appendChild(button);
    });

    function tick(now) {
        if (lastTime === null) {
            lastTime = now;
        }
        var elapsed = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;
        var horizontal = (held.moveRight ? 1 : 0) - (held.moveLeft ? 1 : 0);
        var depth = (held.moveBackward ? 1 : 0) - (held.moveForward ? 1 : 0);
        var length = Math.sqrt(horizontal * horizontal + depth * depth);
        var directionX = horizontal;
        var directionZ = depth;
        if (normalise && length > 0) {
            directionX /= length;
            directionZ /= length;
        }
        var limit = half - 0.5;
        var before = { x: player.x, z: player.z };
        player.x = Math.max(-limit, Math.min(limit, player.x + directionX * speed * elapsed));
        player.z = Math.max(-limit, Math.min(limit, player.z + directionZ * speed * elapsed));
        if (length > 0) {
            seconds += elapsed;
            distance += Math.hypot(player.x - before.x, player.z - before.z);
        }
        draw(horizontal, depth);
        window.requestAnimationFrame(tick);
    }

    function draw(horizontal, depth) {
        var width = canvas.width;
        var height = canvas.height;
        context.clearRect(0, 0, width, height);
        var scale = 15;
        var centreX = 140;
        var centreY = height / 2;
        context.strokeStyle = tools.color("--border");
        context.lineWidth = 2;
        context.strokeRect(centreX - half * scale, centreY - half * scale, half * 2 * scale, half * 2 * scale);
        context.fillStyle = tools.color("--good");
        context.fillRect(centreX + player.x * scale - 7, centreY + player.z * scale - 7, 14, 14);
        context.fillStyle = tools.color("--text");
        context.font = "13px monospace";
        var lines = ["HeldKeys {", "  moveLeft:     " + held.moveLeft, "  moveRight:    " + held.moveRight, "  moveForward:  " + held.moveForward, "  moveBackward: " + held.moveBackward, "}", "", "direction = (" + horizontal + ", " + depth + ")"];
        lines.forEach(function (line, row) { context.fillText(line, 290, 28 + row * 18); });
        context.fillStyle = tools.color("--muted");
        context.fillText("click here, then hold W A S D", centreX - half * scale, height - 6);
        readout.textContent = "Recent events:\n" + (log.length ? log.join("\n") : "(none yet)") + "\n\nMeasured while moving: " + (seconds > 0 ? (distance / seconds).toFixed(2) : "0.00") + " units per second (speed is " + speed + ")";
    }
    window.requestAnimationFrame(tick);
})();
