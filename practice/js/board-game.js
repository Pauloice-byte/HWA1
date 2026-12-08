(() => {

    /* ======================================================
       POLIGLOTA BOARD GAME ENGINE
       Reusable for Units 1–12
    ====================================================== */

    const scriptURL = document.currentScript
        ? document.currentScript.src
        : window.location.href;

    const scriptDirectory = new URL("./", scriptURL);

    const vehicles = [
        { id: "car", icon: "🚗", label: "Car" },
        { id: "racing", icon: "🏎️", label: "Racing car" },
        { id: "suv", icon: "🚙", label: "SUV" }
    ];

    let activeGame = null;


    /* ======================================================
       STYLES
    ====================================================== */

    const styles = `

    .pg-board-game {
        width: 100%;
        max-width: 1250px;
        margin: 0 auto;
        color: #17313b;
        font-family: Arial, sans-serif;
    }

    .pg-game-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 15px;
        margin-bottom: 20px;
    }

    .pg-game-title {
        margin: 0;
        font-size: clamp(20px, 2.5vw, 27px);
        font-weight: 800;
    }

    .pg-player-status {
        display: flex;
        flex-wrap: wrap;
        gap: 9px;
    }

    .pg-player-pill {
        padding: 9px 14px;
        background: white;
        border: 2px solid #dce6e9;
        border-radius: 9px;
        font-size: 13px;
        font-weight: 700;
        transition: .2s;
    }

    .pg-player-pill.active {
        border-color: #1685a0;
        background: #eaf6f9;
        box-shadow: 0 0 0 2px #1685a022;
    }

    .pg-player-pill.player-b.active {
        border-color: #d34a51;
        background: #fff0f0;
        box-shadow: 0 0 0 2px #d34a5122;
    }

    .pg-game-layout {
        display: grid;
        grid-template-columns: minmax(230px, 290px) minmax(0, 1fr);
        align-items: start;
        gap: 20px;
    }

    /* CONTROL PANEL */

    .pg-control-panel {
        position: sticky;
        top: 15px;
        padding: 20px;
        background: #ffffff;
        border: 1px solid #dce7e9;
        border-radius: 12px;
        box-shadow: 0 5px 20px rgba(20, 55, 65, .06);
        line-height: 1.5;
    }

    .pg-panel-label {
        margin: 0 0 8px;
        color: #1685a0;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 1.5px;
        text-transform: uppercase;
    }

    .pg-panel-title {
        margin: 0 0 12px;
        font-size: 19px;
        line-height: 1.3;
    }

    .pg-panel-message {
        margin: 0 0 15px;
        padding: 14px;
        background: #f2f7f8;
        border-left: 4px solid #1685a0;
        border-radius: 6px;
        color: #435c63;
        font-size: 14px;
        line-height: 1.7;
        white-space: pre-wrap;
    }

    .pg-panel-message[hidden] {
        display: none;
    }

    .pg-panel-actions {
        display: flex;
        flex-direction: column;
        gap: 9px;
    }

    .pg-btn {
        width: 100%;
        min-height: 42px;
        padding: 11px 13px;
        border: 0;
        border-radius: 7px;
        background: #155d75;
        color: white;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: .2s;
    }

    .pg-btn:hover {
        filter: brightness(.93);
        transform: translateY(-1px);
    }

    .pg-btn:disabled {
        opacity: .4;
        cursor: not-allowed;
        transform: none;
    }

    .pg-btn.secondary {
        background: #eaf0f2;
        color: #17313b;
    }

    .pg-btn.correct {
        background: #16834a;
    }

    .pg-btn.incorrect {
        background: #bd2437;
    }

    .pg-btn.gold {
        background: #d99a18;
        color: #172f38;
    }

    .pg-panel-footer {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-top: 18px;
        padding-top: 15px;
        border-top: 1px solid #e6edef;
    }

    .pg-panel-footer .pg-btn {
        min-height: 38px;
        font-size: 12px;
    }

    .pg-game-help {
        margin: 15px 0 0;
        color: #71848a;
        font-size: 11px;
        line-height: 1.6;
    }

    /* BOARD */

    .pg-board-area {
        min-width: 0;
    }

    .pg-board-wrap {
        position: relative;
        width: 100%;
        max-width: 850px;
        margin: 0 auto;
        overflow: hidden;
        border-radius: 8px;
        line-height: 0;
        background: #e8eff0;
        box-shadow: 0 5px 20px rgba(20, 55, 65, .08);
    }

    .pg-board-image {
        display: block;
        width: 100%;
        height: auto;
    }

    /* PLAYER TOKENS */

    .pg-token {
        position: absolute;
        z-index: 3;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 6%;
        aspect-ratio: 1;
        border: 3px solid white;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 25%, #5cb4ed, #15518d 70%);
        box-shadow:
            0 4px 7px rgba(0,0,0,.4),
            inset 0 2px 4px rgba(255,255,255,.5),
            inset 0 -3px 5px rgba(0,0,0,.25);
        transform: translate(-50%, -50%);
        transition: left .3s ease, top .3s ease;
    }

    .pg-token.player-b {
        background: radial-gradient(circle at 35% 25%, #ff8c8c, #b51e35 70%);
    }

    .pg-token-vehicle {
        display: block;
        font-size: clamp(15px, 2.5vw, 27px);
        line-height: 1;
        filter: drop-shadow(0 2px 2px rgba(0,0,0,.3));
    }

    .pg-token-label {
        position: absolute;
        top: 105%;
        left: 50%;
        transform: translateX(-50%);
        color: white;
        font: 800 clamp(8px, 1vw, 11px)/1 Arial;
        text-shadow: 0 1px 3px #000, 0 1px 5px #000;
        white-space: nowrap;
    }

    /* VEHICLE SELECTION */

    .pg-vehicle-section {
        margin: 15px 0;
        padding: 12px;
        background: #f5f8f9;
        border: 1px solid #e1e9eb;
        border-radius: 8px;
    }

    .pg-vehicle-section strong {
        display: block;
        margin-bottom: 9px;
        font-size: 13px;
    }

    .pg-vehicle-options {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 7px;
    }

    .pg-vehicle-choice {
        min-width: 0;
        padding: 9px 3px;
        border: 2px solid transparent;
        border-radius: 8px;
        background: white;
        color: #17313b;
        cursor: pointer;
    }

    .pg-vehicle-choice.selected {
        border-color: #1685a0;
        background: #e7f5f8;
    }

    .pg-vehicle-choice span {
        display: block;
        font-size: 25px;
    }

    .pg-vehicle-choice small {
        display: block;
        margin-top: 5px;
        font-size: 9px;
        font-weight: 700;
    }

    /* DIRECTION CHOICES */

    .pg-direction-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }

    .pg-direction-grid .pg-btn {
        min-height: 50px;
        padding: 9px 5px;
        font-size: 12px;
    }

    .pg-instruction-toggle {
        background: #eaf0f2;
        color: #17313b;
    }

    .pg-score-line {
        margin-top: 12px;
        color: #71848a;
        font-size: 11px;
    }
.pg-how-to-play {
    width: 100%;
    margin-bottom: 22px;
    padding: 18px 20px;
    background: rgba(13, 57, 73, 0.96);
    border: 1px solid rgba(72, 224, 130, 0.35);
    border-radius: 14px;
    color: #fff;
}

.pg-how-to-play h3 {
    margin: 0 0 14px;
    color: #48e082;
    font-size: 17px;
    font-weight: 800;
    letter-spacing: 1px;
}

.pg-rules-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
}

.pg-rule {
    padding: 11px 13px;
    background: rgba(255, 255, 255, 0.06);
    border-radius: 9px;
    font-size: 13px;
    line-height: 1.5;
}

.pg-rule strong {
    color: #48e082;
}

.pg-rule-directions {
    color: #48e082;
    font-size: 17px;
    font-weight: 800;
    white-space: nowrap;
}

@media (max-width: 600px) {
    .pg-rules-grid {
        grid-template-columns: 1fr;
    }
}

    @media(max-width: 800px) {

        .pg-game-layout {
            grid-template-columns: 1fr;
            gap: 15px;
        }

        .pg-control-panel {
            position: static;
            order: 1;
        }

        .pg-board-area {
            order: 2;
        }

        .pg-game-top {
            align-items: flex-start;
            flex-direction: column;
        }

        .pg-panel-actions {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .pg-panel-actions .pg-direction-grid {
            grid-column: 1 / -1;
        }

    }

    @media(max-width: 480px) {

        .pg-control-panel {
            padding: 15px;
        }

        .pg-panel-title {
            font-size: 17px;
        }

        .pg-panel-message {
            font-size: 13px;
        }

        .pg-player-pill {
            padding: 7px 10px;
            font-size: 11px;
        }

        .pg-token {
            width: 7%;
            border-width: 2px;
        }

        .pg-token-vehicle {
            font-size: 17px;
        }

    }

    `;


    /* ======================================================
       ADD STYLES
    ====================================================== */

    function addStyles() {

        if (document.getElementById("pg-board-game-styles")) return;

        const style = document.createElement("style");

        style.id = "pg-board-game-styles";
        style.textContent = styles;

        document.head.appendChild(style);

    }


    /* ======================================================
       LOAD UNIT CONFIGURATION
    ====================================================== */

    function loadUnitConfig(unit) {

        return new Promise((resolve, reject) => {

            const existing =
                window.PoliglotaBoardGames &&
                window.PoliglotaBoardGames[unit];

            if (existing) return resolve(existing);

            const src = new URL(
                `board-games/unit-${String(unit).padStart(2, "0")}.js`,
                scriptDirectory
            ).href;

            const tag = document.createElement("script");

            tag.src = src;

            tag.onload = () => {

                const config =
                    window.PoliglotaBoardGames &&
                    window.PoliglotaBoardGames[unit];

                config
                    ? resolve(config)
                    : reject(new Error(
                        `Unit ${unit} board configuration is missing.`
                    ));

            };

            tag.onerror = () => reject(
                new Error(`Could not load ${src}`)
            );

            document.head.appendChild(tag);

        });

    }


    /* ======================================================
       SAVE AND RESTORE GAME
    ====================================================== */

    function storageKey() {
        return `poliglota-board-game-unit-${activeGame.unit}`;
    }

    function saveGame() {

        if (!activeGame) return;

        const state = {
            unit: activeGame.unit,
            players: activeGame.players,
            currentPlayer: activeGame.currentPlayer,
            jokerLandingPlayer: activeGame.jokerLandingPlayer,
            stage: activeGame.stage,
            movementContext: activeGame.movementContext,
            instructionVisible: activeGame.instructionVisible
        };

        try {
            localStorage.setItem(
                storageKey(),
                JSON.stringify(state)
            );
        } catch (error) {
            console.warn("Could not save board game state:", error);
        }

    }

    function loadSavedGame(unit) {

        try {

            const saved = localStorage.getItem(
                `poliglota-board-game-unit-${unit}`
            );

            if (!saved) return null;

            const state = JSON.parse(saved);

            if (
                state.unit !== unit ||
                !Array.isArray(state.players) ||
                state.players.length !== 2
            ) return null;

            return state;

        } catch (error) {

            return null;

        }

    }


    /* ======================================================
       BUTTON HELPERS
    ====================================================== */

    function makeButton(label, className, onClick) {

        const button = document.createElement("button");

        button.type = "button";
        button.className = `pg-btn ${className || ""}`.trim();
        button.textContent = label;

        button.addEventListener("click", onClick);

        return button;

    }

    function clearActions() {
        activeGame.actions.innerHTML = "";
    }

    function addAction(button) {
        activeGame.actions.appendChild(button);
    }

    function setPanel(title, message) {

        activeGame.panelTitle.textContent = title;
        activeGame.panelMessage.textContent = message || "";

        activeGame.panelMessage.hidden =
            !activeGame.instructionVisible;

        activeGame.hideInstructionBtn.textContent =
            activeGame.instructionVisible
                ? "Hide instruction"
                : "Show instruction";

    }

    function setStage(stage) {

        activeGame.stage = stage;

        saveGame();

    }


    /* ======================================================
       HIDE / SHOW INSTRUCTION
    ====================================================== */

    function toggleInstruction() {

        activeGame.instructionVisible =
            !activeGame.instructionVisible;

        activeGame.panelMessage.hidden =
            !activeGame.instructionVisible;

        activeGame.hideInstructionBtn.textContent =
            activeGame.instructionVisible
                ? "Hide instruction"
                : "Show instruction";

        saveGame();

    }


    /* ======================================================
       BOARD COORDINATES
    ====================================================== */

    function coords(position) {

        const colCenters = [
            10.55, 29.55, 48.55, 67.55, 86.55
        ];

        const rowCenters = [
            13.35, 21.85, 30.35, 38.85, 47.35,
            55.85, 64.35, 72.85, 81.35, 89.85
        ];

        if (position.row < 0) {

            return {
                left: colCenters[position.col],
                top: 7.9
            };

        }

        if (position.row >= 10) {

            return {
                left: 48.55,
                top: 96
            };

        }

        return {
            left: colCenters[position.col],
            top: rowCenters[position.row]
        };

    }


    /* ======================================================
       RENDER TOKENS
    ====================================================== */

    function renderTokens() {

        activeGame.players.forEach((player, index) => {

            const token = activeGame.tokenElements[index];

            const point = coords(player.position);

            token.style.left = `${point.left}%`;
            token.style.top = `${point.top}%`;

            token.querySelector(".pg-token-vehicle").textContent =
                player.vehicle;

            token.querySelector(".pg-token-label").textContent =
                player.name;

        });

        activeGame.playerPills.forEach((pill, index) => {

            pill.classList.toggle(
                "active",
                index === activeGame.currentPlayer
            );

        });

    }


    /* ======================================================
       AVAILABLE MOVEMENTS
    ====================================================== */

    function availableDirections(position, directionSet) {

        const moves = directionSet === "forward"

            ? [
                { id: "sw", label: "↙ South-west", dr: 1, dc: -1 },
                { id: "s", label: "↓ South", dr: 1, dc: 0 },
                { id: "se", label: "↘ South-east", dr: 1, dc: 1 }
            ]

            : directionSet === "backward"

                ? [
                    { id: "nw", label: "↖ North-west", dr: -1, dc: -1 },
                    { id: "n", label: "↑ North", dr: -1, dc: 0 },
                    { id: "ne", label: "↗ North-east", dr: -1, dc: 1 }
                ]

                : [
                    { id: "w", label: "← West", dr: 0, dc: -1 },
                    { id: "e", label: "→ East", dr: 0, dc: 1 }
                ];

        return moves.filter(move =>

            position.col + move.dc >= 0 &&
            position.col + move.dc < 5 &&
            position.row + move.dr >= -1 &&
            position.row + move.dr <= 10

        );

    }


    /* ======================================================
       RENDER DIRECTION CHOICES
    ====================================================== */

    function showDirectionChoice(
        playerIndex,
        directionSet,
        heading,
        context
    ) {

        setStage("movement");

        activeGame.movementContext = context || "normal";

        const player = activeGame.players[playerIndex];

        const moves = availableDirections(
            player.position,
            directionSet
        );

        setPanel(
            heading,
            `${player.name}: choose one of the available directions.`
        );

        clearActions();

        const grid = document.createElement("div");

        grid.className = "pg-direction-grid";

        moves.forEach(move => {

            grid.appendChild(
                makeButton(move.label, "", () => {

                    handleMovement(playerIndex, move);

                })
            );

        });

        activeGame.actions.appendChild(grid);

        saveGame();

    }


    /* ======================================================
       HANDLE MOVEMENT
    ====================================================== */

    function handleMovement(playerIndex, move) {

        const context = activeGame.movementContext;

        if (context === "joker-winner") {

            movePlayer(playerIndex, move, true);

            if (activeGame.stage === "finished") return;

            showDirectionChoice(
                playerIndex === 0 ? 1 : 0,
                "backward",
                "Joker consequence",
                "joker-loser"
            );

            return;

        }

        if (context === "joker-loser") {

            movePlayer(playerIndex, move, true);

            if (activeGame.stage === "finished") return;

            nextTurn(activeGame.jokerLandingPlayer);

            return;

        }

        movePlayer(playerIndex, move);

    }


    /* ======================================================
       MOVE PLAYER
    ====================================================== */

    function movePlayer(
        playerIndex,
        move,
        suppressLandingPopup = false
    ) {

        const player = activeGame.players[playerIndex];

        player.position = {
            row: player.position.row + move.dr,
            col: player.position.col + move.dc
        };

        if (player.position.row >= 10) {

            player.position = {
                row: 10,
                col: 2
            };

            renderTokens();

            setStage("finished");

            setPanel(
                "Congratulations!",
                `${player.name} has reached the finish line!`
            );

            clearActions();

            addAction(
                makeButton(
                    "Play again",
                    "correct",
                    resetGame
                )
            );

            saveGame();

            return true;

        }

        renderTokens();

        saveGame();

        if (suppressLandingPopup) return false;

        const squareIndex =
            player.position.row * 5 + player.position.col;

        const square =
            player.position.row >= 0
                ? activeGame.config.squares[squareIndex]
                : null;

        if (square && square.type === "joker") {

            activeGame.jokerLandingPlayer = playerIndex;

            showJoker();

        } else if (square) {

            activeGame.currentPlayer = playerIndex;

            showSquare(playerIndex, square);

        } else {

            nextTurn(playerIndex);

        }

        return false;

    }


    /* ======================================================
       NORMAL SQUARE
    ====================================================== */

    function showSquare(playerIndex, square) {

        const player = activeGame.players[playerIndex];

        setStage("square");

        activeGame.movementContext = "normal";

        const colourLabel =
            square.colour === "blue"
                ? "Blue square – question"
                : "Yellow square – response";

        setPanel(
            `${player.name} · ${colourLabel}`,
            square.text
        );

        clearActions();

        addAction(
            makeButton(
                "✓ Correct",
                "correct",
                () => showDirectionChoice(
                    playerIndex,
                    "forward",
                    "Correct answer",
                    "normal"
                )
            )
        );

        addAction(
            makeButton(
                "✗ Incorrect",
                "incorrect",
                () => showDirectionChoice(
                    playerIndex,
                    "horizontal",
                    "Incorrect answer",
                    "normal"
                )
            )
        );

        addAction(
            makeButton(
                "Finish turn",
                "secondary",
                () => nextTurn(playerIndex)
            )
        );

        saveGame();

    }


    /* ======================================================
       JOKER
    ====================================================== */

    function showJoker() {

        const landed =
            activeGame.players[activeGame.jokerLandingPlayer];

        setStage("joker");

        setPanel(
            "★ JOKER!",
            `${landed.name} landed on a Joker!\n\nThe teacher asks a question for both players. Select the winner.`
        );

        clearActions();

        addAction(
            makeButton(
                "Player A wins",
                "correct",
                () => resolveJoker(0)
            )
        );

        addAction(
            makeButton(
                "Player B wins",
                "incorrect",
                () => resolveJoker(1)
            )
        );

        saveGame();

    }


    function resolveJoker(winnerIndex) {

        const winner = activeGame.players[winnerIndex];

        setStage("joker-winner");

        showDirectionChoice(
            winnerIndex,
            "forward",
            `${winner.name} wins the Joker`,
            "joker-winner"
        );

    }


    /* ======================================================
       NEXT TURN
    ====================================================== */

    function nextTurn(previousIndex) {

    // Automatically suggest the other player
    const suggestedPlayer = previousIndex === 0 ? 1 : 0;

    activeGame.currentPlayer = suggestedPlayer;

    renderTokens();

    setStage("next-turn");

    setPanel(
        "Who plays next?",
        "The teacher can follow the normal turn order or choose either player."
    );

    clearActions();

    // Player A selection
    addAction(
        makeButton(
            `Player A: ${activeGame.players[0].name}`,
            suggestedPlayer === 0 ? "correct" : "secondary",
            () => {
                activeGame.currentPlayer = 0;
                saveGame();
                showTurnMovement(0);
            }
        )
    );

    // Player B selection
    addAction(
        makeButton(
            `Player B: ${activeGame.players[1].name}`,
            suggestedPlayer === 1 ? "correct" : "secondary",
            () => {
                activeGame.currentPlayer = 1;
                saveGame();
                showTurnMovement(1);
            }
        )
    );

    saveGame();

}


    /* ======================================================
       PLAYER TURN MOVEMENT
    ====================================================== */

    function showTurnMovement(playerIndex) {

        const player = activeGame.players[playerIndex];

        setStage("turn-movement");

        activeGame.movementContext = "normal";

        const moves = availableDirections(
            player.position,
            "forward"
        );

        setPanel(
            `${player.name}'s turn`,
            "Choose one of the available forward directions to reach the next rectangle."
        );

        clearActions();

        const grid = document.createElement("div");

        grid.className = "pg-direction-grid";

        moves.forEach(move => {

            grid.appendChild(
                makeButton(move.label, "", () => {

                    movePlayer(playerIndex, move);

                })
            );

        });

        activeGame.actions.appendChild(grid);

        saveGame();

    }


    /* ======================================================
       VEHICLE SELECTION
    ====================================================== */

    function vehiclePicker() {

        setStage("choose-vehicles");

        setPanel(
            "Choose your vehicles",
            "Each player selects one vehicle. Player A starts above column 2. Player B starts above column 4."
        );

        clearActions();

        activeGame.players.forEach((player, playerIndex) => {

            const section = document.createElement("div");

            section.className = "pg-vehicle-section";

            const label = document.createElement("strong");

            label.textContent = player.name;

            section.appendChild(label);

            const options = document.createElement("div");

            options.className = "pg-vehicle-options";

            vehicles.forEach(vehicle => {

                const button = document.createElement("button");

                button.type = "button";

                button.className =
                    "pg-vehicle-choice" +
                    (player.vehicle === vehicle.icon ? " selected" : "");

                button.innerHTML = `
                    <span>${vehicle.icon}</span>
                    <small>${vehicle.label}</small>
                `;

                button.addEventListener("click", () => {

                    player.vehicle = vehicle.icon;

                    renderTokens();

                    vehiclePicker();

                });

                options.appendChild(button);

            });

            section.appendChild(options);

            activeGame.actions.appendChild(section);

        });

        addAction(
            makeButton(
                "Start game",
                "correct",
                () => showTurnMovement(0)
            )
        );

        saveGame();

    }


    /* ======================================================
       RESTORE PREVIOUS GAME STAGE
    ====================================================== */

    function restoreStage() {

        switch (activeGame.stage) {

            case "choose-vehicles":
                vehiclePicker();
                break;

            case "turn-movement":
                showTurnMovement(activeGame.currentPlayer);
                break;

            case "square": {

                const player = activeGame.players[activeGame.currentPlayer];

                const index =
                    player.position.row * 5 + player.position.col;

                showSquare(
                    activeGame.currentPlayer,
                    activeGame.config.squares[index]
                );

                break;

            }

            case "joker":
                showJoker();
                break;

            case "movement": {

                const context = activeGame.movementContext;

                if (context === "joker-winner") {

                    const winnerIndex = activeGame.jokerLandingPlayer === 0
                        ? 0
                        : 1;

                    showDirectionChoice(
                        winnerIndex,
                        "forward",
                        `${activeGame.players[winnerIndex].name} wins the Joker`,
                        "joker-winner"
                    );

                } else if (context === "joker-loser") {

                    const loserIndex =
                        activeGame.jokerLandingPlayer === 0 ? 1 : 0;

                    showDirectionChoice(
                        loserIndex,
                        "backward",
                        "Joker consequence",
                        "joker-loser"
                    );

                } else {

                    const player = activeGame.players[activeGame.currentPlayer];

                    const index =
                        player.position.row * 5 + player.position.col;

                    const square = activeGame.config.squares[index];

                    if (square) {

                        const directionSet =
                            activeGame.movementContext === "normal"
                                ? "forward"
                                : "horizontal";

                        showDirectionChoice(
                            activeGame.currentPlayer,
                            directionSet,
                            "Choose movement",
                            "normal"
                        );

                    } else {

                        showTurnMovement(activeGame.currentPlayer);

                    }

                }

                break;

            }

            case "next-turn":
                nextTurn(activeGame.currentPlayer === 0 ? 1 : 0);
                break;

            case "finished":

                setPanel(
                    "Congratulations!",
                    `${activeGame.players.find(p => p.position.row >= 10)?.name || "A player"} has reached the finish line!`
                );

                clearActions();

                addAction(
                    makeButton("Play again", "correct", resetGame)
                );

                break;

            default:
                vehiclePicker();

        }

    }


    /* ======================================================
       RESET GAME
    ====================================================== */

    function resetGame() {

        activeGame.players[0].position = {
            row: -1,
            col: 1
        };

        activeGame.players[1].position = {
            row: -1,
            col: 3
        };

        activeGame.players[0].vehicle = "🚗";
        activeGame.players[1].vehicle = "🏎️";

        activeGame.currentPlayer = 0;
        activeGame.jokerLandingPlayer = 0;
        activeGame.movementContext = "normal";
        activeGame.instructionVisible = true;

        renderTokens();

        vehiclePicker();

        saveGame();

    }


    /* ======================================================
       INITIALISE GAME
    ====================================================== */

    async function init(container, options = {}) {

        if (!container) {
            throw new Error("Board game container was not found.");
        }

        const unit = Number(
            options.unit ||
            new URLSearchParams(window.location.search).get("unit") ||
            1
        );

        const config = await loadUnitConfig(unit);

        if (
            !config ||
            !Array.isArray(config.squares) ||
            config.squares.length !== 50
        ) {

            throw new Error(
                `Unit ${unit} must provide exactly 50 board squares.`
            );

        }

        addStyles();

        const savedState = loadSavedGame(unit);

        container.innerHTML = `

            <section class="pg-board-game">
            <div class="pg-how-to-play">
    <h3>HOW TO PLAY</h3>

    <div class="pg-rules-grid">

        <div class="pg-rule">
            <strong>1. START:</strong>
            Start on your Player A or Player B square.
        </div>

        <div class="pg-rule">
            <strong>2. TAKE TURNS:</strong>
            Move one square in one of three directions:
            <span class="pg-rule-directions">↙ ↓ ↘</span>
        </div>

        <div class="pg-rule">
            <strong>3. BLUE SQUARE:</strong>
            Answer the question written on the square.
        </div>

        <div class="pg-rule">
            <strong>4. YELLOW SQUARE:</strong>
            Look at the answer and ask a suitable question.
        </div>

        <div class="pg-rule">
            <strong>5. CORRECT:</strong>
            Move one square:
            <span class="pg-rule-directions">↙ ↓ ↘</span>.
            Then wait for your next turn.
        </div>

        <div class="pg-rule">
            <strong>INCORRECT:</strong>
            Move one square:
            <span class="pg-rule-directions">← →</span>.
            Then wait for your next turn.
        </div>

        <div class="pg-rule">
            <strong>6. JOKER:</strong>
            Answer the teacher's question. The first player to answer correctly moves
            <span class="pg-rule-directions">↙ ↓ ↘</span>.
            The other player moves
            <span class="pg-rule-directions">↖ ↑ ↗</span>.
        </div>

    </div>
</div>

                <div class="pg-game-top">

                    <h2 class="pg-game-title"></h2>

                    <div class="pg-player-status">

                        <span class="pg-player-pill" id="pg-player-a">
                            🚗 Player A
                        </span>

                        <span class="pg-player-pill player-b" id="pg-player-b">
                            🏎️ Player B
                        </span>

                    </div>

                </div>

                <div class="pg-game-layout">

                    <aside class="pg-control-panel">

                        <p class="pg-panel-label">GAME CONTROLS</p>

                        <h3 class="pg-panel-title"></h3>

                        <p class="pg-panel-message"></p>

                        <div class="pg-panel-actions"></div>

                        <div class="pg-panel-footer">

                            <button
                                class="pg-btn pg-instruction-toggle"
                                type="button"
                                id="pg-hide-instruction"
                            >
                                Hide instruction
                            </button>

                            <button
                                class="pg-btn secondary"
                                type="button"
                                id="pg-restart"
                            >
                                Restart game
                            </button>

                        </div>

                        <p class="pg-game-help">
                            The teacher checks spoken answers and selects
                            Correct or Incorrect. No dice are used.
                        </p>

                    </aside>

                    <div class="pg-board-area">

                        <div class="pg-board-wrap">

                            <img
                                class="pg-board-image"
                                alt="Unit ${unit} board game"
                            >

                            <div class="pg-token" id="pg-token-a">
                                <span class="pg-token-vehicle">🚗</span>
                                <span class="pg-token-label">Player A</span>
                            </div>

                            <div class="pg-token player-b" id="pg-token-b">
                                <span class="pg-token-vehicle">🏎️</span>
                                <span class="pg-token-label">Player B</span>
                            </div>

                        </div>

                    </div>

                </div>

            </section>

        `;

        const image = container.querySelector(".pg-board-image");

        image.src = new URL(
            config.boardImage,
            document.baseURI
        ).href;

        image.onerror = () => {

            console.error(
                "Board image could not be loaded:",
                image.src
            );

            image.alt =
                "Board image could not be loaded. Check boardImage in the unit configuration.";

        };

        container.querySelector(".pg-game-title").textContent =
            config.title || `Unit ${unit} Board Game`;

        activeGame = {

            unit,
            config,

            panelTitle: container.querySelector(".pg-panel-title"),
            panelMessage: container.querySelector(".pg-panel-message"),
            actions: container.querySelector(".pg-panel-actions"),

            hideInstructionBtn:
                container.querySelector("#pg-hide-instruction"),

            players: savedState
                ? savedState.players
                : [
                    {
                        name: "Player A",
                        vehicle: "🚗",
                        position: { row: -1, col: 1 }
                    },
                    {
                        name: "Player B",
                        vehicle: "🏎️",
                        position: { row: -1, col: 3 }
                    }
                ],

            tokenElements: [
                container.querySelector("#pg-token-a"),
                container.querySelector("#pg-token-b")
            ],

            playerPills: [
                container.querySelector("#pg-player-a"),
                container.querySelector("#pg-player-b")
            ],

            currentPlayer: savedState
                ? savedState.currentPlayer
                : 0,

            jokerLandingPlayer: savedState
                ? savedState.jokerLandingPlayer
                : 0,

            stage: savedState
                ? savedState.stage
                : "choose-vehicles",

            movementContext: savedState
                ? savedState.movementContext
                : "normal",

            instructionVisible: savedState
                ? savedState.instructionVisible !== false
                : true

        };

        container.querySelector("#pg-restart")
            .addEventListener("click", () => {

                if (confirm("Restart the game? All current progress will be lost.")) {
                    resetGame();
                }

            });

        activeGame.hideInstructionBtn.addEventListener(
            "click",
            toggleInstruction
        );

        renderTokens();

        if (savedState) {

            restoreStage();

        } else {

            vehiclePicker();

        }

    }


    /* ======================================================
       PUBLIC API
    ====================================================== */

    window.BoardGame = {
        init
    };

})();
