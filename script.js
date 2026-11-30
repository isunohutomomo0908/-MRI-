
const imageCanvas = document.getElementById("imageCanvas");
const imageCtx = imageCanvas.getContext("2d", {
    willReadFrequently: true
});

const lineCanvas = document.getElementById("numberLine");
const lineCtx = lineCanvas.getContext("2d");

const characterInput = document.getElementById("characterInput");
const generateButton = document.getElementById("generateButton");
const randomButton = document.getElementById("randomButton");
const toggleButton = document.getElementById("toggleButton");

const imageArea = document.getElementById("imageArea");
const ySlider = document.getElementById("ySlider");
const yValue = document.getElementById("yValue");

const imageInfo = document.getElementById("imageInfo");
const intervalInfo = document.getElementById("intervalInfo");

const SIZE = 300;

const playButton = document.getElementById("playButton");
const reverseButton = document.getElementById("reverseButton");
const speedSlider = document.getElementById("speedSlider");
const speedValue = document.getElementById("speedValue");

let isPlaying = false;
let isReverse = false;
let animationId = null;
let lastTime = 0;
let direction = 1;
let currentY = 0;

let imageWidth = SIZE;
let imageHeight = SIZE;
let imageData = null;
let imageHidden = false;

function generateCharacter(character) {
    const canvas = document.createElement("canvas");

    canvas.width = SIZE;
    canvas.height = SIZE;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, SIZE, SIZE);

    ctx.fillStyle = "black";
    ctx.font = "400 250px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText(character, SIZE / 2, SIZE / 2);

    const img = new Image();

    img.onload = () => loadImage(img);

    img.src = canvas.toDataURL();
}

function loadImage(img) {
    imageWidth = img.width;
    imageHeight = img.height;

    imageCanvas.width = imageWidth;
    imageCanvas.height = imageHeight;

    imageCtx.drawImage(img, 0, 0);

    imageData = imageCtx.getImageData(
        0, 0, imageWidth, imageHeight
    );

    ySlider.max = imageHeight - 1;
    ySlider.value = Math.floor(imageHeight / 2);

    imageInfo.textContent =
        `画像サイズ：${imageWidth} × ${imageHeight} px`;

    update();
}

function getIntervals(y) {
    const intervals = [];

    const imageY = imageHeight - 1 - y;

    let start = -1;

    for (let x = 0; x < imageWidth; x++) {
        const index = (imageY * imageWidth + x) * 4;

        const r = imageData.data[index];
        const g = imageData.data[index + 1];
        const b = imageData.data[index + 2];
        const a = imageData.data[index + 3];

        const brightness = (r + g + b) / 3;

        const isBlack = a > 10 && brightness < 128;

        if (isBlack && start === -1) {
            start = x;
        }

        if (!isBlack && start !== -1) {
            intervals.push({
                start,
                end: x - 1
            });

            start = -1;
        }
    }

    if (start !== -1) {
        intervals.push({
            start,
            end: imageWidth - 1
        });
    }

    return intervals;
}

function drawImage(y) {
    imageCtx.putImageData(imageData, 0, 0);

    const imageY = imageHeight - 1 - y;

    imageCtx.fillStyle = "rgba(255, 0, 0, 0.8)";
    imageCtx.fillRect(0, imageY, imageWidth, 1);
}

function drawBarcode(intervals, y) {
    const width = 700;
    const height = 15;

    lineCanvas.width = width;
    lineCanvas.height = height;

    lineCtx.fillStyle = "white";
    lineCtx.fillRect(0, 0, width, height);

    const scaleX = width / imageWidth;

    lineCtx.fillStyle = "black";

    intervals.forEach(interval => {
        const x1 = interval.start * scaleX;
        const x2 = (interval.end + 1) * scaleX;

        lineCtx.fillRect(
            x1,
            0,
            x2 - x1,
            height
        );
    });
    
const imageArea = document.getElementById("imageArea");
const barcodeArea = lineCanvas.parentElement;

const yPosition = linkedMode
    ? (imageHeight - 1 - y) / imageHeight
    : 0.5;

const imageRect = imageArea.getBoundingClientRect();
const barcodeRect = barcodeArea.getBoundingClientRect();

const displayHeight = imageArea.clientHeight;
const barcodeHeight = lineCanvas.getBoundingClientRect().height;

const offsetY = imageRect.top - barcodeRect.top;

lineCanvas.style.top =
    `${offsetY + yPosition * displayHeight - barcodeHeight / 2}px`;

}

function update() {
    if (!imageData) return;

    const y = Number(ySlider.value);

    yValue.textContent = `${y} px`;

    const intervals = getIntervals(y);

    drawImage(y);
    drawBarcode(intervals,y);

    if (intervals.length === 0) {
        intervalInfo.textContent = "黒い領域はありません";
    } else {
        intervalInfo.textContent =
            `黒い領域：${intervals.length} 個`;
    }
}

function randomCharacter() {
    const character =
        kanjiList[Math.floor(Math.random() * kanjiList.length)];

    characterInput.value = character;

    imageHidden = true;
    imageArea.classList.add("hidden");
    toggleButton.textContent = "漢字を表示";

    document.getElementById("inputControls").style.display = "none";

    generateCharacter(character);
}

function toggleImage() {
    imageHidden = !imageHidden;

    imageArea.classList.toggle("hidden", imageHidden);

    document.getElementById("inputControls").style.display =
        imageHidden ? "none" : "flex";

    toggleButton.textContent =
        imageHidden ? "漢字を表示" : "漢字を隠す";
}

generateButton.addEventListener("click", () => {
    const character = characterInput.value.trim();

    if (!character || [...character].length !== 1) return;

    imageHidden = false;
    imageArea.classList.remove("hidden");
    toggleButton.textContent = "漢字を隠す";

    generateCharacter(character);
});

const hintButton = document.getElementById("hintButton");

let linkedMode = true;

hintButton.addEventListener("click", () => {
    linkedMode = !linkedMode;

    hintButton.textContent = linkedMode
        ? "ヒント：連動モード"
        : "ヒント：固定モード";

    update();
});

playButton.addEventListener("click", () => {
    isPlaying = !isPlaying;

    if (isPlaying) {
        currentY = Number(ySlider.value);

        if (currentY === imageHeight - 1 || currentY === 0) {
            currentY = imageHeight - 1;
        }

        direction = -1;
        lastTime = 0;

        ySlider.value = currentY;
        update();

        playButton.textContent = "⏸ 一時停止";
        animationId = requestAnimationFrame(animate);
    } else {
        cancelAnimationFrame(animationId);
        playButton.textContent = "▶ 再生";
    }
});
function animate(timestamp) {
    if (!isPlaying) return;

    if (!lastTime) lastTime = timestamp;

    const elapsed = timestamp - lastTime;
    const interval = 1000 / Number(speedSlider.value);

    if (elapsed >= interval) {
        currentY += direction;

        if (currentY >= imageHeight - 1) {
            currentY = imageHeight - 1;

            if (isReverse) {
                direction = -1;
            } else {
                currentY = 0;
            }
        } else if (currentY <= 0) {
            currentY = 0;

            if (isReverse) {
                direction = 1;
            } else {
                currentY = imageHeight - 1;
            }
        }

        ySlider.value = currentY;
        update();

        lastTime = timestamp;
    }

    animationId = requestAnimationFrame(animate);
}

reverseButton.addEventListener("click", () => {
    isReverse = !isReverse;

    reverseButton.textContent = isReverse
        ? "↕ 往復再生 ON"
        : "↕ 往復再生";
});

speedSlider.addEventListener("input", () => {
    speedValue.textContent = speedSlider.value;
});

randomButton.addEventListener("click", randomCharacter);

toggleButton.addEventListener("click", toggleImage);

ySlider.addEventListener("input", update);

generateCharacter("森");

