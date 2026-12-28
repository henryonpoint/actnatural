# Act Natural

<img src="logo.svg" width="480" alt="Act Natural">

An open world sandbox game about Willie, a sewer gator hiding in plain sight in the big city. Think GTA for kids: borrow cars, swipe snacks, wear disguises, slap things with your tail, and never get netted by Critter Control. Nobody gets hurt. People dive out of the way.

## Run it

No build step. It is plain JavaScript modules plus three.js from a CDN. Serve the folder with any web server, or turn on GitHub Pages for the `main` branch.

If you change a sculpted shape in `js/models.js`, the game still works (it sculpts the new shape live). Run `npm install && npm run bake` to slim it down and load fast again.

## What is in it

- Cartoon look: one-piece sculpted characters and cars, flat shading, ink outlines
- 8 x 8 block city where nearly every building has a door: cafes, shops, homes, offices, arcades, warehouses, the museum, the costume shop
- Countryside across two bridges: Maple Hollow (houses you can enter), Bea's Farm, Lake Soggybottom, a campsite, an airfield and Mount Nope with a road to the top
- Nearly every building has several floors joined by elevators or stairs, with patterned walls, furniture, art and dozens of things to play with. Over 40 different ground floors, including a post office, bank, gym, dentist, library, radio station, movie theater, hotel, laundromat, fire station, grocery and toy store
- Over 20 vehicles: cars, pickup, city bus with a route, chopper, racing motorcycle, moped, helicopter, motorboat, speedboat, jet ski, two sizes of sailboat and a megayacht with three decks you can walk around on
- Careers at eight companies: interviews, weekday nine to five shifts, work that fits each company, and five rungs of promotion
- Special clothes: outfits sold only during their holiday, plus prizes for winning the tournament, the heist and a karate belt (`EVENT` in `js/clothes.js`)
- Sports with real ball physics: basketball at Sandy Hoops, tennis at Love All, baseball at Big Swing Ballpark and three holes of golf at Par For The Course
- Working dock cranes: move and stack containers, or build towers to order
- With friends: group missions with a heist, tournaments (karts, skiing, bowling, darts, the Big Flush), map beacons, and a card table with seven games
- Furnish any home you own: 46 pieces to buy, turn, recolor and place
- A one-strap backpack for everything you buy, find or swipe. Food fills your energy bar, and running uses it up
- Snacks everywhere: carts, vending machines, picnic tables, desks, fridges, trash cans
- 19 kinds of work. In the city: pizza delivery, package courier, grocery runner, paper route, farm hand, lake taxi, mountain rescue. Indoors, from the Help Wanted boards: pizza chef, waiter, line cook, pancakes, cashier, stock clerk, bank teller, office worker, mail sorter, housekeeper, library helper, laundry. Three shifts at a job earns a promotion
- A home lair with a full kitchen, a stocked fridge, bunk beds and a games den with three video games
- Stealing (parcels, gnomes, pockets, registers, cars), witnesses, police chases, jail, and a home safe that survives an arrest
- Suspicion meter, 7 outfits, up to 5 stars of heat, vans and agents that chase you
- 19 story missions in three story lines: The Myth, Lost and Found, and Noodle War
- The Shadow Cave: stay too deep in the Hollow Woods and the shadows take you there. Three moon stones open the way out
- Invest app on the phone: pick silly stocks from the day's news and sell before the market turns
- 8 playable characters to pick and name: gator, rat, possum, pigeon, penguin, weasel, fox and snake
- 13 kinds of pets to adopt, name, dress up and play fetch with
- Side activities: fishing (8 catches), 3 holes of mini golf, treasure maps, taxi shifts, an office job, an arcade game, and an apartment to buy and furnish
- Shops stock over 160 different products on real shelves. Browse, haggle, try things out, or buy
- 18 cafes with full menus, drinks built to order, and staff with opinions. They will spell your name wrong
- Offices full of people at desks, and computers you can use: mail, Swamp Sweeper, paint, search, a printer, and a boss who walks by
- Talk to anyone indoors, or type in the chat box and see how people nearby react
- Play together with a five-letter crew code: see each other, ride along, share the leader's safe in the lair (the safe in a home you bought is private to you), chat, spring each other from jail. Crew chat takes out rude words, links and phone numbers, and the leader can limit it to set phrases
- Critter Control and the police follow you indoors: hide in the furniture, climb out a window, ride the elevator, or act like a lamp
- Goggle, a working search engine (office computers, the lair, the menu): searches the whole game with map directions, does sums, and looks things up in Simple English Wikipedia
- Flying: ride as a passenger and look out of real windows at the world going by, watch from the cockpit, jump out with an umbrella, fly the plane yourself with friends on board, or work as a flight attendant and remember everybody's order
- Smash mode, if the captain says yes: planes punch holes in city buildings and real chunks of wall fly out, roads tear up, everybody floats down under umbrellas, and it all puts itself back together
- Fender Bender Customs: drive in with anything on wheels and change paint, finish, patterns, stickers, wheels, tires, bumpers, hood, fenders, spoiler, roof, engine, horn and plate
- Seven newer cars, from a very fast red one to a moon buggy that lives on the moon
- Wheel Good Deals, a car dealership: buy up to a whole garage of cars, pick the color and extras, and call your car to wherever you are
- A GPS that finds any place in the game and draws the route on the ground, with turn directions, bridges and the ferry
- First person view, on or off (X, the menu, or the View button on a phone)
- Coconut Island, Cape Banana and Mount Yep: surfing, a turtle ride, a shipwreck cannon, crab races, pearls, a lighthouse zip line, the Big Peel slide, a stunt park, model rockets, a suspicious weather balloon, snowball wars, dog sleds and a hot spring
- Sewer tunnels under the lair: crawl through pipes, visit the Rat Bazaar, find eight lost things, and pop up out of a random toilet anywhere in the world. The Big Flush is a very fast water slide with loops, diamonds, boosts and plungers to dodge, and it spits you out somewhere random. Any toilet takes you back down
- Once in a while somebody works out what you are and yells it at the whole street. Nobody ever believes them
- Holidays: the whole world decorates itself by today's date (Christmas, New Year, Valentine's Day, St. Patrick's Day, Easter, the Fourth of July, Halloween, Thanksgiving), or pick one in the menu. Christmas has snow, a giant tree, Santa, a sleigh ride over the rooftops, skating, carols, snowmen and hidden presents
- Phone controls: a thumb stick anywhere on the left, look on the right, and one big button for whatever is in front of you
- Day and night, gamepad support, autosave in the browser

## Where things live

- `js/food.js` every item: name, price and how filling it is. `js/items.js` item models, the backpack screen, eating and using things
- `js/floors.js` the upper floors and basements, `js/things.js` interactive furniture and the room decorator, `js/fronts.js` shop windows
- `js/work.js` indoor jobs, `js/games.js` video games, `js/lair.js` the kitchen and den
- `js/goods.js` products and what each shop stocks, `js/stores.js` the shopping screen and shelves, `js/cafe.js` menus and drinks, `js/pc.js` the office computers, `js/folk.js` the people indoors, `js/chat.js` speech balloons and chat
- `js/biz.js` every business, office and house floor plan
- `js/touch.js` phone controls, `js/view.js` first person, `js/gps.js` the navigator, `js/dealer.js` the dealership and your garage, `js/custom.js` and `js/carparts.js` the custom shop, `js/newcars.js` the newer cars
- `js/lands.js` shape of the far places, `js/far.js` what stands there, `js/isles.js` the activities
- `js/sewer.js` the sewers, the toilets and the Big Flush. Edit `MAP` to change the tunnels. `js/flush.js` the slide itself (`COURSE` is the track). `js/sus.js` the suspicious people
- `js/holiday.js` holidays: dates, decorations and activities. `js/snow.js` the snow cover
- `js/raid.js` chases that come indoors, `js/goggle.js` the search engine
- `js/net.js` how players connect (the live room inside Claude; on any other website PeerJS, with an encrypted public web relay as backup). `check.html` tests a connection, `js/crew.js` everything about playing together
- `js/terrain.js` shape of the countryside and its roads, `js/country.js` what stands on it
- `js/world.js` country traffic, crimes, police routing, jail; `js/jobs.js` the jobs; `js/safe.js` the home safe
| File | What it does |
| --- | --- |
| `index.html` | Page, HUD, menus, styles |
| `logo.svg` | The logo. Drawn by `tools/logo.py` |
| `js/heroes.js` | The five playable characters: heads, tails, abilities and the words the city uses for them |
| `js/people.js` | The townspeople: a wardrobe of hair, hats, faces and clothes, plus the named cast |
| `js/pets.js`, `js/petmodels.js` | Pets: behaviour, fetch, perks, hats, dogs on leashes, and their models |
| `js/toon.js` | The cartoon look: sculpting, flat shading, ink outlines |
| `js/models.js` | Willie, outfits (`FITS`), people, vehicles (`CARS`), street props |
| `js/baked.js` | Generated by `npm run bake`. Do not edit |
| `js/city.js` | City layout, hand-drawn textures, buildings, doors, golf course. Edit `MAP` to move districts |
| `js/rooms.js` | Every interior, and the furniture list (`FURN`) |
| `js/fun.js` | Fishing, golf, treasure, taxi, office job, arcade, to-do list |
| `js/play.js` | Walking, driving, boats, traffic, chases, people, pickups |
| `js/career.js`, `js/careerdata.js` | Careers: the working day, and every company's ladder, questions and tasks |
| `js/jon.js` | Karate Jon: his model and colors. Kept apart from `js/baked.js` because the bake rewrites that file |
| `js/courtgeo.js` | The court, the tennis club, the ballpark and the golf course |
| `js/courts.js` | The rules and physics of basketball, tennis, baseball and golf |
| `js/caro.js` | Pho Caro, the pho restaurant in Noodle Row |
| `js/doll.js` | High-detail heads for named characters: painted faces and strand hair |
| `js/sail.js` | Sailing: the shared wind, trim, tacking, swinging sails and the wind dial |
| `js/hall.js` | Town Hall: outside, clock, bell, lobby and the Mayor's office |
| `js/mayor.js` | Mayor Maynott: town points, laws, events around town, messages |
| `js/mayortale.js` | The Mayor's five missions |
| `js/spar.js` | Karate Jon walking around town, and the sparring game |
| `js/visit.js` | Walking into the homes your friends bought, decorated their way |
| `js/posse.js` | Shows a friend's police chase to the whole crew |
| `js/quit.js` | The Quit button during sports and mini golf |
| `js/leo.js` | Leo's Toy Shop: toys, fireworks, the skateboard wall, train, floor piano, ball pit |
| `js/skate.js` | Skateboards: models, buying, riding, tricks and grinds |
| `js/skatepark.js` | Leo's Skate Spot in Puddle Park: quarter pipes, fun box, rails, ledges |
| `js/boom.js` | Fireworks: the spark system, shells and everything you can light |
| `js/toys.js` | What each of Leo's toys does |
| `js/fifi.js` | Fifi's Home Goods: furniture and an art gallery |
| `js/crane.js` | Dock cranes, containers and stacking |
| `js/cards.js` | Card table and its games |
| `js/decor.js` | Furniture catalog and placing it at home |
| `js/co.js`, `js/beacon.js` | Group missions, tournaments, and friends on the map |
| `js/hand.js`, `js/bag.js` | Things in your hand, and the backpack you can tip out |
| `js/missions.js` | Story missions and dialogue |
| `js/audio.js` | All sound and music, generated in code |
| `js/main.js` | Rendering, sky, camera, input, menus |

- **Office computers**: sixteen silly tasks (`js/desk.js`, `js/desk2.js`), office levels from Temp to Big Boss of Computers, and pay that jumps with every promotion.
- **Groceries and cooking**: three grocery stores with over 80 ingredients, and 34 recipes from 28 places. Cook at the stove in any kitchen: chop, fry, simmer, stir, roll, fold, pour, bake and decorate. Run to the store from the recipe page or have it delivered for more. `js/dishes.js` is the data, `js/cook.js` the game, `js/grocer.js` the stores and cookbook.
- **The airport**: Act Natural Intercontinental, on an island of its own south of the city, over a long bridge or by subway. Five terminals, a Skyway train between them, and inside each one three real floors joined by escalators (arrivals and baggage, departures, food and shops) plus a pier of gates with moving walkways and tunnels to the planes, five runways, a hotel, garages, cargo and a fire station. Seven places to fly to. Croissant City, Sandy Triangles, Blossom Island and Hong Kong Island (with Japan, Shanghai, Beijing, the Great Wall, Thailand, Singapore and Malaysia around it, `js/asia.js`) are thousands of metres out, so you only see ocean from there. Captain Skye's Pilot School gives you a licence and paid flights: S is nose up, W is nose down. `js/island.js` is the outside, `js/concourse.js` the building you walk through, `js/terminal.js` what is in it and the tickets, `js/airport.js` the planes and flying, `js/abroad.js` the far places.
- **Croissant City**: boulevards, cafes, a river with bridges and a boat, the big arch, a cathedral, a white church on a hill, a windmill show, a park with a carousel, the Musée du Clock, and the Louvre with twelve paintings. The Louvre Job is an art heist you can do alone or with your crew: talk to Colette by the glass pyramid. `js/paris.js` is the city, `js/louvre.js` the museums and paintings.
- **Robbers and 911**: the Sock Gang can follow you down the street, whisper in alleys, or break into somebody else's house (never yours). Slap them, run, or open your phone (L) and call 911. `js/rob.js`, `js/phone.js`.
- **The story or daily life**: follow the main story, or put it on hold and just live. Switch in the menu or on your phone. `js/life.js`.
- **The Wiggle Line**: a subway with eight stations around the city, turnstiles, platforms and a train you ride in real time. In a crew, everybody sees the same trains. `js/metro.js`.
- **Sharing food**: walk up to a friend and press E to hand over what you are holding, or something from your backpack.
