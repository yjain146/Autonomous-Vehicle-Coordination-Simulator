Autonomous Vehicle Coordination Simulator (Web)

A browser-based autonomous vehicle coordination simulator built with p5.js. Simulates traffic at an intersection with game-theory based decision-making, ambulance priority, lane changes, and trucks.

Run
- Open avc.html in a modern browser (Chrome/Firefox).
- No build step; p5.js is loaded via CDN.
- If the simulation appears blank, open the browser console and share errors.

Included
- Autonomous vehicle.pdf, Major Final Report.pdf — project report and synopsis

Files
- avc.html — main page
- sketch.js — p5.js setup/draw and UI
- vehicles.js — vehicle and game-theory logic (fixed runtime issues)
- road.js — intersection rendering

Notes
- Recent fixes: removed undefined references, added ambulance/truck handling, lane-change helpers. Keep original features.

License: MIT
