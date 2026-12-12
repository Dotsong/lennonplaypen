# Lennon's Playpen

A first-person sandbox game. Lennon has been shrunk about a hundred times over and is standing in the backyard sandbox with his red plastic toy shovel. Toy trucks are the size of houses, the grass outside the boards goes up like a forest, and the bugs are as big as he is.

Open `index.html` in a browser. It is a single file: it loads [three.js r128](https://cdnjs.com/libraries/three.js/r128) and three Google Fonts from the web, and everything else, every texture and every sound, is made in the page.

The look is Maleficium's cel style: light in three hard bands (`celRamp`), detail painted onto simple shapes as flat-color canvases, an ink line round things (`inkMat`, the screen-space line from the arena's forest), and the same title card, glass HUD and type (Young Serif, Quicksand, Patrick Hand) as Maleficium, Trail to the Top and Treehouse to the Moon. The giant bugs and plants grow from Trail to the Top's giant garden, only bigger.

## The way in

The title screen is Lennon standing on the lawn at the foot of the sandbox wall: weathered planks, bolted and mossed, so tall and so wide that there is nothing else to see, with a little red door at its foot under a painted sign, and clover, ferns and toadstools all round. The sun comes through the leaves overhead in patches and shafts.

Press **Play** and Lennon is yours from the start: walk him about the garden, and up to the red door, which opens as he reaches it and shuts behind him once he is inside. Climb the stairwell straight ahead to the second red door at the top, which opens as he reaches it onto a gap in the top of the sandbox's north board, and step off into the sand.

That is a cheat, and the wall hides it. The garden (`gScene`, in `workshop/garden.js`) and the sandbox (`scene`) are two separate worlds, and the spaces don't match: he climbs 11 up a wall 95 high and comes out at the top of the sandbox.
- While he is in the garden, the sandbox is not drawn or updated at all, so none of it is loaded onto the graphics card.
- The stairwell is built exactly the same, in the same place, in both worlds (`buildStair`), and both copies are shut at the top.
- Once he is inside it and the door has shut behind him, the sandbox loads a step at a time, one step a frame: its shaders are compiled, then it is drawn four ways into a tiny hidden picture, which sends everything to the graphics card (`loadStep`). Then it quietly takes the garden's place, and the garden is thrown away (`swapWorlds`). If he runs up faster than that, it all happens at once before the top door opens. The sandbox's copy of the stairwell has the same shut door and wall at its bottom, so even looking back down the stairs shows nothing different.
- In each world Lennon walks on that world's ground and is stopped by that world's solids (`PHYS`): the garden's flat lawn, wall and plants, or the sandbox's sand, toys, bugs and the lawn outside it.
- When he drops in, the stairwell behind him is thrown away too (`dropStair`). Its lamps stay in the scene, switched off, so no shader has to be rebuilt.

## How to play

| Control | What it does |
| --- | --- |
| **W A S D** (or the arrow keys) | Walk |
| **Shift** | Run |
| **Space** | Jump |
| **Mouse** | Look. Click the sandbox to capture the mouse; Esc lets it go. Where the mouse can't be captured, drag to look. |
| **Left click** | Dig a shovelful where the ring is. Hold it down to keep digging. |
| **Right click** | Tip the sand out where the ring is (or just in front, if there's no ring) |
| **F** | Pat the sand down: flattens it a little and packs it firm, so it holds its shape |
| **T** or **Tab** | Show or hide the things to do |
| **N** | Music on or off (also the ♪ button on the things-to-do card) |
| **M** | All sound on or off |

On a touch screen there is a stick on the left (push it all the way to run), Dig, Tip, Pat and Jump buttons on the right, and dragging anywhere else looks around.

## The sand

The sandbox is 180 across in squares of half a unit (`CELL`), and the shovel changes their heights.

- **Digging** (`dig`) takes a rounded scoop out of the sand and puts it on the shovel; **tipping** (`drop`) puts the same amount of sand back down as a heap. Nothing is lost or made.
- **Sand slides.** Wherever the shovel touches, any slope steeper than the sand can hold runs down until it can (`relax`, `REPOSE`). Holes get sloped sides and heaps settle into cones.
- **Patted sand is firm** (`packed`) and doesn't slide. The sandcastle someone left is firm too, so digging next to it won't melt it, but digging into it will.
- Dug sand is darker and damper the deeper it goes; freshly piled sand is paler. The sandbox has a bottom (`FLOOR`).
- Pebbles, fallen leaves, acorns and the lost things settle as the sand under them moves (`conform`).

## What's in the sandbox

- **Toys** (in `workshop/toys.js`), all half sunk where they were left with the sand banked round them: a yellow dump truck with its red bed tipped up, a craft stick leaning against the back of the bed (walk up it and up the bed for a view over the boards); an orange excavator with its bucket in a heap of sand; a little green bulldozer; a cement mixer on its side; a blue road roller; traffic cones; a blue pail lying on its side that Lennon can walk into; a green rake; a pink star mould; and a paint stirrer leaning against the boards, which is the way up onto the top of the sandbox. Two corners have a board seat across them.
- **Giant plants:** grass blades 20 to 60 tall all round the boards, dandelions in flower and gone to seed, clover, and weeds that have come up through the sand in two corners. Far off across the lawn stands the tree the leaves fell from: a trunk as wide as a house is long, limbs that fork and fork again, and a crown of leaf clumps high over everything.
- **Bugs** (in `workshop/bugs.js`):
  - **Ants** walk a trail between their hill and half a chocolate-chip cookie, carrying crumbs home, and step round Lennon.
  - **Ladybirds** bumble about. Get close and one opens its wing cases and flies off somewhere else.
  - **Pill bugs** roll up into a ball when Lennon comes close or digs near them. A ball can be pushed by walking into it, and it rolls downhill. After a while left alone it unrolls and walks off.
  - A big shiny **ground beetle**, **inchworms** measuring the sand, a **grasshopper** that springs away in long hops, **bumblebees** going from flower to flower (you can hear them when they're close), and **butterflies** high overhead. Dandelion seeds drift across.
- **Eight lost things** are buried in the sand: a blue marble, a bottle cap, a penny, a toy dinosaur, a pink button, a seashell, an orange crayon and a little brass key. A glint on the sand shows roughly where each one is. Dig until it shows and it pops up to be kept; Lennon's card keeps count.

## Lennon, and things that reflect him

The game is seen through Lennon's eyes, but he has a body (`workshop/lennon.js`). It's a cel-shaded toddler with strawberry-blond hair in a soft bowl cut, blue-grey eyes, rosy cheeks and a big open grin. He wears a cream short-sleeved shirt in a bright tropical print, navy shorts, white socks and red sneakers, and carries the red shovel. His colors are in `KID` and the shirt print is `shirtTex`; the first-person hands use both.
- The main camera never draws him: he is on layer 1, which only reflections see. An invisible stand-in on layer 0 casts his shadow, because the sun's shadow is drawn only from what the main camera can see. Both are posed each frame from the player (`poseLennon`): walking, jumping, digging.
- **The puddle** lies in a hollow in the sand by the castle, with wet, dark sand round it. It is a flat mirror: the world, Lennon included, is drawn again from the camera's reflection in the water, flattened into a few cel steps and rippled, with the odd hard sparkle. A pink **pocket mirror** lies open in the sand, face up to the sky, and works the same way.
- **Shiny things** wrap themselves in a picture of the world drawn six ways from their middle: a steel ball bearing, a red Christmas bauble, and a silver teaspoon lying bowl up.
- Only mirrors near and in view are redrawn, one a frame, and one shiny thing every other frame, at modest sizes (`stepMirrors`). All of them are drawn once while the sandbox loads on the stairs.

## Light and music

- **The sun** stands about 38 degrees up in the afternoon sky (`SUN_DIR`), and the light really comes from it: shadows fall away from it, the sky brightens toward it in hard steps, the light is warm, the open sky fills the shade with cool blue, and the sand throws warm light back up. Look toward it and it glares, unless something solid is in front of it.
- **Light through the leaves:** a canopy of leaves high over the lawn is never drawn, only casts shadow, so the sun comes down through its gaps in patches that drift as the leaves move (`canopyShade`), with slanting shafts of light and motes of dust turning in them (`stepLight`).
- **The forest** is heard all round, all the time, and is made in the page too: birds of six kinds calling from every side, near and far, crickets in the grass, cicadas swelling and fading, the leaves rustling in gusts, and now and then a woodpecker in the big tree. It is quieter, but still there, down in the sandbox. Sound starts with the first click or key, as browsers require.
- **The music** is made as it plays, so it never quite repeats: 66 beats a minute in D major, round four chords (Dmaj7, Bm7, Gmaj7, Asus4), a soft pad, a low warm bass, and a few music-box notes in each bar, through a long reverb. It is in `play.js` under "music".

## Things to do

Dig a shovelful; build a heap taller than Lennon; dig a hole deeper than he is tall; climb into the dump truck; walk along the top of the sandbox; climb up onto the digger (a heap of sand against its tracks helps); make a pill bug roll up; find all eight lost things.

Nothing is saved between visits.

## Scale

One unit is a metre as Lennon feels it, which is a real centimetre. Lennon stands 1.2 tall (his eyes are at `EYE`); the sandbox boards are 3.8 thick and stand 9 above the sand (`WALL_T`, `WALL_TOP`); the lawn outside is 5 below the sand (`LAWN`).

## Lennon's colors

His sleeve, skin and shovel colors are in one place, `LENNON` at the top of `workshop/play.js`.

## Working on it

The page is built from the parts in `workshop/`: `head.html` (the page, its styles and the HUD), `world.js` (renderer, cel kit, sky, the sand and how it moves, what is solid, the boards, the garden), `toys.js` (the toys, the things lying on the sand, the lost things), `bugs.js` and `play.js` (Lennon's hands and shovel, moving, the shovel's moves, things to do, sound, the loop). Edit those, then run

```
python3 workshop/build.py
```

to write `index.html`. `node tools/overlap-check.js` lists anything placed inside anything else (toys in toys, pebbles, leaves, lost things or bugs inside toys, floating plants). `node tools/real-test.js OUTDIR` opens it in headless Chromium (needs [Playwright](https://playwright.dev); three.js is served from `tools/vendor/`), reports any errors and takes screenshots. `window.playpen` exposes the game's state for tests.
