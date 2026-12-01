(function () {
    var tools = window.NoxCourse;
    var controls = document.getElementById("time-controls");
    var canvas = document.getElementById("time-canvas");
    var readout = document.getElementById("time-readout");
    if (!controls || !canvas) {
        return;
    }
    var context = canvas.getContext("2d");
    var framesPerSecond = 60;
    var speedPerSecond = 5;
    var stepPerFrameAt60 = 5 / 60;
    var capEnabled = true;
    var trackLength = 20;
    var fixedDistance = 0;
    var timedDistance = 0;
    var accumulator = 0;
    var lastReal = null;
    var stallPending = false;
    var lastElapsed = 1 / 60;
    var lastNote = "";
    var totalSeconds = 0;

    tools.slider(controls, {
        label: "Frame rate",
        min: 10,
        max: 240,
        step: 1,
        value: 60,
        format: function (value) {
            return value + " fps";
        },
        onChange: function (value) {
            framesPerSecond = value;
        }
    });

    var capLabel = document.createElement("label");
    capLabel.style.flexDirection = "row";
    capLabel.style.alignItems = "center";
    capLabel.style.gap = "6px";
    var capBox = document.createElement("input");
    capBox.type = "checkbox";
    capBox.checked = true;
    capBox.addEventListener("change", function () {
        capEnabled = capBox.checked;
    });
    capLabel.appendChild(capBox);
    capLabel.appendChild(document.createTextNode("Cap elapsedSeconds at 0.1"));
    controls.appendChild(capLabel);

    var stall = document.createElement("button");
    stall.type = "button";
    stall.className = "btn";
    stall.textContent = "Stall (next frame takes 1 second)";
    stall.addEventListener("click", function () {
        stallPending = true;
    });
    controls.appendChild(stall);

    var reset = document.createElement("button");
    reset.type = "button";
    reset.className = "btn";
    reset.textContent = "Reset";
    reset.addEventListener("click", function () {
        fixedDistance = 0;
        timedDistance = 0;
        totalSeconds = 0;
        lastNote = "";
    });
    controls.appendChild(reset);

    function frame() {
        var measured = stallPending ? 1.0 : 1 / framesPerSecond;
        if (stallPending) {
            lastNote = "stall: measured " + measured.toFixed(2) + " s, " + (capEnabled ? "capped to 0.10 s" : "used as is, so the square jumped " + (speedPerSecond * measured).toFixed(2) + " units");
            stallPending = false;
        }
        var elapsed = capEnabled ? Math.min(measured, 0.1) : measured;
        lastElapsed = elapsed;
        fixedDistance += stepPerFrameAt60;
        timedDistance += speedPerSecond * elapsed;
    }

    function draw() {
        var width = canvas.width;
        var height = canvas.height;
        context.clearRect(0, 0, width, height);
        var textColor = tools.color("--text");
        var muted = tools.color("--muted");
        var border = tools.color("--border");
        context.font = "13px sans-serif";
        context.fillStyle = muted;
        context.fillText("per-frame step (ignores time)", 10, 22);
        context.fillText("speed * elapsedSeconds", 10, 112);
        var left = 20;
        var right = width - 30;
        [50, 140].forEach(function (y) {
            context.strokeStyle = border;
            context.lineWidth = 2;
            context.beginPath();
            context.moveTo(left, y + 12);
            context.lineTo(right, y + 12);
            context.stroke();
            for (var unit = 0; unit <= trackLength; unit += 5) {
                var x = left + (right - left) * unit / trackLength;
                context.beginPath();
                context.moveTo(x, y + 8);
                context.lineTo(x, y + 16);
                context.stroke();
                context.fillStyle = muted;
                context.fillText(String(unit), x - 4, y + 32);
            }
        });
        function square(distance, y, color) {
            var wrapped = distance % trackLength;
            var x = left + (right - left) * wrapped / trackLength;
            context.fillStyle = color;
            context.fillRect(x - 10, y - 4, 20, 20);
        }
        square(fixedDistance, 50, tools.color("--bad"));
        square(timedDistance, 140, tools.color("--good"));
        context.fillStyle = textColor;
        readout.textContent = "frame rate " + framesPerSecond + " fps, last elapsedSeconds " + lastElapsed.toFixed(4) + "\nper-frame step: speed so far " + (totalSeconds > 0 ? (fixedDistance / totalSeconds).toFixed(2) : "0.00") + " units/s (should be 5.00)\nspeed * elapsedSeconds: " + (totalSeconds > 0 ? (timedDistance / totalSeconds).toFixed(2) : "0.00") + " units/s" + (lastNote ? "\n" + lastNote : "");
    }

    function tick(now) {
        if (lastReal === null) {
            lastReal = now;
        }
        var realDelta = Math.min((now - lastReal) / 1000, 0.25);
        lastReal = now;
        totalSeconds += realDelta;
        accumulator += realDelta;
        var interval = 1 / framesPerSecond;
        var guard = 0;
        while (accumulator >= interval && guard < 500) {
            frame();
            accumulator -= interval;
            guard += 1;
        }
        draw();
        window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
})();
