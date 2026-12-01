(function () {
    var controls = document.getElementById("depth-controls");
    var canvas = document.getElementById("depth-canvas");
    var readout = document.getElementById("depth-readout");
    if (!controls || !canvas) {
        return;
    }
    var context = canvas.getContext("2d");
    var width = 180;
    var height = 120;
    canvas.width = width;
    canvas.height = height;
    var boxes = [
        { name: "far (red)", left: 20, top: 20, size: 70, depth: 0.9, color: [220, 70, 70] },
        { name: "middle (green)", left: 55, top: 40, size: 70, depth: 0.5, color: [70, 190, 90] },
        { name: "near (blue)", left: 90, top: 25, size: 70, depth: 0.2, color: [70, 110, 220] }
    ];
    var orders = {
        "far first": [0, 1, 2],
        "near first": [2, 1, 0],
        "middle first": [1, 0, 2]
    };
    var state = { depthTest: true, order: "far first" };

    var select = document.createElement("select");
    Object.keys(orders).forEach(function (name) {
        var option = document.createElement("option");
        option.value = name;
        option.textContent = "Draw order: " + name;
        select.appendChild(option);
    });
    select.addEventListener("change", function () {
        state.order = select.value;
        draw();
    });
    controls.appendChild(select);

    var label = document.createElement("label");
    label.style.flexDirection = "row";
    label.style.alignItems = "center";
    label.style.gap = "6px";
    var box = document.createElement("input");
    box.type = "checkbox";
    box.checked = true;
    box.addEventListener("change", function () {
        state.depthTest = box.checked;
        draw();
    });
    label.appendChild(box);
    label.appendChild(document.createTextNode("Depth test (LESS_OR_EQUAL)"));
    controls.appendChild(label);

    function draw() {
        var image = context.createImageData(width, height);
        var depthBuffer = new Float32Array(width * height).fill(1);
        for (var pixel = 0; pixel < width * height; pixel++) {
            image.data[pixel * 4] = 30;
            image.data[pixel * 4 + 1] = 30;
            image.data[pixel * 4 + 2] = 38;
            image.data[pixel * 4 + 3] = 255;
        }
        orders[state.order].forEach(function (index) {
            var item = boxes[index];
            for (var y = item.top; y < item.top + item.size; y++) {
                for (var x = item.left; x < item.left + item.size; x++) {
                    var offset = y * width + x;
                    if (state.depthTest && item.depth > depthBuffer[offset]) {
                        continue;
                    }
                    depthBuffer[offset] = item.depth;
                    image.data[offset * 4] = item.color[0];
                    image.data[offset * 4 + 1] = item.color[1];
                    image.data[offset * 4 + 2] = item.color[2];
                }
            }
        });
        context.putImageData(image, 0, 0);
        var names = orders[state.order].map(function (index) { return boxes[index].name; });
        readout.textContent = "Sent in this order: " + names.join(", then ") + "\n" +
            (state.depthTest
                ? "A pixel is kept only if its depth is less than or equal to what is stored there, so the nearest wins whatever the order."
                : "With no depth test the last one sent covers the others, which is wrong here unless it is sent far first.");
    }
    draw();
})();
