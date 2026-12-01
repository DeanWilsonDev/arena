(function () {
    var holder = document.getElementById("diagnostic-decoder");
    var data = window.DIAGNOSTIC_DATA;
    if (!holder || !data) {
        return;
    }
    var buttons = document.createElement("div");
    buttons.className = "controls";
    var output = document.createElement("div");
    holder.appendChild(buttons);
    holder.appendChild(output);

    function block(text, className) {
        var pre = document.createElement("pre");
        pre.className = className;
        pre.textContent = text;
        return pre;
    }
    function heading(text) {
        var div = document.createElement("div");
        div.style.fontWeight = "700";
        div.style.marginTop = "10px";
        div.textContent = text;
        return div;
    }
    function show(entry, button) {
        Array.prototype.forEach.call(buttons.children, function (other) { other.classList.remove("primary"); });
        button.classList.add("primary");
        output.textContent = "";
        output.appendChild(heading(entry.code + ": " + entry.title));
        output.appendChild(heading("The program"));
        output.appendChild(block(entry.program, "readout"));
        output.appendChild(heading("What nox check printed"));
        var diagnostic = block(entry.diagnostic, "readout");
        diagnostic.style.background = "var(--bad-soft)";
        output.appendChild(diagnostic);
        output.appendChild(heading("What it means"));
        var meaning = document.createElement("p");
        meaning.textContent = entry.meaning;
        output.appendChild(meaning);
        output.appendChild(heading("The fix"));
        var fix = document.createElement("p");
        fix.textContent = entry.fix;
        output.appendChild(fix);
    }
    data.forEach(function (entry, index) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "btn";
        button.textContent = entry.code;
        button.title = entry.title;
        button.addEventListener("click", function () { show(entry, button); });
        buttons.appendChild(button);
        if (index === 0) {
            show(entry, button);
        }
    });
})();
