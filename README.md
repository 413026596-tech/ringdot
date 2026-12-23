<p align="center">
  <img src="assets/cover.png" alt="RingDot — a cursor with a trailing ring" width="100%">
</p>

<p align="center">
  <strong>A cursor with a trailing ring — and a hover dot that knows what you're pointing at.</strong><br>
  A tiny, zero-dependency custom cursor for any website: arrow, trailing ring, hover dot, text-input fallback, magnetic buttons.
</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-1234C8?style=flat-square"></a>
  <img alt="dependencies" src="https://img.shields.io/badge/dependencies-0-1234C8?style=flat-square">
  <img alt="size" src="https://img.shields.io/badge/size-~14%20KB-1234C8?style=flat-square">
  <img alt="build" src="https://img.shields.io/badge/build-none-1234C8?style=flat-square">
</p>

<p align="center">
  <a href="https://413026596-tech.github.io/ringdot/"><b>▶ Live demo</b></a> · <a href="README.zh-CN.md">中文说明</a> · <a href="#quick-start">Quick start</a> · <a href="#options">Options</a> · <a href="#api">API</a>
</p>

![RingDot demo — moving over a button, a text input and a magnetic button](assets/demo.gif)

---

## Why another cursor?

Most custom-cursor libraries are particle toys. RingDot is the opposite: it is the cursor a careful product site would ship — quiet by default, precise on interaction, and it **never gets in the way of typing**.

- **Arrow → ring → dot.** A crisp arrow follows the pointer. Over anything interactive the arrow fades out and a 32px ring with 0.4 follow damping plus a center dot appears; pressing shrinks the ring to 0.86.
- **Hands the caret back.** Over a text input, textarea or `contenteditable`, the custom cursor fades out and the native text cursor returns. No fighting with selection.
- **Magnetic buttons.** Any `[data-magnet]` element leans toward the pointer while it moves inside and springs back on leave.
- **Touch and a11y safe.** Only enabled on `(pointer: fine)` and never under `prefers-reduced-motion: reduce`. The native cursor is hidden only after the script has actually mounted — if JS fails, the site still works.
- **Zero dependencies, no build.** One `<script>` tag. Styles are injected automatically (or bring your own `ringdot.css`).
- **Themable at runtime.** `RingDot.setOptions({ color, ringSize, dotSize, follow, magnet, disabled })` — ring tints are derived from a single hex color.

<table>
<tr>
<td width="50%"><img src="assets/demo-light.png" alt="RingDot demo — light theme"></td>
<td width="50%"><img src="assets/demo-dark.png" alt="RingDot demo — dark theme"></td>
</tr>
</table>

## Quick start

Copy `ringdot.js` into your project (or `ringdot/` as a folder) and add one line before `</body>`:

```html
<script src="ringdot.js"></script>
```

Or via jsDelivr:

```html
<script src="https://cdn.jsdelivr.net/gh/413026596-tech/ringdot@v1.0.0/ringdot.js"></script>
```

That's it. The script injects its styles, creates `#ringdot`, and starts following the pointer on desktop.

### Configure

Set `window.RingDotConfig` before loading the script:

```html
<script>
  window.RingDotConfig = { color: "#F97316", magnet: false };
</script>
<script src="ringdot.js"></script>
```

Or take control of initialization:

```html
<script>window.RingDotConfig = { autoInit: false };</script>
<script src="ringdot.js"></script>
<script>
  RingDot.init({ color: "#059669", follow: 0.5 });
</script>
```

### With your own stylesheet (optional)

Useful for strict CSP setups or when you prefer plain CSS files:

```html
<link rel="stylesheet" href="ringdot.css">
<script>
  window.RingDotConfig = { injectStyle: false };
</script>
<script src="ringdot.js"></script>
```

If inline styles are blocked by CSP, pass a nonce instead: `window.RingDotConfig = { styleNonce: "…" }`.

## Options

| Option | Default | Description |
|---|---|---|
| `color` | `"#1234C8"` | Primary color: arrow and dot fill. Ring tints (45% / 60% / 6%) are derived from it. Accepts `#rgb` / `#rrggbb`. |
| `arrowStroke` | `"#FFFFFF"` | Stroke color of the arrow. |
| `ringSize` | `32` | Hover ring diameter in px. |
| `dotSize` | `8` | Hover dot diameter in px. |
| `arrowSize` | `18` | Arrow size in px. |
| `follow` | `0.4` | Ring follow damping, `0–1`. Higher = more responsive; `1` locks the ring to the pointer. |
| `zIndex` | `2147483000` | Stacking order. High enough to sit above typical modal libraries. |
| `hoverSelector` | see source | Elements that trigger the hover state. |
| `fieldSelector` | see source | Elements treated as text entry: custom cursor hides, native caret returns. |
| `magnet` | `true` | Enable magnetic `[data-magnet]` elements. |
| `magnetSelector` | `"[data-magnet]"` | Selector for magnetic elements. |
| `magnetX` / `magnetY` | `0.12` / `0.18` | Pull strength on each axis (offset = pointer distance from center × factor). |
| `injectStyle` | `true` | Inject the `<style>` tag from JS. Set `false` when using `ringdot.css`. |
| `styleNonce` | `""` | CSP nonce for the injected `<style>`. |
| `autoInit` | `true` | Initialize automatically after loading. |
| `disabled` | `false` | Temporarily turn the custom cursor off (native cursor restored). |

Default `hoverSelector`:

```css
a, button, [role="button"], [role="switch"], [role="tab"], [role="radio"],
[role="checkbox"], [role="option"], .chip, label, select, input, textarea,
summary, [data-cursor="hover"]
```

## API

```js
RingDot.setOptions({ color: "#059669", ringSize: 40, dotSize: 10, magnet: false });
RingDot.refresh();   // re-bind magnetic elements after inserting new DOM (SPA routes, async lists)
RingDot.destroy();   // full teardown: listeners, DOM, injected style; native cursor restored
RingDot.init(opts);  // manual init / re-init
```

- `setOptions` applies immediately. Selector changes take effect on the next pointer event; magnet options re-bind; `disabled: true` unmounts at once. `injectStyle` is only read at `init`.
- `RingDot.version` and `RingDot.defaults` are read-only.

### Data attributes

| Attribute | Effect |
|---|---|
| `data-magnet` | Element leans toward the pointer while moving inside; resets on leave. |
| `data-cursor="hover"` | Force the hover ring on any element (cards, tiles…) without changing its own styles. |

## Behavior & guarantees

- **Only on fine pointers.** The component mounts when `(pointer: fine)` matches and `prefers-reduced-motion: reduce` does not. Both media queries are watched — plugging in a mouse or toggling the OS setting mounts/unmounts automatically.
- **Touch does nothing.** `pointerType === "touch"` events are ignored; mobile users keep the native experience.
- **Native cursor is never lost.** The `cursor: none` rule is scoped to `html.ringdot-on`, which is added only after the component has mounted. Script error, blocked script, `disabled: true` → native cursor stays.
- **Text fields win.** Text-like `input`, `textarea` and `contenteditable` hand the caret back to the browser; sliders, checkboxes and radios keep the hover ring.
- **Doesn't block the page.** The overlay is `pointer-events: none` and `aria-hidden="true"`.
- **One instance.** Loading the script twice is a no-op (`window.RingDot.__ringdot`).

## Browser support

Modern browsers — Chrome, Edge, Safari and Firefox from the last two years. Uses Pointer Events, CSS custom properties and `calc()`; no build step, no polyfills.

## Files

| File | Purpose |
|---|---|
| `ringdot.js` | The whole component: styles, DOM, behavior, API. (~14 KB, unminified) |
| `ringdot.css` | Optional external stylesheet, identical to what `ringdot.js` injects. |
| `demo.html` | Standalone demo (also live at the link above) — controls, text fields, magnetic buttons, live theming. Open it directly in a browser. |
| `index.html` | GitHub Pages entry — redirects to `demo.html`. |
| `assets/` | Cover, demo GIF and screenshots used in this README. |
| `README.zh-CN.md` | 中文说明. |
| `CHANGELOG.md` | Release notes. |
| `LICENSE` | MIT. |

## Local demo

```bash
git clone https://github.com/413026596-tech/ringdot.git
cd ringdot
# open demo.html in your browser — no server or build required
```

## Origin

RingDot was extracted from the custom cursor on a personal portfolio site — the arrow artwork, the 0.4-damped trailing ring, the hover dot, the text-field fallback and `[data-magnet]` buttons all come from there — then hardened for reuse: prefixed classes (`ringdot-*`), configurable colors and sizes, guarded mounting, a full teardown API and a small test pass.

If it saves you an afternoon, a star is appreciated.

## License

[MIT](LICENSE) © Chris You
