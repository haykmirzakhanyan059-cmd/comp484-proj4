// Initializes the Google Map and centers it on CSUN.
async function initMap() {

    // Load the Google Maps library.
    const { Map } = await google.maps.importLibrary("maps");

    // Define the approximate center of the CSUN campus.
    const csun = {
        lat: 34.2399,
        lng: -118.5285
    };

    // Create the map inside the HTML element with the ID "map".
    const map = new Map(document.getElementById("map"), {
        center: csun,
        zoom: 16,

        // Prevent users from moving or zooming the map.
        gestureHandling: "none", //	Prevents zooming and panning
        disableDefaultUI: true, //	Removes default map controls
        keyboardShortcuts: false //	Prevents keyboard navigation
    });
}

// Initialize the map when the script runs.
initMap();

// Keep a reference to the same status area for every question.
const feedback = document.getElementById("feedback");

// Show the result of one guess. The caller decides whether the guess
// is correct, so this function can work with buttons now and map clicks later.
function showFeedback(isCorrect, selectedBuilding) {
  if (isCorrect) {
    feedback.className = "correct";
    feedback.textContent = "Correct! That's " + selectedBuilding + ".";
  } else {
    feedback.className = "wrong";
    feedback.textContent = "Wrong. That's " + selectedBuilding + ". Try again.";
  }
}

// Clear the previous answer and its color when a new question starts.
function resetFeedback() {
  feedback.className = "";
  feedback.textContent = "Select a building on the map.";
}

resetFeedback();

// PREVIEW ONLY. These sample results test the display without an API key.
// Remove this block and the preview buttons when map clicks supply the guesses.
document.getElementById("correct").addEventListener("click", function () {
  showFeedback(true, "Jacaranda Hall");
});

document.getElementById("wrong").addEventListener("click", function () {
  showFeedback(false, "Sierra Hall");
});

document.getElementById("reset").addEventListener("click", resetFeedback);
