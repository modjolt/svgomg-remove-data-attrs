# SVGOMG: remove data-* attributes

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by the SVGOMG project.

![SVGOMG Markup tab with the new Remove data-* attributes switch on and no data attributes left in the output](images/markup-after.png)

A **Remove data-\* attributes** switch in [SVGOMG](https://github.com/jakearchibald/svgomg)'s Features list strips the `data-name="Layer 6"` clutter that Illustrator and Figma write into every SVG. Verified on SVGOMG `main` at **f925656** (SVGO 4; the newest release tag, v1.16.0, is from 2022).

**Asked for in** [svgomg #154](https://github.com/jakearchibald/svgomg/issues/154) ([our answer](https://github.com/jakearchibald/svgomg/issues/154#issuecomment-7655422070)).

## Install

**Runs on macOS.** Its checks need a browser, so they do not run on a Mac: ModJolt adds the mod and marks it NOT CHECKED ON THIS MAC. It also runs on Linux. Checked on Debian, in a virtual machine.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me jakearchibald/svgomg with this exact mod: https://github.com/modjolt/svgomg-remove-data-attrs/tree/ddea494a202b79a7ae0f69c89d8aca98724c0ca3/remove-data-attrs and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the svgomg version the mod names. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `ddea494a202b79a7ae0f69c89d8aca98724c0ca3`.

## What it does and does not do

Off by default, so normal output is byte-identical to stock (checked on four files, including the app's Demo); remembered like the other switches. When on, every attribute whose name starts with `data-` is removed by a small custom SVGO plugin; `data:` image URIs, titles and text that mention data-name, and `aria-*` attributes are kept, and the image renders pixel-identical. It removes all `data-*` attributes, with no way to keep some: if CSS or script inside the SVG relies on them, leave it off. The service-worker cache name changes, so a browser that used stock SVGOMG at the same address shows the switch from the second load. Verified on main at f925656 only. It changes your own local copy of SVGOMG, not svgomg.net. It answers [svgomg#154](https://github.com/jakearchibald/svgomg/issues/154).

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. Installed, built and the feature tried on a Mac, 2026-12-15, with ModJolt 0.4.0-rc.6. | Its checks need a browser and do not run on a Mac when you add the mod. See Linux. |
| Linux | The app runs on Linux. | Debian 13 virtual machine. Code: SVGOMG main@f925656, mod tree `ddea494a202b79a7ae0f69c89d8aca98724c0ca3`. Evidence: `remove-data-attrs/images/markup-after.png` in that tree. Checks: `data-attrs-removed` and `default-output-unchanged`. |

Checked with Node.js 22. Builds the app before its checks.

## Licence

Independent mod, not endorsed by the SVGOMG project; the code change follows SVGOMG's MIT licence ([UPSTREAM-LICENSE](remove-data-attrs/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->
