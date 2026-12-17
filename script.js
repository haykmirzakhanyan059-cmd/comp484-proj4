// BUILDINGS — Each rectangle defines the accepted area for one answer.
const buildings = [
    {
        name: "Jacaranda Hall",
        bounds: {
            south: 34.241035582720905, west: -118.52936559524537,
            north: 34.2424, east: -118.5273
        }
    },
    {
        name: "Charles H. Noski Auditorium",
        bounds: {
            south: 34.241550000000004, west: -118.53170020370483,
            north: 34.24203999999998, east: -118.53110020370482
        }
    },
    {
        name: "Chaparral Hall",
        bounds: {
            south: 34.237814521487884, west: -118.52732874603271,
            north: 34.238721912668424, east: -118.52650020370483
        }
    },
    {
        name: "Sierra Hall",
        bounds: {
            south: 34.23796000000001, west: -118.53171416931153,
            north: 34.23850000000001, east: -118.53033416931153
        }
    },
    {
        name: "Student Recreation Center",
        bounds: {
            south: 34.23900295949644, west: -118.52531416931153,
            north: 34.24095406943211, east: -118.5245785423279
        }
    }
];

// GAME STATE — Keep previous highlights until the player restarts.
let map;
let currentQuestion = 0;
let correctAnswers = 0;
let answered = false;
const answerRectangles = [];

// PAGE SETUP — Replace the preview controls with one reusable button.
const mapElement = document.getElementById("map");
const question = document.getElementById("question");
const feedback = document.getElementById("feedback");
document.querySelector(".preview")?.remove();

const nextButton = document.createElement("button");
nextButton.hidden = true;
nextButton.addEventListener("click", nextQuestion);
feedback.after(nextButton);

// TIMER — Create and display the timer above the map.
const timer = document.createElement("strong");
timer.id = "timer";
question.after(timer);

let startTime;
let timerId;

// Calculate the elapsed time and convert milliseconds to seconds.
function updateTimer() {
    const seconds = (performance.now() - startTime) / 1000;

    timer.textContent = `Time: ${seconds.toFixed(1)} s`;
}

// Record the starting time and update the display every 0.1 seconds.
function startTimer() {
    startTime = performance.now();
    updateTimer();

    timerId = setInterval(updateTimer, 100);
}

// Stop the timer and display the final completion time.
function stopTimer() {
    clearInterval(timerId);
    updateTimer();
}

// Only allow the coordinate editor on a local development server.
const editing = location.hash === "#edit" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);

// MAP STYLE — Hide names and keep buildings distinct from roads and parks.
const quizStyles = [
    { featureType: "all", elementType: "labels", stylers: [{ visibility: "off" }] },
    { featureType: "landscape", elementType: "geometry.fill", stylers: [{ color: "#dce8d5" }] },
    { featureType: "landscape.man_made", elementType: "geometry.fill", stylers: [{ color: "#ffffff" }] },
    { featureType: "landscape.man_made", elementType: "geometry.stroke", stylers: [{ color: "#909090" }, { weight: 1.5 }] },
    { featureType: "road", elementType: "geometry.fill", stylers: [{ color: "#cccccc" }] },
    { featureType: "poi.park", elementType: "geometry.fill", stylers: [{ color: "#b8d8a8" }] }
];

// MAP SETUP — Load Google Maps and choose between editing and playing.
async function initMap() {
    const { Map } = await google.maps.importLibrary("maps");

    map = new Map(mapElement, {
        center: { lat: 34.2399, lng: -118.5276 },
        zoom: 16,
        disableDefaultUI: true, //Removes default map controls
        keyboardShortcuts: false, //Prevents keyboard navigation
        clickableIcons: false, // Prevents clicking on points of interest

        // Only the editor allows navigation and shows building names.
        gestureHandling: editing ? "auto" : "none", // Prevents panning and zooming
        styles: editing ? [] : quizStyles // Hide labels and make buildings distinct
    });

    addLibraryDot();

    // Start the editor instead of the quiz when editing is enabled.
    if (editing) return startEditor();

    // Fit the campus now and whenever the browser changes size.
    fitCampus();
    window.addEventListener("resize", fitCampus);

    // Submit an answer when the user double-clicks the map.
    map.addListener("dblclick", event => checkAnswer(event.latLng));

    showQuestion();
}

// MAP POSITION — Include every building and some space to the east.
function fitCampus() {
    const area = new google.maps.LatLngBounds();

    for (const building of buildings) {
        const { north, south, east, west } = building.bounds;

        area.extend({ lat: north, lng: east });
        area.extend({ lat: south, lng: west });
    }

    area.extend({ lat: 34.2399, lng: -118.52340 });
    map.fitBounds(area, 30);
}

// LIBRARY — The red dot gives students a landmark without scoring a guess.
function addLibraryDot() {
    const position = { lat: 34.2400, lng: -118.5294 };

    // Create a small red circle over the University Library.
    const dot = new google.maps.Circle({
        map,
        center: position,
        radius: 12,
        fillColor: "#d60000",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 2,
        clickable: true,
        zIndex: 10
    });

    // Show the label above the dot without moving the map.
    const label = new google.maps.InfoWindow({
        position,
        content: "<strong>University Library</strong>",
        headerDisabled: true,
        disableAutoPan: true,
        pixelOffset: new google.maps.Size(0, -7)
    });

    // Open the label when clicked and close it when clicking elsewhere.
    dot.addListener("click", () => label.open({ map, shouldFocus: false }));
    map.addListener("click", () => label.close());

    document.addEventListener("click", event => {
        if (!mapElement.contains(event.target)) label.close();
    });
}

// Display the current question and prepare for a new answer.
function showQuestion() {

    // Start or reset the timer when the first question appears.
    if (currentQuestion === 0) startTimer();

    answered = false;
    nextButton.hidden = true;

    const name = buildings[currentQuestion].name;

    question.textContent = `Question ${currentQuestion + 1} of ${buildings.length} — Where is ${name}?`;

    resetFeedback();
}

// ANSWER — Only the first click counts for each question.
function checkAnswer(clickedLocation) {
    if (answered || !clickedLocation) return; //prevents the user from submitting another answer to the same question or submitting an invalid location

    answered = true;

    // Check whether the clicked point is inside the requested building.
    const building = buildings[currentQuestion];
    const bounds = new google.maps.LatLngBounds(building.bounds); //Creates a Google Maps geographical boundary object using the building's coordinates
    const isCorrect = bounds.contains(clickedLocation); //Checks whether the user's selected coordinates fall inside the correct building's boundaries

    if (isCorrect) correctAnswers++;

    // Display the result and reveal the correct building.
    highlightBuilding(building, isCorrect);
    showFeedback(isCorrect);
    nextButton.hidden = false;

    // Display the final score after the last question.
    if (currentQuestion === buildings.length - 1) {
        showFinalScore();
    } else {
        nextButton.textContent = "Next Question";
    }
}

// HIGHLIGHT — Always mark the requested building, even on a wrong guess.
function highlightBuilding(building, isCorrect) {

    // Use green for correct answers and red for incorrect answers.
    const color = isCorrect ? "#008000" : "#ff0000";

    const rectangle = new google.maps.Rectangle({
        map,
        bounds: building.bounds,
        strokeColor: color,
        strokeOpacity: 1,
        strokeWeight: 2,
        fillColor: color,
        fillOpacity: 0.55,
        clickable: false
    });

    // Keep the rectangle visible until the game restarts.
    answerRectangles.push(rectangle);
}

// FEEDBACK — Use the existing CSS classes to color the result.
function showFeedback(isCorrect) {
    feedback.className = isCorrect ? "correct" : "wrong";
    feedback.textContent = isCorrect ? "Correct!" : "Wrong. Good luck next time!";
}

// Prompt the user to double-click the requested building.
function resetFeedback() {
    feedback.className = "";
    feedback.textContent = "Double-click the requested building on the map.";
}

// SCORE — Calculate and display the final results.
function showFinalScore() {

    // Freeze the timer immediately after the final answer.
    stopTimer();

    const total = buildings.length;
    const wrong = total - correctAnswers;

    question.textContent =
        `Final Score: ${correctAnswers} out of ${total} correct — ${wrong} wrong.`;

    nextButton.textContent = "Play Again";
}

// NEXT OR REPLAY — Advance the quiz or reset the completed game.
function nextQuestion() {
    currentQuestion++;

    if (currentQuestion === buildings.length) {

        // Reset the question number and score.
        currentQuestion = 0;
        correctAnswers = 0;

        // Remove all highlights from the map and clear the array.
        answerRectangles.forEach(rectangle => rectangle.setMap(null));
        answerRectangles.length = 0;
    }

    showQuestion();
}

// EDITOR — Open index.html#edit locally to adjust building boundaries.
function startEditor() {
    question.textContent = "Building Position Editor";
    feedback.textContent = "Click a rectangle to identify it. Drag or resize it.";

    // Create one editable rectangle for each building.
    const rectangles = buildings.map(building => {
        const rectangle = new google.maps.Rectangle({
            map,
            bounds: building.bounds,
            strokeColor: "#0000ff",
            strokeWeight: 2,
            fillColor: "#0000ff",
            fillOpacity: 0.2,
            draggable: true,
            editable: true
        });

        // Display the building name when clicking or dragging.
        function identify() {
            feedback.textContent = building.name;
        }

        rectangle.addListener("click", identify);
        rectangle.addListener("dragstart", identify);

        return rectangle;
    });

    // Create a button for retrieving the updated coordinates.
    const saveButton = document.createElement("button");
    saveButton.textContent = "Show Coordinates";

    // Create a read-only text area for copying the coordinates.
    const output = document.createElement("textarea");
    output.style.width = "100%";
    output.rows = 15;
    output.hidden = true;
    output.readOnly = true;

    feedback.after(saveButton, output);

    // Generate an updated buildings array using the adjusted rectangles.
    saveButton.addEventListener("click", () => {
        const updated = rectangles.map((rectangle, index) => ({
            name: buildings[index].name,
            bounds: rectangle.getBounds().toJSON()
        }));

        output.value = "const buildings = " + JSON.stringify(updated, null, 4) + ";";
        output.hidden = false;
        output.select();
    });
}

// START — Initialize the map when the JavaScript file runs.
initMap();