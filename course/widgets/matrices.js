(function () {
    var controls = document.getElementById("matrix-controls");
    var canvas = document.getElementById("matrix-canvas");
    var readout = document.getElementById("matrix-readout");
    if (!controls || !canvas) {
        return;
    }
    var tools = window.NoxCourse;
    var math = window.NoxMath;
    var context = canvas.getContext("2d");
    var settings = { x: 3, z: -2, spin: 0.4, size: 1, height: 22, fov: 0.8, width: 640, tall: 400, near: 0.1, far: 100, depth: true };
    var cornerIndex = 6;
    var cornerSigns = [];
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { [-1, 1].forEach(function (c) { cornerSigns.push([a * 0.5, b * 0.5, c * 0.5]); }); }); });
    var edges = [];
    for (var first = 0; first < 8; first++) {
        for (var second = first + 1; second < 8; second++) {
            var differences = 0;
            for (var axis = 0; axis < 3; axis++) {
                if (cornerSigns[first][axis] !== cornerSigns[second][axis]) {
                    differences++;
                }
            }
            if (differences === 1) {
                edges.push([first, second]);
            }
        }
    }

    function addSlider(label, key, min, max, step, format) {
        tools.slider(controls, {
            label: label, min: min, max: max, step: step, value: settings[key],
            format: format || function (value) { return String(value); },
            onChange: function (value) { settings[key] = value; draw(); }
        });
    }
    addSlider("Cube x", "x", -8, 8, 0.1, function (value) { return value.toFixed(1); });
    addSlider("Cube z", "z", -8, 8, 0.1, function (value) { return value.toFixed(1); });
    addSlider("Spin (radians)", "spin", 0, 6.28, 0.01, function (value) { return value.toFixed(2); });
    addSlider("Size", "size", 0.2, 4, 0.1, function (value) { return value.toFixed(1); });
    addSlider("Camera height", "height", 6, 40, 0.5, function (value) { return value.toFixed(1); });
    addSlider("Field of view", "fov", 0.3, 1.8, 0.01, function (value) { return value.toFixed(2) + " rad (" + Math.round(value * 57.2958) + "°)"; });
    addSlider("Window width", "width", 240, 700, 10, function (value) { return value + " px"; });
    addSlider("Window height", "tall", 200, 420, 10, function (value) { return value + " px"; });
    addSlider("Far plane", "far", 5, 100, 1, function (value) { return String(value); });

    function viewProjection() {
        var view = math.lookAt([0, settings.height, 0], [0, 0, 0], [0, 0, -1]);
        var projection = math.perspective(settings.fov, settings.width / settings.tall, settings.near, settings.far);
        return { view: view, projection: projection, both: math.multiply(projection, view) };
    }
    function modelMatrix() {
        return math.multiply(math.multiply(math.translation(settings.x, settings.size * 0.5, settings.z), math.rotationY(settings.spin)), math.scale(settings.size, settings.size, settings.size));
    }
    function toScreen(ndc) {
        return [(ndc[0] * 0.5 + 0.5) * settings.width, (1 - (ndc[1] * 0.5 + 0.5)) * settings.tall];
    }
    function format(matrix) {
        var lines = [];
        for (var row = 0; row < 4; row++) {
            var cells = [];
            for (var column = 0; column < 4; column++) {
                cells.push(matrix[column * 4 + row].toFixed(2).padStart(7));
            }
            lines.push(cells.join(" "));
        }
        return lines.join("\n");
    }

    function drawBoxOutline(matrix, color, labelCorner) {
        var projected = cornerSigns.map(function (corner) {
            var clip = math.transformClip(matrix, corner);
            return { clip: clip, ndc: [clip[0] / clip[3], clip[1] / clip[3], clip[2] / clip[3]] };
        });
        context.strokeStyle = color;
        context.lineWidth = 2;
        edges.forEach(function (edge) {
            var a = projected[edge[0]];
            var b = projected[edge[1]];
            if (a.clip[3] <= 0 || b.clip[3] <= 0) {
                return;
            }
            var start = toScreen(a.ndc);
            var end = toScreen(b.ndc);
            context.beginPath();
            context.moveTo(start[0], start[1]);
            context.lineTo(end[0], end[1]);
            context.stroke();
        });
        return projected;
    }

    function draw() {
        canvas.width = settings.width;
        canvas.height = settings.tall;
        canvas.style.maxWidth = "100%";
        context.clearRect(0, 0, canvas.width, canvas.height);
        var camera = viewProjection();
        var floorMatrix = math.multiply(camera.both, math.multiply(math.translation(0, -0.1, 0), math.scale(16, 0.2, 16)));
        drawBoxOutline(floorMatrix, tools.color("--muted"), false);
        var gridColor = tools.color("--border");
        context.strokeStyle = gridColor;
        context.lineWidth = 1;
        for (var line = -8; line <= 8; line += 2) {
            [[[line, 0, -8], [line, 0, 8]], [[-8, 0, line], [8, 0, line]]].forEach(function (pair) {
                var a = math.transformPoint(camera.both, pair[0]);
                var b = math.transformPoint(camera.both, pair[1]);
                var start = toScreen(a);
                var end = toScreen(b);
                context.beginPath();
                context.moveTo(start[0], start[1]);
                context.lineTo(end[0], end[1]);
                context.stroke();
            });
        }
        var model = modelMatrix();
        var projected = drawBoxOutline(math.multiply(camera.both, model), tools.color("--good"), true);
        var chosen = projected[cornerIndex];
        var point = toScreen(chosen.ndc);
        context.fillStyle = tools.color("--accent");
        context.beginPath();
        context.arc(point[0], point[1], 5, 0, 6.2832);
        context.fill();
        context.fillStyle = tools.color("--muted");
        context.font = "12px sans-serif";
        context.fillText("up on screen is world -z; the camera looks straight down", 8, 16);
        var world = math.transformClip(model, cornerSigns[cornerIndex]);
        var cameraSpace = math.transformClip(math.multiply(camera.view, model), cornerSigns[cornerIndex]);
        readout.textContent =
            "Model matrix (translation * rotationY * scale; the translation is in the last column):\n" + format(model) +
            "\n\nOne corner, model space " + cornerSigns[cornerIndex].join(", ") +
            "\n  world space  " + world.slice(0, 3).map(function (value) { return value.toFixed(2); }).join(", ") +
            "\n  camera space " + cameraSpace.slice(0, 3).map(function (value) { return value.toFixed(2); }).join(", ") + "  (the camera looks down its own -z)" +
            "\n  clip space   " + chosen.clip.map(function (value) { return value.toFixed(3); }).join(", ") + "  (x, y, z, w)" +
            "\n  after / w    " + chosen.ndc.map(function (value) { return value.toFixed(3); }).join(", ") + "  (x and y in -1..1, z in 0..1)" +
            "\n  pixel        " + point[0].toFixed(1) + ", " + point[1].toFixed(1) +
            "\n\nAspect ratio = " + settings.width + " / " + settings.tall + " = " + (settings.width / settings.tall).toFixed(3) +
            ". A cube stays square only because the projection divides x by this.";
    }

    var cornerButton = document.createElement("button");
    cornerButton.type = "button";
    cornerButton.className = "btn";
    cornerButton.textContent = "Follow the next corner";
    cornerButton.addEventListener("click", function () {
        cornerIndex = (cornerIndex + 1) % 8;
        draw();
    });
    controls.appendChild(cornerButton);
    draw();
})();
