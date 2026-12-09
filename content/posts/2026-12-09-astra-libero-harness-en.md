---
title: Beyond Codex: How Embodied Harnesses Actually Use Geometry and Python with Astra
date: 2026-12-09
lang: en
translationKey: astra-libero-harness
reportId: libero-harness
description: Stripping away the Codex wrapper on LIBERO-90 (n=90) reveals what Astranomy obscured: calibrated kinematics raises GPT-6.2 Astra from 58.9% to 83.3%, Python active perception lifts it to 90.0%, and trajectory wall time drops by 44%.
tags: Embodied Intelligence, Agentic Systems
layout: report
draft: false
---

:::takeaways

**Astranomy’s claim that optional Python tools barely help holds inside Codex—but collapses once you strip Codex away.** In NVIDIA’s ablation, enabling optional Python and geometry tools nudges Agentic Policy from 86.0% to 88.0% (+2.0 pp).[1] When we remove the coding-agent shell and place GPT-6.2 Astra inside a bare-API control loop on LIBERO-90, calibrated geometry (+24.4 pp) and Python tools (+6.7 pp) deliver a combined **+31.1 percentage point** gain (58.9% → 83.3% → 90.0%).

**Calibrated geometry gives the model a metric compass in world coordinates.** With raw dual-view RGB alone, Astra has to infer 3D direction and step scale from pixel shifts, resulting in long probing loops (21.39 decisions on average). Adding static camera mounts, joint-encoder forward kinematics (FK), local pixel scales (`eef_pixel_shift`), and gripper pad offsets halves action decisions (21.39 → 11.17) and yields +22 net solved tasks.

**Python’s decisive contribution in an embodied harness is not just triangulation—it is active computational perception.** On 256×256 observations, Astra spontaneously writes Python to: **crop and zoom 3×–5×** to separate crowded cartons and inspect faint seams (Task 03), **brighten dark shadows with NumPy 4× gain and gamma 0.44 stretching** to reveal interior cabinet shelves (Task 40), and **reproject candidate 3D heights back onto images via `project()`**.

**Adding geometry and Python tools speeds up execution instead of slowing it down.** Across the three bare-API arms, mean wall-clock trajectory time drops monotonically from **411.3 s → 257.5 s → 230.1 s** (-44.1%), total tokens fall from **124.5k to 92.0k**, and premature `false_done` exits drop from **25 to 8** (-68%). Eliminating blind visual retries outweighs the extra tool round-trips.

**Sub-millimeter ray intersections still cannot substitute for physical contact verification.** As highlighted in our previous review [2], low reprojection residuals prove only that two camera rays nearly meet—not that an object is physically supported or enclosed. On Task 73, Python reaches a `0.76 mm` ray separation yet still triggers `false_done`, underscoring why tactile/contact verification remains the next bottleneck.
:::

## Overview — Why Did Python Tools Look Redundant in Astranomy?

In our [previous Astra evaluation](https://yuchen-cao.github.io/writing/astra-robotics-en/), we noted a puzzling result in NVIDIA’s **Astranomy** report: enabling optional Python, image-cropping, and geometry tools inside a persistent Codex session caused GPT-6 Astra to call tools in all 150 evaluation episodes (averaging 19.7 calls per episode), yet success on the 30-task ablation suite budged only from **86.0% (129/150)** to **88.0% (132/150)**.[1]

At the time, the natural explanation was that those tools operate purely on static observations and add no new physical information beyond the three 384×216 RGB views. After evaluating GPT-6.2 Astra ourselves across all 90 tasks of LIBERO-90, a second explanation stood out: **Astranomy ran its Agentic Policy inside Codex.**

Codex is not a neutral pipe; it is a full agentic harness shaped around persistent code context, multi-turn scratchpads, and iterative refinement. Even when optional robotics helper tools are toggled off, Astranomy’s Codex loop runs with micro-segments (1–5 control steps per turn), three camera viewpoints, and an enormous context budget (**30.9M tokens / $36.40 per successful episode** on RoboLab-120). Meanwhile, on their stripped `Direct Policy`, simply adding gripper and camera geometry to the prompt jumped success from **19.3% to 72.7%** (+53.4 pp).[1]

In other words, **the Codex wrapper masked how much of the heavy lifting came from coding and calibrated geometry.** To isolate each component cleanly, we stripped Codex out completely and rebuilt a bare-API control loop on LIBERO-90, adding one capability layer at a time:

:::figure 1

## 1 Setup & LIBERO-90 Results: Stripping Away the Codex Shell

### 1.1 A Bare-API Three-Arm Ablation Protocol

To eliminate hidden harness variance, every arm runs inside a stripped, deterministic bare-API control loop using the exact same 90 tasks (`suite=libero_90`, IDs `00–89`, `init_state=10`), seeds, and 20 Hz `OSC_POSE` SE(3) controller.[3]

- **Baseline API**: Receives the English task instruction, two 256×256 upright RGB streams (`agentview` external camera and `robot0_eye_in_hand` wrist camera; current + previous decision pair, 4 images total), `state7` proprioception, and textual action/feedback history. Each turn outputs a strict `robot_decision` JSON (`thinking`, `decision`, `waypoints`).
- **+Geometry**: Keeps the exact action interface, resolution, and budget (80 decisions / 900 control steps), while adding calibrated geometry JSON for both `current` and `previous` observations computed from static mounts and joint-encoder FK. It contains zero object ground-truth coordinates, depth maps, or contact flags.
- **+Geometry + Python**: Keeps the identical geometry payload and adds a sandboxed `python_exec` tool (`np`, `scipy`, `PIL.Image`, `Rotation`, `camera_ray`, `project`, `triangulate`, `show_image`). Tool rounds execute while the simulator step stays frozen (up to 3 rounds per decision, 10 s timeout, no network or simulator state access).

:::figure 3

### 1.2 Full 90-Task Results: +31.1 pp Higher Success at 44% Lower Wall Time

Once Codex is removed, the three arms separate cleanly across both success rate and execution efficiency:

| Metric (n=90 per arm) | Baseline API | +Geometry | +Geometry + Python |
| --- | --- | --- | --- |
| Successes / Success rate | 53 / 58.9% | 75 / 83.3% | 81 / 90.0% |
| Terminal states (success / false_done / step_limit / give_up) | 53 / 25 / 5 / 7 | 75 / 13 / 2 / 0 | 81 / 8 / 0 / 1 |
| Mean action decisions | 21.39 | 11.17 | 9.31 |
| Mean API requests / Python calls | 21.39 / 0 | 11.17 / 0 | 14.18 / 4.87 |
| Mean control steps (20 Hz) | 471.18 | 302.21 | 269.61 |
| Mean total tokens | 124,543 | 63,789 | 91,985 |
| Mean API wait / Mean trajectory time (s) | 281.23 / 411.32 | 169.78 / 257.51 | 151.67 / 230.12 |

:::figure 2

Across all 90 tasks under identical starting states, two findings immediately jump out:

1. **Paired improvements are remarkably clean.** Moving from Baseline API to `+Geometry` flips 24 failed tasks to success with only 2 regressions (+22 net, +24.4 pp). Adding Python turns another 8 failures into successes with 2 regressions (+6 net, +6.7 pp). Comparing Baseline directly against `+Geometry + Python`, **28 tasks flip from failure to success with 0 regressions** (+31.1 pp net).
2. **Tools lower total latency and token burn.** Without metric geometry, the Baseline arm spends **21.39 decisions (471.18 control steps)** zig-zagging toward targets, burning **124.5k tokens** and **411.32 s** per episode. Adding geometry and Python cuts action decisions to **9.31 (269.61 steps)** and brings mean trajectory wall time down to **230.12 s** (-44.1% vs Baseline)—faster even than `+Geometry` alone (257.51 s), despite averaging 4.87 extra Python calls per episode.

## 2 Geometry as a Metric Compass: How Calibration Sharpens Displacement

What does calibrated geometry actually buy a general-purpose vision-language model? Inspecting trajectories across the 90 tasks shows that the bottleneck is rarely semantic understanding—it is the lack of a metric mapping between 2D pixels and the robot’s world frame.

In the Baseline arm, `agentview` image axes are neither orthogonal to nor uniformly scaled with Franka Panda’s world `[x, y, z]`, and `robot0_eye_in_hand` rotates with every wrist motion. Without calibration, Astra moves open-loop by guessing a rough delta, checking where the arm landed in the next image, and nudging back. A small initial misalignment turns into a dozen visual-servoing turns.

Three lightweight pieces in the geometry JSON fix that translation layer:

- **Per-frame camera extrinsics (`camera_origin_world_m`, `camera_to_world_R_opengl`)**: Binds each wrist image to the exact hand pose at that `observation_step`, preventing coordinate confusion across turns.
- **Local pixel scale (`eef_pixel_shift_for_world_plus_1cm_xyz`)**: At step 0 of Task 16 in `agentview`, moving +1 cm along world `+Y` shifts the EEF by `[+3.22, 0]` px while +1 cm along `+Z` shifts it by `[-0.04, -2.96]` px. Astra gets an instant local Jacobian between image motion and meters.
- **Gripper pad offset (`pad_midpoint_offset_in_state7_hand_frame_m`)**: Lets the model convert a desired contact midpoint cleanly into a `state7` flange target under the active wrist orientation.

### 2.1 Closed-Loop Convergence on Task 16 and Task 03

**Task 16** (*stack the black bowl at the front on the black bowl in the middle*) isolates this effect cleanly. Baseline spends **25 decisions and 622 control steps** (131.9k tokens) sliding around the bowl rim before dropping the front bowl tilted onto the middle rim and falsely calling `done`. With `+Geometry`, Astra aligns cleanly along the rim and finishes in **8 decisions / 228 steps** (37.5k tokens). With `+Geometry + Python`, it computes both bowl centers upfront at D00 via ray-plane intersection (`[0.1225, 0.1746, 0.953] m` and `[-0.0556, 0.2038, 0.953] m`), verifies the rim with a moved wrist frame at D01 (`ray_separation = 1.18 mm`, reprojection error `0.23 / 0.47 px`), and finishes in **7 decisions / 200 steps** (178.0 s).

**Task 03** (*put the butter at the back in the top drawer of the cabinet and close it*) demonstrates how calibrated kinematics turns a blind grasp-then-adjust loop into closed-loop metric convergence:

- **D00 (step 0)**: Dual-view triangulation places the rear butter box at `[-0.1070, 0.1761, 0.9190] m` (`ray_separation = 1.13 mm`). Astra commands `move_to [-0.107, 0.176, 0.998]`.
- **Step 32 execution feedback**: Because the 32-step interpolated segment stops short, the controller reports `actual_state7 = [-0.1180, 0.1610, 1.0118]`, leaving a **23.2 mm** tracking residual.
- **D01 (step 32)**: Instead of guessing a pixel nudge, Astra picks `[112, 161]` on the fresh wrist frame and re-triangulates `[-0.1076, 0.1781, 0.9186] m`—within 2 mm of its initial estimate—and drops directly onto the box for a clean grasp (`gripper_measured = 0.51`).

:::figure 4

When both controller feedback and vision-based triangulation speak the same world meters, long-move tracking residuals collapse in a single step rather than cascading into trial-and-error drift.

## 3 Python Tools as Active Computational Perception

If `+Geometry` already reaches **83.3%**, where does the remaining **+6.7 pp** (and the drop from 13 to 8 `false_done` failures) come from when `python_exec` is enabled?

Looking only at the tool API, it is easy to pigeonhole Python as a numeric calculator for `triangulate()` and `project()`. Reading the actual `tool_trace` logs tells a very different story: **under a 256×256 bare-API camera budget, Astra uses Python primarily as active computational perception.** Across our hardest recoveries, three visual inspection patterns make the difference.

### 3.1 Local Crop & Zoom for Dense Targets and Drawer Seams

On **Task 03**, two nearly identical red *Farm Fresh Butter* boxes sit next to a dark pudding carton in the upper-left corner of the 256×256 wrist view. At D00, Astra crops and zooms 3× (`crop((0,0,180,150)).resize((540,450))`) before selecting triangulation pixels. Even more decisive is **D12 (step 334)** during drawer closure:

- In `+Geometry`, Astra pushes the top drawer twice to `y ≈ -0.115 m`, hits resistance, pulls back, and sees a panel that looks roughly flush in the raw 256×256 external view—resulting in a `false_done` at step 483. (Drawer-closing evaluations are notoriously prone to near-flush false positives when viewed at low resolution.)
- In `+Geometry + Python`, after pushing stalls at step 334, Astra crops the drawer seam and zooms **5×** (`crop((15,95,110,201)).resize((475,530))`). That zoomed patch clearly exposes the top handle still protruding past the lower handle—plus a sliver of orange butter carton peeking out of the gap. Refusing to call `done`, Astra backs off, rotates wrist roll from `3.13 rad` to `2.05–2.19 rad` to clear the cabinet top, pushes directly on the front face, and passes at step 397.

### 3.2 NumPy Brightness Gain & Gamma Stretching for Shadowed Shelves

**Task 40** (*put the frying pan on the cabinet shelf*) showcases computational perception in dark geometry: the interior middle shelf sits in deep shadow against the dark wooden sidewall, nearly invisible in the 256×256 `agentview` frame.

- **Baseline API** loses vertical depth cues and slides the pan along the tabletop *underneath* the shelf (`false_done` at step 394).
- **+Geometry** knows the world Z axis, yet misestimates the unlit shelf height, over-lifting to `z ≈ 1.18 m` and setting the pan onto the **top roof** of the cabinet (`false_done` at step 603).
- **+Geometry + Python** takes two decisive perceptual turns: at **D04 (step 105)**, Astra first tries `from PIL import ImageEnhance` and hits a sandbox `ImportError`; it immediately self-heals on the next API turn using `np.minimum(np.array(im).astype(float)*4, 255)` cropped to `(0,74,85,215)`, bringing the shadowed interior shelf edge into sharp view, then sweeps candidate `z` coordinates with `project()`. At **D05 (step 141)**, it switches to smooth gamma correction `(im/255.)**0.44` to avoid clipping highlights and cuts the shelf plane with `camera_ray()` at `z ≈ 1.027 m`. The pan glides straight onto the interior shelf in **6 decisions / 175 steps (196.8 s)**.

:::figure 5

### 3.3 Inside the Frozen-Step Tool Loop

Inspecting the raw `tool_trace` transcripts across Tasks 16, 03, and 40 reveals how Astra interleaves helper code, image enhancement, reprojection checks, and error recovery within a single frozen simulation step:

:::figure 6

Two subtle properties stand out. First, episode-persistent Python state lets Astra define reusable geometry helpers (`atz(cam, uv, z)`) at step 0 and call them on later turns. Second, because simulation time freezes during `python_exec`, Astra can fetch high-SNR evidence via `show_image()` and validate its 3D coordinates before committing a single 20 Hz `move_to` segment.

## 4 Side-by-Side Rollouts: Three Diagnostic Cases on LIBERO-90

To compare behavior directly rather than reading summary tables alone, the interactive gallery below synchronizes dual-view 20 Hz rollouts (`agentview` on the left, `robot0_eye_in_hand` on the right) across all three arms on our three most diagnostic cases—filtering out ambiguous near-flush drawer false positives in favor of clear, mechanism-isolating trajectories:

:::video-cases
:::

## 5 Reconciling Astranomy & Where Tools Still Break

Returning to our opening question: **was Astranomy right that optional Python tools barely improve success?**

Both findings are true—on different layers of the stack:

1. **Inside a heavy Codex wrapper, tool gains saturate quickly.** Astranomy’s `86.0% → 88.0%` delta happens inside a persistent Codex harness equipped with three 384×216 views, 1–5 step micro-corrections, and **30.9M tokens per episode**. That outer scaffold already absorbs much of the coordinate uncertainty and visual ambiguity via sheer iterative context.
2. **Inside a lean, deployable bare-API loop, geometry and Python are decisive.** On Task 03 and Task 40, our bare-API collector uses **64k–125k tokens per episode** (<1/300th of Codex) and longer 8–40 step segments. Under realistic input resolution (`256×256`), calibrated geometry solves **frame alignment and metric scale** (+24.4 pp, halving decisions), while Python solves **active visual perception and seam/shadow verification** (+6.7 pp, cutting `false_done` from 25 down to 8).

This also clarifies the evolution of code-augmented manipulation: earlier systems like Code as Policies [6] focused on open-loop script generation, while *Claude plays robotics* [5] systematically compared direct action prediction with programmatic interfaces. Our bare-API ablation highlights a particularly practical middle ground—using `python_exec` not to replace low-level control, but as an active computational perception and geometry verifier inside a frozen simulation step before committing each `OSC_POSE` segment.

Even so, Python tools are not an automatic win on every episode. Across our 90 paired tasks, `+Geometry + Python` introduces **2 regressions** relative to `+Geometry`, and **8 of its 9 remaining failures** still terminate in `false_done`.

This brings us back to the physical-verification wall identified in our [previous essay](https://yuchen-cao.github.io/writing/astra-robotics-en/):[2] code execution, camera geometry, and image enhancement push visual perception and spatial alignment close to the limit of what dual RGB views can offer, yet **low reprojection residuals still cannot prove physical support or insertion.** Closing the final 10% gap likely depends less on sharper pixel math and more on integrating contact/tactile feedback and reliable physical state verifiers directly into the loop.[2][4]
