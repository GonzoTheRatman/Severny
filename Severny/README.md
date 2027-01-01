# Северный

A riverside town to walk, drive and explore. Double-click **Северный.html** to play. It's the complete offline game, and the only file you need to share a playable copy.

## TL;DR

- **Story Mode** follows the campaign through town. After the final cinematic, you rebuild the ruins.
- **Free Roam** is open play. Drive your own car, upgrade it at Ivan's garage, collect tool tins from apartments and ride the bus.
- **Both modes** share the town, the map, the apartments and the bus line.

## Quick controls

- **M**: open the town map. In Free Roam, click or **E** (controller **A**) sets a waypoint. **Delete** (**X**) clears the route.
- **B** (controller **RB**) on the map: show bus line 1.
- **E** (controller **A**): interact with doors, fixtures, furniture and buses.
- **G** (controller **RB**): pick up or put down a loose object.
- **WASD**: walk, or drive in Free Roam.

## The town and the bus

Follow the purple road arrows to the nearest street, then walk to the entrance. Watch for the blue **А 1** bus signs. Stand beside one to see the arrival time. Eight buses run day and night around a nine-stop loop. Press **E** during the five-second stop to board or leave.

## Apartments

Look at a fixture, handle, chair or sofa and press **E** to use it. Press **E** again to switch it off, close it or stand up. Look up to work the ceiling lights. Aim at the oven knobs, the door handle or the burners.

Loose objects can be carried, thrown or knocked over. Fragile things can break, and tea can spill. Your own flat remembers what you moved or broke. Each mode keeps its own home. Press **H** at your front door to edit the nameplate, paint and trim.

## Aftermath and rebuilding

After the final cinematic, follow the compass to the nearest ruin. Hold **E** for four seconds to assemble it. Shift speeds up the ghost. Completed sites are saved. Once the town is alive again, **F** opens your own Freeplay slot.

In Freeplay, a launcher is hidden somewhere in town. Once you find it, **V** equips or holsters it outdoors, and left click fires. Red crosses on the map mark destroyed buildings. Rebuild them with the same hold action. Stored belongings survive rebuilding.

## Ivan's garage in Free Roam

Speak to Ivan at the counter on the north side of **Block 23** in Riverside. After you meet him, every apartment, including yours, has **3–5 tool tins** to find. Explore to discover them, and aim at one to take it.

Park fully inside the striped service bay to have Ivan service the car, then talk to him to install upgrades. Use **↑ ↓** to pick top speed, acceleration, off-road, brakes or paint, **← →** for colours, and **E** to install. Press **J** on foot to check materials and prices. Sleeping at home between 19:00 and 06:00 services the car.

In the car, use **F** for headlights, **H** for the horn and **Shift + W** for installed nitro. Release Shift to recharge.

## Saves

Story Mode and Free Roam autosave separately in browser storage. Keep using the same browser profile and game file location, since clearing site data or using a temporary profile can remove progress.

**Resume Free Roam** restores the car, upgrades, inventory, time and collected items. A save made on a bus resumes at the last stop. To start over, pause Free Roam with **Esc**, select **New Free Roam** and confirm. This leaves the story save intact.

## For developers

Open the **Severny** folder in a coding assistant so it can read **AGENTS.md**. Describe the change and the modes it should affect. The assistant will edit the source files and rebuild the playable copy.

To rebuild yourself, double-click **Build.cmd** on Windows, or run `node build.js` with Node.js 20 or newer. No downloads or dev server are needed.

- `node build.js --check` checks syntax and confirms the game matches the sources.
- `node build.js --line 7000` maps a generated line number back to its source.
- `index.html` is the template. Opening it redirects to the last built copy.
- `backup/Северный.html` is the untouched game from before the split.
