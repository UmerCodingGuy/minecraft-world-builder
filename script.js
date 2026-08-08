/* =========================================
   MINECRAFT WORLD BUILDER
   FINAL BOSS VERSION

   Includes:
   - Building
   - Eraser
   - Fill
   - Eyedropper
   - Undo / Redo
   - Zoom
   - Mini Map
   - Save / Load
   - 3 Save Slots
   - Export
   - Day / Night
   - Weather
   - Music
   - Villagers
========================================= */


/* =========================================
   WORLD SETTINGS
========================================= */

const WORLD_SIZE = 20;

const BASE_CELL_SIZE = 32;

const MIN_ZOOM = 50;

const MAX_ZOOM = 200;

const ZOOM_STEP = 10;

const HISTORY_LIMIT = 100;


/* =========================================
   VILLAGER SETTINGS
========================================= */

const VILLAGER_COUNT = 4;

const VILLAGER_SPEED = 750;


/* =========================================
   BLOCK DATABASE
========================================= */

const BLOCKS = {

    grass: {

        name: "Grass",

        color: "#69a84f",

        css:
            "linear-gradient(#67ad4b 0 30%, #765032 30% 100%)"

    },

    dirt: {

        name: "Dirt",

        color: "#745035",

        css:
            "repeating-linear-gradient(45deg, #7d5838 0 5px, #65442c 5px 10px)"

    },

    stone: {

        name: "Stone",

        color: "#7e7e7e",

        css:
            "linear-gradient(135deg, #929292, #686868)"

    },

    cobblestone: {

        name: "Cobblestone",

        color: "#696969",

        css:
            "repeating-linear-gradient(45deg, #777 0 6px, #555 6px 9px)"

    },

    "oak-planks": {

        name: "Oak Planks",

        color: "#b8874e",

        css:
            "repeating-linear-gradient(0deg, #bd8d53 0 7px, #93643a 7px 9px)"

    },

    glass: {

        name: "Glass",

        color: "#a9dbe5",

        css:
            "linear-gradient(135deg, rgba(221,248,255,.9), rgba(80,157,177,.45))"

    },

    water: {

        name: "Water",

        color: "#2385d7",

        css:
            "repeating-linear-gradient(0deg, #2794e7 0 6px, #1f74c0 6px 10px)"

    },

    lava: {

        name: "Lava",

        color: "#f26a1b",

        css:
            "linear-gradient(#ffe13c, #ff8a18 48%, #d63b17)"

    },

    sand: {

        name: "Sand",

        color: "#ddca84",

        css:
            "linear-gradient(135deg, #ead995, #c7b16b)"

    },

    leaves: {

        name: "Leaves",

        color: "#3e7b35",

        css:
            "repeating-linear-gradient(45deg, #4d8d3f 0 5px, #2f682d 5px 9px)"

    },

    log: {

        name: "Log",

        color: "#815735",

        css:
            "linear-gradient(90deg, #6e472a, #a87749, #6e472a)"

    },

    bricks: {

        name: "Bricks",

        color: "#a34f3e",

        css:
            "repeating-linear-gradient(0deg, #a7503f 0 7px, #d2a28e 7px 9px)"

    },

    obsidian: {

        name: "Obsidian",

        color: "#24163b",

        css:
            "linear-gradient(135deg, #120b21, #362255, #170e29)"

    },

    diamond: {

        name: "Diamond Block",

        color: "#37cfd0",

        css:
            "linear-gradient(135deg, #78f3ee, #19aeb4)"

    },

    gold: {

        name: "Gold Block",

        color: "#e9b62d",

        css:
            "linear-gradient(135deg, #ffe56a, #d49a13)"

    },

    tnt: {

        name: "TNT",

        color: "#cc382d",

        css:
            "linear-gradient(#d83e31 0 34%, #ead8bd 34% 65%, #c92f28 65%)"

    }

};


/* =========================================
   GAME STATE
========================================= */

const state = {

    world:
        createEmptyWorld(),

    selectedBlock:
        "grass",

    currentTool:
        "place",

    zoom:
        100,

    dayMode:
        "day",

    weather:
        "sunny"

};


/* =========================================
   HISTORY
========================================= */

let undoStack = [];

let redoStack = [];


/* =========================================
   VILLAGER DATA
========================================= */

let villagers = [];

let villagerLayer = null;

let villagerTimer = null;


/* =========================================
   HTML ELEMENTS
========================================= */

const els = {

    worldGrid:
        document.getElementById("worldGrid"),

    blockPalette:
        document.getElementById("blockPalette"),

    hudTool:
        document.getElementById("hudTool"),

    hudBlock:
        document.getElementById("hudBlock"),

    hudBlocksPlaced:
        document.getElementById("hudBlocksPlaced"),

    hudZoom:
        document.getElementById("hudZoom"),

    undoBtn:
        document.getElementById("undoBtn"),

    redoBtn:
        document.getElementById("redoBtn"),

    zoomOutBtn:
        document.getElementById("zoomOutBtn"),

    resetZoomBtn:
        document.getElementById("resetZoomBtn"),

    zoomInBtn:
        document.getElementById("zoomInBtn"),

    saveBtn:
        document.getElementById("saveBtn"),

    loadBtn:
        document.getElementById("loadBtn"),

    saveSlot:
        document.getElementById("saveSlot"),

    miniMap:
        document.getElementById("miniMap"),

    dayNightBtn:
        document.getElementById("dayNightBtn"),

    weatherSelect:
        document.getElementById("weatherSelect"),

    musicToggleBtn:
        document.getElementById("musicToggleBtn"),

    muteBtn:
        document.getElementById("muteBtn"),

    volumeControl:
        document.getElementById("volumeControl"),

    exportBtn:
        document.getElementById("exportBtn"),

    statusMessage:
        document.getElementById("statusMessage")

};


/* =========================================
   CREATE EMPTY WORLD
========================================= */

function createEmptyWorld() {

    const world = [];

    for (
        let row = 0;
        row < WORLD_SIZE;
        row++
    ) {

        const rowData = [];

        for (
            let column = 0;
            column < WORLD_SIZE;
            column++
        ) {

            rowData.push("empty");

        }

        world.push(rowData);

    }

    return world;

}


/* =========================================
   CREATE WORLD GRID
========================================= */

function createWorldGrid() {

    els.worldGrid.innerHTML = "";

    for (
        let row = 0;
        row < WORLD_SIZE;
        row++
    ) {

        for (
            let column = 0;
            column < WORLD_SIZE;
            column++
        ) {

            const cell =
                document.createElement("button");

            cell.type = "button";

            cell.className =
                "world-cell empty";

            cell.dataset.row = row;

            cell.dataset.column = column;

            cell.setAttribute(

                "aria-label",

                `Row ${row + 1}, Column ${column + 1}`

            );

            cell.addEventListener(

                "click",

                handleCellClick

            );

            els.worldGrid.appendChild(cell);

        }

    }


    createVillagerLayer();

    renderWorld();

}


/* =========================================
   BLOCK PALETTE
========================================= */

function createBlockPalette() {

    els.blockPalette.innerHTML = "";

    Object.entries(BLOCKS).forEach(

        function(entry) {

            const id =
                entry[0];

            const block =
                entry[1];

            const button =
                document.createElement("button");

            button.type =
                "button";

            button.className =
                "block-option";

            button.dataset.block =
                id;


            const preview =
                document.createElement("span");

            preview.className =
                "block-preview";

            preview.style.background =
                block.css;


            const label =
                document.createElement("span");

            label.textContent =
                block.name;


            button.append(
                preview,
                label
            );


            button.addEventListener(

                "click",

                function() {

                    selectBlock(id);

                }

            );


            els.blockPalette.appendChild(
                button
            );

        }

    );


    updatePaletteSelection();

}


/* =========================================
   CELL CLICK
========================================= */

function handleCellClick(event) {

    const row =
        Number(
            event.currentTarget.dataset.row
        );

    const column =
        Number(
            event.currentTarget.dataset.column
        );


    if (
        state.currentTool === "place"
    ) {

        placeBlock(
            row,
            column
        );

    }


    else if (
        state.currentTool === "erase"
    ) {

        eraseBlock(
            row,
            column
        );

    }


    else if (
        state.currentTool === "fill"
    ) {

        fillArea(
            row,
            column
        );

    }


    else if (
        state.currentTool === "eyedropper"
    ) {

        pickBlock(
            row,
            column
        );

    }

}


/* =========================================
   PLACE BLOCK
========================================= */

function placeBlock(
    row,
    column
) {

    if (

        state.world[row][column]
        ===
        state.selectedBlock

    ) {

        return;

    }


    rememberBeforeAction();


    state.world[row][column] =
        state.selectedBlock;


    renderAfterWorldChange();

}


/* =========================================
   ERASE BLOCK
========================================= */

function eraseBlock(
    row,
    column
) {

    if (

        state.world[row][column]
        ===
        "empty"

    ) {

        return;

    }


    rememberBeforeAction();


    state.world[row][column] =
        "empty";


    renderAfterWorldChange();

}


/* =========================================
   FILL TOOL
========================================= */

function fillArea(
    startRow,
    startColumn
) {

    const targetBlock =
        state.world
        [startRow]
        [startColumn];


    const replacementBlock =
        state.selectedBlock;


    if (
        targetBlock ===
        replacementBlock
    ) {

        return;

    }


    rememberBeforeAction();


    const stack = [

        [
            startRow,
            startColumn
        ]

    ];


    while (
        stack.length > 0
    ) {

        const current =
            stack.pop();


        const row =
            current[0];

        const column =
            current[1];


        if (

            row < 0 ||
            row >= WORLD_SIZE ||
            column < 0 ||
            column >= WORLD_SIZE

        ) {

            continue;

        }


        if (

            state.world[row][column]
            !==
            targetBlock

        ) {

            continue;

        }


        state.world[row][column] =
            replacementBlock;


        stack.push(
            [row - 1, column]
        );

        stack.push(
            [row + 1, column]
        );

        stack.push(
            [row, column - 1]
        );

        stack.push(
            [row, column + 1]
        );

    }


    renderAfterWorldChange();

}


/* =========================================
   EYEDROPPER
========================================= */

function pickBlock(
    row,
    column
) {

    const block =
        state.world
        [row]
        [column];


    if (
        block === "empty"
    ) {

        showStatus(
            "That square is empty."
        );

        return;

    }


    state.selectedBlock =
        block;


    setTool("place");


    updatePaletteSelection();

    updateHUD();


    showStatus(

        BLOCKS[block].name
        +
        " selected."

    );

}


/* =========================================
   SELECT BLOCK
========================================= */

function selectBlock(
    blockId
) {

    state.selectedBlock =
        blockId;


    setTool("place");

    updatePaletteSelection();

    updateHUD();

}


/* =========================================
   TOOL SYSTEM
========================================= */

function setTool(tool) {

    state.currentTool =
        tool;


    const buttons =
        document.querySelectorAll(
            ".tool-btn"
        );


    buttons.forEach(

        function(button) {

            button.classList.toggle(

                "active",

                button.dataset.tool
                ===
                tool

            );

        }

    );


    updateHUD();

}


/* =========================================
   SETUP TOOL BUTTONS
========================================= */

function setupToolButtons() {

    const buttons =
        document.querySelectorAll(
            ".tool-btn"
        );


    buttons.forEach(

        function(button) {

            button.addEventListener(

                "click",

                function() {

                    setTool(
                        button.dataset.tool
                    );

                }

            );

        }

    );

}


/* =========================================
   PALETTE SELECTION
========================================= */

function updatePaletteSelection() {

    const buttons =
        document.querySelectorAll(
            ".block-option"
        );


    buttons.forEach(

        function(button) {

            button.classList.toggle(

                "active",

                button.dataset.block
                ===
                state.selectedBlock

            );

        }

    );

}


/* =========================================
   RENDER WORLD
========================================= */

function renderWorld() {

    for (
        let row = 0;
        row < WORLD_SIZE;
        row++
    ) {

        for (
            let column = 0;
            column < WORLD_SIZE;
            column++
        ) {

            const cell =
                getCell(
                    row,
                    column
                );


            const blockId =
                state.world
                [row]
                [column];


            cell.className =
                "world-cell";


            if (
                blockId === "empty"
            ) {

                cell.classList.add(
                    "empty"
                );

                cell.style.background =
                    "";

            }

            else {

                cell.style.background =
                    BLOCKS[blockId].css;

            }

        }

    }


    applyZoom();

    renderMiniMap();

    updateHUD();

    updateHistoryButtons();


    /* Keep villagers safe */

    ensureVillagerLocations();

}


/* =========================================
   WORLD CHANGED
========================================= */

function renderAfterWorldChange() {

    redoStack = [];

    renderWorld();

}


/* =========================================
   GET CELL
========================================= */

function getCell(
    row,
    column
) {

    const index =

        row
        *
        WORLD_SIZE
        +
        column;


    return els.worldGrid
        .children[index];

}


/* =========================================
   COUNT BLOCKS
========================================= */

function countPlacedBlocks() {

    let count = 0;


    for (
        let row = 0;
        row < WORLD_SIZE;
        row++
    ) {

        for (
            let column = 0;
            column < WORLD_SIZE;
            column++
        ) {

            if (

                state.world[row][column]
                !==
                "empty"

            ) {

                count++;

            }

        }

    }


    return count;

}


/* =========================================
   TOOL NAME
========================================= */

function getToolName(tool) {

    const names = {

        place:
            "Place",

        erase:
            "Eraser",

        fill:
            "Fill",

        eyedropper:
            "Eyedropper"

    };


    return names[tool] || tool;

}


/* =========================================
   HUD
========================================= */

function updateHUD() {

    els.hudTool.textContent =
        getToolName(
            state.currentTool
        );


    els.hudBlock.textContent =
        BLOCKS[
            state.selectedBlock
        ].name;


    els.hudBlocksPlaced.textContent =
        countPlacedBlocks();


    els.hudZoom.textContent =
        state.zoom
        +
        "%";

}


/* =========================================
   COPY WORLD
========================================= */

function cloneWorld(
    world = state.world
) {

    return world.map(

        function(row) {

            return [...row];

        }

    );

}


/* =========================================
   HISTORY
========================================= */

function rememberBeforeAction() {

    undoStack.push(
        cloneWorld()
    );


    if (
        undoStack.length >
        HISTORY_LIMIT
    ) {

        undoStack.shift();

    }

}


/* =========================================
   UNDO
========================================= */

function undo() {

    if (
        undoStack.length === 0
    ) {

        return;

    }


    redoStack.push(
        cloneWorld()
    );


    state.world =
        undoStack.pop();


    renderWorld();


    showStatus(
        "Undo complete."
    );

}


/* =========================================
   REDO
========================================= */

function redo() {

    if (
        redoStack.length === 0
    ) {

        return;

    }


    undoStack.push(
        cloneWorld()
    );


    state.world =
        redoStack.pop();


    renderWorld();


    showStatus(
        "Redo complete."
    );

}


/* =========================================
   HISTORY BUTTONS
========================================= */

function updateHistoryButtons() {

    els.undoBtn.disabled =
        undoStack.length === 0;


    els.redoBtn.disabled =
        redoStack.length === 0;

}


/* =========================================
   ZOOM
========================================= */

function changeZoom(amount) {

    state.zoom =
        Math.max(

            MIN_ZOOM,

            Math.min(

                MAX_ZOOM,

                state.zoom
                +
                amount

            )

        );


    applyZoom();

    updateHUD();

    updateVillagerPositions();

}


/* =========================================
   APPLY ZOOM
========================================= */

function applyZoom() {

    const size =

        BASE_CELL_SIZE
        *
        (
            state.zoom /
            100
        );


    els.worldGrid.style
        .setProperty(

            "--cell-size",

            size + "px"

        );


    updateVillagerPositions();

}


/* =========================================
   RESET ZOOM
========================================= */

function resetZoom() {

    state.zoom = 100;

    applyZoom();

    updateHUD();

}


/* =========================================
   MINI MAP
========================================= */

function renderMiniMap() {

    const canvas =
        els.miniMap;


    const ctx =
        canvas.getContext("2d");


    const cellSize =
        canvas.width /
        WORLD_SIZE;


    ctx.clearRect(

        0,
        0,
        canvas.width,
        canvas.height

    );


    for (
        let row = 0;
        row < WORLD_SIZE;
        row++
    ) {

        for (
            let column = 0;
            column < WORLD_SIZE;
            column++
        ) {

            const blockId =
                state.world
                [row]
                [column];


            if (
                blockId === "empty"
            ) {

                ctx.fillStyle =
                    "#263129";

            }

            else {

                ctx.fillStyle =
                    BLOCKS[
                        blockId
                    ].color;

            }


            ctx.fillRect(

                column * cellSize,

                row * cellSize,

                cellSize + 0.5,

                cellSize + 0.5

            );

        }

    }


    if (
        state.dayMode === "night"
    ) {

        ctx.fillStyle =
            "rgba(7, 12, 30, 0.38)";


        ctx.fillRect(

            0,
            0,
            canvas.width,
            canvas.height

        );

    }

}


/* =========================================
   SAVE WORLD
========================================= */

function saveWorld() {

    const slot =
        els.saveSlot.value;


    const data = {

        version:
            2,

        world:
            cloneWorld(),

        zoom:
            state.zoom,

        dayMode:
            state.dayMode,

        weather:
            state.weather,

        savedAt:
            new Date()
                .toISOString()

    };


    localStorage.setItem(

        "minecraftWorldBuilder_"
        +
        slot,

        JSON.stringify(data)

    );


    showStatus(

        getWorldSlotName(slot)
        +
        " saved."

    );

}


/* =========================================
   LOAD WORLD
========================================= */

function loadWorld() {

    const slot =
        els.saveSlot.value;


    const raw =
        localStorage.getItem(

            "minecraftWorldBuilder_"
            +
            slot

        );


    if (!raw) {

        showStatus(

            "No saved data in "
            +
            getWorldSlotName(slot)
            +
            "."

        );

        return;

    }


    try {

        const data =
            JSON.parse(raw);


        if (
            !isValidWorld(
                data.world
            )
        ) {

            throw new Error(
                "Invalid world data"
            );

        }


        state.world =
            data.world.map(

                function(row) {

                    return [...row];

                }

            );


        if (
            Number.isFinite(
                data.zoom
            )
        ) {

            state.zoom =
                Math.max(

                    MIN_ZOOM,

                    Math.min(

                        MAX_ZOOM,

                        data.zoom

                    )

                );

        }

        else {

            state.zoom = 100;

        }


        state.dayMode =

            data.dayMode ===
            "night"

                ?

                "night"

                :

                "day";


        const allowedWeather = [

            "sunny",

            "rain",

            "snow"

        ];


        if (

            allowedWeather.includes(
                data.weather
            )

        ) {

            state.weather =
                data.weather;

        }

        else {

            state.weather =
                "sunny";

        }


        undoStack = [];

        redoStack = [];


        els.weatherSelect.value =
            state.weather;


        applyEnvironment();

        renderWorld();


        showStatus(

            getWorldSlotName(slot)
            +
            " loaded."

        );

    }

    catch (error) {

        console.error(error);


        showStatus(

            "That save could not be loaded."

        );

    }

}


/* =========================================
   WORLD SLOT NAME
========================================= */

function getWorldSlotName(slot) {

    if (slot === "world1") {

        return "World 1";

    }


    if (slot === "world2") {

        return "World 2";

    }


    return "World 3";

}


/* =========================================
   VALIDATE WORLD
========================================= */

function isValidWorld(world) {

    if (

        !Array.isArray(world)

        ||

        world.length !==
        WORLD_SIZE

    ) {

        return false;

    }


    return world.every(

        function(row) {

            if (

                !Array.isArray(row)

                ||

                row.length !==
                WORLD_SIZE

            ) {

                return false;

            }


            return row.every(

                function(block) {

                    return (

                        block === "empty"

                        ||

                        Object.prototype
                            .hasOwnProperty
                            .call(
                                BLOCKS,
                                block
                            )

                    );

                }

            );

        }

    );

}


/* =========================================
   DAY / NIGHT
========================================= */

function toggleDayNight() {

    state.dayMode =

        state.dayMode === "day"

            ?

            "night"

            :

            "day";


    applyEnvironment();

    renderMiniMap();


    showStatus(

        state.dayMode === "night"

            ?

            "Night mode enabled."

            :

            "Day mode enabled."

    );

}


/* =========================================
   WEATHER
========================================= */

function setWeather(weather) {

    state.weather =
        weather;


    applyEnvironment();


    showStatus(

        "Weather: "
        +
        weather
        +
        "."

    );

}


/* =========================================
   APPLY ENVIRONMENT
========================================= */

function applyEnvironment() {

    document.body.classList.toggle(

        "night-mode",

        state.dayMode ===
        "night"

    );


    document.body.classList.remove(

        "weather-rain",

        "weather-snow"

    );


    if (
        state.weather === "rain"
    ) {

        document.body.classList.add(
            "weather-rain"
        );

    }


    if (
        state.weather === "snow"
    ) {

        document.body.classList.add(
            "weather-snow"
        );

    }


    els.dayNightBtn.textContent =

        state.dayMode === "day"

            ?

            "Switch to Night"

            :

            "Switch to Day";


    els.weatherSelect.value =
        state.weather;

}


/* =========================================
   EXPORT WORLD
========================================= */

function exportWorldImage() {

    const cellSize = 32;


    const canvas =
        document.createElement(
            "canvas"
        );


    canvas.width =

        WORLD_SIZE
        *
        cellSize;


    canvas.height =

        WORLD_SIZE
        *
        cellSize;


    const ctx =
        canvas.getContext("2d");


    for (
        let row = 0;
        row < WORLD_SIZE;
        row++
    ) {

        for (
            let column = 0;
            column < WORLD_SIZE;
            column++
        ) {

            const blockId =
                state.world
                [row]
                [column];


            ctx.fillStyle =

                blockId === "empty"

                    ?

                    "#263129"

                    :

                    BLOCKS[
                        blockId
                    ].color;


            ctx.fillRect(

                column * cellSize,

                row * cellSize,

                cellSize,

                cellSize

            );


            ctx.strokeStyle =
                "rgba(0,0,0,0.18)";


            ctx.strokeRect(

                column * cellSize,

                row * cellSize,

                cellSize,

                cellSize

            );

        }

    }


    if (
        state.dayMode === "night"
    ) {

        ctx.fillStyle =
            "rgba(7,12,30,0.38)";


        ctx.fillRect(

            0,
            0,
            canvas.width,
            canvas.height

        );

    }


    const link =
        document.createElement("a");


    link.download =

        els.saveSlot.value
        +
        "-minecraft-world.png";


    link.href =
        canvas.toDataURL(
            "image/png"
        );


    link.click();


    showStatus(
        "World image exported."
    );

}


/* =========================================
   VILLAGER SYSTEM
========================================= */


/* =========================================
   CREATE VILLAGER LAYER
========================================= */

function createVillagerLayer() {

    els.worldGrid.style.position =
        "relative";


    villagerLayer =
        document.createElement(
            "div"
        );


    villagerLayer.style.position =
        "absolute";

    villagerLayer.style.left =
        "0";

    villagerLayer.style.top =
        "0";

    villagerLayer.style.width =
        "100%";

    villagerLayer.style.height =
        "100%";

    villagerLayer.style.pointerEvents =
        "none";

    villagerLayer.style.zIndex =
        "20";


    els.worldGrid.appendChild(
        villagerLayer
    );


    villagers = [];


    for (
        let i = 0;
        i < VILLAGER_COUNT;
        i++
    ) {

        const villager = {

            id:
                i,

            row:
                null,

            column:
                null,

            element:
                createVillagerElement(i)

        };


        villagers.push(
            villager
        );


        villagerLayer.appendChild(
            villager.element
        );

    }

}


/* =========================================
   CREATE PIXEL VILLAGER
========================================= */

function createVillagerElement(index) {

    const villager =
        document.createElement(
            "div"
        );


    villager.style.position =
        "absolute";

    villager.style.pointerEvents =
        "none";

    villager.style.opacity =
        "0";

    villager.style.transition =

        "left 0.45s linear, "
        +
        "top 0.45s linear, "
        +
        "opacity 0.2s ease";

    villager.style.filter =
        "drop-shadow(2px 3px 2px rgba(0,0,0,.55))";


    /* HEAD */

    const head =
        document.createElement(
            "div"
        );


    head.style.position =
        "absolute";

    head.style.width =
        "62%";

    head.style.height =
        "45%";

    head.style.left =
        "19%";

    head.style.top =
        "2%";

    head.style.background =
        "#b9855b";

    head.style.border =
        "1px solid #60442f";


    /* LEFT EYE */

    const eyeLeft =
        document.createElement(
            "div"
        );


    eyeLeft.style.position =
        "absolute";

    eyeLeft.style.width =
        "12%";

    eyeLeft.style.height =
        "12%";

    eyeLeft.style.left =
        "24%";

    eyeLeft.style.top =
        "30%";

    eyeLeft.style.background =
        "#1b342c";


    /* RIGHT EYE */

    const eyeRight =
        document.createElement(
            "div"
        );


    eyeRight.style.position =
        "absolute";

    eyeRight.style.width =
        "12%";

    eyeRight.style.height =
        "12%";

    eyeRight.style.right =
        "24%";

    eyeRight.style.top =
        "30%";

    eyeRight.style.background =
        "#1b342c";


    /* NOSE */

    const nose =
        document.createElement(
            "div"
        );


    nose.style.position =
        "absolute";

    nose.style.width =
        "24%";

    nose.style.height =
        "30%";

    nose.style.left =
        "38%";

    nose.style.top =
        "48%";

    nose.style.background =
        "#c79569";

    nose.style.border =
        "1px solid #765236";


    head.append(
        eyeLeft,
        eyeRight,
        nose
    );


    /* BODY */

    const body =
        document.createElement(
            "div"
        );


    body.style.position =
        "absolute";

    body.style.width =
        "68%";

    body.style.height =
        "48%";

    body.style.left =
        "16%";

    body.style.bottom =
        "0";


    const clothes = [

        "#704a35",

        "#80613d",

        "#65483a",

        "#786048"

    ];


    body.style.background =

        clothes[
            index %
            clothes.length
        ];


    body.style.border =
        "1px solid #3d2b22";


    /* ARMS */

    const arms =
        document.createElement(
            "div"
        );


    arms.style.position =
        "absolute";

    arms.style.width =
        "85%";

    arms.style.height =
        "18%";

    arms.style.left =
        "7.5%";

    arms.style.top =
        "32%";

    arms.style.background =
        "#a97955";

    arms.style.border =
        "1px solid #5e412e";


    body.appendChild(
        arms
    );


    villager.append(
        body,
        head
    );


    return villager;

}


/* =========================================
   IS GRASS WALKABLE?
========================================= */

function isVillagerWalkable(
    row,
    column
) {

    if (

        row < 0 ||
        row >= WORLD_SIZE ||
        column < 0 ||
        column >= WORLD_SIZE

    ) {

        return false;

    }


    return (

        state.world[row][column]
        ===
        "grass"

    );

}


/* =========================================
   GET ALL GRASS TILES
========================================= */

function getGrassTiles() {

    const tiles = [];


    for (
        let row = 0;
        row < WORLD_SIZE;
        row++
    ) {

        for (
            let column = 0;
            column < WORLD_SIZE;
            column++
        ) {

            if (

                isVillagerWalkable(
                    row,
                    column
                )

            ) {

                tiles.push({

                    row:
                        row,

                    column:
                        column

                });

            }

        }

    }


    return tiles;

}


/* =========================================
   CHECK IF VILLAGER OCCUPIES TILE
========================================= */

function isVillagerAt(
    row,
    column,
    ignoreId = -1
) {

    return villagers.some(

        function(villager) {

            return (

                villager.id
                !==
                ignoreId

                &&

                villager.row
                ===
                row

                &&

                villager.column
                ===
                column

            );

        }

    );

}


/* =========================================
   FIND RANDOM FREE GRASS TILE
========================================= */

function findFreeGrassTile(
    villagerId
) {

    const tiles =
        getGrassTiles();


    const available =
        tiles.filter(

            function(tile) {

                return (

                    !isVillagerAt(

                        tile.row,

                        tile.column,

                        villagerId

                    )

                );

            }

        );


    if (
        available.length === 0
    ) {

        return null;

    }


    return available[

        Math.floor(

            Math.random()
            *
            available.length

        )

    ];

}


/* =========================================
   KEEP VILLAGERS SAFE
========================================= */

function ensureVillagerLocations() {

    if (
        villagers.length === 0
    ) {

        return;

    }


    villagers.forEach(

        function(villager) {

            const validPosition =

                villager.row !== null

                &&

                villager.column !== null

                &&

                isVillagerWalkable(

                    villager.row,

                    villager.column

                );


            if (
                !validPosition
            ) {

                const tile =
                    findFreeGrassTile(
                        villager.id
                    );


                if (tile) {

                    villager.row =
                        tile.row;

                    villager.column =
                        tile.column;

                    villager.element.style.opacity =
                        "1";

                }

                else {

                    villager.row =
                        null;

                    villager.column =
                        null;

                    villager.element.style.opacity =
                        "0";

                }

            }

        }

    );


    updateVillagerPositions();

}


/* =========================================
   MOVE VILLAGERS
========================================= */

function moveVillagers() {

    villagers.forEach(

        function(villager) {

            if (

                villager.row === null

                ||

                villager.column === null

            ) {

                const tile =
                    findFreeGrassTile(
                        villager.id
                    );


                if (tile) {

                    villager.row =
                        tile.row;

                    villager.column =
                        tile.column;

                    villager.element.style.opacity =
                        "1";

                }


                return;

            }


            const possibleMoves = [

                {
                    row:
                        villager.row - 1,

                    column:
                        villager.column
                },

                {
                    row:
                        villager.row + 1,

                    column:
                        villager.column
                },

                {
                    row:
                        villager.row,

                    column:
                        villager.column - 1
                },

                {
                    row:
                        villager.row,

                    column:
                        villager.column + 1
                }

            ];


            const validMoves =
                possibleMoves.filter(

                    function(move) {

                        return (

                            isVillagerWalkable(

                                move.row,

                                move.column

                            )

                            &&

                            !isVillagerAt(

                                move.row,

                                move.column,

                                villager.id

                            )

                        );

                    }

                );


            /*
               Sometimes villagers wait
               instead of moving.
            */

            if (
                Math.random() < 0.22
            ) {

                return;

            }


            if (
                validMoves.length === 0
            ) {

                return;

            }


            const move =
                validMoves[

                    Math.floor(

                        Math.random()
                        *
                        validMoves.length

                    )

                ];


            villager.row =
                move.row;

            villager.column =
                move.column;

        }

    );


    updateVillagerPositions();

}


/* =========================================
   POSITION VILLAGERS
========================================= */

function updateVillagerPositions() {

    if (
        !villagerLayer
    ) {

        return;

    }


    const cellSize =

        BASE_CELL_SIZE
        *
        (
            state.zoom /
            100
        );


    const villagerSize =

        cellSize
        *
        0.82;


    villagers.forEach(

        function(villager) {

            if (

                villager.row === null

                ||

                villager.column === null

            ) {

                villager.element
                    .style.opacity =
                    "0";

                return;

            }


            const offset =

                (
                    cellSize
                    -
                    villagerSize
                )
                /
                2;


            villager.element.style.width =
                villagerSize
                +
                "px";


            villager.element.style.height =
                villagerSize
                +
                "px";


            villager.element.style.left =

                (
                    villager.column
                    *
                    cellSize
                    +
                    offset
                )
                +
                "px";


            villager.element.style.top =

                (
                    villager.row
                    *
                    cellSize
                    +
                    offset
                )
                +
                "px";


            villager.element.style.opacity =
                "1";

        }

    );

}


/* =========================================
   START VILLAGERS
========================================= */

function startVillagerSystem() {

    ensureVillagerLocations();


    if (
        villagerTimer
    ) {

        clearInterval(
            villagerTimer
        );

    }


    villagerTimer =
        setInterval(

            moveVillagers,

            VILLAGER_SPEED

        );

}


/* =========================================
   MUSIC SYSTEM
========================================= */

let audioContext = null;

let masterGain = null;

let musicTimer = null;

let noteIndex = 0;


/* =========================================
   MUSIC SETTINGS
========================================= */

const musicSettings =
    loadMusicSettings();


els.volumeControl.value =
    musicSettings.volume;


/* =========================================
   LOAD MUSIC SETTINGS
========================================= */

function loadMusicSettings() {

    try {

        const saved =
            JSON.parse(

                localStorage.getItem(
                    "minecraftWorldBuilder_music"
                )

            );


        return {

            enabled:
                saved?.enabled
                ??
                true,

            muted:
                saved?.muted
                ??
                false,

            volume:

                Number.isFinite(
                    saved?.volume
                )

                    ?

                    saved.volume

                    :

                    35

        };

    }

    catch {

        return {

            enabled:
                true,

            muted:
                false,

            volume:
                35

        };

    }

}


/* =========================================
   SAVE MUSIC SETTINGS
========================================= */

function saveMusicSettings() {

    localStorage.setItem(

        "minecraftWorldBuilder_music",

        JSON.stringify(
            musicSettings
        )

    );

}


/* =========================================
   AUDIO
========================================= */

function ensureAudio() {

    if (!audioContext) {

        const AudioContextClass =

            window.AudioContext

            ||

            window.webkitAudioContext;


        if (!AudioContextClass) {

            return false;

        }


        audioContext =
            new AudioContextClass();


        masterGain =
            audioContext.createGain();


        masterGain.connect(
            audioContext.destination
        );


        updateMasterVolume();

    }


    if (
        audioContext.state
        ===
        "suspended"
    ) {

        audioContext.resume();

    }


    return true;

}


/* =========================================
   MUSIC VOLUME
========================================= */

function updateMasterVolume() {

    if (!masterGain) {

        return;

    }


    const volume =

        musicSettings.muted

            ?

            0

            :

            (
                musicSettings.volume
                /
                100
            )
            *
            0.12;


    masterGain.gain
        .setTargetAtTime(

            volume,

            audioContext.currentTime,

            0.03

        );

}


/* =========================================
   START MUSIC
========================================= */

function startMusic() {

    if (
        !musicSettings.enabled
    ) {

        return;

    }


    if (musicTimer) {

        return;

    }


    if (!ensureAudio()) {

        return;

    }


    playMusicNote();


    musicTimer =
        setInterval(

            playMusicNote,

            650

        );


    updateMusicUI();

}


/* =========================================
   STOP MUSIC
========================================= */

function stopMusic() {

    if (musicTimer) {

        clearInterval(
            musicTimer
        );

        musicTimer = null;

    }


    updateMusicUI();

}


/* =========================================
   PLAY NOTE
========================================= */

function playMusicNote() {

    if (
        !audioContext
        ||
        !masterGain
        ||
        !musicSettings.enabled
    ) {

        return;

    }


    const notes = [

        261.63,

        329.63,

        392.00,

        329.63,

        293.66,

        349.23,

        440.00,

        349.23

    ];


    const oscillator =
        audioContext
            .createOscillator();


    const noteGain =
        audioContext
            .createGain();


    const now =
        audioContext.currentTime;


    oscillator.type =
        "triangle";


    oscillator.frequency.value =

        notes[
            noteIndex %
            notes.length
        ];


    noteIndex++;


    noteGain.gain
        .setValueAtTime(

            0.0001,

            now

        );


    noteGain.gain
        .exponentialRampToValueAtTime(

            0.45,

            now + 0.03

        );


    noteGain.gain
        .exponentialRampToValueAtTime(

            0.0001,

            now + 0.5

        );


    oscillator.connect(
        noteGain
    );


    noteGain.connect(
        masterGain
    );


    oscillator.start(now);

    oscillator.stop(
        now + 0.52
    );

}


/* =========================================
   TOGGLE MUSIC
========================================= */

function toggleMusic() {

    musicSettings.enabled =
        !musicSettings.enabled;


    saveMusicSettings();


    if (
        musicSettings.enabled
    ) {

        startMusic();

    }

    else {

        stopMusic();

    }


    updateMusicUI();

}


/* =========================================
   MUTE
========================================= */

function toggleMute() {

    musicSettings.muted =
        !musicSettings.muted;


    saveMusicSettings();


    if (
        musicSettings.enabled
    ) {

        ensureAudio();

    }


    updateMasterVolume();

    updateMusicUI();

}


/* =========================================
   SET VOLUME
========================================= */

function setVolume(value) {

    musicSettings.volume =
        Number(value);


    saveMusicSettings();


    if (
        musicSettings.enabled
    ) {

        ensureAudio();

    }


    updateMasterVolume();

    updateMusicUI();

}


/* =========================================
   MUSIC UI
========================================= */

function updateMusicUI() {

    els.musicToggleBtn.textContent =

        musicSettings.enabled

            ?

            "Music: On"

            :

            "Music: Off";


    els.muteBtn.textContent =

        musicSettings.muted

            ?

            "Unmute"

            :

            "Mute";

}


/* =========================================
   STATUS MESSAGE
========================================= */

function showStatus(message) {

    els.statusMessage.textContent =
        message;


    els.statusMessage.classList.add(
        "show"
    );


    clearTimeout(
        showStatus.timer
    );


    showStatus.timer =
        setTimeout(

            function() {

                els.statusMessage
                    .classList
                    .remove("show");

            },

            2200

        );

}


/* =========================================
   EVENTS
========================================= */

function setupEvents() {

    setupToolButtons();


    els.undoBtn.addEventListener(
        "click",
        undo
    );


    els.redoBtn.addEventListener(
        "click",
        redo
    );


    els.zoomOutBtn.addEventListener(

        "click",

        function() {

            changeZoom(
                -ZOOM_STEP
            );

        }

    );


    els.zoomInBtn.addEventListener(

        "click",

        function() {

            changeZoom(
                ZOOM_STEP
            );

        }

    );


    els.resetZoomBtn.addEventListener(
        "click",
        resetZoom
    );


    els.saveBtn.addEventListener(
        "click",
        saveWorld
    );


    els.loadBtn.addEventListener(
        "click",
        loadWorld
    );


    els.dayNightBtn.addEventListener(
        "click",
        toggleDayNight
    );


    els.weatherSelect.addEventListener(

        "change",

        function(event) {

            setWeather(
                event.target.value
            );

        }

    );


    els.exportBtn.addEventListener(
        "click",
        exportWorldImage
    );


    els.musicToggleBtn.addEventListener(
        "click",
        toggleMusic
    );


    els.muteBtn.addEventListener(
        "click",
        toggleMute
    );


    els.volumeControl.addEventListener(

        "input",

        function(event) {

            setVolume(
                event.target.value
            );

        }

    );


    document.addEventListener(

        "pointerdown",

        function() {

            if (
                musicSettings.enabled
            ) {

                startMusic();

            }

        },

        {
            once: true
        }

    );


    /* CTRL + Z / CTRL + Y */

    document.addEventListener(

        "keydown",

        function(event) {

            const commandKey =

                event.ctrlKey

                ||

                event.metaKey;


            if (

                commandKey

                &&

                event.key
                    .toLowerCase()
                ===
                "z"

                &&

                !event.shiftKey

            ) {

                event.preventDefault();

                undo();

            }


            if (

                commandKey

                &&

                event.key
                    .toLowerCase()
                ===
                "y"

            ) {

                event.preventDefault();

                redo();

            }


            if (

                commandKey

                &&

                event.shiftKey

                &&

                event.key
                    .toLowerCase()
                ===
                "z"

            ) {

                event.preventDefault();

                redo();

            }

        }

    );

}


/* =========================================
   START GAME
========================================= */

function startGame() {

    createBlockPalette();

    createWorldGrid();

    setupEvents();

    applyEnvironment();

    updateMusicUI();

    updateHUD();

    updateHistoryButtons();

    startVillagerSystem();

}


/* =========================================
   LAUNCH
========================================= */

startGame();