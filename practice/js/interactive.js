(() => {
    /* =====================================================
       POLIGLOTA INTERACTIVE PAGE CONTROLLER
    ===================================================== */

    const interactiveContainer = document.getElementById(
        "interactive-exercise-container"
    );

    const checkInteractiveBtn = document.getElementById(
        "interactive-check-btn"
    );

    const showAnswersBtn = document.getElementById(
        "show-all-answers-btn"
    );

    const tryAgainBtn = document.getElementById(
        "interactive-try-again-btn"
    );

    /* =========================================
       RESULTS MODAL ELEMENTS
    ========================================= */

    const resultsModal = document.getElementById("results-modal");
    const resultsCloseBtn = document.getElementById("results-close-btn");
    const resultsCloseAction = document.getElementById("results-close-action");
    const resultsRetryBtn = document.getElementById("results-retry-btn");

    const resultsPercentage = document.getElementById("results-percentage");
    const resultsCorrect = document.getElementById("results-correct");
    const resultsIncorrect = document.getElementById("results-incorrect");
    const resultsProgressBar = document.getElementById("results-progress-bar");
    const resultsMessage = document.getElementById("results-message");
    const resultsIcon = document.getElementById("results-icon");

    /* =========================================
       URL PARAMETERS
    ========================================= */

    const interactiveParams = new URLSearchParams(
        window.location.search
    );

    const requestedBook = interactiveParams.get("book");

    const book = [
        "activity",
        "activity-book"
    ].includes(requestedBook)
        ? "activity-book"
        : "student-book";

    let unit = Number(interactiveParams.get("unit") || 1);
    let page = Number(interactiveParams.get("page") || 1);

   let interactiveActivities = [];
let currentActivityIndex = 0;
let currentLoadRequest = 0;
let exerciseNavigation = null;

    /* =========================================
       NAVIGATION ELEMENTS
    ========================================= */

    const previousPageBtn = document.getElementById(
        "previous-interactive-page"
    );

    const nextPageBtn = document.getElementById(
        "next-interactive-page"
    );

    const pagePosition = document.getElementById(
        "interactive-page-position"
    );

    /* =========================================
       STUDENT BOOK PAGE MAPPING
    ========================================= */

    const studentBookPages = {
        1: [7,8,9,10,11,12,13,14],
        2: [15,16,17,18,19,20,21,22],
        3: [23,24,25,25,26,27,28,29,30],
        4: [31,32,33,34,35,36,37,38,39,40],
        5: [41,42,43,44,45,46,47,48,49,50],
        6: [51,52,53,54,55,56,57,58,59,60],
        7: [61,62,63,64,65,66,67,68,69,70],
        8: [71,72,73,74,75,76,77,78,79,80],
        9: [81,82,83,84,85,86,87,88,89,90],
        10: [91,92,93,94,95,96,97,98,99,100],
        11: [101,102,103,104,105,106,107,108,109,110],
        12: [111,112,113,114,115,116,117,118,119,120]
    };

    
    /* =========================================
       ACTIVITY BOOK PAGE MAPPING
    ========================================= */

    const activityBookPages = {
        1: [6,7,8,9,10,11],
        2: [12,13,14,15,16,17],
        3: [18,19,20,21,22,23],
        4: [24,25,26,27,28,29],
        5: [30,31,32,33,34,35],
        6: [38,39,40,41,42,43],
        7: [44,45,46,47,48,49],
        8: [50,51,52,53,54,55],
        9: [56,57,58,59,60,61],
        10: [62,63,64,65,66,67],
        11: [70,71,72,73,74,75],
        12: [76,77,78,79,80,81]
    };

       
    const pageMap = book === "student-book"
        ? studentBookPages
        : activityBookPages;

    /* =========================================
       DOM HELPERS
    ========================================= */

    function setText(id, value) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    }

    function setControlVisibility(element, visible) {
        if (element) {
            element.style.display = visible ? "" : "none";
        }
/* =========================================
   ONE-EXERCISE-AT-A-TIME NAVIGATION
========================================= */

function createExerciseNavigation() {

    if (exerciseNavigation || !interactiveContainer) return;

    exerciseNavigation = document.createElement("div");
    exerciseNavigation.className = "interactive-exercise-navigation";

    exerciseNavigation.innerHTML = `
        <button type="button" id="previous-interactive-exercise">
            ← Previous Activity
        </button>

        <span id="interactive-exercise-position">
            EXERCISE 1 OF 1
        </span>

        <button type="button" id="next-interactive-exercise">
            Next Activity →
        </button>
    `;

    // IMPORTANT:
    // Select the page navigation specifically inside
    // the Interactive Page section, not Free Practice.

    const pageNavigation = document.querySelector(
        "#interactive-page-view .interactive-page-navigation"
    );

    if (pageNavigation) {

        pageNavigation.before(exerciseNavigation);

    } else {

        interactiveContainer.after(exerciseNavigation);

    }

    document.getElementById(
        "previous-interactive-exercise"
    ).addEventListener("click", () => {
        navigateInteractiveExercise(-1);
    });

    document.getElementById(
        "next-interactive-exercise"
    ).addEventListener("click", () => {
        navigateInteractiveExercise(1);
    });

}


function renderCurrentExercise() {

    if (!interactiveActivities.length) return;

    const activity = interactiveActivities[currentActivityIndex];

    ExerciseEngine.render(
        interactiveContainer,
        [activity]
    );

    updateExerciseNavigation();
}


function updateExerciseNavigation() {

    if (!exerciseNavigation) return;

    const previousButton = document.getElementById(
        "previous-interactive-exercise"
    );

    const nextButton = document.getElementById(
        "next-interactive-exercise"
    );

    const position = document.getElementById(
        "interactive-exercise-position"
    );

    if (previousButton) {
        previousButton.disabled = currentActivityIndex === 0;
    }

    if (nextButton) {
        nextButton.disabled =
            currentActivityIndex === interactiveActivities.length - 1;
    }

    if (position) {
        position.textContent =
            `EXERCISE ${currentActivityIndex + 1} OF ${interactiveActivities.length}`;
    }
}


function navigateInteractiveExercise(direction) {

    const targetIndex = currentActivityIndex + direction;

    if (
        targetIndex < 0 ||
        targetIndex >= interactiveActivities.length
    ) {
        return;
    }

    currentActivityIndex = targetIndex;

    renderCurrentExercise();

    closeResultsModal();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}
    /* =========================================
       UPDATE PAGE NAVIGATION
    ========================================= */

    function updateInteractiveNavigation() {

        const currentUnitPages = pageMap[unit] || [];

        const currentIndex = currentUnitPages.indexOf(page);

        if (currentIndex === -1) {

            if (previousPageBtn) {
                previousPageBtn.disabled = true;
            }

            if (nextPageBtn) {
                nextPageBtn.disabled = true;
            }

            if (pagePosition) {
                pagePosition.textContent = `PAGE ${page}`;
            }

            return;
        }

        if (previousPageBtn) {
            previousPageBtn.disabled = currentIndex === 0;
        }

        if (nextPageBtn) {
            nextPageBtn.disabled =
                currentIndex === currentUnitPages.length - 1;
        }

        if (pagePosition) {
            pagePosition.textContent =
                `UNIT ${String(unit).padStart(2, "0")} | PAGE ${page}`;
        }
    }
/* =========================================
   SYNCHRONIZE WITH MAIN PRESENTATION
========================================= */

function synchronizeMainPresentation() {

    if (window.parent === window) return;

    window.parent.postMessage({
        type: "poliglota:book-page-change",
        bookType: book === "student-book" ? "student" : "activity",
        unit: unit,
        pageNum: page
    }, window.location.origin);
}
    /* =========================================
       NAVIGATE BETWEEN PAGES
    ========================================= */

    function navigateInteractivePage(direction) {

        const currentUnitPages = pageMap[unit] || [];

        const currentIndex = currentUnitPages.indexOf(page);

        if (currentIndex === -1) return;

        const targetIndex = currentIndex + direction;

        if (
            targetIndex < 0 ||
            targetIndex >= currentUnitPages.length
        ) {
            return;
        }

        page = currentUnitPages[targetIndex];

        const newUrl = new URL(window.location.href);

        newUrl.searchParams.set(
            "book",
            book === "student-book" ? "student" : "activity"
        );

        newUrl.searchParams.set("unit", unit);
        newUrl.searchParams.set("page", page);

       window.history.replaceState({}, "", newUrl);

closeResultsModal();

synchronizeMainPresentation();

loadInteractivePage();
    }

    /* =========================================
       NAVIGATION BUTTON EVENTS
    ========================================= */

    if (previousPageBtn) {
        previousPageBtn.addEventListener("click", () => {
            navigateInteractivePage(-1);
        });
    }

    if (nextPageBtn) {
        nextPageBtn.addEventListener("click", () => {
            navigateInteractivePage(1);
        });
    }

    /* =========================================
       RESULTS MODAL
    ========================================= */

    function openResultsModal(result) {

        if (!resultsModal) return;

        const percentage = result.total > 0
            ? Math.round((result.correct / result.total) * 100)
            : 0;

        const incorrect = result.total - result.correct;

        if (resultsPercentage) {
            resultsPercentage.textContent = `${percentage}%`;
        }

        if (resultsCorrect) {
            resultsCorrect.textContent = result.correct;
        }

        if (resultsIncorrect) {
            resultsIncorrect.textContent = incorrect;
        }

        if (resultsProgressBar) {
            resultsProgressBar.style.width = `${percentage}%`;
        }

        if (percentage === 100) {

            if (resultsMessage) {
                resultsMessage.textContent =
                    "Outstanding! You answered every question correctly.";
            }

            if (resultsIcon) {
                resultsIcon.textContent = "★";
            }

        } else if (percentage >= 80) {

            if (resultsMessage) {
                resultsMessage.textContent =
                    "Excellent work! You have demonstrated a strong understanding.";
            }

            if (resultsIcon) {
                resultsIcon.textContent = "✓";
            }

        } else if (percentage >= 60) {

            if (resultsMessage) {
                resultsMessage.textContent =
                    "Good progress! Review your mistakes and keep improving.";
            }

            if (resultsIcon) {
                resultsIcon.textContent = "✓";
            }

        } else {

            if (resultsMessage) {
                resultsMessage.textContent =
                    "Keep practising. Every attempt is an opportunity to improve.";
            }

            if (resultsIcon) {
                resultsIcon.textContent = "↗";
            }
        }

        resultsModal.classList.add("active");

        resultsModal.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        if (resultsCloseBtn) {
            resultsCloseBtn.focus();
        }
    }

    function closeResultsModal() {

        if (!resultsModal) return;

        resultsModal.classList.remove("active");

        resultsModal.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";
    }

    /* =========================================
       LOAD INTERACTIVE PAGE
    ========================================= */

    async function loadInteractivePage() {

        const requestNumber = ++currentLoadRequest;

        interactiveActivities = [];
currentActivityIndex = 0;

        if (!interactiveContainer) {
            console.error(
                "Interactive exercise container was not found."
            );
            return;
        }

        interactiveContainer.innerHTML = `
            <div class="loading-message">
                Loading interactive page...
            </div>
        `;

        setText(
            "interactive-unit-label",
            `UNIT ${String(unit).padStart(2, "0")}`
        );

        setText(
            "interactive-page-label",
            `PAGE ${page}`
        );

        setControlVisibility(checkInteractiveBtn, true);
        setControlVisibility(showAnswersBtn, true);
        setControlVisibility(tryAgainBtn, true);

        updateInteractiveNavigation();

        /* =====================================
           BUILD JSON FILE PATH
        ===================================== */

        const unitFolder = book === "activity-book"
    ? `unit_${unit}`
    : `unit-${String(unit).padStart(2, "0")}`;

const pageFile = `page-${String(page).padStart(2, "0")}.json`;

const contentPath =
    `content/${book}/${unitFolder}/${pageFile}`;

        console.log(
            "Interactive content URL:",
            new URL(contentPath, window.location.href).href
        );

        /* =====================================
           FETCH PAGE CONTENT
        ===================================== */

        try {

            const response = await fetch(contentPath, {
                cache: "no-cache"
            });

            if (!response.ok) {
                throw new Error(
                    `Page content not found (${response.status}).`
                );
            }

            const data = await response.json();

            // Ignore outdated requests.
            if (requestNumber !== currentLoadRequest) {
                return;
            }

            if (!data || !Array.isArray(data.activities)) {
                throw new Error(
                    "Invalid JSON structure. Expected an activities array."
                );
            }

           interactiveActivities = data.activities;
currentActivityIndex = 0;

if (!interactiveActivities.length) {
    throw new Error("No activities available.");
}

if (
    typeof ExerciseEngine === "undefined" ||
    typeof ExerciseEngine.render !== "function"
) {
    throw new Error("ExerciseEngine is not available.");
}

createExerciseNavigation();

renderCurrentExercise();

        } catch (error) {

            if (requestNumber !== currentLoadRequest) {
                return;
            }

            console.error(
                "Interactive page loading error:",
                error
            );

            interactiveActivities = [];

            interactiveContainer.innerHTML = `
                <div class="empty-state">
                    <h2>Interactive Page Coming Soon</h2>

                    <p>
                        Activities for this page have not been added yet.
                    </p>
                </div>
            `;
        }
    }

    /* =========================================
       CHECK ANSWERS
    ========================================= */

    if (checkInteractiveBtn) {

        checkInteractiveBtn.addEventListener("click", () => {

            if (!interactiveActivities.length) return;

           const currentActivity = interactiveActivities[currentActivityIndex];

const result = ExerciseEngine.checkAll(
    interactiveContainer,
    [currentActivity]
);

            if (!result || result.total === 0) return;

            openResultsModal(result);
        });
    }

    /* =========================================
       SHOW ALL ANSWERS
    ========================================= */

    if (showAnswersBtn) {

        showAnswersBtn.addEventListener("click", () => {

            if (!interactiveActivities.length) return;

           ExerciseEngine.showAllAnswers(
    interactiveContainer,
    [interactiveActivities[currentActivityIndex]]
);
        });
    }

    /* =========================================
       TRY AGAIN
    ========================================= */

    if (tryAgainBtn) {

        tryAgainBtn.addEventListener("click", () => {

            if (!interactiveActivities.length) return;

            renderCurrentExercise();
        });
    }

    /* =========================================
       RESULTS MODAL CONTROLS
    ========================================= */

    if (resultsCloseBtn) {
        resultsCloseBtn.addEventListener(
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

    if (resultsModal) {

        resultsModal.addEventListener("click", (event) => {

            if (event.target === resultsModal) {
                closeResultsModal();
            }
        });
    }

    document.addEventListener("keydown", (event) => {

        if (
            event.key === "Escape" &&
            resultsModal &&
            resultsModal.classList.contains("active")
        ) {
            closeResultsModal();
        }
    });

    /* =========================================
       RESULTS RETRY
    ========================================= */

    if (resultsRetryBtn) {

        resultsRetryBtn.addEventListener("click", () => {

            closeResultsModal();

            if (interactiveActivities.length) {
                renderCurrentExercise();
            }
        });
    }

   /* =========================================
   INITIALIZE
========================================= */

if (interactiveParams.get("mode") === "interactive") {
    loadInteractivePage();
}

})();
