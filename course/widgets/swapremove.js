(function () {
    var controls = document.getElementById("swap-controls");
    var diagram = document.getElementById("swap-diagram");
    var readout = document.getElementById("swap-readout");
    if (!controls || !diagram) {
        return;
    }
    var tools = window.NoxCourse;
    var initial = [["a", 3], ["b", 0], ["c", 3], ["d", 3], ["e", 0]];
    var list;
    var index;
    var message;
    var advanceAfterRemoval = false;

    function reset() {
        list = initial.map(function (pair) { return { name: pair[0], health: pair[1] }; });
        index = 0;
        message = "index = 0. Press Step.";
        draw();
    }

    var select = document.createElement("select");
    [["Right: do not advance after a removal", false], ["Wrong: always advance", true]].forEach(function (pair) {
        var option = document.createElement("option");
        option.value = String(pair[1]);
        option.textContent = pair[0];
        select.appendChild(option);
    });
    select.addEventListener("change", function () {
        advanceAfterRemoval = select.value === "true";
        reset();
    });
    controls.appendChild(select);
    var step = document.createElement("button");
    step.type = "button";
    step.className = "btn primary";
    step.textContent = "Step";
    step.addEventListener("click", function () {
        if (index >= list.length) {
            message = "Loop ended: index " + index + " is not below length " + list.length + ".";
            draw();
            return;
        }
        var item = list[index];
        if (item.health <= 0) {
            var last = list.pop();
            if (index < list.length) {
                list[index] = last;
            }
            message = "index " + index + ": " + item.name + " is dead -> swapRemove(" + index + "): the last element (" + last.name + ") fills the gap.";
            if (advanceAfterRemoval) {
                index += 1;
                message += " The loop advanced, so " + (list[index - 1] ? list[index - 1].name : "nothing") + " was never checked.";
            }
        } else {
            message = "index " + index + ": " + item.name + " is alive -> index += 1.";
            index += 1;
        }
        draw();
    });
    controls.appendChild(step);
    var restart = document.createElement("button");
    restart.type = "button";
    restart.className = "btn";
    restart.textContent = "Reset";
    restart.addEventListener("click", reset);
    controls.appendChild(restart);

    function draw() {
        var html = "";
        list.forEach(function (item, position) {
            var x = 20 + position * 80;
            var fill = item.health > 0 ? tools.color("--good") : "#444";
            var stroke = position === index ? tools.color("--accent") : tools.color("--border");
            html += '<rect x="' + x + '" y="30" width="64" height="48" rx="6" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (position === index ? 4 : 1) + '"/>';
            html += '<text x="' + (x + 32) + '" y="60" text-anchor="middle" font-size="18" fill="#fff" font-family="monospace">' + item.name + "(" + item.health + ")</text>";
            html += '<text x="' + (x + 32) + '" y="100" text-anchor="middle" font-size="12" fill="' + tools.color("--muted") + '" font-family="monospace">[' + position + "]</text>";
        });
        diagram.innerHTML = html;
        var dead = list.filter(function (item) { return item.health <= 0; }).map(function (item) { return item.name; });
        readout.textContent = message + (index >= list.length ? "\nStill dead in the list: " + (dead.length ? dead.join(", ") : "none") : "");
    }
    reset();
})();
