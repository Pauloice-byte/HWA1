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

            const
