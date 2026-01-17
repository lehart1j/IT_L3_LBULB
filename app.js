// Grab DOM Elements 

/*
Declaring the variables, these are then accessed throughout the script
*/

const redSlider = document.getElementById("red");
const greenSlider = document.getElementById("green");
const blueSlider = document.getElementById("blue");
const brightnessSlider = document.getElementById("brightness");

const redValue = document.getElementById("redValue");
const blueValue = document.getElementById("blueValue");
const greenValue = document.getElementById("greenValue");
const brightnessValue = document.getElementById("brightnessValue");

const preview = document.getElementById("preview");
const hexValue = document.getElementById("hexValue");

const jsonOutput = document.getElementById("jsonOutput");
const sendBtn = document.getElementById("sendBtn");
const status = document.getElementById("status");

/*
/Functions
/ These run when an action is performed they do what we tell it to do inside that function
*/

function toHex2 (n) {
    const clamped = Math.max(0, Math.min(255, Number(n) || 0));
    return clamped.toString(16).padStart(2, "0").toUpperCase();
}

/**
 * Apply Brightness to RGB
 */

function applyBrightness(rgb, brightnessPct) {
    const factor = Math.max(0, Math.min(100, Number(brightnessPct) || 0)) / 100;

    return {
        r: Math.round(rgb.r * factor),
        g: Math.round(rgb.g * factor),
        b: Math.round(rgb.b * factor),
    };
}

/**
 * Build the payload to send to the API
 */

function buildPayload() {
    const raw = {
        r: Number(redSlider.value),
        g: Number(greenSlider.value),
        b: Number(blueSlider.value),
        brightness: Number(brightnessSlider.value),
    };

    const effective = applyBrightness({ r: raw.r, g: raw.g, b: raw.b }, raw.brightness);

    const hex = `#${toHex2(effective.r)}${toHex2(effective.g)}${toHex2(effective.b)}`;

    return {
        power: raw.brightness > 0, //if the brightness is 0 => off 
        raw,
        effective, // what the light would actually show
        hex,
    };
}

//Update UI
function render() {
    //Update the visible numbers beside each slider
    redValue.textContent = redSlider.value;
    greenValue.textContent = greenSlider.value;
    blueValue.textContent = blueSlider.value;
    brightnessValue.textContent = brightnessSlider.value;

    const payload = buildPayload();

    //Set preview colour from effective RGB
    const { r, g, b } = payload.effective;
    preview.style.background = `rgb(${r}, ${g}, ${b}`;

    //Show HEX
    hexValue.textContent = payload.hex;

    //Show JSON
    jsonOutput.textContent = JSON.stringify(payload, null, 2);

    status.textContent = "";
}

/**
 * Simulated API - Will updated in Lesson 2


function sendToApiSimulated() {
    const payload = buildPayload();

    //Simulated Latency 
    status.textContent = "Sending to /api/light...";
    sendBtn.disabled = true;

    setTimeout(() => {
        console.log("SIMULATED API SEND -> /api/light", payload);
        status.textContent = "Sent payload to /api/light (SIMULATED). Check the console!";
        sendBtn.disabled = false;
    }, 600);
}

*/

/**
 * LESSON 2 - IMPLEMENT ACTUAL API
 */

async function sendToApi() {
    const payload = buildPayload();

    status.textContent = "Sending to API...";
    sendBtn.disabled = true;

    try {
        const res = await fetch("http://localhost:3001/api/light", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const data = await res.json();
        status.textContent = data.ok ? "API updated successfully" : "API failed (check console)";
        console.log("API Response: ", data);
    } catch (err) {
        status.textContent = "API error (is the server running?) ";
        console.error(err);
    } finally {
        sendBtn.disabled = false;
    }
}


//Wire up events
[redSlider, greenSlider, blueSlider, brightnessSlider].forEach(slider => {
    slider.addEventListener("input", render);
});

//Send Button
sendBtn.addEventListener("click", sendToApi);

//Inital renderer
render();
