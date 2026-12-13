# jakearchibald/svgomg: Strip data-* attributes (like Illustrator's data-name) in SVGOMG with one switch

_In the author's words:_ Remove data attributes (svgomg issue #154 "Remove data attributes": "It would be great if there were an feature option to strip all data- attributes", e.g. data-name="Layer 6" from Illustrator exports): a "Remove data-* attributes" toggle in the Features list, off by default and remembered like the other toggles; when on, every attribute whose name starts with data- is removed from the optimised SVG; nothing else changes, and with the toggle off the output is byte-identical to stock.

## What it does

**Benefit:** SVGOMG gets a **Remove data-\* attributes** switch in its Features list. Switch it on and every attribute whose name starts with `data-` is stripped from the optimised SVG: the `data-name="Layer 6"` that Adobe Illustrator writes for each layer and shape, Figma's or Sketch's `data-node-id`, test ids and the like. They do nothing for the picture but cost bytes in every file you ship.

- The switch sits after **Remove editor data** and is **off by default**, so SVGOMG's output does not change until you turn it on. Like the other switches it is remembered (in the browser's storage) the next time you open SVGOMG, and **Reset all** turns it off again.
- Only attribute *names* starting with `data-` are removed. Text that merely contains "data" stays: a `<title>` or `<text>` that says `data-name`, an `xlink:href="data:image/png;base64,..."` embedded image, `aria-*` attributes, ids, classes and styles.
- Removing them early lets SVGOMG's own optimisations go further: a `<g data-name="Layer 6">` that existed only to carry the layer name is collapsed by **Collapse useless groups**. On the Illustrator-like test file the output drops from 1088 to 885 bytes (19%), with the same pixels.
- Works on files you open, paste or drop, and in the Markup view, the Download and the Copy buttons alike (they all use the same optimised result).

Answers [jakearchibald/svgomg#154 "Remove data attributes"](https://github.com/jakearchibald/svgomg/issues/154).

![After: with the switch on, the Markup tab shows no data-* attribute (Prettify markup on for reading)](images/markup-after.png)

![Before: default settings keep data-name and data-id (the switch is off by default)](images/markup-before.png)

![The image is unchanged; the text that merely says data-name stays](images/image-after.png)

- **Verified on:** SVGOMG `main` at commit **`f925656d40a5`** ("Update to SVG 4.0.0", #465, 2025-09-29; SVGOMG 1.17.0 in its changelog, SVGO 4.0.0), macOS (darwin-arm64), **Node 22.22.1**. There is no tag for it: the newest tag, v1.16.0 (2022-10-27, SVGO 3.0.0), is 15 commits behind; `main` adds the SVGO 4 update, a service-worker fix (#413) and dependency updates, so the mod is built on `main`. This changes your own copy of SVGOMG (the one you build and serve yourself), not the hosted SVGOMG website.

**Checks** (headless Chrome against the built app, served on 127.0.0.1 with its service worker bypassed so nothing comes from an old cache; SVG markup typed into the app's own **Paste markup** box; the result read from the **Download** button and the **Markup** tab. Test files, made up for the test: an Illustrator-style export with `data-name` on the root, layers, a gradient and shapes plus `data-id` and `data-layer-index`; a Figma-style export with `data-node-id` on a mask and nested groups; a plain icon; and the app's own **Demo**):

- `data-attrs-removed` (proof, fails without the mod: there is no such switch): the switch exists and is off; with it off the Illustrator-style file keeps its 9 `data-*` attributes; after a real click on the switch the output has **no `data-*` attribute** (read by the browser's XML parser), is **smaller** (1088 -> 885 bytes), keeps **every other attribute** and all **text**, draws **pixel-identical** to the default output, and the Markup tab shows exactly the downloaded file. The `data:` image URI, the `<title>`, the `<text>` that says `data-name="..."` and `aria-label` are checked by name. The Figma-style file also comes out without `data-*`. After a **reload** the switch is still on and gives the same output; switching it off gives the default output back.
- `default-output-unchanged` (guard): with default settings the output of all four files (Illustrator-style, Figma-style, icon, Demo) is **byte-identical** to stock, and the stock settings (6 global settings and 47 Features switches: names, order, defaults) are unchanged (`checks/stock-output.json`, recorded from stock with `data-attrs.mjs record`, recorded twice and identical).
- The app's own tests (`modjolt test`): SVGOMG has no unit tests; its `npm test` is lint plus build. `xo`, `stylelint` and `gulp clean-build` pass on the untouched version and with the mod (only the TODO-comment warnings stock already has).

**Limits**

- All `data-*` attributes go, with no list of which to keep. If CSS or a script **inside the SVG** relies on them (for example a `<style>` rule `[data-state=on]` or `element.dataset`), leave the switch off; to remove only some, use SVGO itself with `removeAttrs`.
- Only lower-case `data-` names are matched (SVG attribute names are case-sensitive; editors write them in lower case).
- The service worker's cache is renamed (`svgomg-static-1.17.0-data-attrs`): without that, a browser that used stock SVGOMG at the same address keeps serving the old app from its cache, because the version number is the same (see the evidence). With the rename, the switch appears from the second load on, and removing the mod switches back the same way.
- The run command used here serves the build on `127.0.0.1:3541` (stock `npm start` uses port 8080).

## Get this feature

_No link to this mod has been added yet, so there is no request to paste. Its author adds one when they publish it (`modjolt export remove-data-attrs --url <its GitHub address, pinned to a commit>`)._

## What changes

- `src/config.json`
- `src/js/svgo-worker/index.js`
- `src/js/sw/index.js`

## Compatibility and verification

| Field | Value |
|---|---|
| Upstream source | https://github.com/jakearchibald/svgomg.git |
| Base / mod version | `main` at f925656d40a5 (untagged; SVGOMG 1.17.0, SVGO 4.0.0) / mod `f2e2a198119e` |
| Last tested | VERIFIED on f925656d40a5 · darwin-arm64 · Node 22.22.1 (CI uses current Node LTS) · 2026-12-12 |
| Behavioral checks | `data-attrs-removed` (fail without the mod, pass with it); guards: `default-output-unchanged` (must not change) |
| Application regression coverage | `modjolt test` run by the author on 2026-12-12: SVGOMG's own `npm test` steps (`xo` lint, `stylelint`, `gulp clean-build`) pass on untouched f925656d40a5 and with the mod; SVGOMG has no unit tests |
| Runtime | `modjolt use --link` gives you a command that runs the last verified copy |
| Permissions and trust | Someone else's code. Nothing of it runs before your own approval. Its checks, dependency install and build then run in the macOS sandbox: your home folder, other projects and drives closed, writes only inside the app copy, no network (the dependency download alone reaches package registries, with no install scripts). The app then runs with your own rights |
| Dependencies | none |

Author-reported evidence; your agent runs every check again on your copy before the mod is used. A passing check proves the behaviour it tests, not that the code is safe or bug-free. This is not a security certification.

## Make it yours

```text
Extend this mod with my idea: <your idea>. Keep remove-data-attrs as a pinned parent, verify my new behavior independently and prepare my extension for sharing without publishing it yet.
```

## Update or remove

Ask your agent to update jakearchibald/svgomg or remove this mod. An update carries the mod to the new release and checks it again; if it cannot be made green, your copy stays as it was. `modjolt undo` goes back one step. This covers the app's code only; data the app stored while the mod ran stays.

## Credits and license

- SVGOMG is made by Jake Archibald and its contributors (MIT); it runs [SVGO](https://github.com/svg/svgo). The request is #154 by VasekPurchart (2019), with 18 thumbs-up; XhmikosR and TrySound (SVGO) commented on it, and TrySound suggested a small custom plugin rather than SVGO's `removeAttrs`, which is what this mod does. No pull request for it was found.
- Upstream: [jakearchibald/svgomg](https://github.com/jakearchibald/svgomg.git), MIT; its notice: [UPSTREAM-LICENSE](UPSTREAM-LICENSE). The code change is a modification of jakearchibald/svgomg and is shared under its licence.
- This mod: ModJolt
- Independent mod, not endorsed by the jakearchibald/svgomg project. Made with ModJolt (this line may be removed; licence notices stay).
