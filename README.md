# Gestalt Character Calculator

A static, dependency-free web app that calculates the combined statistics of a
**D&D 3.5 gestalt character** ([SRD variant](https://www.d20srd.org/srd/variant/classes/gestaltCharacters.htm)).

**Live:** https://belgarreth.github.io/gestalt-calculator/

## What it does

You build two gestalt *sides* — each an ordered stack of class levels (so multiclassing
works) — and it keeps the better of the two for every statistic:

- **Base Attack Bonus**, with the full iterative attack routine (e.g. `+11/+6/+1`)
- **Fortitude / Reflex / Will** base saves
- **Hit Dice** (the larger die at each level, grouped — e.g. `4d10, 2d6`)
- **Skill points** (the higher skill-point class per level, ×4 at 1st level)
- **Merged class-skill list** from both sides

Classes: the SRD core 11, plus a **Custom** option to define HD, BAB type, save types,
and skill points per level by hand.

### Standard vs. fractional

A toggle switches between standard rules and the **Unearthed Arcana fractional** variant.
For a single class on each side the two agree exactly; they only diverge once a side is
multiclassed, where fractional avoids the inflated saves you get from stacking each class's
+2 good-save base. Example — Cleric 1 / Druid 1 on one side: standard Fort `+4`, fractional `+3`.

> Skill totals are shown at Int 0 — add `(Int modifier × character level)`, with the 1st
> level counting ×4, per the normal skill-point rules.

## Running locally

It's plain HTML/CSS/JS — open `index.html` directly, or:

```sh
python3 -m http.server
# then visit http://localhost:8000
```

## Files

| File | Purpose |
|------|---------|
| `index.html` | Page structure |
| `styles.css` | Styling |
| `classes.js` | SRD core-class data table |
| `app.js` | Calculation engine + DOM wiring |

## License

Code under MIT. Game rules and class data are from the System Reference Document under the
[Open Game License](https://www.d20srd.org/ogl.htm).
