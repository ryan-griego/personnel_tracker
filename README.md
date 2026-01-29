# Rec Counter

Small static app to track recreation center usage counts with a keypad-like UI.

## Run

Open `index.html` in your browser (no build needed). On macOS Finder, double-click it. Or serve with a simple server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Keyboard

- 0 selects People. 1–7 select categories as labeled.
- + increments current category; − decrements.
- Shift + number decrements that category immediately.
- Click buttons for mouse control.

People total must equal the sum of activity categories, otherwise a red warning appears.
