# SVGOMG: remove data-* attributes

> **Official ModJolt catalog mod.**

A **Remove data-\* attributes** switch in [SVGOMG](https://github.com/jakearchibald/svgomg)'s Features list strips the `data-name="Layer 6"` clutter that Illustrator and Figma write into every SVG. Verified on SVGOMG `main` at **f925656** (SVGO 4; the newest release tag, v1.16.0, is from 2022).

![SVGOMG Markup tab with the new Remove data-* attributes switch on and no data attributes left in the output](images/markup-after.png)

## Try this mod

**Where it works** (ModJolt 0.4.0-rc.3, adding this mod as someone else's code):

| System | This mod | How we know |
|---|---|---|
| macOS (Apple silicon) | Supported, in ModJolt's Linux VM (opt-in) | Its checks drive a browser, which a Mac never starts for someone else's code. With ModJolt's Linux VM (install Lima with `brew install lima`, then run `modjolt vm setup` once: about 0.4 GB, about 3.5 minutes) the import verifies it there, after your approval on the Mac, and labels it VERIFIED (Linux VM on this Mac); verified this way by the maintainers on 2026-12-13. Without the VM the import stops after your approval. |
| Linux | Verified | In a Debian 13 virtual machine by the maintainers: not on real hardware, not in a desktop session. |

Build notes: Node.js 22. Builds the app before its checks.

Paste this into Claude Code on your Mac (after `brew install lima` and `modjolt vm setup`) or on Linux:

```text
Give me jakearchibald/svgomg with this exact mod: https://github.com/modjolt/svgomg-remove-data-attrs/tree/ddea494a202b79a7ae0f69c89d8aca98724c0ca3/remove-data-attrs and nothing else. If ModJolt is not installed, get it only from its official release https://github.com/modjolt/modjolt/releases/tag/v0.4.0-rc.3 and, before installing, verify the release and asset attestations with gh and check that the archive's SHA-256 is 0157dd5af28eb511f6777d3ef3fb35b0e6e86d9928a8ddb3c059999b18410053. Use a fresh copy of the SVGOMG version the mod names. Show me what the mods change and stop for my own approval before any third-party code runs. Then open the working app. Stop if any verification fails.
```

This link is pinned to one exact version (commit `ddea494a202b79a7ae0f69c89d8aca98724c0ca3`); this page can change, the pinned files can't.

**Before you paste it:**
- Check that the ModJolt link in it really is `github.com/modjolt/modjolt`. An attestation shows the file came from that release; it doesn't make the code safe.
- It needs Claude Code on macOS (Apple silicon) or Linux ([see PLATFORMS](https://github.com/modjolt/modjolt/blob/main/docs/PLATFORMS.md)), Node.js 22, git, the GitHub CLI (`gh`) signed in to any GitHub account (to verify the release), on Linux also bubblewrap and Chromium from the distribution (not a snap), on a Mac Lima for its Linux VM, and a few GB free ([full list](https://github.com/modjolt/modjolt/blob/main/docs/QUICKSTART.md)).
- Use a test setup: the customised app runs with your own rights, and undo restores code, not data.

**What it does and doesn't do:** Off by default, so normal output is byte-identical to stock (checked on four files, including the app's Demo); remembered like the other switches. When on, every attribute whose name starts with `data-` is removed by a small custom SVGO plugin; `data:` image URIs, titles and text that mention data-name, and `aria-*` attributes are kept, and the image renders pixel-identical. It removes all `data-*` attributes, with no way to keep some: if CSS or script inside the SVG relies on them, leave it off. The service-worker cache name changes, so a browser that used stock SVGOMG at the same address shows the switch from the second load. Verified on main at f925656 only. It changes your own local copy of SVGOMG, not svgomg.net. It answers [svgomg#154](https://github.com/jakearchibald/svgomg/issues/154).

**[What it changes, its checks and evidence →](remove-data-attrs/README.md)** · **Did it work for you? [Tell us](https://github.com/modjolt/modjolt/issues/new?template=it-worked.yml&title=Worked%3A%20modjolt/svgomg-remove-data-attrs%20on%20%3Csystem%3E)** (two minutes, optional) · Problems with this mod: open an issue here (no tokens, private URLs or credentials). ModJolt itself: [its repository](https://github.com/modjolt/modjolt).

Made with [ModJolt](https://github.com/modjolt/modjolt): *Don't rebuild it. Make it yours.* Independent mod, not endorsed by the SVGOMG project; the code change follows SVGOMG's MIT licence ([UPSTREAM-LICENSE](remove-data-attrs/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

---

**This is a ModJolt mod:** one feature for your own copy of SVGOMG, with the checks that show it works and the exact version it was built on. [ModJolt](https://github.com/modjolt/modjolt) brings game-style modding to the open-source apps you use every day, powered by AI: create features, install and combine other people's mods, share your own, and keep them working as the app evolves.

**[More mods in the catalog →](https://github.com/modjolt/modjolt#the-catalog)** · **[Make your own →](https://github.com/modjolt/modjolt#what-would-you-change)** · *Make the feature. Keep the change.*
