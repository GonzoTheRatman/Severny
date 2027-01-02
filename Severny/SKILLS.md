---
name: publish-severny
description: Publish the current local Severny game to the main branch of GonzoTheRatman/Severny when the user requests a GitHub update.
---

# Publish Severny

For an authorized publish on Windows, run `Publish-Severny.ps1` from this folder. It builds, tests, versions and pushes using a temporary checkout. Use `-DryRun` to preview without publishing. Review any failure output before retrying.

1. Treat this folder as the source of truth for the game. The GitHub repository stores the project under `Severny/`. Use a temporary checkout of `https://github.com/GonzoTheRatman/Severny.git` on `main` to preserve that layout.
2. Run `node build.js` and `node build.js --check` so the playable HTML matches the sources.
3. Copy the intended project files into the checkout's `Severny/` directory, excluding Git metadata, backups and temporary files. Preserve remote-only files unless their removal is intended. Review the diff for unexpected changes.
4. Review the staged files for secrets and unwanted files. Exclude backups and temporary files. Include the offline library and license required by the build and the generated playable HTML.
5. Commit the changes and push to `main` when the user has authorized publishing. Do not force-push. If the branch advances, fetch and reconcile before retrying. If branch protection or authentication blocks the push, report the blocker.
6. Verify the remote main commit matches the pushed commit and report the result.
7. After changes ask to confirm if you should push the changes to git automatically. Name published versions with a `vX.Y` tag and include the version in the commit message. Start at v2.0. For subsequent releases increment by 0.1 unless the user specifies a version. Check existing tags before publishing and never overwrite a tag.
