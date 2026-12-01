(function () {
    var canvas = document.getElementById("spawn-canvas");
    var controls = document.getElementById("spawn-controls");
    var readout = document.getElementById("spawn-readout");
    if (!canvas) {
        return;
    }
    var tools = window.NoxCourse;
    var context = canvas.getContext("2d");
    var settings = { seed: 12345, wave: 1 };
    var mask = (1n << 64n) - 1n;
    var half = 8;

    function makeGenerator(seed) {
        var state = seed === 0n ? 88172645463325252n : seed;
        function nextU32() {
            state ^= (state << 13n) & mask;
            state ^= state >> 7n;
            state ^= (state << 17n) & mask;
            state &= mask;
            return Number(state >> 32n);
        }
        for (var draw = 0; draw < 12; draw++) {
            nextU32();
        }
        return {
            nextU32: nextU32,
            nextBetween: function (low, high) {
                return low + (high - low) * (Math.floor(nextU32() / 256) / 16777216);
            }
        };
    }
    function edgePosition(side, along) {
        if (side === 0) { return [along, -half]; }
        if (side === 1) { return [along, half]; }
        if (side === 2) { return [-half, along]; }
        return [half, along];
    }

    var seedInput = document.createElement("input");
    seedInput.type = "number";
    seedInput.value = String(settings.seed);
    seedInput.min = "0";
    seedInput.style.width = "130px";
    var seedLabel = document.createElement("label");
    seedLabel.appendChild(document.createTextNode("Seed "));
    seedLabel.appendChild(seedInput);
    seedInput.addEventListener("input", function () {
        var parsed = parseInt(seedInput.value, 10);
        settings.seed = isNaN(parsed) || parsed < 0 ? 0 : parsed;
        draw();
    });
    controls.appendChild(seedLabel);
    tools.slider(controls, { label: "Wave", min: 1, max: 12, step: 1, value: 1, format: function (value) { return String(value); }, onChange: function (value) { settings.wave = value; draw(); } });

    function draw() {
        var generator = makeGenerator(BigInt(settings.seed));
        var count = 2 + settings.wave * 2;
        var speed = Math.min(1.5 + 0.3 * settings.wave, 5);
        var scale = 18;
        var centre = canvas.width / 2;
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.strokeStyle = tools.color("--border");
        context.lineWidth = 2;
        context.strokeRect(centre - half * scale, centre - half * scale + 14, half * 2 * scale, half * 2 * scale);
        var lines = [];
        for (var spawned = 0; spawned < count; spawned++) {
            var side = generator.nextU32() % 4;
            var along = generator.nextBetween(-half, half);
            var point = edgePosition(side, along);
            context.fillStyle = tools.color("--bad");
            context.fillRect(centre + point[0] * scale - 6, centre + 14 + point[1] * scale - 6, 12, 12);
            lines.push("enemy " + (spawned + 1) + ": side " + side + ", along " + along.toFixed(2) + " -> (" + point[0].toFixed(2) + ", " + point[1].toFixed(2) + ")");
        }
        context.fillStyle = tools.color("--good");
        context.fillRect(centre - 6, centre + 14 - 6, 12, 12);
        context.fillStyle = tools.color("--muted");
        context.font = "12px sans-serif";
        context.fillText("green: player at the centre", 8, 14);
        readout.textContent = "wave " + settings.wave + ": " + count + " enemies at speed " + speed.toFixed(1) + " (player speed 7)\n" + lines.join("\n");
    }
    draw();
})();
