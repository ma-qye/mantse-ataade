# Mantsɛ Ataade

A fashion house on a phone and laptop: design on 3D mannequins, practise sewing, look up construction, cut for real people, present finished garments and run the boutique.

The app opens at https://ma-qye.github.io/mantse-ataade/ (the `gh-pages` branch). There is also a copy inside Claude, which adds the parts that ask Claude and saves to the Claude account.

## What is in here

| File | What it does |
| --- | --- |
| `index.html` | The page and all its styling |
| `app.js` | Every screen: house, design studio, models, presenting, library, practice game, lessons, cutting guide, boutique |
| `body3d.js` | The 3D people, their measurements and poses, the garments, and the cloth simulation |
| `a/people.json`, `a/core.wasm`, `a/p/` | Body shapes: shared parts, then one file per person |
| `a/s/`, `a/h/` | Skins, eyes, shoes and hair |
| `a/c/` | Cloth: `_p` is the photograph, the plain name is the tile put on garments |
| `a/e/` | Editorial pictures and settings |
| `a/d/` | Construction drawings |
| `a/v/` | Short films and stills of the photographed models |
| `a/y/` | Applause and the spoken cheers |
| `a/m/` | Three quiet pieces of music, written for the app |
| `a/looks/` | Pictures of the starter designs and the 3D models |
| `tools/build_people.py` | Rebuilds the bodies from the MakeHuman data |
| `tools/build_media.py` | Rebuilds cloth, pictures, drawings and films from the original asset folder |
| `tools/build_pictures.py` | Turns the enlarged originals (Real-ESRGAN, 2x) into the silk backdrops, looks, settings and cloth photographs. Run it after `build_media.py` |
| `tools/build_wall.py`, `tools/build_music.py` | Make the plain studio wall and the music |
| `tools/build_site.py` | Builds the web copy: its own fonts and 3D library, home-screen icon, opens without a signal, strict security policy |
| `tools/shoot.py` | Photographs the starter designs and models again after a change to the 3D side |
| `claude-artifact.json` | Settings the live app needs when it is updated on Claude |

## Three separate ways of showing a garment

1. **3D models** (`body3d.js`): adjustable bodies for measuring, fitting and design. Each measurement moves only its own part of the body.
2. **Photographed models** (`a/v`, `a/e`): for finished pictures. The app does not generate photographs. It places his own photos in layouts, or gives instructions for an outside image app.
3. **Drape test**: a quick cloth simulation for comparing fabrics. It is not a measured simulation. For that, the app saves a zip with the body (OBJ, centimetres) and, for the loose dress and kaftan, pattern pieces (DXF, inches) for CLO 3D or Marvelous Designer. The files pass a DXF checker but have not been opened in CLO 3D.

## The workroom and the look

- **Live cutting** (`trace()` in `app.js`): shears follow the finger; each part of the line is marked right, drifting or wrong, then judged by hem, side, armhole, shoulder and neck.
- **Live sewing** (`run()`, `machine()`): hold to sew, slide to steer, choose the seam and speed. The finished seam is laid flat with its mistakes in colour.
- **Models** (`Body3D.motion`): `idle` turns the head and lets cloth swing, `run` walks the runway. Finishes are in `FIN`: chrome, black, gold, white, bronze, plus natural skin.
- **How the models stand** (`POSE`, `hang()` and `armRoom()` in `body3d.js`): arms hang at the sides, palms in, and open just enough to clear the clothes each model is wearing. Fingers are relaxed in `restHands()`.
- **Background**: a plain lit wall by default, so the clothes stand out. Silk and the photographed rooms are choices.
- **Show me how**: the first time he opens cutting or sewing, a finger shows the movement, then hands over. The machine starts on Slow.
- **Cheering** (`Cheer`): applause, confetti and a spoken well done for good work, a kind word when it goes wrong. The voice in `a/y/` is a real person's and must not be copied or reused. It can be switched off in the music menu. `well.mp3` and `hail.mp3` are her own recordings.
- **Music** (`Mus`, `MUSIC` in `app.js`): starts at the first tap, because phones block sound before that. His choice is remembered.
- **Light and dark**: follows the phone until he taps the sun or moon. Colours are variables at the top of `index.html`.

## Good to know

- GitHub holds the app itself. Anything saved inside the live app stays there and is not copied here.
- On the web address, orders and designs are kept only on that phone. Boutique has "Save a copy" and "Open a copy". The parts that ask Claude are hidden there (`SOLO` in `app.js`).
- Music was written for this app and played on recorded instruments: Salamander Grand Piano by Alexander Holm, and the tonejs-instruments collection, both CC BY 3.0. Keep the credit in the music menu.
- Bodies, skins and hair come from MakeHuman, which is free to use (CC0). Pictures, cloths, drawings and films in `a/c`, `a/e`, `a/d` and `a/v` were supplied by the owner.
- Saved orders, pieces, practice scores and prices from earlier versions still open. Keep their names (`sewstudio1`, `mants3-store`, `orders`, `pieces`, `designs`, `enquiries`).

## For whoever updates it next (including Claude)

1. Read the live version first. It may be newer than this copy.
2. Make the change and update the copy in Claude.
3. Commit the same files to `main`, with a short message saying what changed.
4. Run `tools/build_site.py` and push the result to `gh-pages`, so the web address changes too.
