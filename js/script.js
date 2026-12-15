const slideImage = document.getElementById("slide-image");
const slideContainer = document.querySelector(".slide-container");
const homeBtn = document.getElementById("home-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
document.addEventListener("DOMContentLoaded", () => {
    });
const studentDropdownLinks = document.querySelectorAll("#students-book-dropdown a");
const activityDropdownLinks = document.querySelectorAll("#activity-book-dropdown a");
const dropdownBtns = document.querySelectorAll(
    ".dropdown-btn:not(#interactive-practice-btn)"
);

const audioBtn = document.getElementById("audio-btn");
const audioListContainer = document.getElementById("audio-list-container");
const audioPlayer = document.getElementById("slide-audio");
const audioSource = document.getElementById("audio-source");
const hideAudioBtn = document.getElementById("hide-audio-btn");

// Show audio player and hide button
function showAudioPlayer() {
    audioPlayer.style.display = "block";
    hideAudioBtn.style.display = "inline-block";
}

// Hide audio player when hide button is clicked
hideAudioBtn.addEventListener("click", () => {
    audioPlayer.style.display = "none";
    hideAudioBtn.style.display = "none";
});
let currentImages = [];
let currentIndex = 0;
let currentScale = 1;
/* =========================================
   INTERACTIVE PRACTICE PAGE SYNCHRONIZATION
========================================= */

window.addEventListener("message", function(event) {

    if (event.origin !== window.location.origin) return;

    const practiceFrame = document.getElementById("practice-frame");

    if (
        !practiceFrame ||
        event.source !== practiceFrame.contentWindow
    ) {
        return;
    }

    const data = event.data;

    if (!data || data.type !== "poliglota:book-page-change") {
        return;
    }

    const bookType = data.bookType;
    const unit = Number(data.unit);
    const pageNum = Number(data.pageNum);

    if (
        !["student", "activity"].includes(bookType) ||
        !Number.isInteger(unit) ||
        !Number.isInteger(pageNum)
    ) {
        return;
    }

    const expectedFolder = bookType === "student"
        ? "student-book-pages"
        : "activity-book-pages";

    const targetPattern = new RegExp(
        `${expectedFolder}/unit_${unit}/page${pageNum}\\.jpg$`,
        "i"
    );

    let targetIndex = currentImages.findIndex(imagePath =>
        targetPattern.test(imagePath)
    );

    // Load the requested unit if it is not currently displayed.
    if (targetIndex === -1) {
        if (bookType === "student") {
            loadStudentUnit(unit);
        } else {
            loadActivityUnit(unit);
        }

        targetIndex = currentImages.findIndex(imagePath =>
            targetPattern.test(imagePath)
        );
    }

    if (targetIndex === -1) {
        console.warn("Could not find requested book page:", data);
        return;
    }

    currentIndex = targetIndex;

    loadImage(currentImages[currentIndex]);

    saveCurrentState(bookType, unit, pageNum);

});
// ==========================
// SAVE CURRENT PAGE STATE
// ==========================
function saveCurrentState(bookType, unit, pageNum) {
    localStorage.setItem("pptkb1State", JSON.stringify({ bookType, unit, pageNum }));
}
// ==========================
// SAVE ACTIVE ENVIRONMENT
// ==========================

function saveEnvironmentState(environment, iframeSrc = "") {

    localStorage.setItem("pptkb1Environment", JSON.stringify({
        environment,
        iframeSrc
    }));

}

function clearEnvironmentState() {

    localStorage.removeItem("pptkb1Environment");

}
// ==========================
// DROPDOWN TOGGLE — FIXED
// ==========================

const controlBar = document.querySelector(".control-bar");

const dropdownMap = new Map();

let activeDropdownButton = null;


// Move dropdown panels outside sidebar
dropdownBtns.forEach(btn => {

    const panel = btn.parentElement.querySelector(".dropdown-content");

    if (!panel) return;

    dropdownMap.set(btn, panel);

    document.body.appendChild(panel);

});


// Position dropdown beside its corresponding icon
function positionDropdown(btn, panel) {

    const sidebarRect = controlBar.getBoundingClientRect();
    const buttonRect = btn.getBoundingClientRect();

    const panelHeight = panel.offsetHeight;

    const maxTop = Math.max(
        10,
        window.innerHeight - panelHeight - 10
    );

    const top = Math.min(
        Math.max(10, buttonRect.top),
        maxTop
    );

    panel.style.left = `${sidebarRect.right + 8}px`;
    panel.style.top = `${top}px`;
}
function closeDropdowns() {

    dropdownMap.forEach((panel, btn) => {

        panel.classList.remove("dropdown-open");

        btn.parentElement.classList.remove("show");

    });

    activeDropdownButton = null;

}

// Open and close dropdowns — ICON AND LABEL

dropdownMap.forEach((panel, btn) => {

    const dropdown = btn.parentElement;

    dropdown.addEventListener("click", function(e) {

        e.preventDefault();
        e.stopPropagation();

        const alreadyOpen =
            panel.classList.contains("dropdown-open");

        closeDropdowns();

        if (!alreadyOpen) {

            dropdown.classList.add("show");

            panel.classList.add("dropdown-open");

            activeDropdownButton = btn;

            positionDropdown(btn, panel);

        }

    });

});


// Prevent clicks inside dropdown from closing it
dropdownMap.forEach(panel => {

    panel.addEventListener("click", function(e) {

        e.stopPropagation();

    });

});


// Close when clicking outside
window.addEventListener("click", function() {

    closeDropdowns();

});


// Reposition while scrolling
controlBar.addEventListener("scroll", function() {

    if (!activeDropdownButton) return;

    const panel = dropdownMap.get(activeDropdownButton);

    if (panel) {

        positionDropdown(activeDropdownButton, panel);

    }

});


// Reposition when resizing
window.addEventListener("resize", function() {

    if (!activeDropdownButton) return;

    const panel = dropdownMap.get(activeDropdownButton);

    if (panel) {

        positionDropdown(activeDropdownButton, panel);

    }

});
// ==========================
// LOAD IMAGE FUNCTION
// ==========================
function autoFitImage() {
        slideContainer.classList.remove("is-zoomed");
    slideContainer.scrollLeft = 0;
    slideContainer.scrollTop = 0;
    const containerWidth = slideContainer.clientWidth;
    const containerHeight = slideContainer.clientHeight;
    const imgWidth = slideImage.naturalWidth;
    const imgHeight = slideImage.naturalHeight;

    const scaleX = containerWidth / imgWidth;
    const scaleY = containerHeight / imgHeight;

    currentScale = Math.min(scaleX, scaleY);

    slideImage.style.width = imgWidth * currentScale + "px";
    slideImage.style.height = imgHeight * currentScale + "px";
}

function loadImage(src) {

    slideImage.style.display = "block";

    slideImage.onload = function() {
        autoFitImage();
    };

    slideImage.src = src;
}
// ==========================
// PREVENT IMAGE SAVING
// ==========================

// Disable right-click on the presentation image
slideImage.addEventListener("contextmenu", function(e) {
    e.preventDefault();
});

// Prevent dragging the presentation image
slideImage.addEventListener("dragstart", function(e) {
    e.preventDefault();
});
// ==========================
// HOME PAGE
// ==========================
function loadHome() {

    currentImages = [];
    currentIndex = 0;

    slideImage.onload = null;
    slideImage.removeAttribute("src");

    // Hide the image completely
    slideImage.style.display = "none";

    prevBtn.style.display = "none";
    nextBtn.style.display = "none";
}
// ==========================
// STUDENT BOOK
// ==========================
function loadStudentUnit(unitNumber) {
    currentImages = [];
    currentIndex = 0;

    const folderName = "unit_" + unitNumber;
    const basePath = `images/student-book-pages/${folderName}/`;

    let pageNumbers = [];
    switch(unitNumber) {
        case "1": pageNumbers = [7,8,9,10,11,12,13,14]; break;
        case "2": pageNumbers = [15,16,17,18,19,20,21,22]; break;
        case "3": pageNumbers = [23,24,25,25,26,27,28,29,30]; break;
        case "4": pageNumbers = [31,32,33,34,35,36,37,38,39,40]; break;
        case "5": pageNumbers = [41,42,43,44,45,46,47,48,49,50]; break;
        case "6": pageNumbers = [51,52,53,54,55,56,57,58,59,60]; break;
        case "7": pageNumbers = [61,62,63,64,65,66,67,68,69,70]; break;
        case "8": pageNumbers = [71,72,73,74,75,76,77,78,79,80]; break;
        case "9": pageNumbers = [81,82,83,84,85,86,87,88,89,90]; break;
        case "10": pageNumbers = [91,92,93,94,95,96,97,98,99,100]; break;
        case "11": pageNumbers = [101,102,103,104,105,106,107,108,109,110]; break;
        case "12": pageNumbers = [111,112,113,114,115,116,117,118,119,120]; break;
        default: pageNumbers = []; break;


    }

    pageNumbers.forEach(num => {
        currentImages.push(basePath + "page" + num + ".jpg");
    });

    loadImage(currentImages[currentIndex]);
    prevBtn.style.display = "block";
    nextBtn.style.display = "block";
}

// ==========================
// ACTIVITY BOOK
// ==========================
function loadActivityUnit(unitNumber) {
    currentImages = [];
    currentIndex = 0;

    const folderName = "unit_" + unitNumber;
    const basePath = `images/activity-book-pages/${folderName}/`;

    let pageNumbers = [];
    switch(unitNumber) {
             case "1": pageNumbers = [6,7,8,9,10,11]; break;
        case "2": pageNumbers = [12,13,14,15,16,17]; break;
        case "3": pageNumbers = [18,19,20,21,22,23]; break;
        case "4": pageNumbers = [24,25,26,27,28,29]; break;
        case "5": pageNumbers = [30,31,32,33,34,35]; break;
        case "6": pageNumbers = [38,39,40,41,42,43]; break;
        case "7": pageNumbers = [44,45,46,47,48,49]; break;
        case "8": pageNumbers = [50,51,52,53,54,55]; break;
        case "9": pageNumbers = [56,57,58,59,60,61]; break;
        case "10": pageNumbers = [62,63,64,65,66,67]; break;
        case "11": pageNumbers = [70,71,72,73,74,75]; break;
        case "12": pageNumbers = [76,77,78,79,80,81]; break;

        default: pageNumbers = []; break;
    }

    pageNumbers.forEach(num => {
        currentImages.push(basePath + "page" + num + ".jpg");
    });

    if (currentImages.length > 1) {
        prevBtn.style.display = "block";
        nextBtn.style.display = "block";
    } else {
        prevBtn.style.display = "none";
        nextBtn.style.display = "none";
    }

    loadImage(currentImages[currentIndex]);
}






// ==========================
// DROPDOWN EVENTS
// ==========================
studentDropdownLinks.forEach(link => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        const unit = link.getAttribute("data-unit");
        loadStudentUnit(unit);
        // Save state
        saveCurrentState(
            "student",
            unit,
            parseInt(currentImages[currentIndex].match(/page(\d+)/)[1])
        );
    });
});

activityDropdownLinks.forEach(link => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        const unit = link.getAttribute("data-unit");
        loadActivityUnit(unit);
        // Save state
        saveCurrentState(
            "activity",
            unit,
            parseInt(currentImages[currentIndex].match(/page(\d+)/)[1])
        );
    });
});

// ==========================
// NAVIGATION
// ==========================
prevBtn.addEventListener("click", () => {
    if (currentIndex > 0) {
        currentIndex--;
        loadImage(currentImages[currentIndex]);
         // Save state
        saveCurrentState(
            currentImages[currentIndex].includes("student-book-pages") ? "student" : "activity",
            currentImages[currentIndex].match(/unit_(\d+)/)[1],
            currentImages[currentIndex].match(/page(\d+)/)[1]
        );
    }
});

nextBtn.addEventListener("click", () => {
    if (currentIndex < currentImages.length - 1) {
        currentIndex++;
        loadImage(currentImages[currentIndex]);
         // Save state
        saveCurrentState(
            currentImages[currentIndex].includes("student-book-pages") ? "student" : "activity",
            currentImages[currentIndex].match(/unit_(\d+)/)[1],
            currentImages[currentIndex].match(/page(\d+)/)[1]
        );
    }
});

// ==========================
// ZOOM SYSTEM
// ==========================

// Minimum and maximum zoom
const MIN_ZOOM = 0.1;
const MAX_ZOOM = 5;

// Apply zoom ONLY to the slide image
function applyZoom() {

    if (!slideImage.naturalWidth || !slideImage.naturalHeight) {
        return;
    }

    slideImage.style.width =
        (slideImage.naturalWidth * currentScale) + "px";

    slideImage.style.height =
        (slideImage.naturalHeight * currentScale) + "px";

    const isOverflowing =
        slideImage.offsetWidth > slideContainer.clientWidth ||
        slideImage.offsetHeight > slideContainer.clientHeight;

    slideContainer.classList.toggle("is-zoomed", isOverflowing);

    // Keep the enlarged page centred in the visible area
    slideContainer.scrollLeft = Math.max(
        0,
        (slideImage.offsetWidth - slideContainer.clientWidth) / 2
    );

    slideContainer.scrollTop = Math.max(
        0,
        (slideImage.offsetHeight - slideContainer.clientHeight) / 2
    );

    resizeEditCanvas();
}


// ==========================
// COMPUTER — CTRL + MOUSE WHEEL
// ==========================

slideContainer.addEventListener("wheel", function(e) {

    if (!e.ctrlKey) return;

    e.preventDefault();

    if (e.deltaY < 0) {

        currentScale += 0.1;

    } else {

        currentScale -= 0.1;
    }

    currentScale = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, currentScale)
    );

    applyZoom();

}, { passive: false });


// ==========================
// ANDROID / TOUCH — PINCH ZOOM
// ==========================

let pinchStartDistance = null;
let pinchStartScale = 1;


// Calculate distance between two fingers
function getTouchDistance(touch1, touch2) {

    const dx = touch2.clientX - touch1.clientX;
    const dy = touch2.clientY - touch1.clientY;

    return Math.sqrt(
        dx * dx + dy * dy
    );
}


// Start pinch
slideContainer.addEventListener("touchstart", function(e) {

    if (e.touches.length !== 2) return;

    e.preventDefault();

    pinchStartDistance = getTouchDistance(
        e.touches[0],
        e.touches[1]
    );

    // Remember the zoom level when the pinch begins
    pinchStartScale = currentScale;

}, { passive: false });


// Continue pinch
slideContainer.addEventListener("touchmove", function(e) {

    if (e.touches.length !== 2) return;

    e.preventDefault();

    const currentDistance = getTouchDistance(
        e.touches[0],
        e.touches[1]
    );

    if (!pinchStartDistance) return;

    // How much the fingers moved apart/together
    const scaleChange =
        currentDistance / pinchStartDistance;

    // Calculate new zoom
    currentScale =
        pinchStartScale * scaleChange;

    // Limit zoom
    currentScale = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, currentScale)
    );

    applyZoom();

}, { passive: false });


// Finish pinch
slideContainer.addEventListener("touchend", function(e) {

    if (e.touches.length < 2) {

        pinchStartDistance = null;

        // currentScale is deliberately NOT reset
        // The zoom remains exactly where the user left it.
    }

}, { passive: false });


// Also handle cancelled touches
slideContainer.addEventListener("touchcancel", function() {

    pinchStartDistance = null;

}, { passive: false });
// ==========================
// HOME BUTTON
// ==========================
homeBtn.addEventListener("click", function(e) {
    e.preventDefault();
    loadHome();
});

// ==========================
// RESTORE PREVIOUS SESSION
// ==========================

window.addEventListener("load", () => {

    const navigationEntries = performance.getEntriesByType("navigation");

    const isReload =
        navigationEntries.length > 0 &&
        navigationEntries[0].type === "reload";

    if (!isReload) {

        loadHome();
        return;

    }

    // RESTORE PRESENTATION PAGE

    const savedState = localStorage.getItem("pptkb1State");

    if (savedState) {

        const { bookType, unit, pageNum } = JSON.parse(savedState);

        if (bookType === "student") {

            loadStudentUnit(unit);

        } else if (bookType === "activity") {

            loadActivityUnit(unit);

        }

        const savedIndex = currentImages.findIndex(src =>
            src.includes(`page${pageNum}.jpg`)
        );

        if (savedIndex >= 0) {

            currentIndex = savedIndex;
            loadImage(currentImages[currentIndex]);

        }

    } else {

        loadHome();

    }


    // RESTORE ACTIVE ENVIRONMENT

    const savedEnvironment = localStorage.getItem("pptkb1Environment");

    if (!savedEnvironment) return;

    let environmentState;

    try {

        environmentState = JSON.parse(savedEnvironment);

    } catch (error) {

        clearEnvironmentState();
        return;

    }


    // RESTORE PRACTICE

    if (environmentState.environment === "practice") {

        practiceFrame.src = environmentState.iframeSrc;

        practiceEnvironment.classList.add("active");

        const page = getCurrentPracticePage();

        if (page) {

            practicePageLabel.textContent =
                `${page.book.toUpperCase()} BOOK | ` +
                `UNIT ${String(page.unit).padStart(2, "0")} | ` +
                `PAGE ${page.page}`;

        }

    }


    // RESTORE GAMES

    if (environmentState.environment === "games") {

        gamesEnvironment.classList.add("active");

        const savedGameState = environmentState.iframeSrc;

        const savedUnit = sessionStorage.getItem(
            "poliglotaSelectedGameUnit"
        );

        if (savedUnit) {

            selectedGameUnit = Number(savedUnit);

            selectedGameUnitLabel.textContent =
                `Unit ${String(selectedGameUnit).padStart(2, "0")}`;

            gameViewerUnitLabel.textContent =
                `UNIT ${String(selectedGameUnit).padStart(2, "0")}`;

        }

        if (savedGameState === "unit-screen") {

            gamesUnitScreen.classList.add("active");
            gamesHub.classList.remove("active");
            gameViewer.classList.remove("active");

        }

        else if (savedGameState === "hub") {

            gamesUnitScreen.classList.remove("active");
            gamesHub.classList.add("active");
            gameViewer.classList.remove("active");

        }

        else {

            gamesUnitScreen.classList.remove("active");
            gamesHub.classList.remove("active");
            gameViewer.classList.add("active");

            gameFrame.src = savedGameState;

        }

    }
// ==========================
// RESTORE SPEAKING
// ==========================

if (environmentState.environment === "speaking") {

    speakingFrame.src = environmentState.iframeSrc;

    speakingEnvironment.classList.add("active");

    const page = getCurrentPracticePage();

    if (page && page.book === "student") {

        speakingPageLabel.textContent =
            `STUDENT BOOK | UNIT ${String(page.unit).padStart(2, "0")} | PAGE ${page.page}`;

    }

}
});

// ==========================
// AUDIO FUNCTIONALITY FOR ALL UNITS
// ==========================

audioBtn.addEventListener("click", function(e) {
    e.preventDefault();
    e.stopPropagation();
  // TOGGLE: hide if already visible
    if (audioListContainer.style.display === "flex") {
        audioListContainer.style.display = "none";
        return;
    }
    // Clear previous buttons
    audioListContainer.innerHTML = "";
    audioListContainer.style.display = "flex";

   if (!currentImages || currentImages.length === 0) {
    audioListContainer.style.display = "none";
    return;
}

const pageSrc = currentImages[currentIndex];

if (!pageSrc) {
    console.error("Audio error: current page is undefined.", {
        currentImages,
        currentIndex
    });

    audioListContainer.style.display = "none";
    return;
}

// Determine if Student or Activity Book
let bookType;

if (pageSrc.includes("student-book-pages")) {
    bookType = "student";
} 
else if (pageSrc.includes("activity-book-pages")) {
    bookType = "activity";
} 
else {
    audioListContainer.style.display = "none";
    return;
}

    // Extract unit number
    const unitMatch = pageSrc.match(/unit_(\d+)/i);
    if (!unitMatch) return;
    const unit = parseInt(unitMatch[1]);

    // Extract page number
    const pageMatch = pageSrc.match(/page(\d+)/i);
    if (!pageMatch) return;
    const pageNum = parseInt(pageMatch[1]);

    // Define audio tracks for all units (Student Book)
    const studentBookAudioTracks = {
        1: {8:["page8_Track_1.1","page8_Track_1.2"],9:["page9_Track_1.3","page9_Track_1.4"],10:["page10_Track_1.5"],11:["page11_Track_1.6","page11_Track_1.7"],12:["page12_Track_1.8","page12_Track_1.9"],13:["page13_Track_1.10","page13_Track_1.11","page13_Track_1.12"]},
        2: {16:["page16_Track_2.1","page16_Track_2.2","page16_Track_2.3"],17:["page17_Track_2.4","page17_Track_2.5"],18:["page18_Track_2.6"],19:["page19_Track_2.7","page19_Track_2.8","page19_Track_2.9"],20:["page20_Track_2.10","page20_Track_2.11"],21:["page21_Track_2.12","page21_Track_2.13","page21_Track_2.14","page21_Track_2.15"]},
        3: {23:["page23_Track_3.1"],24:["page24_Track_3.2","page24_Track_3.3"],25:["page25_Track_3.4","page25_Track_3.5","page25_Track_3.6"],26:["page26_Track_3.7","page26_Track_3.8"],27:["page27_Track_3.9"],28:["page28_Track_3.10","page28_Track_3.11"],29:["page29_Track_3.12"]},
        4: {31:["page31_Track_4.1"],32:["page32_Track_4.2"],33:["page33_Track_4.3","page33_Track_4.4","page33_Track_4.5","page33_Track_4.6"],34:["page34_Track_4.7","page34_Track_4.8"],35:["page35_Track_4.9","page35_Track_4.10"],36:["page36_Track_4.11","page36_Track_4.12","page36_Track_4.13"],38:["page38_Track_4.14","page38_Track_4.15","page38_Track_4.16","page38_Track_4.17"],39:["page39_Track_4.18","page39_Track_4.19","page39_Track_4.20"]},
        5: {42:["page42_Track_5.1","page42_Track_5.2"],43:["page43_Track_5.3","page43_Track_5.4","page43_Track_5.5","page43_Track_5.6"],44:["page44_Track_5.7"],45:["page45_Track_5.8","page45_Track_5.9"],46:["page46_Track_5.10","page46_Track_5.11"],47:["page47_Track_5.12"],48:["page48_Track_5.13"],49:["page49_Track_5.14","page49_Track_5.15","page49_Track_5.16","page49_Track_5.17"]},
        6: {52:["page52_Track_6.1","page52_Track_6.2"],53:["page53_Track_6.3","page53_Track_6.4"],54:["page54_Track_6.5","page54_Track_6.6","page54_Track_6.7","page54_Track_6.8"],55:["page55_Track_6.9","page55_Track_6.10"],56:["page56_Track_6.11"],57:["page57_Track_6.12","page57_Track_6.13"],58:["page58_Track_6.14","page58_Track_6.15"],59:["page59_Track_6.16"]},
        7: {62:["page62_Track_7.1","page62_Track_7.2"],63:["page63_Track_7.3"],64:["page64_Track_7.4"],65:["page65_Track_7.5","page65_Track_7.6","page65_Track_7.7"],66:["page66_Track_7.8"],67:["page67_Track_7.9"],69:["page69_Track_7.10","page69_Track_7.11"]},
        8: {72:["page72_Track_8.1","page72_Track_8.2","page72_Track_8.3"],73:["page73_Track_8.4","page73_Track_8.5"],74:["page74_Track_8.6"],75:["page75_Track_8.7","page75_Track_8.8","page75_Track_8.9"],76:["page76_Track_8.10"],78:["page78_Track_8.11","page78_Track_8.12"],79:["page79_Track_8.13"]},
        9: {82:["page82_Track_9.1","page82_Track_9.2","page82_Track_9.3","page82_Track_9.4","page82_Track_9.5"],83:["page83_Track_9.6","page83_Track_9.7"],84:["page84_Track_9.8","page84_Track_9.9","page84_Track_9.10","page84_Track_9.11"],85:["page85_Track_9.12"],86:["page86_Track_9.13"],87:["page87_Track_9.14"],88:["page88_Track_9.15"],89:["page89_Track_9.16","page89_Track_9.17","page89_Track_9.18","page89_Track_9.19","page89_Track_9.20"]},
        10: {92:["page92_Track_10.1","page92_Track_10.2"],93:["page93_Track_10.3","page93_Track_10.4","page93_Track_10.5","page93_Track_10.6"],94:["page94_Track_10.7"],95:["page95_Track_10.8","page95_Track_10.9"],97:["page97_Track_10.10"],99:["page99_Track_10.11"]},
        11: {102:["page102_Track_11.1"],103:["page103_Track_11.2","page103_Track_11.3","page103_Track_11.4"],104:["page104_Track_11.5","page104_Track_11.6"],105:["page105_Track_11.7"],106:["page106_Track_11.8"],107:["page107_Track_11.9"],108:["page108_Track_11.10"],109:["page109_Track_11.11"]},
        12: {112:["page112_Track_12.1","page112_Track_12.2"],113:["page113_Track_12.3","page113_Track_12.4"],114:["page114_Track_12.5","page114_Track_12.6"],115:["page115_Track_12.7","page115_Track_12.8"],118:["page118_Track_12.9"],119:["page119_Track_12.10"]},
        
    };


    // Define audio tracks for all units (Activity Book)
    const activityBookAudioTracks = {
        1: {4:["page4_Track_02"],6:["page6_Track_03"],7:["page7_Track_04"]},
        2: {10:["page10_Track_05"],12:["page12_Track_06"],16:["page16_Track_07"]},
        3: {18:["page18_Track_08"],19:["page19_Track_09"],20:["page20_Track_10"],21:["page21_Track_11"],22:["page22_Track_12"]},
        4: {24:["page24_Track_13"],25:["page25_Track_14"],26:["page26_Track_15"],28:["page28_Track_16"]},
        5: {34:["page34_Track_18"],36:["page36_Track_19"],38:["page38_Track_20"]},
        6: {40:["page40_Track_21"],41:["page41_Track_22"],42:["page42_Track_23"],46:["page46_Track_24"]},
        7: {48:["page48_Track_25"],50:["page50_Track_26"],52:["page52_Track_27"]},
        8: {54:["page54_Track_28"],55:["page55_Track_29"],56:["page56_Track_30","page56_Track_31"],57:["page57_Track_32"],60:["page60_Track_33"],62:["page62_Track_34"]},
        9: {64:["page64_Track_35"],66:["page66_Track_36"]},
        10: {70:["page70_Track_37"],72:["page72_Track_38"],73:["page73_Track_39"]},
        11: {78:["page78_Track_40"],80:["page80_Track_41"]},
        12: {84:["page84_Track_42"],86:["page86_Track_43"],87:["page87_Track_44"] }
    };


    // Pick the correct track list
    let tracks;
    if (bookType === "student") tracks = studentBookAudioTracks[unit] ? studentBookAudioTracks[unit][pageNum] || [] : [];
    else tracks = activityBookAudioTracks[unit] ? activityBookAudioTracks[unit][pageNum] || [] : [];

    if (tracks.length === 0) {
        
        return;
    }

    // Create buttons for each track
    tracks.forEach(track => {
        const btn = document.createElement("button");
        const trackNumber = track.split("_")[2]; // get number
        btn.textContent = `Audio ${trackNumber}`;

        btn.addEventListener("click", () => {
            const folder = bookType === "student" ? "student-book-audios" : "activity_book_audios";
            audioSource.src = `audios/${folder}/unit_${unit}/${track}.mp3`;
            audioPlayer.load();
            showAudioPlayer(); // <-- use the new function
            audioPlayer.controls = true;
            audioPlayer.setAttribute("controlsList", "nodownload");
        });

        audioListContainer.appendChild(btn);
    });
});

// Hide audio list if click outside
window.addEventListener("click", () => {
    audioListContainer.style.display = "none";
});
// ==========================
// VIDEO FUNCTIONALITY
// ==========================

const videoBtn = document.querySelector('a img[alt="Videos"]')?.parentElement;

const videoListContainer = document.createElement("div");
videoListContainer.id = "video-list-container";
document.body.appendChild(videoListContainer);

const videoPlayer = document.getElementById("slide-video");
const videoSource = document.getElementById("video-source");
const hideVideoBtn = document.getElementById("hide-video-btn");

// SHOW VIDEO PLAYER

function showVideoPlayer() {
    videoPlayer.style.display = "block";
    hideVideoBtn.style.display = "inline-block";
}

// HIDE VIDEO PLAYER

hideVideoBtn.addEventListener("click", () => {
    videoPlayer.pause();
    videoPlayer.style.display = "none";
    hideVideoBtn.style.display = "none";
});

// FULLSCREEN

videoPlayer.addEventListener("dblclick", () => {
    if (!document.fullscreenElement) {
        videoPlayer.requestFullscreen().catch(err => console.log(err));
    } else {
        document.exitFullscreen();
    }
});

// VIDEO MAPPING: UNIT → PAGE → VIDEO FILES

const unitVideos = {
    1: {
        7: ["Headway-Openers---Beginner---Unit-1"],
        10: ["Hw5e-Beginner-U01---Hello!"]
    },
    2: {
        15: ["Headway-Openers---Beginner---Unit-2"],
        20: ["Hw5e-Beginner-U02---About-Me"]
    },
    3: {
        23: ["Headway-Openers---Beginner---Unit-3"],
        25: ["Hw5e-Beginner-U03---A-Profile-Paula-Harrid"]
    },
    4: {
        31: ["Headway-Openers---Beginner---Unit-4"],
        34: ["Hw5e-Beginner-U04---Ethans-Life"]
    },
    5: {
        41: ["Headway-Openers---Beginner---Unit-5"],
        43: ["Hw5e-Beginner-U05---International-Food"]
    },
    6: {
        51: ["Headway-Openers---Beginner---Unit-6"],
        55: ["Hw5e-Beginner-U06---Saras-Day"]
    },
    7: {
        61: ["Headway-Openers---Beginner---Unit-7"],
        63: ["Hw5e-Beginner-U07---I-Love-To-Shop!"]
    },
    8: {
        71: ["Headway-Openers---Beginner---Unit-8"],
        74: ["Hw5e-Beginner-U08---A-Houseboat-In-Sausalito"]
    },
    9: {
        81: ["Headway-Openers---Beginner---Unit-9"],
        83: ["Hw5e-Beginner-U09---Steve-Jobs-A-Life"]
    },
    10: {
        91: ["Headway-Openers---Beginner---Unit-10"],
        93: ["Hw5e-Beginner-U10---What-Did-You-Do-Last-Weekend"]
    },
    11: {
        101: ["Headway-Openers---Beginner---Unit-11"],
        103: ["Hw5e-Beginner-U11---The-Living-Craft-Show"]
    },
    12: {
        111: ["Headway-Openers---Beginner---Unit-12"],
        113: ["Hw5e-Beginner-U12---The-Los-Angeles-Food-Trucks"]
    }
};

// ==========================
// LOAD VIDEO (.Mp4 / .mp4)
// ==========================

async function loadVideoWithExtension(track, unitFolder) {

    const extensions = [".Mp4", ".mp4"];

    for (const extension of extensions) {

        const videoPath = `/video/${unitFolder}/${track}${extension}`;

        try {

            const response = await fetch(videoPath, {
                method: "HEAD",
                cache: "no-store"
            });

            if (response.ok) {

                console.log("Video found:", videoPath);

                videoPlayer.pause();

                videoSource.src = videoPath;

                videoPlayer.load();

                return;
            }

        } catch (error) {
            console.log("Checking next extension:", extension);
        }
    }

    console.error("Video not found:", track);

    alert("Video not found. Check the filename and extension on GitHub.");
}
// ==========================
// VIDEO BUTTON
// ==========================

if (videoBtn) {

    videoBtn.addEventListener("click", function(e) {

        e.preventDefault();
        e.stopPropagation();

        if (videoListContainer.style.display === "flex") {
            videoListContainer.style.display = "none";
            return;
        }

        videoListContainer.innerHTML = "";

        if (!currentImages.length) return;

        const pageSrc = currentImages[currentIndex];

        if (!pageSrc.includes("student-book-pages")) return;

        const unitMatch = pageSrc.match(/unit_(\d+)/i);
        const pageMatch = pageSrc.match(/page(\d+)/i);

        if (!unitMatch || !pageMatch) return;

        const unit = Number(unitMatch[1]);
        const pageNum = Number(pageMatch[1]);

        const tracks = unitVideos[unit]?.[pageNum] || [];

        if (!tracks.length) return;

        const unitFolder = `unit_${unit}`;

        tracks.forEach((track, index) => {

            const btn = document.createElement("button");

            btn.textContent = `Video ${index + 1}`;

            btn.addEventListener("click", (e) => {

                e.preventDefault();
                e.stopPropagation();

                loadVideoWithExtension(track, unitFolder);

                showVideoPlayer();

                videoListContainer.style.display = "none";

            });

            videoListContainer.appendChild(btn);

        });

        videoListContainer.style.display = "flex";

    });

}

// ==========================
// HIDE VIDEO LIST WHEN CLICKING OUTSIDE
// ==========================

window.addEventListener("click", () => {
    videoListContainer.style.display = "none";
});
/* =========================================================
   GAMES ENVIRONMENT
========================================================= */

const gamesBtn = document.getElementById("games-btn");

const gamesEnvironment = document.getElementById("games-environment");

const gamesUnitScreen = document.getElementById("games-unit-screen");
const gamesHub = document.getElementById("games-hub");
const gameViewer = document.getElementById("game-viewer");

const gameFrame = document.getElementById("game-frame");

const gameCards = document.querySelectorAll(".game-card");
const gameUnitCards = document.querySelectorAll(".games-unit-card");

const selectedGameUnitLabel = document.getElementById("selected-game-unit-label");
const gameViewerUnitLabel = document.getElementById("game-viewer-unit-label");

const changeGameUnitBtn = document.getElementById("change-game-unit-btn");
const gamesExitBtn = document.getElementById("games-exit-btn");
const gamesHubExitBtn = document.getElementById("games-hub-exit-btn");
const hideGameBtn = document.getElementById("hide-game-btn");

let selectedGameUnit = null;


// AVAILABLE GAME FILES

const availableGames = {
    poliglotaaround: "poliglotaaround.html",
    hangman: "word-ladder.html",
    scattergories: "categories.html",
    trivia: "mind-box.html"
};


// OPEN GAMES ENVIRONMENT

gamesBtn.addEventListener("click", function(e) {

    e.preventDefault();
    e.stopPropagation();

    saveEnvironmentState("games", "unit-screen");

    gamesEnvironment.classList.add("active");

    gamesUnitScreen.classList.add("active");
    gamesHub.classList.remove("active");
    gameViewer.classList.remove("active");

});


// SELECT UNIT

gameUnitCards.forEach(button => {

    button.addEventListener("click", function() {

        selectedGameUnit = Number(this.dataset.unit);
        saveEnvironmentState("games", "hub");

        sessionStorage.setItem(
            "poliglotaSelectedGameUnit",
            selectedGameUnit
        );

        selectedGameUnitLabel.textContent =
            `Unit ${String(selectedGameUnit).padStart(2, "0")}`;

        gamesUnitScreen.classList.remove("active");
        gamesHub.classList.add("active");

    });

});


// CHANGE UNIT

changeGameUnitBtn.addEventListener("click", function() {
        saveEnvironmentState("games", "unit-screen");

    gameViewer.classList.remove("active");
    gamesHub.classList.remove("active");
    gamesUnitScreen.classList.add("active");

});


// OPEN GAME

gameCards.forEach(card => {

    card.addEventListener("click", function() {

        const gameName = this.dataset.game;

        const gameFile = availableGames[gameName];

        if (!gameFile) {
            return;
        }

        if (!selectedGameUnit) {
            gamesHub.classList.remove("active");
            gamesUnitScreen.classList.add("active");
            return;
        }

        const gameUrl =
    `games/${gameFile}?unit=${selectedGameUnit}`;

gameViewer.classList.add("active");
gamesHub.classList.remove("active");

gameViewerUnitLabel.textContent =
    `UNIT ${String(selectedGameUnit).padStart(2, "0")}`;

gameFrame.src = gameUrl;

saveEnvironmentState("games", gameUrl);

        gameViewerUnitLabel.textContent =
            `UNIT ${String(selectedGameUnit).padStart(2, "0")}`;

        gamesHub.classList.remove("active");
        gameViewer.classList.add("active");

    });

});


// CLOSE GAME AND RETURN TO HUB

hideGameBtn.addEventListener("click", function() {

    gameFrame.src = "about:blank";
        saveEnvironmentState("games", "hub");

    gameViewer.classList.remove("active");
    gamesHub.classList.add("active");

});


// RETURN TO PRESENTATION

function closeGamesEnvironment() {
        clearEnvironmentState();

    gameFrame.src = "about:blank";

    gamesEnvironment.classList.remove("active");

    gamesUnitScreen.classList.remove("active");
    gamesHub.classList.remove("active");
    gameViewer.classList.remove("active");

}

gamesExitBtn.addEventListener("click", closeGamesEnvironment);

gamesHubExitBtn.addEventListener("click", closeGamesEnvironment);

// ==========================
// DRAWING TARGET SYSTEM (NEW CORE FIX)
// ==========================

const editCanvas = document.getElementById("edit-canvas");
const editCtx = editCanvas.getContext("2d");

const whiteboardCanvas = document.getElementById("whiteboard-canvas");
const whiteboardCtx = whiteboardCanvas.getContext("2d");

// ACTIVE CANVAS
let drawingCanvas = editCanvas;
let drawingCtx = editCtx;

// Switch drawing target
function setDrawingTarget(type) {

    if (type === "whiteboard") {
        drawingCanvas = whiteboardCanvas;
        drawingCtx = whiteboardCtx;
    } else {
        drawingCanvas = editCanvas;
        drawingCtx = editCtx;
    }

    updateCursor();
}

// ==========================
// EDIT TRAY TOGGLE SYSTEM
// ==========================

const editBtn = document.getElementById("edit-btn");
const editTray = document.getElementById("edit-tray");
const pencilTool = document.getElementById("pencil-tool");

editBtn.addEventListener("click", function(e) {

    e.preventDefault();
    e.stopPropagation();

    editTray.style.display =
        editTray.style.display === "flex"
            ? "none"
            : "flex";
});

// ==========================
// WHITEBOARD TOGGLE
// ==========================

const whiteboardBtn = document.getElementById("whiteboard-btn");
const whiteboard = document.getElementById("whiteboard");

whiteboardBtn.addEventListener("click", function(e) {

    e.preventDefault();
    e.stopPropagation();

    if (whiteboard.style.display === "flex") {

        whiteboard.style.display = "none";
        editTray.style.display = "none";

        setDrawingTarget("slide");

    } else {

        whiteboard.style.display = "flex";
        editTray.style.display = "flex";

        resizeWhiteboardCanvas();

        setDrawingTarget("whiteboard");
    }
});

// Hide whiteboard when changing pages
studentDropdownLinks.forEach(link => {

    link.addEventListener("click", () => {

        whiteboard.style.display = "none";
        editTray.style.display = "none";

        setDrawingTarget("slide");
    });
});

activityDropdownLinks.forEach(link => {

    link.addEventListener("click", () => {

        whiteboard.style.display = "none";
        editTray.style.display = "none";

        setDrawingTarget("slide");
    });
});

// ==========================
// TOOL SYSTEM
// ==========================

let currentTool = null;
function setTool(tool) {

    // Toggle selected tool OFF
    if (currentTool === tool) {

        currentTool = null;

    } else {

        currentTool = tool;

    }

    // Enable touch drawing only when a tool is selected
    [editCanvas, whiteboardCanvas].forEach(canvas => {

        canvas.style.touchAction =
            currentTool ? "none" : "pan-x pan-y";

    });

    updateToolUI();
    updateCursor();

}
const penTool = document.getElementById("pen-tool");
const eraserTool = document.getElementById("eraser-tool");
const highlightTool = document.getElementById("highlight-tool");
const textTool = document.getElementById("text-tool");
const clearTool = document.getElementById("clear-tool");

pencilTool.addEventListener("click", () => setTool("pencil"));
penTool.addEventListener("click", () => setTool("pen"));
eraserTool.addEventListener("click", () => setTool("eraser"));
highlightTool.addEventListener("click", () => setTool("marker"));

textTool.addEventListener("click", () => setTool("text"));
function updateToolUI() {

    const tools = {
        pencil: pencilTool,
        pen: penTool,
        eraser: eraserTool,
        marker: highlightTool,
        text: textTool
    };

    Object.values(tools).forEach(btn => {
        if (btn) btn.classList.remove("active-tool");
    });

    if (tools[currentTool]) {
        tools[currentTool].classList.add("active-tool");
    }
}
// ==========================
// CLEAR CURRENT CANVAS
// ==========================

clearTool.addEventListener("click", () => {

    const currentCanvasId = drawingCanvas.id;

    // Remove only strokes from current canvas
    strokes = strokes.filter(stroke => {
        return stroke.canvas !== currentCanvasId;
    });

    // Clear actual canvas
    if (currentCanvasId === "whiteboard-canvas") {

        whiteboardCtx.clearRect(
            0,
            0,
            whiteboardCanvas.width,
            whiteboardCanvas.height
        );

    } else {

        editCtx.clearRect(
            0,
            0,
            editCanvas.width,
            editCanvas.height
        );
    }

    redrawStrokes();
});
// ==========================
// CURSOR SYSTEM
// ==========================

function updateCursor() {

    if (currentTool === "text") {

        drawingCanvas.style.cursor = "text";

        // allow clicking textboxes
        editCanvas.style.pointerEvents = "none";

    } else {

        editCanvas.style.pointerEvents = "auto";

        if (currentTool === "eraser") {
            drawingCanvas.style.cursor = "crosshair";
        }

        else if (currentTool === "marker") {
            drawingCanvas.style.cursor = "cell";
        }

        else {
            drawingCanvas.style.cursor = "default";
        }
    }
}
// ==========================
// DRAWING ENGINE
// ==========================

let strokes = [];
let currentStroke = null;
let drawing = false;

let pencilSize = 3;

// ==========================
// RESIZE SYSTEM
// ==========================

function resizeEditCanvas() {

    const rect = slideImage.getBoundingClientRect();

    editCanvas.width = rect.width;
    editCanvas.height = rect.height;

    editCanvas.style.left = slideImage.offsetLeft + "px";
    editCanvas.style.top = slideImage.offsetTop + "px";

    redrawStrokes();
   
}

function resizeWhiteboardCanvas() {

    whiteboardCanvas.width = whiteboard.offsetWidth;
    whiteboardCanvas.height = whiteboard.offsetHeight;

    redrawStrokes();
}

window.addEventListener("resize", () => {

    resizeEditCanvas();
    resizeWhiteboardCanvas();
});

// ==========================
// POSITION SYSTEM
// ==========================

function getPos(e, canvas) {

    const rect = canvas.getBoundingClientRect();

    return {
        x: (e.clientX - rect.left) / canvas.width,
        y: (e.clientY - rect.top) / canvas.height
    };
}

// ==========================
// DRAW START
// ==========================

function startDrawing(e, canvas) {
if (!currentTool) return;
    const { x, y } = getPos(e, canvas);

    if (currentTool === "eraser") {

        drawing = true;

        eraseAt(x, y, canvas.id);

        redrawStrokes();

        return;
    }

    drawing = true;

    let color = "red";
    let size = pencilSize;

    if (currentTool === "pen") {

        color = "blue";
        size = 4;
    }

    if (currentTool === "marker") {

        color = "rgba(255,255,0,0.4)";
        size = 18;
    }

    currentStroke = {
        type: "stroke",
        canvas: canvas.id,
        color,
        size,
        points: [{ x, y }]
    };

    strokes.push(currentStroke);
}

// ==========================
// DRAW MOVE
// ==========================

function moveDrawing(e, canvas) {

    if (!drawing) return;

    const { x, y } = getPos(e, canvas);

    if (currentTool === "eraser") {

        eraseAt(x, y, canvas.id);

        redrawStrokes();

        return;
    }

    currentStroke.points.push({ x, y });

    redrawStrokes();
}

// ==========================
// DRAW STOP
// ==========================

function stopDrawing() {

    drawing = false;
}

// ==========================
// POINTER EVENTS — PC AND ANDROID
// ==========================

function attachDrawingEvents(canvas) {

    // Start drawing
    canvas.addEventListener("pointerdown", (e) => {

        if (!currentTool) return;

        e.preventDefault();

        canvas.setPointerCapture(e.pointerId);

        startDrawing(e, canvas);

    });

    // Continue drawing
    canvas.addEventListener("pointermove", (e) => {

        if (!drawing) return;

        e.preventDefault();

        moveDrawing(e, canvas);

    });

    // Finish drawing
    function finishDrawing(e) {

        if (!drawing) return;

        drawing = false;

        if (canvas.hasPointerCapture(e.pointerId)) {
            canvas.releasePointerCapture(e.pointerId);
        }

    }

    canvas.addEventListener("pointerup", finishDrawing);

    canvas.addEventListener("pointercancel", finishDrawing);

    canvas.addEventListener("lostpointercapture", () => {
        drawing = false;
    });

}


// Attach events to both canvases
attachDrawingEvents(editCanvas);

attachDrawingEvents(whiteboardCanvas);
// ==========================
// WHITEBOARD EVENTS
// ==========================

whiteboardCanvas.addEventListener("mousedown", (e) => {
    startDrawing(e, whiteboardCanvas);
});

whiteboardCanvas.addEventListener("mousemove", (e) => {
    moveDrawing(e, whiteboardCanvas);
});

whiteboardCanvas.addEventListener("mouseup", stopDrawing);

whiteboardCanvas.addEventListener("mouseleave", stopDrawing);

// ==========================
// ERASER SYSTEM
// ==========================

function eraseAt(x, y, canvasId) {

    const radius = 0.01;

    strokes = strokes.flatMap(stroke => {

        if (stroke.canvas !== canvasId) return [stroke];

        let newStrokes = [];
        let temp = [];

        for (let p of stroke.points) {

            const dx = p.x - x;
            const dy = p.y - y;

            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist > radius) {

                temp.push(p);

            } else {

                if (temp.length) {

                    newStrokes.push({
                        type: "stroke",
                        canvas: stroke.canvas,
                        color: stroke.color,
                        size: stroke.size,
                        points: temp
                    });

                    temp = [];
                }
            }
        }

        if (temp.length) {

            newStrokes.push({
                type: "stroke",
                canvas: stroke.canvas,
                color: stroke.color,
                size: stroke.size,
                points: temp
            });
        }

        return newStrokes;
    });
}

// ==========================
// REDRAW SYSTEM
// ==========================

function redrawStrokes() {

    editCtx.clearRect(0, 0, editCanvas.width, editCanvas.height);

    whiteboardCtx.clearRect(
        0,
        0,
        whiteboardCanvas.width,
        whiteboardCanvas.height
    );

    strokes.forEach(item => {

        let ctx;
        let canvas;

        if (item.canvas === "whiteboard-canvas") {

            ctx = whiteboardCtx;
            canvas = whiteboardCanvas;

        } else {

            ctx = editCtx;
            canvas = editCanvas;
        }

        ctx.strokeStyle = item.color;
        ctx.lineWidth = item.size;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.beginPath();

        item.points.forEach((p, i) => {

            const x = p.x * canvas.width;
            const y = p.y * canvas.height;

            if (i === 0) {

                ctx.moveTo(x, y);

            } else {

                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();
    });
}

// ==========================
// TEXT TOOL (FIXED VERSION)
// ==========================

let activeTextBox = null;

// click handler
editCanvas.addEventListener("click", handleTextClick);
whiteboardCanvas.addEventListener("click", handleTextClick);

function handleTextClick(e) {
    if (currentTool !== "text") return;

    const canvas = drawingCanvas;
    const rect = canvas.getBoundingClientRect();

    // FIX: correct absolute positioning (no shift left anymore)
const x = (e.clientX - rect.left) / rect.width;
const y = (e.clientY - rect.top) / rect.height;

    createTextBox(x, y, canvas);
}

// ==========================
// CREATE TEXT BOX (FIXED)
// ==========================
function createTextBox(x, y, canvas) {

    const box = document.createElement("div");

    box.contentEditable = true;
    box.classList.add("slide-textbox");

    box.dataset.x = x;
    box.dataset.y = y;
    box.dataset.canvas = canvas.id;

    box.style.position = "absolute";

    // POSITION
    const rect = canvas.getBoundingClientRect();

    box.style.left = (x * rect.width) + "px";
    box.style.top = (y * rect.height) + "px";

    // STYLE
    box.style.minWidth = "50px";
    box.style.minHeight = "20px";
    box.style.color = "red";
    box.style.fontSize = "28px";
    box.style.fontWeight = "bold";
    box.style.outline = "none";
    box.style.cursor = "move";
    box.style.zIndex = "999999"; // VERY IMPORTANT
    box.style.pointerEvents = "auto"; // VERY IMPORTANT

    // allow interaction
    box.style.userSelect = "text";

    canvas.parentElement.appendChild(box);

    box.focus();

    activeTextBox = box;

    showTextToolbar(box);

    enableDrag(box);
}

// ==========================
// TOOLBAR (FIXED POSITIONING)
// ==========================
const textToolbar = document.createElement("div");

textToolbar.style.position = "absolute";
textToolbar.style.display = "none";
textToolbar.style.gap = "6px";
textToolbar.style.padding = "5px";
textToolbar.style.background = "#fff";
textToolbar.style.border = "1px solid #ccc";
textToolbar.style.zIndex = "99999";
textToolbar.style.borderRadius = "6px";

document.body.appendChild(textToolbar);

function showTextToolbar(box) {

    textToolbar.innerHTML = "";

    textToolbar.style.display = "flex";

    // FIX: real screen position (not offsetLeft/Top)
    const rect = box.getBoundingClientRect();

    textToolbar.style.left = rect.left + "px";
    textToolbar.style.top = (rect.top - 40) + "px";

    // DELETE
    const del = document.createElement("button");
    del.innerText = "🗑️";
    del.onclick = () => {
        box.remove();
        textToolbar.style.display = "none";
    };

    // SIZE +
    const plus = document.createElement("button");
    plus.innerText = "A+";
    plus.onclick = () => {
        let size = parseInt(window.getComputedStyle(box).fontSize);
        box.style.fontSize = (size + 2) + "px";
    };

    // SIZE -
    const minus = document.createElement("button");
    minus.innerText = "A-";
    minus.onclick = () => {
        let size = parseInt(window.getComputedStyle(box).fontSize);
        if (size > 10) box.style.fontSize = (size - 2) + "px";
    };

    // COLORS
    const red = document.createElement("button");
    red.innerText = "🔴";
    red.onclick = () => box.style.color = "red";

    const black = document.createElement("button");
    black.innerText = "⚫";
    black.onclick = () => box.style.color = "black";

    const blue = document.createElement("button");
    blue.innerText = "🔵";
    blue.onclick = () => box.style.color = "blue";

    textToolbar.append(del, plus, minus, red, black, blue);
}

// hide toolbar when clicking outside
document.addEventListener("click", (e) => {
    if (e.target.contentEditable === "true") {
        activeTextBox = e.target;
        showTextToolbar(e.target);
    } else if (!textToolbar.contains(e.target)) {
        textToolbar.style.display = "none";
    }
});

// ==========================
// DRAG TEXT BOX (NEW FEATURE)
// ==========================
function enableDrag(el) {

    let offsetX = 0;
    let offsetY = 0;
    let dragging = false;

    el.addEventListener("pointerdown", (e) => {

        // Don't interfere with editing text
        if (e.target !== el) return;

        dragging = true;

        const rect = el.getBoundingClientRect();

        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;

        el.setPointerCapture(e.pointerId);

        document.body.style.userSelect = "none";

    });

    el.addEventListener("pointermove", (e) => {

        if (!dragging) return;

        e.preventDefault();

        const parentRect =
            el.parentElement.getBoundingClientRect();

        el.style.left =
            (e.clientX - parentRect.left - offsetX) + "px";

        el.style.top =
            (e.clientY - parentRect.top - offsetY) + "px";

    });

    function stopDragging() {

        dragging = false;

        document.body.style.userSelect = "auto";

    }

    el.addEventListener("pointerup", stopDragging);

    el.addEventListener("pointercancel", stopDragging);

}
// ==========================
// INITIAL SETUP
// ==========================

window.addEventListener("load", () => {

    setDrawingTarget("slide");

    resizeEditCanvas();
    resizeWhiteboardCanvas();

    updateCursor(); // safe initial call

});

// ==========================
// CURSOR SYSTEM
// ==========================

function updateCursor() {

    if (!drawingCanvas) return;

    // NO TOOL SELECTED
    if (!currentTool) {
        drawingCanvas.style.cursor = "default";
        return;
    }

    // ERASER
    if (currentTool === "eraser") {
        drawingCanvas.style.cursor = "crosshair";
    }

    // TEXT TOOL
    else if (currentTool === "text") {
        drawingCanvas.style.cursor = "text";
    }

    // MARKER / HIGHLIGHT
    else if (currentTool === "marker") {
        drawingCanvas.style.cursor = "cell";
    }

    // DEFAULT FOR ALL OTHER TOOLS
    else {
        drawingCanvas.style.cursor = "pointer";
    }
}
// ==========================
// SIDEBAR TOGGLE
// ==========================

const sidebarToggle = document.getElementById("sidebar-toggle");

sidebarToggle.addEventListener("click", function() {

    document.body.classList.toggle("sidebar-hidden");

    const isHidden =
        document.body.classList.contains("sidebar-hidden");

    sidebarToggle.textContent = isHidden ? "›" : "‹";

    sidebarToggle.setAttribute(
        "aria-label",
        isHidden ? "Show sidebar" : "Hide sidebar"
    );

});
/* =====================================================
   INTERACTIVE PRACTICE — SB / WB
===================================================== */

const practiceEnvironment = document.getElementById("practice-environment");
const practiceFrame = document.getElementById("practice-frame");
const practicePageLabel = document.getElementById("practice-page-label");
const hidePracticeBtn = document.getElementById("hide-practice-btn");

const interactivePracticeBtn = document.getElementById("interactive-practice-btn");
const interactivePracticeMenu = document.getElementById("interactive-practice-menu");

const sbPracticeBtn = document.getElementById("sb-practice-btn");
const wbPracticeBtn = document.getElementById("wb-practice-btn");


/* Identify the currently displayed book, unit and page */

function getCurrentPracticePage() {

    if (!currentImages || !currentImages[currentIndex]) {
        return null;
    }

    const imagePath = currentImages[currentIndex];

    let book;

    if (imagePath.includes("student-book-pages")) {
        book = "student";
    } else if (imagePath.includes("activity-book-pages")) {
        book = "activity";
    } else {
        return null;
    }

    const unitMatch = imagePath.match(/unit_(\d+)/);
    const pageMatch = imagePath.match(/page(\d+)/i);

    if (!unitMatch || !pageMatch) {
        return null;
    }

    return {
        book: book,
        unit: Number(unitMatch[1]),
        page: Number(pageMatch[1])
    };
}


/* Open the interactive version of the current page */

function openInteractivePractice(expectedBook) {

    const page = getCurrentPracticePage();

    if (!page) {
        alert("Please open a book page first.");
        return;
    }

    if (page.book !== expectedBook) {

        alert(
            expectedBook === "student"
                ? "Please select a Student Book page first."
                : "Please select an Activity Book page first."
        );

        return;
    }

    const mode = expectedBook === "student"
        ? "interactive"
        : "free";

    const practiceUrl =
        `practice/index.html?book=${page.book}` +
        `&unit=${page.unit}` +
        `&page=${page.page}` +
        `&mode=${mode}`;

    practiceFrame.src = practiceUrl;

    saveEnvironmentState("practice", practiceUrl);

    practicePageLabel.textContent =
        `${expectedBook === "student" ? "STUDENT BOOK — INTERACTIVE" : "WORKBOOK — FREE PRACTICE"} | UNIT ${String(page.unit).padStart(2, "0")} | PAGE ${page.page}`;

    practiceEnvironment.classList.add("active");

    interactivePracticeMenu.classList.remove("open");

}


/* SB — Student Book */

sbPracticeBtn.addEventListener("click", function() {

    openInteractivePractice("student");

});


/* WB — Activity Book / Workbook */

wbPracticeBtn.addEventListener("click", function() {

    openInteractivePractice("activity");

});


/* Close Interactive Practice */

hidePracticeBtn.addEventListener("click", function() {

    practiceFrame.src = "about:blank";

    clearEnvironmentState();

    practiceEnvironment.classList.remove("active");

});


/* =====================================================
   SPEAKING ENVIRONMENT
===================================================== */

const speakingBtn = document.getElementById("speaking-btn");

const speakingEnvironment = document.getElementById("speaking-environment");

const speakingFrame = document.getElementById("speaking-frame");

const speakingPageLabel = document.getElementById("speaking-page-label");

const hideSpeakingBtn = document.getElementById("hide-speaking-btn");


/* =====================================================
   OPEN SPEAKING
===================================================== */

function openSpeaking() {

    const page = getCurrentPracticePage();

    // A book page must be open first.
    if (!page) {

        alert("Please open a Student Book page first.");

        return;
    }

    // Speaking is available only for the Student Book.
    if (page.book !== "student") {

        alert("Speaking Practice is only available for Student Book pages.");

        return;
    }

    // Build the Speaking application URL.
    const speakingUrl =
        `speaking/index.html?unit=${page.unit}&page=${page.page}`;

    // Load the application.
    speakingFrame.src = speakingUrl;

    // Update the header.
    speakingPageLabel.textContent =
        `STUDENT BOOK | UNIT ${String(page.unit).padStart(2, "0")} | PAGE ${page.page}`;

    // Save the environment for session restoration.
    saveEnvironmentState("speaking", speakingUrl);

    // Show Speaking.
    speakingEnvironment.classList.add("active");

    closeDropdowns();

}


/* =====================================================
   SPEAKING BUTTON
===================================================== */

speakingBtn.addEventListener("click", function(event) {

    event.preventDefault();
    event.stopPropagation();

    openSpeaking();

});


/* =====================================================
   CLOSE SPEAKING
===================================================== */

hideSpeakingBtn.addEventListener("click", function() {

    speakingFrame.src = "about:blank";

    speakingEnvironment.classList.remove("active");

    clearEnvironmentState();

});





