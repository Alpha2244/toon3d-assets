<p align="center">
  <img src="assets/banner.svg" alt="Cinematic Camera Movement: Camera moves chosen for meaning and executed with weight" width="100%">
</p>

# Cinematic Camera Movement

> With this skill installed, Claude picks a camera move for a reason, builds it with controlled speed and settle, checks it against pan and comfort limits, and renders the same move in Three.js and Blender.

[![Validate](https://github.com/cbevss/claude-cinematic-camera-movement/actions/workflows/validate.yml/badge.svg)](https://github.com/cbevss/claude-cinematic-camera-movement/actions/workflows/validate.yml)
[![Release](https://img.shields.io/github/v/release/cbevss/claude-cinematic-camera-movement?sort=semver)](https://github.com/cbevss/claude-cinematic-camera-movement/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-compatible-informational)](https://agentskills.io)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-skill-8A63D2)](https://code.claude.com/docs/en/skills)

A move is described once, in a small JSON file: what travels where, what the lens aims at, how it eases, and why. A Python planner turns it into a camera position, orientation and focal length for every frame. Three.js and Blender replay that file, so a web preview and a path-traced render share one camera.

![The same product orbit rendered in Three.js (left) and Blender (right)](assets/previews/orbit-three-vs-blender.gif)

The same 4 s orbit, Three.js r188 on the left and Blender 5.3.1 Cycles on the right, from `scripts/render_threejs.mjs`, `scripts/blender_render_track.py` and `scripts/make_preview.py`. Projected landmarks differ by at most 0.0002 px.

## What it does

- Chooses between push, pull, truck, crane, orbit, spline travel, dolly zoom, whip pan, handheld and a locked-off frame, by intent.
- Budgets duration against screen speed for the lens: pan, orbit (with background depth), truck parallax, push size change.
- Builds paths with arc-length speed, minimum-jerk or asymmetric trapezoid easing, look-at targets with spring inertia, and seeded band-limited handheld shake.
- Checks a track for pan speed, roll, zoom rate and settle before anything is rendered.
- Renders the track headlessly in Three.js or Blender and measures that both used the same camera.

## Use cases

- A product commercial needs an orbit that shows form without the background strobing.
- A web hero section has a camera fly-through that speeds up and slows down on its own.
- A Blender shot and a WebGL interactive must match framing exactly.
- A locked-off render looks sterile and needs restrained handheld.
- A storyboard says "dolly zoom" and someone has to work out the lens values.

## Install

Requires [Claude Code](https://code.claude.com/docs/en/setup). The commands use the [`skills` CLI](https://github.com/vercel-labs/skills), which needs Node.js 22.20 or newer.

Every project on this machine:

```bash
npx skills add cbevss/claude-cinematic-camera-movement --agent claude-code --global --yes
```

One project (run in the project root):

```bash
npx skills add cbevss/claude-cinematic-camera-movement --agent claude-code --yes
```

Without Node.js, clone the repository into your skills folder under the skill's name:

```bash
git clone https://github.com/cbevss/claude-cinematic-camera-movement.git ~/.claude/skills/cinematic-camera-movement
```

On Windows PowerShell use `git clone https://github.com/cbevss/claude-cinematic-camera-movement.git "$HOME\.claude\skills\cinematic-camera-movement"`. For a single project, clone into `.claude/skills/cinematic-camera-movement` inside it.

Start a new Claude Code session, or run `/reload-skills`, then type `/cinematic-camera-movement`.

To update: `npx skills update cinematic-camera-movement --global`. To remove: `npx skills remove cinematic-camera-movement --global --agent claude-code`.

To install the whole collection, see [Cinematic Production Director](https://github.com/cbevss/claude-cinematic-production-director).

## Use

Claude loads the skill when a task is about camera motion, or you call it with `/cinematic-camera-movement`.

```text
/cinematic-camera-movement give this Three.js product scene a 4 second push that lands and holds
The orbit in my Blender shot makes the background stutter. Work out how far it can turn.
My CatmullRomCurve3 fly-through changes speed by itself. Fix it.
Add handheld to this shot that feels like a person, not an earthquake, at 85 mm.
Plan a dolly zoom from 24 mm over 3 seconds and tell me the end focal length.
Make the Blender camera match the move in our web preview exactly.
Which camera move fits the moment the customer realises the leak has stopped?
```

## Example output

The hero reveal in `examples/advanced/`, rendered here:

![Spline arrival on a product, landing on a packshot](assets/previews/hero-reveal.gif)

From `scripts/render_threejs.mjs` (three 0.188.0) and `scripts/make_preview.py`.

![Cycles frames from the same track](assets/previews/hero-reveal-blender.jpg)

From `scripts/blender_render_track.py`, Blender 5.3.1 Cycles CPU.

A budgeting question and its answer from `move_calc.py pan --angle 40 --focal 50`:

```json
{
  "limit_deg_per_s": 5.8933,
  "peak_over_average": 1.875,
  "min_duration_s": 12.7264
}
```

A 40 degree eased pan on 50 mm over a sharp background needs almost 13 seconds, which usually means choosing a different move.

## Compatibility

| Item | Status |
|---|---|
| Python 3.13 planners and checks, Windows 11 | Tested |
| Three.js 0.188.0, playwright-core 1.66.1, Chrome headless | Tested |
| Blender 5.3.1, Cycles CPU | Tested |
| Blender 4.2 LTS | Documented, not tested |
| Linux, macOS, Edge | Conceptual or documented, not tested |
| Remotion via `@remotion/three` | Conceptual |

Details in [references/compatibility.md](references/compatibility.md).

## Requirements

To use the guidance: nothing beyond Claude Code.

To run the scripts:

- Planners and checks: Python 3 (tested 3.13), standard library only.
- Three.js rendering: Node.js (tested 26), `npm install three@0.188.0 playwright-core@1.66.1`, and Google Chrome.
- Blender rendering: Blender (tested 5.3.1) on PATH.
- Previews and plots: Pillow and matplotlib.

## Repository structure

```text
SKILL.md                 instructions Claude loads
references/              fundamentals, workflows, advanced techniques, quality control,
                         troubleshooting, compatibility, sources
scripts/                 planners, checks, Three.js and Blender renderers, previews, validator
templates/               move specs, schema, handheld presets, limits, shared scene
examples/                basic push, intermediate two-renderer orbit, advanced hero reveal
tests/                   pytest suite
assets/previews/         output of the scripts above
```

## Testing and validation

```bash
python -m pip install -r tests/requirements.txt
python scripts/validate.py
python -m pytest tests -q
```

The tests cover profile, spline, lens, look-at, spring and calculator maths against known values; arc-length speed variation under 0.5 %; the handheld spectrum; every shipped spec against the schema and the limits; parity of the Python spline with Three.js; and landmark parity of real Three.js and Blender runs against the analytic projection.

Last local run: 76 passed, 0 failed, 0 skipped (Windows 11, Python 3.13, Node.js 26, three 0.188.0, Chrome, Blender 5.3.1). CI runs the validator and the tests on Ubuntu without Blender or `node_modules`, so the tests that need them skip there.

Blender is found as `blender` on PATH, or set `BLENDER_CMD` to a command that accepts Blender's arguments.

Not tested: Blender 4.x, macOS, Linux, GPU rendering, motion blur, and viewing by an audience. The limits are planning aids, not a measurement of judder or comfort.

## Troubleshooting

- Blender framing differs from the browser: use both renderer scripts; do not copy a horizontal angle into `camera.fov`.
- `install the dependencies first`: run `npm install` in `examples/` and pass `--modules examples`.
- `NOTE screen speed was not checked`: the spec says the background is soft and lists no `check_points` in frame; add some.
- The check fails on an orbit: the distant background turns quickly; see the orbit workflow in [references/workflows.md](references/workflows.md).
- Tremor layer reported as dropped: the generator drops layers starting at a third of the frame rate (8 Hz at 24 fps) or higher, where a cycle has three frames or fewer.

More in [references/troubleshooting.md](references/troubleshooting.md).

## FAQ

**Does it rig cameras in Blender?** It keys a camera from a track. Adjustable constraint rigs belong to `blender-camera-rigging`.

**Is seven seconds per frame width a rule?** It is a guideline for 24 fps at 180 degrees. The check can be told the background is soft or the whip is intentional.

**Can I use my own scene?** Yes: `--keep-scene` in Blender, or `applyTrackFrame` from `camera-path.mjs` in your Three.js app.

**Why not animate the camera directly in the engine?** You can. A baked track is repeatable, diffable and identical across renderers.

## Known limitations

- The simple scene format has boxes, cylinders and spheres only.
- No collision avoidance: the planner does not know your geometry.
- One speed profile per spec. A move with several beats is several specs, and there is no tool here that joins them.
- The settle check is skipped for handheld tracks, because shake never comes to rest.
- Screen-speed checks use the frame centre for distant points and only the points you list for near ones.
- The screen-speed limit is a 24 fps guideline and does not change with the frame rate by itself; use `--seconds-per-width`.
- Handheld presets are tuned by eye, not measured from an operator.
- No motion blur or depth of field in the example renders.

## Related skills

- [blender-camera-rigging](https://github.com/cbevss/claude-blender-camera-rigging): constraint rigs in Blender.
- [cinematic-depth-of-field](https://github.com/cbevss/claude-cinematic-depth-of-field): focus and bokeh.
- [cinematic-motion-blur](https://github.com/cbevss/claude-cinematic-motion-blur): shutter and blur.
- [advanced-animation-easing](https://github.com/cbevss/claude-advanced-animation-easing): curves and springs across tools.
- [cinematic-storyboarding](https://github.com/cbevss/claude-cinematic-storyboarding): planning which shots exist.

The whole collection: [Cinematic Production Director](https://github.com/cbevss/claude-cinematic-production-director).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

If this skill saves you time, a star helps other people find it.

## License

[MIT](LICENSE)
