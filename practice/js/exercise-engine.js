```javascript
/* =====================================================
   POLIGLOTA UNIVERSAL EXERCISE ENGINE

   Supports:
   - Multiple Choice
   - Multiple Select
   - True / False
   - Short Answer
   - Dictation
   - Cloze
   - Table Cloze
   - Matching
   - Ordering
   - Sentence Choice

   Compatible with:
   - Free Practice JSON
   - Interactive Page JSON
===================================================== */

const ExerciseEngine = (() => {

    /* =========================================
       HELPERS
    ========================================= */

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    }


    function normalize(value) {

        return String(value ?? "")
            .trim()
            .toLowerCase();

    }


    function getQuestionType(question, activityType) {

        return question.type || activityType || "";

    }


    function getQuestionText(question) {

        return question.question ??
            question.text ??
            "";

    }


    function getAcceptedAnswers(answer) {

        return Array.isArray(answer)
            ? answer
            : [answer];

    }


    function getMatchingAnswers(question) {

        if (Array.isArray(question.answer)) {
            return question.answer;
        }

        return (question.pairs || []).map(pair =>
            pair.answer ?? pair.right
        );

    }


    function getOrderingAnswers(question) {

        const answer = question.answer || [];

        if (!Array.isArray(answer)) return [];

        if (answer.every(item => typeof item === "number")) {
            return answer;
        }

        const items = question.items || [];

        return answer.map(item => {

            const index = items.findIndex(existing =>
                normalize(existing) === normalize(item)
            );

            return index === -1 ? 0 : index + 1;

        });

    }


    function getQuestionAnswer(question) {

        return question.answer ?? null;

    }


    function getQuestionElements(container) {

        return Array.from(
            container.querySelectorAll(".engine-question")
        );

    }


    /* =========================================
       SENTENCE CHOICE
    ========================================= */

    function createSentenceChoice(question) {

        const parts = Array.isArray(question.parts)
            ? question.parts
            : [];

        const sentenceHTML = parts.map(part => {

            if (typeof part === "string") {
                return escapeHTML(part);
            }

            const options = Array.isArray(part.options)
                ? part.options
                : [];

            const optionsHTML = options.map(option => `
                <option value="${escapeHTML(option)}">
                    ${escapeHTML(option)}
                </option>
            `).join("");

            return `
                <select class="engine-sentence-choice">
                    <option value="">Choose...</option>
                    ${optionsHTML}
                </select>
            `;

        }).join("");

        return `
            <div class="engine-sentence-choice-text">
                ${sentenceHTML}
            </div>
        `;

    }


    /* =========================================
       CLOZE QUESTION
    ========================================= */

    function createCloze(question) {

        let blankIndex = 0;

        const text = String(question.text ?? "");

        const heading = escapeHTML(text).replace(
            /\{\{blank\}\}/g,
            () => {

                const currentIndex = blankIndex++;

                return `
                    <input
                        type="text"
                        class="engine-cloze-input"
                        data-blank="${currentIndex}"
                        autocomplete="off"
                        aria-label="Answer ${currentIndex + 1}"
                    >
                `;

            }
        );

        return {
            heading,
            content: ""
        };

    }


    /* =========================================
       TABLE CLOZE
    ========================================= */

    function createTableCloze(question) {

        let blankIndex = 0;

        const headers = Array.isArray(question.columns)
            ? question.columns
            : [];

        const rows = (question.rows || []).map(row => {

            const label = row.label ?? "";

            const text = String(row.text ?? "");

            const parts = text.split("{{blank}}");

            let cellContent = "";

            parts.forEach((part, index) => {

                cellContent += escapeHTML(part);

                if (index < parts.length - 1) {

                    const currentIndex = blankIndex++;

                    cellContent += `
                        <input
                            type="text"
                            class="engine-cloze-input engine-table-cloze-input"
                            data-blank="${currentIndex}"
                            autocomplete="off"
                            aria-label="Answer ${currentIndex + 1}"
                        >
                    `;

                }

            });

            return `
                <tr>
                    <th scope="row">
                        ${escapeHTML(label)}
                    </th>

                    <td>
                        ${cellContent}
                    </td>
                </tr>
            `;

        }).join("");

        const content = `
            <div class="engine-table-wrapper">

                <table class="engine-table-cloze">

                    <thead>
                        <tr>
                            ${headers.map(header => `
                                <th>${escapeHTML(header)}</th>
                            `).join("")}
                        </tr>
                    </thead>

                    <tbody>
                        ${rows}
                    </tbody>

                </table>

            </div>
        `;

        return {
            heading: escapeHTML(getQuestionText(question)),
            content
        };

    }


    /* =========================================
       CREATE QUESTION
    ========================================= */

    function createQuestion(
        question,
        index,
        displayNumber,
        activityType
    ) {

        const type = getQuestionType(question, activityType);

        const id = `question-${index}`;

        let content = "";

        let questionHeading = escapeHTML(
            getQuestionText(question)
        );


        /* MULTIPLE CHOICE */

        if (type === "multiple-choice") {

            const options = question.options || [];

            content = `
                <div class="engine-options">

                    ${options.map((option, i) => `

                        <label class="engine-option">

                            <input
                                type="radio"
                                name="${id}"
                                value="${i}"
                            >

                            <span>${escapeHTML(option)}</span>

                        </label>

                    `).join("")}

                </div>
            `;

        }


        /* MULTIPLE SELECT */

        else if (type === "multiple-select") {

            const options = question.options || [];

            content = `
                <div class="engine-options">

                    ${options.map((option, i) => `

                        <label class="engine-option">

                            <input
                                type="checkbox"
                                name="${id}"
                                value="${i}"
                            >

                            <span>${escapeHTML(option)}</span>

                        </label>

                    `).join("")}

                </div>
            `;

        }


        /* TRUE / FALSE */

        else if (type === "true-false") {

            content = `

                <div class="engine-options">

                    <label class="engine-option">

                        <input
                            type="radio"
                            name="${id}"
                            value="true"
                        >

                        True

                    </label>

                    <label class="engine-option">

                        <input
                            type="radio"
                            name="${id}"
                            value="false"
                        >

                        False

                    </label>

                </div>

            `;

        }


        /* SHORT ANSWER / DICTATION */

        else if (
            type === "short-answer" ||
            type === "dictation"
        ) {

            content = `

                <input
                    type="text"
                    class="engine-text-input"
                    autocomplete="off"
                    placeholder="Write your answer..."
                >

            `;

        }


        /* CLOZE */

        else if (type === "cloze") {

            const cloze = createCloze(question);

            questionHeading = cloze.heading;

            content = cloze.content;

        }


        /* TABLE CLOZE */

        else if (type === "table-cloze") {

            const table = createTableCloze(question);

            questionHeading = table.heading;

            content = table.content;

        }


        /* MATCHING */

        else if (type === "matching") {

            const pairs = question.pairs || [];

            const rightItems = pairs.map(pair => pair.right);

            content = `

                <div class="engine-matching">

                    ${pairs.map((pair, i) => `

                        <div class="engine-match-row">

                            <span>
                                ${escapeHTML(pair.left)}
                            </span>

                            <select data-match="${i}">

                                <option value="">
                                    Select an answer
                                </option>

                                ${rightItems.map(item => `

                                    <option value="${escapeHTML(item)}">
                                        ${escapeHTML(item)}
                                    </option>

                                `).join("")}

                            </select>

                        </div>

                    `).join("")}

                </div>

            `;

        }


        /* ORDERING */

        else if (type === "ordering") {

            const items = question.items || [];

            const count = items.length;

            const positions = Array.from(
                { length: count },
                (_, i) => i + 1
            );

            content = `

                <div class="engine-ordering">

                    ${items.map((item, i) => `

                        <div class="engine-order-row">

                            <span>${escapeHTML(item)}</span>

                            <select data-order="${i}">

                                <option value="">
                                    Position
                                </option>

                                ${positions.map(position => `

                                    <option value="${position}">
                                        ${position}
                                    </option>

                                `).join("")}

                            </select>

                        </div>

                    `).join("")}

                </div>

            `;

        }


        /* SENTENCE CHOICE */

        else if (type === "sentence-choice") {

            content = createSentenceChoice(question);

        }


        /* QUESTION HTML */

        return `

            <div
                class="engine-question"
                data-question-index="${index}"
            >

                <h3 class="engine-question-heading">

                    <span class="engine-question-number">
                        ${displayNumber}.
                    </span>

                    <span class="engine-question-text">
                        ${questionHeading}
                    </span>

                </h3>

                ${content}

                <div class="engine-question-feedback"></div>

                <div class="engine-correct-answer"></div>

            </div>

        `;

    }


    /* =========================================
       RENDER ACTIVITY
    ========================================= */

    function renderActivity(activity, index) {

        let media = "";


        /* AUDIO */

        if (activity.media?.type === "audio") {

            media = `

                <audio
                    class="engine-audio"
                    controls
                    controlsList="nodownload"
                    src="${escapeHTML(activity.media.src)}"
                ></audio>

            `;

        }


        /* VIDEO */

        else if (activity.media?.type === "video") {

            media = `

                <video
                    class="engine-video"
                    controls
                    controlsList="nodownload"
                    src="${escapeHTML(activity.media.src)}"
                ></video>

            `;

        }


        /* IMAGE */

        else if (activity.media?.type === "image") {

            media = `

                <img
                    class="engine-image"
                    src="${escapeHTML(activity.media.src)}"
                    alt="${escapeHTML(activity.media.alt || "")}"
                >

            `;

        }


        /* PASSAGE */

        let passage = "";

        if (activity.text) {

            passage = `

                <div class="engine-passage">

                    ${escapeHTML(activity.text).replace(/\n/g, "<br>")}

                </div>

            `;

        }


        /* QUESTIONS */

        const questions = (activity.questions || []).map(
            (question, questionIndex) => {

                const globalIndex =
                    `${index}-${questionIndex}`;

                return createQuestion(
                    question,
                    globalIndex,
                    questionIndex + 1,
                    activity.type
                );

            }
        ).join("");


        /* ACTIVITY HTML */

        return `

            <section
                class="engine-activity"
                data-activity="${index}"
            >

                <div class="engine-activity-header">

                    <span>
                        ACTIVITY ${index + 1}
                    </span>

                    <span>
                        ${escapeHTML(activity.type || "")}
                    </span>

                </div>

                <h2>
                    ${escapeHTML(activity.title || "Exercise")}
                </h2>

                <p class="engine-instructions">
                    ${escapeHTML(activity.instructions || "")}
                </p>

                ${passage}

                ${media}

                <div class="engine-questions">

                    ${questions}

                </div>

            </section>

        `;

    }


    /* =========================================
       DISPLAY PAGE
    ========================================= */

    function render(container, activities) {

        if (!container) return;

        if (!Array.isArray(activities)) {

            container.innerHTML = "";

            return;

        }

        container.innerHTML = activities.map(
            (activity, index) => renderActivity(activity, index)
        ).join("");

    }


    /* =========================================
       COLLECT ANSWERS
    ========================================= */

    function getAnswer(questionElement, question) {

        const type = question.type;


        /* SENTENCE CHOICE */

        if (type === "sentence-choice") {

            return Array.from(
                questionElement.querySelectorAll(
                    ".engine-sentence-choice"
                )
            ).map(select => select.value);

        }


        /* MULTIPLE CHOICE / TRUE-FALSE */

        if (
            type === "multiple-choice" ||
            type === "true-false"
        ) {

            const selected = questionElement.querySelector(
                'input[type="radio"]:checked'
            );

            if (!selected) return null;

            return type === "multiple-choice"
                ? Number(selected.value)
                : selected.value === "true";

        }


        /* MULTIPLE SELECT */

        if (type === "multiple-select") {

            return Array.from(
                questionElement.querySelectorAll(
                    'input[type="checkbox"]:checked'
                )
            ).map(input => Number(input.value));

        }


        /* SHORT ANSWER / DICTATION */

        if (
            type === "short-answer" ||
            type === "dictation"
        ) {

            return questionElement.querySelector(
                ".engine-text-input"
            )?.value ?? "";

        }


        /* CLOZE / TABLE CLOZE */

        if (
            type === "cloze" ||
            type === "table-cloze"
        ) {

            return Array.from(
                questionElement.querySelectorAll(
                    ".engine-cloze-input"
                )
            ).map(input => input.value);

        }


        /* MATCHING */

        if (type === "matching") {

            return Array.from(
                questionElement.querySelectorAll("[data-match]")
            ).map(select => select.value);

        }


        /* ORDERING */

        if (type === "ordering") {

            return Array.from(
                questionElement.querySelectorAll("[data-order]")
            ).map(select => {

                return select.value === ""
                    ? null
                    : Number(select.value);

            });

        }


        return null;

    }


    /* =========================================
       ANSWER COMPARISON
    ========================================= */

    function check(question, userAnswer) {

        if (userAnswer === null) return false;

        const type = question.type;

        const expected = question.answer;


        /* SENTENCE CHOICE */

        if (type === "sentence-choice") {

            const correctAnswers = (question.parts || [])
                .filter(part => typeof part !== "string")
                .map(part => part.answer);

            return userAnswer.length === correctAnswers.length &&
                userAnswer.every((answer, index) =>
                    normalize(answer) === normalize(correctAnswers[index])
                );

        }


        /* SHORT ANSWER / DICTATION */

        if (
            type === "short-answer" ||
            type === "dictation"
        ) {

            const accepted = getAcceptedAnswers(expected);

            return accepted.some(answer =>
                normalize(answer) === normalize(userAnswer)
            );

        }


        /* MULTIPLE CHOICE / TRUE-FALSE */

        if (
            type === "multiple-choice" ||
            type === "true-false"
        ) {

            return userAnswer === expected;

        }


        /* MULTIPLE SELECT */

        if (type === "multiple-select") {

            if (!Array.isArray(expected)) return false;

            const user = [...userAnswer].sort((a, b) => a - b);

            const correct = [...expected].sort((a, b) => a - b);

            return JSON.stringify(user) === JSON.stringify(correct);

        }


        /* CLOZE / TABLE CLOZE */

        if (
            type === "cloze" ||
            type === "table-cloze"
        ) {

            if (!Array.isArray(userAnswer)) return false;

            const answers = Array.isArray(expected)
                ? expected
                : [expected];

            return userAnswer.length === answers.length &&
                userAnswer.every((answer, index) => {

                    const accepted = getAcceptedAnswers(
                        answers[index]
                    );

                    return accepted.some(correctAnswer =>
                        normalize(answer) === normalize(correctAnswer)
                    );

                });

        }


        /* MATCHING */

        if (type === "matching") {

            const answers = getMatchingAnswers(question);

            return userAnswer.length === answers.length &&
                userAnswer.every((answer, index) =>
                    normalize(answer) === normalize(answers[index])
                );

        }


        /* ORDERING */

        if (type === "ordering") {

            const answers = getOrderingAnswers(question);

            return userAnswer.length === answers.length &&
                userAnswer.every((answer, index) =>
                    answer === answers[index]
                );

        }


        return false;

    }


    /* =========================================
       QUESTION LOOKUP
    ========================================= */

    function getOriginalQuestion(element, activities) {

        const [activityIndex, questionIndex] =
            element.dataset.questionIndex.split("-").map(Number);

        const activity = activities[activityIndex];

        if (!activity) return null;

        const originalQuestion =
            activity.questions?.[questionIndex];

        if (!originalQuestion) return null;

        return {
            ...originalQuestion,
            type: getQuestionType(
                originalQuestion,
                activity.type
            )
        };

    }


    /* =========================================
       CLEAR OLD FEEDBACK
    ========================================= */

    function clearQuestionFeedback(element) {

        element.classList.remove("correct", "incorrect");

        element.querySelectorAll(
            ".engine-cloze-input, " +
            ".engine-sentence-choice, " +
            "[data-match], " +
            "[data-order]"
        ).forEach(input => {

            input.classList.remove("correct", "incorrect");

        });

        element.querySelectorAll(
            ".engine-cloze-correct-answer, " +
            ".engine-sentence-correct-answer, " +
            ".engine-match-correct-answer"
        ).forEach(label => label.remove());

        const feedback = element.querySelector(
            ".engine-question-feedback"
        );

        if (feedback) feedback.textContent = "";

        const correctAnswer = element.querySelector(
            ".engine-correct-answer"
        );

        if (correctAnswer) correctAnswer.textContent = "";

    }


    /* =========================================
       FORMAT CORRECT ANSWER
    ========================================= */

    function formatAnswer(question) {

        const answer = question.answer;

        const type = question.type;


        /* SENTENCE CHOICE */

        if (type === "sentence-choice") {

            return (question.parts || []).map(part =>

                typeof part === "string"
                    ? part
                    : part.answer ?? ""

            ).join("");

        }


        /* MULTIPLE CHOICE */

        if (type === "multiple-choice") {

            return question.options?.[answer] ?? "";

        }


        /* MULTIPLE SELECT */

        if (type === "multiple-select") {

            return (answer || [])
                .map(index => question.options?.[index] ?? "")
                .join(", ");

        }


        /* TRUE / FALSE */

        if (type === "true-false") {

            return answer ? "True" : "False";

        }


        /* SHORT ANSWER / DICTATION */

        if (
            type === "short-answer" ||
            type === "dictation"
        ) {

            return getAcceptedAnswers(answer).join(" / ");

        }


        /* CLOZE / TABLE CLOZE */

        if (
            type === "cloze" ||
            type === "table-cloze"
        ) {

            const answers = Array.isArray(answer)
                ? answer
                : [answer];

            return answers.map(item =>
                getAcceptedAnswers(item).join(" / ")
            ).join(" | ");

        }


        /* MATCHING */

        if (type === "matching") {

            const answers = getMatchingAnswers(question);

            return (question.pairs || []).map((pair, index) =>

                `${pair.left} → ${answers[index] ?? pair.right ?? ""}`

            ).join(" | ");

        }


        /* ORDERING */

        if (type === "ordering") {

            const positions = getOrderingAnswers(question);

            const items = question.items || [];

            return positions
                .map((position, index) => ({
                    item: items[index],
                    position
                }))
                .sort((a, b) => a.position - b.position)
                .map(entry => entry.item)
                .join(" → ");

        }


        return answer == null
            ? ""
            : String(answer);

    }


    /* =========================================
       CHECK ALL ANSWERS
    ========================================= */

    function checkAll(container, activities) {

        let correctCount = 0;

        let totalCount = 0;

        if (!container || !Array.isArray(activities)) {

            return {
                correct: 0,
                total: 0
            };

        }


        getQuestionElements(container).forEach(element => {

            const question = getOriginalQuestion(
                element,
                activities
            );

            if (!question) return;

            const answer = getAnswer(element, question);

            const feedback = element.querySelector(
                ".engine-question-feedback"
            );

            clearQuestionFeedback(element);


            /* CLOZE / TABLE CLOZE
               COUNT EACH BLANK INDIVIDUALLY */

            if (
                question.type === "cloze" ||
                question.type === "table-cloze"
            ) {

                const inputs = element.querySelectorAll(
                    ".engine-cloze-input"
                );

                const expected = Array.isArray(question.answer)
                    ? question.answer
                    : [question.answer];

                let questionCorrect = 0;

                inputs.forEach((input, index) => {

                    const accepted = getAcceptedAnswers(
                        expected[index]
                    );

                    const isCorrect = accepted.some(correctAnswer =>
                        normalize(input.value) === normalize(correctAnswer)
                    );

                    input.classList.add(
                        isCorrect ? "correct" : "incorrect"
                    );

                    if (isCorrect) {

                        questionCorrect++;

                        correctCount++;

                    } else {

                        const answerLabel =
                            document.createElement("span");

                        answerLabel.className =
                            "engine-cloze-correct-answer";

                        answerLabel.textContent =
                            `Correct answer: ${accepted.join(" / ")}`;

                        input.insertAdjacentElement(
                            "afterend",
                            answerLabel
                        );

                    }

                    totalCount++;

                });

                element.classList.add(
                    questionCorrect === inputs.length
                        ? "correct"
                        : "incorrect"
                );

                if (feedback) {

                    feedback.textContent =
                        `${questionCorrect}/${inputs.length} correct`;

                }

                return;

            }


            /* SENTENCE CHOICE
               COUNT EACH WORD CHOICE */

            if (question.type === "sentence-choice") {

                const selects = element.querySelectorAll(
                    ".engine-sentence-choice"
                );

                const correctAnswers = (question.parts || [])
                    .filter(part => typeof part !== "string")
                    .map(part => part.answer);

                let questionCorrect = 0;

                selects.forEach((select, index) => {

                    const correctAnswer = correctAnswers[index];

                    const isCorrect =
                        normalize(select.value) === normalize(correctAnswer);

                    select.classList.add(
                        isCorrect ? "correct" : "incorrect"
                    );

                    if (isCorrect) {

                        questionCorrect++;

                        correctCount++;

                    } else {

                        const answerLabel =
                            document.createElement("span");

                        answerLabel.className =
                            "engine-sentence-correct-answer";

                        answerLabel.textContent =
                            ` Correct: ${correctAnswer}`;

                        select.insertAdjacentElement(
                            "afterend",
                            answerLabel
                        );

                    }

                    totalCount++;

                });

                element.classList.add(
                    questionCorrect === selects.length
                        ? "correct"
                        : "incorrect"
                );

                if (feedback) {

                    feedback.textContent =
                        `${questionCorrect}/${selects.length} correct`;

                }

                return;

            }


            /* MATCHING
               COUNT EACH MATCH INDIVIDUALLY */

            if (question.type === "matching") {

                const selects = element.querySelectorAll("[data-match]");

                const expected = getMatchingAnswers(question);

                let questionCorrect = 0;

                selects.forEach((select, index) => {

                    const correctAnswer = expected[index];

                    const isCorrect =
                        normalize(select.value) === normalize(correctAnswer);

                    select.classList.add(
                        isCorrect ? "correct" : "incorrect"
                    );

                    if (isCorrect) {

                        questionCorrect++;

                        correctCount++;

                    } else {

                        const answerLabel =
                            document.createElement("div");

                        answerLabel.className =
                            "engine-match-correct-answer";

                        answerLabel.textContent =
                            `Correct answer: ${correctAnswer ?? ""}`;

                        select.parentElement.appendChild(answerLabel);

                    }

                    totalCount++;

                });

                element.classList.add(
                    questionCorrect === selects.length
                        ? "correct"
                        : "incorrect"
                );

                if (feedback) {

                    feedback.textContent =
                        `${questionCorrect}/${selects.length} correct`;

                }

                return;

            }


            /* ALL OTHER EXERCISE TYPES */

            const correct = check(question, answer);

            element.classList.add(
                correct ? "correct" : "incorrect"
            );

            if (feedback) {

                feedback.textContent = correct
                    ? "✓ Correct!"
                    : answer === null
                        ? "Please answer this question."
                        : "✗ Incorrect. Try again or reveal the answer.";

            }

            if (correct) {

                correctCount++;

            }

            totalCount++;

        });


        return {
            correct: correctCount,
            total: totalCount
        };

    }


    /* =========================================
       SHOW ALL CORRECT ANSWERS
    ========================================= */

    function showAllAnswers(container, activities) {

        if (!container || !Array.isArray(activities)) {
            return;
        }

        getQuestionElements(container).forEach(element => {

            const question = getOriginalQuestion(
                element,
                activities
            );

            if (!question) return;

            clearQuestionFeedback(element);

            const type = question.type;

            const correctAnswer = element.querySelector(
                ".engine-correct-answer"
            );

            if (!correctAnswer) return;


            /* CLOZE / TABLE CLOZE */

            if (
                type === "cloze" ||
                type === "table-cloze"
            ) {

                const inputs = element.querySelectorAll(
                    ".engine-cloze-input"
                );

                const answers = Array.isArray(question.answer)
                    ? question.answer
                    : [question.answer];

                inputs.forEach((input, index) => {

                    const accepted = getAcceptedAnswers(
                        answers[index]
                    );

                    input.value = accepted[0] ?? "";

                    input.classList.remove("incorrect");
                    input.classList.add("correct");

                });

                correctAnswer.textContent =
                    `Answers: ${formatAnswer(question)}`;

                return;

            }


            /* SENTENCE CHOICE */

            if (type === "sentence-choice") {

                const selects = element.querySelectorAll(
                    ".engine-sentence-choice"
                );

                const answers = (question.parts || [])
                    .filter(part => typeof part !== "string")
                    .map(part => part.answer);

                selects.forEach((select, index) => {

                    select.value = answers[index] ?? "";

                    select.classList.remove("incorrect");
                    select.classList.add("correct");

                });

                correctAnswer.textContent =
                    `Correct sentence: ${formatAnswer(question)}`;

                return;

            }


            /* MATCHING */

            if (type === "matching") {

                const selects = element.querySelectorAll(
                    "[data-match]"
                );

                const answers = getMatchingAnswers(question);

                selects.forEach((select, index) => {

                    select.value = answers[index] ?? "";

                    select.classList.remove("incorrect");
                    select.classList.add("correct");

                });

                correctAnswer.textContent =
                    `Correct matches: ${formatAnswer(question)}`;

                return;

            }


            /* ORDERING */

            if (type === "ordering") {

                const selects = element.querySelectorAll(
                    "[data-order]"
                );

                const answers = getOrderingAnswers(question);

                selects.forEach((select, index) => {

                    select.value = answers[index] ?? "";

                    select.classList.remove("incorrect");
                    select.classList.add("correct");

                });

                correctAnswer.textContent =
                    `Correct order: ${formatAnswer(question)}`;

                return;

            }


            /* MULTIPLE CHOICE */

            if (type === "multiple-choice") {

                const inputs = element.querySelectorAll(
                    'input[type="radio"]'
                );

                inputs.forEach(input => {

                    input.checked =
                        Number(input.value) === question.answer;

                });

            }


            /* MULTIPLE SELECT */

            else if (type === "multiple-select") {

                const answers = question.answer || [];

                const inputs = element.querySelectorAll(
                    'input[type="checkbox"]'
                );

                inputs.forEach(input => {

                    input.checked =
                        answers.includes(Number(input.value));

                });

            }


            /* TRUE / FALSE */

            else if (type === "true-false") {

                const inputs = element.querySelectorAll(
                    'input[type="radio"]'
                );

                inputs.forEach(input => {

                    input.checked =
                        (input.value === "true") === question.answer;

                });

            }


            /* SHORT ANSWER / DICTATION */

            else if (
                type === "short-answer" ||
                type === "dictation"
            ) {

                const input = element.querySelector(
                    ".engine-text-input"
                );

                if (input) {

                    const answers = getAcceptedAnswers(
                        question.answer
                    );

                    input.value = answers[0] ?? "";

                    input.classList.add("correct");

                }

            }


            correctAnswer.textContent =
                `Correct answer: ${formatAnswer(question)}`;

        });

    }


    /* =========================================
       RESET QUESTIONS
    ========================================= */

    function reset(container) {

        if (!container) return;

        getQuestionElements(container).forEach(element => {

            clearQuestionFeedback(element);

            /* Reset radio buttons and checkboxes */

            element.querySelectorAll(
                'input[type="radio"], input[type="checkbox"]'
            ).forEach(input => {

                input.checked = false;

            });


            /* Reset text inputs */

            element.querySelectorAll(
                'input[type="text"]'
            ).forEach(input => {

                input.value = "";

            });


            /* Reset dropdowns */

            element.querySelectorAll("select").forEach(select => {

                select.selectedIndex = 0;

                select.classList.remove("correct", "incorrect");

            });


            /* Reset question classes */

            element.classList.remove("correct", "incorrect");

            const feedback = element.querySelector(
                ".engine-question-feedback"
            );

            if (feedback) feedback.textContent = "";

            const answer = element.querySelector(
                ".engine-correct-answer"
            );

            if (answer) answer.textContent = "";

        });


        /* Reset media */

        container.querySelectorAll("audio, video").forEach(media => {

            media.pause();

            media.currentTime = 0;

        });

    }


    /* =========================================
       PUBLIC API
    ========================================= */

    return {

        render,

        checkAll,

        showAllAnswers,

        reset

    };


})();
```
