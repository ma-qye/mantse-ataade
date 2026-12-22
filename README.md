# Mantsɛ Ataade

A 3D tailoring studio for phone and laptop: practise on clients, learn one skill at a time, cut for real people and run the business side.

Private project. The live app is at https://claude.ai/artifact/5UMRzyJjm26f6rH1HkYMQs

## What is in here

| File | What it does |
| --- | --- |
| `index.html` | The page and all its styling |
| `app.js` | Screens, the sewing game, scoring, lessons, cutting guide and business tools |
| `body3d.js` | The 3D people, the garments built from pattern numbers, and the tape measure |
| `a/` | Body shapes, skins, hair and shoes |
| `a/looks/` | Pictures of the sample looks |
| `thumb.jpg` | Preview picture |
| `tools/build_bodies.py` | Rebuilds the files in `a/` from the original body data |
| `claude-artifact.json` | Settings the live app needs when it is updated on Claude |

## Good to know

- GitHub holds the app itself. Anything typed or saved inside the live app stays in the live app and is not copied here.
- The parts that ask Claude, read aloud or save data work only on the Claude link. Opened anywhere else, those parts will not run.
- People, skins and hair come from MakeHuman, which is free to use (CC0).

## For whoever updates it next (including Claude)

1. Read the live version first. It may be newer than this copy.
2. Make the change and update the live app.
3. Commit the same files here, with a short message saying what changed.
