(function () {
    var canvas = document.getElementById("collide-canvas");
    var controls = document.getElementById("collide-controls");
    var readout = document.getElementById("collide-readout");
    if (!canvas) {
        return;
    }
    var tools = window.NoxCourse;
    var context = canvas.getContext("2d");
    var scale = 40;
    var first = { x: 0, z: 0, radius: 0.5 };
    var second = { x: 1.5, z: 0.6, radius: 0.5 };
    var dragging = false;

    tools.slider(controls, { label: "Player radius", min: 0.2, max: 1.5, step: 0.05, value: 0.5, format: function (value) { return value.toFixed(2); }, onChange: function (value) { first.radius = value; draw(); } });
    tools.slider(controls, { label: "Enemy radius", min: 0.2, max: 1.5, step: 0.05, value: 0.5, format: function (value) { return value.toFixed(2); }, onChange: function (value) { second.radius = value; draw(); } });

    function position(event) {
        var rect = canvas.getBoundingClientRect();
        var pixelX = (event.clientX - rect.left) * canvas.width / rect.width;
        var pixelY = (event.clientY - rect.top) * canvas.height / rect.height;
        return { x: (pixelX - canvas.width / 2) / scale, z: (pixelY - canvas.height / 2) / scale };
    }
    canvas.addEventListener("pointerdown", function (event) {
        dragging = true;
        canvas.setPointerCapture(event.pointerId);
        var point = position(event);
        second.x = point.x;
        second.z = point.z;
        draw();
    });
    canvas.addEventListener("pointermove", function (event) {
        if (dragging) {
            var point = position(event);
            second.x = point.x;
            second.z = point.z;
            draw();
        }
    });
    canvas.addEventListener("pointerup", function () { dragging = false; });

    function circle(item, color) {
        context.beginPath();
        context.arc(canvas.width / 2 + item.x * scale, canvas.height / 2 + item.z * scale, item.radius * scale, 0, 6.2832);
        context.fillStyle = color;
        context.globalAlpha = 0.7;
        context.fill();
        context.globalAlpha = 1;
    }
    function draw() {
        context.clearRect(0, 0, canvas.width, canvas.height);
        var offsetX = first.x - second.x;
        var offsetZ = first.z - second.z;
        var reach = first.radius + second.radius;
        var squaredDistance = offsetX * offsetX + offsetZ * offsetZ;
        var overlap = squaredDistance <= reach * reach;
        circle(first, tools.color("--good"));
        circle(second, tools.color("--bad"));
        context.strokeStyle = overlap ? tools.color("--bad") : tools.color("--muted");
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(canvas.width / 2 + first.x * scale, canvas.height / 2 + first.z * scale);
        context.lineTo(canvas.width / 2 + second.x * scale, canvas.height / 2 + second.z * scale);
        context.stroke();
        readout.textContent = "offset = (" + offsetX.toFixed(2) + ", " + offsetZ.toFixed(2) + ")\n" +
            "offset.x*offset.x + offset.z*offset.z = " + squaredDistance.toFixed(3) + "\n" +
            "reach*reach = (" + first.radius.toFixed(2) + " + " + second.radius.toFixed(2) + ")^2 = " + (reach * reach).toFixed(3) + "\n" +
            "CirclesOverlap -> " + overlap;
    }
    draw();
})();
