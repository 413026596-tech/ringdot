# Changelog

## 1.0.0 — 2026-12-23

First public release.

- Arrow + trailing ring (0.4 follow damping) + hover dot
- Text-field fallback: custom cursor hides over text inputs, textareas and `contenteditable`
- Magnetic `[data-magnet]` buttons (`magnetX` / `magnetY`)
- Guarded mounting: `(pointer: fine)` + `prefers-reduced-motion`, touch ignored, native cursor only hidden after mount
- Runtime API: `RingDot.init` / `setOptions` / `refresh` / `destroy`
- Injected styles by default, optional `ringdot.css` + `styleNonce` for strict CSP
- Demo page, cover, animated preview
