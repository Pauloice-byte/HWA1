/* =====================================================
   POLIGLOTA PRACTICE ZONE
   FREE PRACTICE + INTERACTIVE PAGE NAVIGATION

   Free Practice uses ExerciseEngine.
   Interactive Page uses interactive.js.
===================================================== */

(() => {

    /* =========================================
       URL PARAMETERS
    ========================================= */

    const params = new URLSearchParams(window.location.search);

    const bookParam = params.get("book");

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
        document.getElementById("exercise-counter");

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
       LOAD FREE PRACTICE DATA
    ========================================= */

    function loadFreePractice() {

        updateLabels();

        const exerciseKey =
            `${book}-${unit}-${page}`;

        freeActivities =
            window.practiceData?.[exerciseKey] || [];

        currentExerciseIndex = 0;

        exerciseChecked = false;

        currentResults = null;

        closeResultsModal();

        if (!Array.isArray(freeActivities) ||
            freeActivities.length === 0) {

            showEmptyState();

            return;

        }

        renderCurrentExercise();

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

        if (exerciseCounter) {

            exerciseCounter.textContent = "0 / 0";

        }

        if (progressBar) {

            progressBar.style.width = "0%";

        }

        if (exerciseProgress) {

            exerciseProgress.textContent = "0%";

        }

        previousButton.disabled = true;

        nextButton.disabled = true;

        checkButton.disabled = true;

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

        /*
           Render only the current activity.

           ExerciseEngine handles all question types,
           answer collection and feedback.
        */

        ExerciseEngine.render(
            exerciseContainer,
            [activity]
        );

        updateExerciseNavigation();

        updateProgress();

        checkButton.disabled = false;

        checkButton.textContent = "Check Answers";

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

        previousButton.disabled =
            currentExerciseIndex === 0;

        nextButton.disabled =
            currentExerciseIndex === total - 1;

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


    previousButton.addEventListener("click", () => {

        if (currentExerciseIndex > 0) {

            currentExerciseIndex--;

            renderCurrentExercise();

        }

    });


    nextButton.addEventListener("click", () => {

        if (
            currentExerciseIndex <
            freeActivities.length - 1
        ) {

            currentExerciseIndex++;

            renderCurrentExercise();

        }

    });


    /* =========================================
       CHECK ANSWERS
    ========================================= */

    checkButton.addEventListener("click", () => {

        if (exerciseChecked) return;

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


    /* =========================================
       RESULTS
    ========================================= */

    function showResults(result) {

        if (!resultsModal) return;

        const correct = result.correct;

        const total = result.total;

        const incorrect = total - correct;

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

        checkButton.disabled = false;

        checkButton.textContent = "Check Answers";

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

    showHome();

})();
