/* =====================================================
   POLIGLOTA PRACTICE ZONE
   FREE PRACTICE + INTERACTIVE PAGE NAVIGATION

   Free Practice loads JSON files from:
   content/free-practice/unit-XX/page-XX.json

   Interactive Page continues using interactive.js.
===================================================== */

(() => {

    /* =========================================
       URL PARAMETERS
    ========================================= */

    const params = new URLSearchParams(window.location.search);

  const bookParam = params.get("book");
const mode = params.get("mode");

const book = (
    bookParam === "activity" ||
    bookParam === "activity-book"
) ? "activity" : "student";

const unit = Number(params.get("unit")) || 1;
const page = Number(params.get("page")) || 1;


    /* =========================================
       ELEMENTS
    ========================================= */

    const homeView = document.getElementById("practice-home");

    const freePracticeView =
        document.getElementById("free-practice-view");

    const interactiveView =
        document.getElementById("interactive-page-view");

    const freePracticeButton =
        document.getElementById("free-practice-btn");

    const interactivePageButton =
        document.getElementById("interactive-page-btn");

    const freePracticeBack =
        document.getElementById("free-practice-back");

    const interactivePageBack =
        document.getElementById("interactive-page-back");

    const exerciseContainer =
        document.getElementById("exercise-container");

    const exerciseCounter =
    document.getElementById("free-exercise-counter");

    const progressBar =
        document.getElementById("progress-bar");

    const exerciseProgress =
        document.getElementById("exercise-progress");

    const previousButton =
        document.getElementById("previous-exercise");

    const nextButton =
        document.getElementById("next-exercise");

    const checkButton =
        document.getElementById("check-answer");
   const showAnswersButton =
    document.getElementById("free-show-answers-btn");

const retryButton =
    document.getElementById("free-try-again-btn");

const previousPageButton =
    document.getElementById("free-previous-page");

const nextPageButton =
    document.getElementById("free-next-page");

const pagePosition =
    document.getElementById("free-page-position");
if (retryButton) {

    retryButton.addEventListener(
        "click",
        retryExercise
    );

}

    /* =========================================
       RESULTS MODAL
    ========================================= */

    const resultsModal =
        document.getElementById("results-modal");

    const resultsCloseButton =
        document.getElementById("results-close-btn");

    const resultsRetryButton =
        document.getElementById("results-retry-btn");

    const resultsCloseAction =
        document.getElementById("results-close-action");

    const resultsIcon =
        document.getElementById("results-icon");

    const resultsPercentage =
        document.getElementById("results-percentage");

    const resultsProgressBar =
        document.getElementById("results-progress-bar");

    const resultsCorrect =
        document.getElementById("results-correct");

    const resultsIncorrect =
        document.getElementById("results-incorrect");

    const resultsMessage =
        document.getElementById("results-message");


    /* =========================================
       STATE
    ========================================= */

    let freeActivities = [];

    let currentExerciseIndex = 0;

    let currentResults = null;

    let exerciseChecked = false;

    let loadingRequest = 0;


    /* =========================================
       VIEW NAVIGATION
    ========================================= */

    function showHome() {

        homeView.style.display = "block";

        freePracticeView.style.display = "none";

        interactiveView.style.display = "none";

        closeResultsModal();

    }


    function showFreePractice() {

        homeView.style.display = "none";

        freePracticeView.style.display = "block";

        interactiveView.style.display = "none";

        loadFreePractice();

    }


    function showInteractivePage() {

        homeView.style.display = "none";

        freePracticeView.style.display = "none";

        interactiveView.style.display = "block";

    }


    if (freePracticeButton) {

        freePracticeButton.addEventListener(
            "click",
            showFreePractice
        );

    }


    if (interactivePageButton) {

        interactivePageButton.addEventListener(
            "click",
            showInteractivePage
        );

    }


    if (freePracticeBack) {

        freePracticeBack.addEventListener(
            "click",
            showHome
        );

    }


    if (interactivePageBack) {

        interactivePageBack.addEventListener(
            "click",
            showHome
        );

    }


    /* =========================================
       LABELS
    ========================================= */

    function updateLabels() {

        const unitLabel =
            document.getElementById("free-unit-label");

        const pageLabel =
            document.getElementById("free-page-label");

       if (pagePosition) {

    pagePosition.textContent =
        `PAGE ${String(page).padStart(2, "0")}`;

}
       
        if (unitLabel) {

            unitLabel.textContent =
                `UNIT ${String(unit).padStart(2, "0")}`;

        }

        if (pageLabel) {

            pageLabel.textContent =
                `PAGE ${String(page).padStart(2, "0")}`;

        }

    }


    /* =========================================
       LOAD FREE PRACTICE JSON
    ========================================= */

    async function loadFreePractice() {

        updateLabels();

        const requestId = ++loadingRequest;

        freeActivities = [];

        currentExerciseIndex = 0;

        exerciseChecked = false;

        currentResults = null;

        closeResultsModal();

        showLoadingState();

        const unitFolder =
            `unit-${String(unit).padStart(2, "0")}`;

        const pageFile =
            `page-${String(page).padStart(2, "0")}.json`;

        const contentPath =
            `content/free-practice/${unitFolder}/${pageFile}`;

        try {

            const response = await fetch(contentPath, {
                cache: "no-cache"
            });

            if (!response.ok) {

                throw new Error(
                    `Unable to load ${contentPath}. HTTP ${response.status}`
                );

            }

            const data = await response.json();

            // Ignore an older request if another load has started.
            if (requestId !== loadingRequest) return;

            if (!data || !Array.isArray(data.activities)) {

                throw new Error(
                    "Invalid JSON structure. Expected an activities array."
                );

            }

            freeActivities = data.activities
                .filter(activity =>
                    activity &&
                    typeof activity === "object"
                )
                .map(normalizeActivity);

            if (freeActivities.length === 0) {

                showEmptyState();

                return;

            }

            renderCurrentExercise();

        } catch (error) {

            if (requestId !== loadingRequest) return;

            console.error(
                "POLIGLOTA FREE PRACTICE ERROR:",
                error
            );

            showErrorState(error);

        }

    }


    /* =========================================
       NORMALIZE JSON STRUCTURES
       Keep compatibility with ExerciseEngine.
    ========================================= */

    function normalizeActivity(activity) {

        const normalized = {
            ...activity
        };

        /*
           Some generated activities store matching pairs
           directly at activity level.
        */

        if (
            normalized.type === "matching" &&
            !Array.isArray(normalized.questions) &&
            Array.isArray(normalized.pairs)
        ) {

            normalized.questions = [{
                type: "matching",
                question:
                    normalized.instructions ||
                    normalized.title ||
                    "Match the items.",
                pairs: normalized.pairs
            }];

        }

        /*
           Some generated table-cloze activities store
           their rows directly at activity level.

           Convert them into individual short-answer
           questions if the engine cannot use that format.
        */

        if (
            normalized.type === "table-cloze" &&
            !Array.isArray(normalized.questions) &&
            Array.isArray(normalized.rows)
        ) {

            normalized.questions = normalized.rows.map(
                (row, index) => {

                    if (Array.isArray(row)) {

                        return {
                            question:
                                `Complete row ${index + 1}: ${row.slice(0, -1).join(" / ")}`,
                            answer: row[row.length - 1]
                        };

                    }

                    return {
                        ...row,
                        question:
                            row.question ||
                            row.text ||
                            `Complete row ${index + 1}.`
                    };

                }
            );

            normalized.type = "short-answer";

        }

        /*
           Support questions written with "text"
           instead of "question".
        */

        if (Array.isArray(normalized.questions)) {

            normalized.questions =
                normalized.questions.map(question => {

                    const normalizedQuestion = {
                        ...question
                    };

                    if (
                        !normalizedQuestion.question &&
                        normalizedQuestion.text
                    ) {

                        normalizedQuestion.question =
                            normalizedQuestion.text;

                    }

                    return normalizedQuestion;

                });

        }

        return normalized;

    }


    /* =========================================
       LOADING STATE
    ========================================= */

    function showLoadingState() {

        exerciseContainer.innerHTML = `

            <div class="practice-empty-state">

                <div class="practice-empty-icon">
                    ⏳
                </div>

                <h2>Loading Exercises...</h2>

                <p>
                    Please wait while your activities are loaded.
                </p>

            </div>

        `;

        updateNavigationDisplay(0, 0);

        if (checkButton) {

            checkButton.disabled = true;

        }

    }


    /* =========================================
       EMPTY STATE
    ========================================= */

    function showEmptyState() {

        exerciseContainer.innerHTML = `

            <div class="practice-empty-state">

                <div class="practice-empty-icon">
                    📘
                </div>

                <h2>Practice Coming Soon</h2>

                <p>
                    Exercises for this page will be available soon.
                </p>

            </div>

        `;

        updateNavigationDisplay(0, 0);

        if (checkButton) {

            checkButton.disabled = true;

        }

    }


    /* =========================================
       ERROR STATE
    ========================================= */

    function showErrorState(error) {

        exerciseContainer.innerHTML = `

            <div class="practice-empty-state">

                <div class="practice-empty-icon">
                    ⚠️
                </div>

                <h2>Unable to Load Exercises</h2>

                <p>
                    There was a problem loading this page.
                    Please try again.
                </p>

                <button
                    type="button"
                    id="retry-load-practice"
                    class="practice-button"
                >
                    Try Again
                </button>

            </div>

        `;

        updateNavigationDisplay(0, 0);

        if (checkButton) {

            checkButton.disabled = true;

        }

        const retryButton =
            document.getElementById("retry-load-practice");

        if (retryButton) {

            retryButton.addEventListener(
                "click",
                loadFreePractice
            );

        }

    }


    /* =========================================
       RENDER CURRENT EXERCISE
    ========================================= */

    function renderCurrentExercise() {

        if (!freeActivities.length) return;

        const activity =
            freeActivities[currentExerciseIndex];

        exerciseChecked = false;

        currentResults = null;

        closeResultsModal();

        ExerciseEngine.render(
            exerciseContainer,
            [activity]
        );

        updateExerciseNavigation();

        updateProgress();

        if (checkButton) {

            checkButton.disabled = false;

            checkButton.textContent = "Check Answers";

        }

    }


    /* =========================================
       NAVIGATION DISPLAY
    ========================================= */

    function updateNavigationDisplay(current, total) {

        if (exerciseCounter) {

            exerciseCounter.textContent =
                `${current} / ${total}`;

        }

        if (progressBar) {

            progressBar.style.width = "0%";

        }

        if (exerciseProgress) {

            exerciseProgress.textContent = "0%";

        }

        if (previousButton) {

            previousButton.disabled = true;

        }

        if (nextButton) {

            nextButton.disabled = true;

        }

    }


    /* =========================================
       NAVIGATION
    ========================================= */

    function updateExerciseNavigation() {

        const total = freeActivities.length;

        const current = currentExerciseIndex + 1;

        if (exerciseCounter) {

            exerciseCounter.textContent =
                `${current} / ${total}`;

        }

        if (previousButton) {

            previousButton.disabled =
                currentExerciseIndex === 0;

        }

        if (nextButton) {

            nextButton.disabled =
                currentExerciseIndex === total - 1;

        }

    }


    function updateProgress() {

        const total = freeActivities.length;

        if (!total) return;

        const percentage =
            ((currentExerciseIndex + 1) / total) * 100;

        if (progressBar) {

            progressBar.style.width =
                `${percentage}%`;

        }

        if (exerciseProgress) {

            exerciseProgress.textContent =
                `${Math.round(percentage)}%`;

        }

    }


    if (previousButton) {

        previousButton.addEventListener("click", () => {

            if (currentExerciseIndex > 0) {

                currentExerciseIndex--;

                renderCurrentExercise();

            }

        });

    }


    if (nextButton) {

        nextButton.addEventListener("click", () => {

            if (
                currentExerciseIndex <
                freeActivities.length - 1
            ) {

                currentExerciseIndex++;

                renderCurrentExercise();

            }

        });

    }


    /* =========================================
       CHECK ANSWERS
    ========================================= */

    if (checkButton) {

        checkButton.addEventListener("click", () => {

            if (
                exerciseChecked ||
                !freeActivities.length
            ) return;

            const activity =
                freeActivities[currentExerciseIndex];

            const result = ExerciseEngine.checkAll(
                exerciseContainer,
                [activity]
            );

            currentResults = result;

            exerciseChecked = true;

            checkButton.textContent = "Answers Checked";

            checkButton.disabled = true;

            showResults(result);

        });

    }


    /* =========================================
       RESULTS
    ========================================= */

    function showResults(result) {

        if (!resultsModal || !result) return;

        const correct = Number(result.correct) || 0;

        const total = Number(result.total) || 0;

        const incorrect = Math.max(0, total - correct);

        const percentage = total > 0
            ? Math.round((correct / total) * 100)
            : 0;

        if (resultsIcon) {

            resultsIcon.textContent =
                percentage >= 80 ? "🏆" :
                percentage >= 50 ? "👍" :
                "📚";

        }

        if (resultsPercentage) {

            resultsPercentage.textContent =
                `${percentage}%`;

        }

        if (resultsProgressBar) {

            resultsProgressBar.style.width =
                `${percentage}%`;

        }

        if (resultsCorrect) {

            resultsCorrect.textContent = correct;

        }

        if (resultsIncorrect) {

            resultsIncorrect.textContent = incorrect;

        }

        if (resultsMessage) {

            if (percentage === 100) {

                resultsMessage.textContent =
                    "Excellent! You got everything correct!";

            } else if (percentage >= 80) {

                resultsMessage.textContent =
                    "Great work! You are doing very well.";

            } else if (percentage >= 50) {

                resultsMessage.textContent =
                    "Good effort! Keep practising.";

            } else {

                resultsMessage.textContent =
                    "Keep learning. Try again and improve your score!";

            }

        }

        resultsModal.classList.add("active");

        document.body.style.overflow = "hidden";

    }


    /* =========================================
       CLOSE RESULTS
    ========================================= */

    function closeResultsModal() {

        if (!resultsModal) return;

        resultsModal.classList.remove("active");

        document.body.style.overflow = "";

    }


    if (resultsCloseButton) {

        resultsCloseButton.addEventListener(
            "click",
            closeResultsModal
        );

    }


    if (resultsCloseAction) {

        resultsCloseAction.addEventListener(
            "click",
            closeResultsModal
        );

    }


    /* =========================================
       RETRY EXERCISE
    ========================================= */

    function retryExercise() {

        closeResultsModal();

        ExerciseEngine.reset(exerciseContainer);

        exerciseChecked = false;

        currentResults = null;

        if (checkButton) {

            checkButton.disabled = false;

            checkButton.textContent = "Check Answers";

        }

    }


    if (resultsRetryButton) {

        resultsRetryButton.addEventListener(
            "click",
            retryExercise
        );

    }


    /* =========================================
       KEYBOARD / MODAL
    ========================================= */

    if (resultsModal) {

        resultsModal.addEventListener("click", event => {

            if (event.target === resultsModal) {

                closeResultsModal();

            }

        });

    }


    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            closeResultsModal();

        }

    });


    /* =========================================
       INITIALIZATION
    ========================================= */

  updateLabels();

if (mode === "free") {

    showFreePractice();

} else if (mode === "interactive") {

    showInteractivePage();

} else {

    showHome();

}

})();

