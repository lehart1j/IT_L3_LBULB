/**
 * Declare constant variables
 * if a variable has an = require ('') - This means that it needs to pull the package.
 *
 */

const express = require("express");
const cors = require("cors"); // Cross-Origin Resource Sharing
// A browser security that restricts aceess to a resource from a domain

const app = express();
app.use (cors());
app.use(express.json());

let bulbState = {
    power: true, // Power State
    raw: { r: 128, g: 128, b: 128, brightness: 100 }, // Gets and sotres the raw values of the user input
    effecitve: { r: 128, g: 128, b: 128 },
    hex: '#808080',
    upatedAt: new Date().toISOString(), //Creates a timestamp at the current in ISO String format
};

// Get the bulb State
app.get("/api/state", (req, res) => {
    res.json(bulbState);
});

//Send the light values
app.post("/api/light", (req, res) => {
    const { raw } = req.body || {} // The content raw is from the rquest body or nothing
    if (!raw) return res.status(400).json({ error: "Missing Raw Object" });

    const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n))); //Creates a clamp value
    const brightness = clamp(raw.brightness, 0, 100); //Stores the brightness value
    const factor = brightness / 100;

    const effective = {
        r: Math.round(clamp(raw.r, 0, 255) * factor),
        g: Math.round(clamp(raw.g, 0, 255) * factor),
        b: Math.round(clamp(raw.b, 0, 255) * factor),
    };

    const toHex2 = (n) => n.toString(16).padStart(2, "0").toUpperCase();
    const hex = `# ${toHex2(effective.r)}${toHex2(effective.g)}${toHex2(effective.b)}`;

    //Update bulb state
    bulbState = {
        power: brightness > 0,
        raw: { r: clamp(raw.r, 0, 255), g: clamp(raw.g, 0, 255), b: clamp(raw.b, 0, 255), brightness },
        effective,
        hex,
        updatedAt: new Date().toISOString(),
    };

    res.json({ ok: true, state: bulbState });
});

app.listen(3001, () => console.log("Mock Bulb API running on http://localhost:3001"));
