const display = document.getElementById("display");
const startButton = document.getElementById("start");
const stopButton = document.getElementById("stop");
const resetButton = document.getElementById("reset");

let totalSeconds = 0;
let intervalId = null;

function updateDisplay() {
    if (totalSeconds < 60) {
        display.textContent = `${totalSeconds}s`;
    } else {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        display.textContent = `${minutes}m ${seconds}s`;
    }
}

function startTimer() {
    if (intervalId !== null) {
        return;
    }

    intervalId = setInterval(function () {
        totalSeconds++;
        updateDisplay();
    }, 1000);
}


function stopTimer() {
    clearInterval(intervalId);
    intervalId = null;
}

function resetTimer() {
    stopTimer();
    totalSeconds = 0;
    updateDisplay();
}

startButton.addEventListener("click", startTimer);
stopButton.addEventListener("click", stopTimer);
resetButton.addEventListener("click", resetTimer);