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

const interactiveParams = new URLSearchParams(window.location.search);

const requestedBook = interactiveParams.get("book");

const book = requestedBook === "student" || !requestedBook
    ? "student-book"
    : requestedBook;

let unit = Number(interactiveParams.get("unit") || 1);

let page = Number(interactiveParams.get("page") || 1);

   let interactiveActivities = [];

   /* =========================================
   INTERACTIVE PAGE NAVIGATION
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

// Page numbers follow the existing book navigation.
const studentBookPages = {
    1: [6, 7, 8, 9, 10, 11],
    2: [12, 13, 14, 15, 16, 17],
    3: [18, 19, 20, 21, 22, 23, 24, 25],
    4: [26, 27, 28, 29, 30, 31],
    5: [32, 33, 34, 35, 36, 37],
    6: [38, 39, 40, 41, 42, 43, 44, 45],
    7: [46, 47, 48, 49, 50, 51],
    8: [52, 53, 54, 55, 56, 57],
    9: [58, 59, 60, 61, 62, 63, 64, 65],
    10: [66, 67, 68, 69, 70, 71],
    11: [72, 73, 74, 75, 76, 77],
    12: [78, 79, 80, 81, 82, 83, 84, 85]
};

const activityBookPages = {
    1: [106, 107],
    2: [107, 108],
    3: [109, 110],
    4: [111, 112],
    5: [113, 114],
    6: [115, 116],
    7: [117, 118],
    8: [119, 120],
    9: [121, 122],
    10: [123, 124],
    11: [125, 126],
    12: [127, 128]
};

const pageMap = book === "student-book"
    ? studentBookPages
    : activityBookPages;


function updateInteractiveNavigation() {

    const currentUnitPages = pageMap[unit] || [];

    const currentIndex = currentUnitPages.indexOf(page);

    if (currentIndex === -1) {

        previousPageBtn.disabled = true;
        nextPageBtn.disabled = true;

        pagePosition.textContent = `PAGE ${page}`;

        return;
    }

    // Disable Previous on the first page of each unit
    previousPageBtn.disabled = currentIndex === 0;

    // Disable Next on the last page of each unit
    nextPageBtn.disabled =
        currentIndex === currentUnitPages.length - 1;

    pagePosition.textContent =
        `UNIT ${String(unit).padStart(2, "0")} | PAGE ${page}`;
}

function navigateInteractivePage(direction) {

    const currentUnitPages = pageMap[unit] || [];

    const currentIndex = currentUnitPages.indexOf(page);

    if (currentIndex === -1) return;

    const targetIndex = currentIndex + direction;

    // Do not allow navigation outside the current unit
    if (
        targetIndex < 0 ||
        targetIndex >= currentUnitPages.length
    ) {
        return;
    }

    // Update current page
    page = currentUnitPages[targetIndex];

    // Update URL without reloading Practice Zone
    const newUrl = new URL(window.location.href);

    newUrl.searchParams.set(
        "book",
        interactiveParams.get("book") || "student"
    );

    newUrl.searchParams.set("unit", unit);
    newUrl.searchParams.set("page", page);

    window.history.replaceState({}, "", newUrl);

    closeResultsModal();

    loadInteractivePage();
}
   /* =========================================
   NAVIGATION BUTTON EVENTS
========================================= */

previousPageBtn.addEventListener("click", () => {
    navigateInteractivePage(-1);
});

nextPageBtn.addEventListener("click", () => {
    navigateInteractivePage(1);
});

   /* =========================================
   RESULTS MODAL FUNCTIONS
========================================= */

function openResultsModal(result) {

    const percentage = result.total > 0
        ? Math.round((result.correct / result.total) * 100)
        : 0;

    const incorrect = result.total - result.correct;

    resultsPercentage.textContent = `${percentage}%`;

    resultsCorrect.textContent = result.correct;

    resultsIncorrect.textContent = incorrect;

    resultsProgressBar.style.width = `${percentage}%`;

    if (percentage === 100) {

        resultsMessage.textContent =
            "Outstanding! You answered every question correctly.";

        resultsIcon.textContent = "★";

    } else if (percentage >= 80) {

        resultsMessage.textContent =
            "Excellent work! You have demonstrated a strong understanding.";

        resultsIcon.textContent = "✓";

    } else if (percentage >= 60) {

        resultsMessage.textContent =
            "Good progress! Review your mistakes and keep improving.";

        resultsIcon.textContent = "✓";

    } else {

        resultsMessage.textContent =
            "Keep practising. Every attempt is an opportunity to improve.";

        resultsIcon.textContent = "↗";

    }

    resultsModal.classList.add("active");

    resultsModal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    resultsCloseBtn.focus();

}


function closeResultsModal() {

    resultsModal.classList.remove("active");

    resultsModal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

}


/* =========================================
   LOAD CONTENT
========================================= */

async function loadInteractivePage() {
       // Reset previous page content
    interactiveActivities = [];

    interactiveContainer.innerHTML = `
        <div class="loading-message">
            Loading interactive page...
        </div>
    `;

    // Update page information
    document.getElementById("interactive-unit-label").textContent =
        `UNIT ${String(unit).padStart(2, "0")}`;

    document.getElementById("interactive-page-label").textContent =
        `PAGE ${page}`;

    // Restore controls before checking the page type
    checkInteractiveBtn.style.display = "";
    showAnswersBtn.style.display = "";
    tryAgainBtn.style.display = "";

    updateInteractiveNavigation();

    // =====================================
    // PAGE 11: LOAD BOARD GAME
    // =====================================

    if (page === 11) {

        checkInteractiveBtn.style.display = "none";
        showAnswersBtn.style.display = "none";
        tryAgainBtn.style.display = "none";

        try {

            await BoardGame.init(interactiveContainer, { unit });

        } catch (error) {

            console.error("Board game loading error:", error);

            interactiveContainer.innerHTML = `
                <div class="empty-state">
                    <h2>Board Game Unavailable</h2>
                    <p>There was a problem loading this board game.</p>
                </div>
            `;

        }

        return;
    }

    // =====================================
    // ALL OTHER PAGES: EXISTING JSON SYSTEM
    // =====================================

      const unitFolder = `unit-${String(unit).padStart(2, "0")}`;

    const pageFile = `page-${String(page).padStart(2, "0")}.json`;

    const contentPath =
        `content/${book}/${unitFolder}/${pageFile}`;

    console.log(
        "Interactive content URL:",
        new URL(contentPath, window.location.href).href
    );

    try {

        const response = await fetch(contentPath);

        if (!response.ok) {
            throw new Error("Page content not found.");
        }

        const data = await response.json();

        interactiveActivities = data.activities || [];

        if (!interactiveActivities.length) {
            throw new Error("No activities available.");
        }

        ExerciseEngine.render(
            interactiveContainer,
            interactiveActivities
        );

    }

    catch (error) {

        console.error(error);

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

checkInteractiveBtn.addEventListener("click", () => {

    if (!interactiveActivities.length) return;

    const result = ExerciseEngine.checkAll(
        interactiveContainer,
        interactiveActivities
    );

    if (result.total === 0) return;

    openResultsModal(result);

});


/* =========================================
   SHOW ALL ANSWERS
========================================= */

showAnswersBtn.addEventListener("click", () => {

    if (!interactiveActivities.length) return;

    ExerciseEngine.showAllAnswers(
        interactiveContainer,
        interactiveActivities
    );

});


/* =========================================
   TRY AGAIN
========================================= */

tryAgainBtn.addEventListener("click", () => {

    if (!interactiveActivities.length) return;

    ExerciseEngine.reset(interactiveContainer);

});

/* =========================================
   RESULTS MODAL CONTROLS
========================================= */

resultsCloseBtn.addEventListener("click", closeResultsModal);

resultsCloseAction.addEventListener("click", closeResultsModal);

resultsModal.addEventListener("click", (event) => {

    if (event.target === resultsModal) {
        closeResultsModal();
    }

});

document.addEventListener("keydown", (event) => {

    if (
        event.key === "Escape" &&
        resultsModal.classList.contains("active")
    ) {
        closeResultsModal();
    }

});


/* =========================================
   RESULTS RETRY
========================================= */

resultsRetryBtn.addEventListener("click", () => {

    closeResultsModal();

    ExerciseEngine.reset(interactiveContainer);

});
/* =========================================
   INITIALIZE
========================================= */

loadInteractivePage();

 })();
