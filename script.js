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
