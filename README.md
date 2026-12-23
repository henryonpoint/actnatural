# Slappy

An open world sandbox game about a sewer gator hiding in plain sight in the big city. Think GTA for kids: borrow cars, swipe snacks, wear disguises, slap things with your tail, and never get netted by Critter Control. Nobody gets hurt. People dive out of the way.

## Run it

No build step. It is plain JavaScript modules plus three.js from a CDN. Serve the folder with any web server, or turn on GitHub Pages for the `main` branch.

## What is in it

- 8 x 8 block city: Downtown, Brickside, Noodle Row, The Docks, Puddle Park, The Boardwalk, a museum, a beach and a pier
- On foot: walk, sneak, run on all fours, jump, swim, climb on cars, bounce off awnings to the roofs
- 8 vehicles with drift physics, traffic that obeys lights, ramps, a paint shop
- Suspicion meter, 7 outfits, up to 5 stars of heat, vans and agents that chase you
- 7 story missions, 106 snack carts, rubber ducks on rooftops
- Day and night, touch controls, gamepad support, autosave in the browser

## Where things live

| File | What it does |
| --- | --- |
| `index.html` | Page, HUD, menus, styles |
| `js/city.js` | City layout, textures, buildings, collision. Edit `MAP` to move districts |
| `js/models.js` | Slappy, outfits (`FITS`), people, vehicles (`CARS`), street props |
| `js/play.js` | Walking, driving, traffic, chases, people, pickups |
| `js/missions.js` | Story missions and dialogue |
| `js/audio.js` | All sound and music, generated in code |
| `js/main.js` | Rendering, sky, camera, input, menus |
