var escapeGenerics = function (text) { return String(text).replace(/<([A-Z][^<>]*)>/g, "&lt;$1&gt;"); };
(function () {
    var tools = window.NoxCourse;

    var typeExamples = [
        "Enemy",
        "Enemy*",
        "Enemy~*",
        "Enemy*!",
        "Enemy*!?",
        "Array<Enemy>",
        "Array<Enemy>!",
        "Array<Enemy~>",
        "string",
        "string!",
        "raw Sdl:::SDL_GPUDevice~*"
    ];

    function explainType(text) {
        var steps = [];
        var rest = text;
        var isRaw = false;
        if (rest.indexOf("raw ") === 0) {
            isRaw = true;
            rest = rest.slice(4);
            steps.push(["raw", "A C pointer that Nox does not track. You can make or use one only inside unsafe."]);
        }
        var arrayMatch = rest.match(/^Array<(.+?)>(!?)$/);
        if (arrayMatch) {
            var element = arrayMatch[1];
            var mutableElements = element.slice(-1) === "~";
            var elementName = mutableElements ? element.slice(0, -1) : element;
            steps.push(["Array<" + element + ">", "A list of " + elementName + " values."]);
            if (arrayMatch[2] === "!") {
                steps.push(["!", "Owned: this binding holds the heap buffer and must delete it (or move it on). You can push and remove."]);
            } else if (mutableElements) {
                steps.push(["~ inside the brackets", "A view whose elements you may change. You cannot add or remove."]);
            } else {
                steps.push(["(no marker)", "A read-only view of a list someone else owns. Any array lends one."]);
            }
            return steps;
        }
        var stringMatch = rest.match(/^string(!?)$/);
        if (stringMatch) {
            steps.push(["string", "Text, as bytes."]);
            steps.push(stringMatch[1] === "!" ? ["!", "Owned: a heap buffer that must be deleted or moved. Templates and + build these."] : ["(no marker)", "A view of text someone else owns. A string literal is one."]);
            return steps;
        }
        var match = rest.match(/^([A-Za-z0-9_:]+)((?:~\*|\*!\?|\*!|\*\?|\*)?)$/);
        if (!match) {
            return [["?", "Not a type this reader knows."]];
        }
        steps.push([match[1], "The thing itself: a struct, class or number type."]);
        var markers = match[2];
        var descriptions = {
            "*": ["*", "A shared borrow: points at one, owned by someone else. Read through it with ->. Never change it."],
            "~*": ["~*", "A mutable borrow: points at one, owned by someone else, and you may change it through this."],
            "*!": ["*!", "An owner: points at one on the heap, and this binding must delete it or move it on."],
            "*?": ["*?", "A shared borrow that may be null. Check it with if value := maybe { ... } or guard."],
            "*!?": ["*!?", "An owner that may be null. delete on null does nothing."]
        };
        if (markers) {
            steps.push(descriptions[markers]);
        } else if (!isRaw) {
            steps.push(["(no marker)", "A value. Copied when assigned or passed."]);
        }
        return steps;
    }

    var buttons = document.getElementById("type-reader-buttons");
    var output = document.getElementById("type-reader-output");
    if (buttons && output) {
        function show(text) {
            output.textContent = "";
            var heading = document.createElement("div");
            var code = document.createElement("code");
            code.textContent = text;
            heading.appendChild(document.createTextNode("Reading "));
            heading.appendChild(code);
            heading.appendChild(document.createTextNode(" left to right:"));
            output.appendChild(heading);
            var list = document.createElement("ol");
            explainType(text).forEach(function (step) {
                var item = document.createElement("li");
                var strong = document.createElement("code");
                strong.textContent = step[0];
                item.appendChild(strong);
                item.appendChild(document.createTextNode(" " + step[1]));
                list.appendChild(item);
            });
            output.appendChild(list);
        }
        typeExamples.forEach(function (text, index) {
            var button = document.createElement("button");
            button.type = "button";
            button.className = "btn";
            button.textContent = text;
            button.addEventListener("click", function () {
                show(text);
            });
            buttons.appendChild(button);
            if (index === 3) {
                show(text);
            }
        });
    }

    var quizHolder = document.getElementById("symbol-quiz");
    var questions = window.SYMBOL_QUIZ;
    if (!quizHolder || !questions) {
        return;
    }
    var score = 0;
    var answered = 0;
    var scoreLine = document.createElement("p");
    scoreLine.style.fontWeight = "700";
    quizHolder.appendChild(scoreLine);

    function updateScore() {
        scoreLine.textContent = "Score: " + score + " of " + questions.length + " (answered " + answered + ")";
    }

    function codeBlock(text, extra) {
        var pre = document.createElement("pre");
        pre.className = "readout";
        pre.textContent = text;
        if (extra) {
            pre.style.borderLeft = "4px solid var(--accent)";
        }
        return pre;
    }

    questions.forEach(function (question, number) {
        var block = document.createElement("div");
        block.className = "q";
        var title = document.createElement("div");
        title.style.fontWeight = "700";
        var heading = question.kind === "fill" ? "Question " + (number + 1) + ": " : "Question " + (number + 1) + " (compiler error): ";
        title.innerHTML = heading + escapeGenerics(question.prompt);
        block.appendChild(title);
        block.appendChild(codeBlock(question.code, false));
        if (question.diagnostic) {
            var diagnostic = document.createElement("pre");
            diagnostic.className = "readout";
            diagnostic.style.background = "var(--bad-soft)";
            diagnostic.textContent = question.diagnostic;
            block.appendChild(diagnostic);
        }
        var options = document.createElement("div");
        options.className = "opts";
        var why = document.createElement("div");
        why.className = "why";
        why.style.display = "none";
        var done = false;
        question.options.forEach(function (option) {
            var button = document.createElement("button");
            button.type = "button";
            button.innerHTML = escapeGenerics(option.text);
            button.addEventListener("click", function () {
                if (done) {
                    return;
                }
                done = true;
                answered += 1;
                if (option.verdict === "right") {
                    score += 1;
                }
                var buttonsInQuestion = options.querySelectorAll("button");
                for (var index = 0; index < buttonsInQuestion.length; index++) {
                    var other = question.options[index];
                    buttonsInQuestion[index].disabled = true;
                    if (other.verdict === "right") {
                        buttonsInQuestion[index].classList.add("right");
                    }
                }
                if (option.verdict !== "right") {
                    button.classList.add("wrong");
                }
                var message = option.verdict === "right" ? "Correct. " : option.verdict === "works" ? "That compiles, but it is not the best choice. " : "Not quite. ";
                var correct = question.options.filter(function (candidate) {
                    return candidate.verdict === "right";
                })[0];
                why.style.display = "block";
                why.innerHTML = "<strong>" + message + "</strong>" + escapeGenerics(option.why) + (option.verdict === "right" ? "" : "<br><br><strong>Right answer:</strong> " + escapeGenerics(correct.text) + ". " + escapeGenerics(correct.why));
                if (question.fixed) {
                    var fixedBlock = codeBlock(question.fixed, true);
                    fixedBlock.style.marginTop = "8px";
                    why.appendChild(fixedBlock);
                }
                updateScore();
            });
            options.appendChild(button);
        });
        block.appendChild(options);
        block.appendChild(why);
        quizHolder.appendChild(block);
    });
    updateScore();
})();
