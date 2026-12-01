(function () {
    var STORAGE_KEY = "nox-arena-course-progress";
    var THEME_KEY = "nox-arena-course-theme";

    function readStorage(key) {
        try {
            return window.localStorage.getItem(key);
        } catch (error) {
            return null;
        }
    }

    function writeStorage(key, value) {
        try {
            window.localStorage.setItem(key, value);
        } catch (error) {
            return;
        }
    }

    function readProgress() {
        var raw = readStorage(STORAGE_KEY);
        if (!raw) {
            return {};
        }
        try {
            var parsed = JSON.parse(raw);
            return parsed && typeof parsed === "object" ? parsed : {};
        } catch (error) {
            return {};
        }
    }

    function writeProgress(progress) {
        writeStorage(STORAGE_KEY, JSON.stringify(progress));
    }

    var memoryProgress = readProgress();

    function applyTheme(theme) {
        if (theme === "light" || theme === "dark") {
            document.documentElement.setAttribute("data-theme", theme);
        } else {
            document.documentElement.removeAttribute("data-theme");
        }
    }

    function currentThemeIsDark() {
        var attribute = document.documentElement.getAttribute("data-theme");
        if (attribute) {
            return attribute === "dark";
        }
        return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    }

    var savedTheme = readStorage(THEME_KEY);
    if (savedTheme) {
        applyTheme(savedTheme);
    }

    function paintProgress() {
        var links = document.querySelectorAll("[data-lesson-id]");
        for (var index = 0; index < links.length; index++) {
            var element = links[index];
            var done = memoryProgress[element.getAttribute("data-lesson-id")] === true;
            var tick = element.querySelector(".tick");
            if (tick) {
                tick.textContent = done ? "✓" : "";
            }
            var cardMark = element.querySelector(".st");
            if (cardMark) {
                cardMark.textContent = done ? "✓ done" : "";
            }
        }
        var doneCount = 0;
        var total = 0;
        var ids = document.querySelectorAll(".side [data-lesson-id]");
        for (var i = 0; i < ids.length; i++) {
            total += 1;
            if (memoryProgress[ids[i].getAttribute("data-lesson-id")] === true) {
                doneCount += 1;
            }
        }
        var summary = document.getElementById("progress-summary");
        if (summary) {
            summary.textContent = doneCount + " of " + total + " lessons done";
        }
        var button = document.getElementById("mark-done");
        if (button) {
            var lessonId = button.getAttribute("data-lesson-id");
            var isDone = memoryProgress[lessonId] === true;
            button.textContent = isDone ? "✓ Marked done (click to undo)" : "Mark this lesson done";
            button.classList.toggle("done", isDone);
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        var themeButton = document.getElementById("theme-toggle");
        if (themeButton) {
            themeButton.addEventListener("click", function () {
                var next = currentThemeIsDark() ? "light" : "dark";
                applyTheme(next);
                writeStorage(THEME_KEY, next);
            });
        }

        var markButton = document.getElementById("mark-done");
        if (markButton) {
            markButton.addEventListener("click", function () {
                var lessonId = markButton.getAttribute("data-lesson-id");
                memoryProgress[lessonId] = memoryProgress[lessonId] === true ? false : true;
                writeProgress(memoryProgress);
                paintProgress();
            });
        }

        var resetButton = document.getElementById("reset-progress");
        if (resetButton) {
            resetButton.addEventListener("click", function () {
                memoryProgress = {};
                writeProgress(memoryProgress);
                paintProgress();
            });
        }

        paintProgress();

        var boxes = document.querySelectorAll(".codebox");
        for (var boxIndex = 0; boxIndex < boxes.length; boxIndex++) {
            wireCodeBox(boxes[boxIndex]);
        }
    });

    function wireCodeBox(box) {
        var notes = box.querySelectorAll(".notes li");
        for (var noteIndex = 0; noteIndex < notes.length; noteIndex++) {
            wireNote(box, notes[noteIndex]);
        }
        var panel = box.querySelector(".explain");
        if (!panel) {
            return;
        }
        var hint = panel.querySelector(".hint");
        var body = panel.querySelector(".body");
        var shown = null;

        function showNote(key) {
            if (key === shown) {
                return;
            }
            shown = key;
            var source = box.querySelector('.notes li[data-k="' + key + '"]');
            if (!source) {
                return;
            }
            var range = source.querySelector(".rng");
            body.innerHTML = '<div class="head"><span class="num">' + key + "</span><span>" + (range ? range.textContent : "") + "</span></div>" + source.innerHTML;
            hint.style.display = "none";
            var previous = box.querySelectorAll(".cl.hl");
            for (var previousIndex = 0; previousIndex < previous.length; previousIndex++) {
                previous[previousIndex].classList.remove("hl");
            }
            var lines = box.querySelectorAll('.cl[data-note="' + key + '"]');
            for (var lineIndex = 0; lineIndex < lines.length; lineIndex++) {
                lines[lineIndex].classList.add("hl");
            }
            panel.scrollTop = 0;
        }

        var covered = box.querySelectorAll(".cl[data-note]");
        for (var coveredIndex = 0; coveredIndex < covered.length; coveredIndex++) {
            (function (line) {
                var key = line.getAttribute("data-note");
                line.setAttribute("tabindex", "0");
                line.addEventListener("mouseenter", function () {
                    showNote(key);
                });
                line.addEventListener("focus", function () {
                    showNote(key);
                });
                line.addEventListener("click", function () {
                    showNote(key);
                });
            })(covered[coveredIndex]);
        }
        var first = box.querySelector(".cl[data-note]");
        if (first) {
            showNote(first.getAttribute("data-note"));
        }
    }

    function wireNote(box, note) {
        var key = note.getAttribute("data-k");

        function setHighlight(on) {
            var lines = box.querySelectorAll('.cl[data-note="' + key + '"]');
            for (var lineIndex = 0; lineIndex < lines.length; lineIndex++) {
                lines[lineIndex].classList.toggle("hl", on);
            }
            note.classList.toggle("on", on);
            if (on && lines.length > 0) {
                var pre = box.querySelector("pre");
                var line = lines[0];
                var top = line.offsetTop;
                if (pre && (top < pre.scrollTop || top > pre.scrollTop + pre.clientHeight)) {
                    pre.scrollTop = Math.max(0, top - 40);
                }
            }
        }

        note.addEventListener("mouseenter", function () {
            setHighlight(true);
        });
        note.addEventListener("mouseleave", function () {
            setHighlight(false);
        });
        note.addEventListener("click", function () {
            var already = note.classList.contains("pinned");
            var pinned = box.querySelectorAll(".notes li.pinned");
            for (var pinIndex = 0; pinIndex < pinned.length; pinIndex++) {
                pinned[pinIndex].classList.remove("pinned");
            }
            var allLines = box.querySelectorAll(".cl.hl");
            for (var allIndex = 0; allIndex < allLines.length; allIndex++) {
                allLines[allIndex].classList.remove("hl");
            }
            if (!already) {
                note.classList.add("pinned");
                setHighlight(true);
            }
        });
        note.addEventListener("mouseleave", function () {
            if (note.classList.contains("pinned")) {
                setHighlight(true);
            }
        });
    }

    window.NoxCourse = {
        el: function (tag, attributes, children) {
            var element = document.createElement(tag);
            if (attributes) {
                for (var name in attributes) {
                    if (name === "text") {
                        element.textContent = attributes[name];
                    } else if (name === "html") {
                        element.innerHTML = attributes[name];
                    } else if (name.indexOf("on") === 0) {
                        element.addEventListener(name.slice(2), attributes[name]);
                    } else {
                        element.setAttribute(name, attributes[name]);
                    }
                }
            }
            if (children) {
                for (var childIndex = 0; childIndex < children.length; childIndex++) {
                    element.appendChild(children[childIndex]);
                }
            }
            return element;
        },
        escapeHtml: function (text) {
            return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        },
        slider: function (container, config) {
            var wrapper = document.createElement("label");
            var title = document.createElement("span");
            var value = document.createElement("span");
            value.className = "val";
            title.textContent = config.label + " ";
            title.appendChild(value);
            var input = document.createElement("input");
            input.type = "range";
            input.min = config.min;
            input.max = config.max;
            input.step = config.step;
            input.value = config.value;
            function update() {
                var number = parseFloat(input.value);
                value.textContent = config.format ? config.format(number) : String(number);
                config.onChange(number);
            }
            input.addEventListener("input", update);
            wrapper.appendChild(title);
            wrapper.appendChild(input);
            container.appendChild(wrapper);
            update();
            return {
                input: input,
                set: function (number) {
                    input.value = number;
                    update();
                }
            };
        },
        isDark: currentThemeIsDark,
        color: function (name) {
            return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        }
    };
})();
