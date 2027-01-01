# Северный

Double-click **Северный.html** to play. This is the complete offline game and the only file needed to share a playable copy.

## Town map

Press **M** to see building numbers and landmarks. Move the cursor with the mouse, arrow keys or controller stick. In Free Roam, click or press **E** (controller **A**) to set a waypoint. Follow the purple road arrows to the closest street, then walk to the entrance. Press **Delete** (controller **X**) on the map to clear the route.

## Bus line 1 in both modes

Open the map with **M** and press **B** (controller **RB**) to show the circular line, stops and three live bus markers. Look for a blue **А 1** sign with the stop number and stand beside it to see the arrival time. Press **E** (controller **A**) during a five-second stop to board or leave. You can look around and use the map on board. Three buses run day and night, three stops apart on a nine-stop loop. Nearby passengers wait at the stop, board at the front and get off at the rear.

## Apartment interactions in both modes

Look directly at a fixture, handle, chair or sofa and press **E** (controller **A**). Use the same control again to switch off, close or stand up. Moving also gets you up. Look up to operate ceiling lights. Aim at the oven knobs for heat, the handle for the door and the burners for the stove. Household settings reset when you leave a flat.

## Ivan’s garage in Free Roam

Speak to Ivan at the counter on the north side of **Block 23** in Riverside. After you meet him, every apartment, including yours, has **3–5 tool tins** to find. Explore to discover them. Aim at a tin to take it.

Use **E** to collect, **J** on foot to check materials and prices, and **E** to exit your car after parking completely inside the striped service bay. Return to Ivan’s counter for installation. Use **↑ ↓** to choose top speed, acceleration, off-road, brakes or paint, **← →** for colours and **E** to install. **Esc** closes the menu.

Drive your own car with **WASD**. Use **F** for headlights, **H** for the horn and **Shift + W** for installed nitro. Release Shift to recharge. Ivan services the car when you talk to him with the car in the bay. Previously installed upgrades still work. Sleeping at home between 19:00 and 06:00 services it.

## Making changes with AI

Open the **Severny** folder in your coding assistant so it can read **AGENTS.md**. Describe the change and which modes it should affect. You can use a prompt like this.

> Make heavy snow less dense in both modes. Keep the TV settings and story timing unchanged. Rebuild and check the game.

The assistant should edit the source files and rebuild the playable copy. Keep the whole folder for future work.

## Rebuilding yourself

Double-click **Build.cmd** on Windows or run `node build.js` in this folder with Node.js 20 or newer. No downloads or development server are needed. Reopen or refresh the game after a successful build.

- `node build.js --check` checks syntax and confirms the game matches the sources.
- `node build.js --line 7000` translates a generated JavaScript line number to the original source location.
- `index.html` is the template. Opening it redirects to the last built copy.
- `backup/Северный.html` is the untouched game from before the split.

## Saves

Story Mode and Free Roam autosave separately in browser storage. Keep using the same browser profile and game file location. Clearing site data or using a temporary profile can remove progress.

**Resume Free Roam** restores the car, upgrades, inventory, time and collected items. A save made on a bus resumes at the last stop. To start over, pause Free Roam with **Esc**, select **New Free Roam** and confirm. Select Free Roam again from the title screen. This leaves the story save intact.
