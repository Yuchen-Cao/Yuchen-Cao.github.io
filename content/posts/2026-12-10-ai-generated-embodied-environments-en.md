---
title: From Topological Mazes to Executable Worlds: Reshaping Embodied Environments with Code
date: 2026-12-10
lang: en
translationKey: ai-generated-embodied-environments
reportId: embodied-envs
description: Tracing a year-long shift in embodied environment design—from topological text worlds for long-horizon LLM navigation, to wish-driven multi-floor Infinigen blueprints and Argon Real2Sim, to pure-code 3D worlds sparked by Fable 5.2, and the remaining barrier of heuristic physics simulators.
tags: Embodied Intelligence, Agentic Systems
layout: report
draft: false
---

:::takeaways

**Environments heavily dependent on real-world asset collection are the real bottleneck to scaling embodied training.** Code-driven RUA harnesses are rapidly expanding from tabletop manipulation into complex indoor navigation and loco-manipulation, yet simulation remains costly to scale as long as scenes stay tied to manual modeling, scanned assets, and heavy offline baking.

**Early in 2026, before visual capabilities caught up, using text models’ long-horizon agentic memory to explore topological worlds highlighted frontier models’ edge in long-horizon interaction—excelling at exploration–exploitation trade-offs under progressive skill disclosure and self-state maintenance during blind search.** Across our closed-loop Museum and Supermarket (`E0–E3`) evaluations and RL runs, those two habits cleanly separated top models from weaker ones and enabled an 8B on-device model to rival or surpass much larger zero-shot APIs.

**In the second half of the year, building logically sound, reasonably realistic simulation environments became largely a matter of “making a wish.”** Asking Gemini 4 Neon for a multi-floor Infinigen blueprint with automated topology and humanoid traversability audits—or using Gemini 4 Argon to turn robot teleop video, egocentric human footage, or a rough pen sketch into calibrated MuJoCo twins—dramatically slashed manual engineering, even though the backend still leans on Blender/Infinigen baking and pre-existing meshes.

**Fable 5.2’s ability to build multimodal worlds via autoregressive code is a generational blow from code-first foundation labs to old-guard diffusion purists still clinging to pixel-based world and video models.** A 1.4 MB single-file 3D port FPS, a 96 KB 180 FPS underwater demo, and open models like Unlimited-SVG and Qwen-SVG pack geometry, shaders, motion, text, and audio waveforms into compact executable code—reviving classic demoscene compression with crisp semantic controllability.

**With visuals and structure converging toward code, physics fidelity is the next wall.** The RoboDojo audit shows how human-engineered shortcuts in MuJoCo and Isaac Sim silently break friction, inertia, and energy conservation. While no AI has replaced general-purpose rigid-body contact engines from scratch yet, code-as-world pipelines, Real2Sim tactile verification, and evolutionary code discovery point straight toward AI-authored physics kernels.
:::

## Overview — Why Environments Remain the Hardest Layer to Scale

In my [previous essay](https://yuchen-cao.github.io/writing/astra-libero-harness-en/), I examined how calibrated geometry and Python computation inside a bare-API harness reshape **RUA (Robot-Use Agent)** performance on tabletop manipulation [6][7]. Over the past few months, that RUA paradigm has been sweeping across manipulation stacks—frameworks like OpenRUA and MobileRUA connect terminal-native coding agents directly to ROS 2 and mobile manipulators [8][9]. In my own experiments on complex indoor navigation paired with loco-manipulation, applying similar code-driven control logic also works surprisingly well.

This essay, however, is not about how code improves policy execution. I want to turn the lens onto something more foundational and far harder to scale: **the embodied interaction environments themselves.**

For years, building embodied simulators has meant paying a heavy asset tax: scanning real rooms, maintaining giant 3D furniture repositories, or hand-coding layout constraints inside Blender and Omniverse. Real-world scene capture is expensive to scale, and hand-crafted procedural rules break constantly. Looking back across 2026—from building bare-text mazes in January to watching pure-code 3D worlds take off this winter—the story of environment generation splits cleanly into four distinct stages.

## 1 Early 2026: Topological Text Environments & The Asset Wall

### 1.1 Bypassing Contact and Photorealism to Test Long-Horizon Memory

At the beginning of 2026, my goal was straightforward: put LLMs into large, multi-room scenes to solve long-horizon Navigation + Pick-and-Place (loco-manipulation paired with multi-floor wayfinding), taking advantage of their long-context reasoning history.

At that moment, tackling contact-rich physics and photorealistic rendering simultaneously would have stalled every experiment—when an agent failed, you could barely tell whether it misread a texture, missed a grasp by two centimeters, or simply lost track of its plan fifty steps ago. So we started from pure text and built a topological abstraction instead.

Drawing inspiration from interactive text benchmarks like **ScienceWorld** [2], we built two closed-loop service robotics domains—**Museum Tour** and **Supermarket Shopping**—structured across four progressive embodiment levels (`E0–E3`, plus a Level 4 prototype wired to MarketGen visual scenes), shown in Figure 1. This benchmark suite later became a core training and evaluation backbone in our **Athena-Brain** technical report [1].

:::figure 1

From an environment-design standpoint, this verifiable pure-text setup directly follows the logic of Agentic RL—using cheap, high-throughput, programmatically checkable closed-loop worlds to supply clean supervision for long-horizon planning and state tracking [1]. More intriguingly, the long-horizon interaction skills acquired via Agentic RL (GRPO) inside our custom Museum and Supermarket topologies did not stay confined in-domain: they transferred zero-shot to the unseen **ALFWorld** benchmark, lifting success from **11.94%** to **36.57%**.

### 1.2 How the Topological Museum Environment Separates Early-2026 LLMs

Across our 150-environment Museum evaluation suite, 500-environment trajectory rollouts, and SFT experiments, different models showed sharply distinct behaviors (Figure 2). Every instance could be run in either `discover` mode (fetching a floorplan at the lobby kiosk) or `no_map` mode (blind exploration), and tools were exposed behind a **progressive skill disclosure** wrapper—models saw only `list_skills` and `check_skill` upfront, and had to decide when to read a tool's documentation.

:::figure 2

Walking through those text trajectories frame by frame reveals sharp differences in both temperament and underlying capability across models:

1. **Wildly different appetites for progressive disclosure and exploration:** `Qwen3-Max` behaved like an aggressive blind guesser—skipping `check_skill` altogether, hallucinating arguments like `move_to["spaceship model"]` instead of compass directions or doorway labels, and then stubbornly repeating failed `read_signpost` calls without updating its beliefs. `DeepSeek-V3.2` sat at the opposite extreme: methodically reading every tool card and signpost at every stop, hitting **88.2%** in `discover` mode over 500 environments, yet truncating more often (**26.0%**) when forced to wander large `no_map` graphs. Only frontier models like `GPT-5` and `Gemini 3 Pro` hit the adaptive sweet spot—inspecting unfamiliar skills (like `finish_tour`) on demand, then skipping redundant checks once confident.
2. **Maintaining an explicit sense of embodiment and self-state:** Deeper than tool syntax was whether a model recognized it possessed a persistent physical state inside the history. In `no_map` runs, weaker models routinely forgot where they stood or violated spatial symmetry—stepping south once and then stepping north once, expecting to land north of their starting room rather than back at the origin. By contrast, `GPT-5` spontaneously maintained an internal cognitive map across turns, chaining multi-room paths in a single thought without re-checking signposts (Figure 3).

:::figure 3

### 1.3 MANSION and the Pain of Hand-Engineered Multi-Floor Visuals

Alongside text topology, we also explored stepping into richer multi-floor 3D simulation, notably **MANSION** [3] (CVPR 2026), a framework for generating building-scale multi-story scenes and the accompanying MansionWorld dataset.

In real engineering practice, reality proved far harsher. Beyond extreme dependence on curated 3D object libraries, encoding what makes a multi-story building *architecturally plausible* proved exhausting: even with hand-designed spatial constraints—forbidding overlapping furniture, enforcing corridor connectivity, and aligning stairwells across floors—generated floorplans still felt stitched together, frequently breaking real-world spatial logic before you even got to rendering realism.

## 2 Mid–Late 2026: Wish-Driven Blueprints & Real2Sim — Still Heavy on Assets

### 2.1 Making a Wish with Gemini Neon: Automated Audits & the Infinigen Museum

The workflow flipped in the second half of 2026 once frontier coding and spatial-reasoning models matured. Today, when I want a complex multi-floor environment, I no longer hand-write layout heuristics or stairwell alignment checks—I essentially make a wish to **Gemini 4 Neon**, and the model writes both the **Multi-Floor Infinigen Blueprint** and a complete **Topology & Traversability Audit** (Figure 4).

Given a single high-level specification (`staggered_3f_labyrinth`), Neon synthesized 3 stories (`45 rooms`, `61 portals`, `720.0 m²` total / `518.13 m²` walkable), two vertically staggered stair shafts with `0.00 mm` alignment error (`0.16 m` rise × `0.28 m` tread × `1.28 m` width, `2.66 m` headroom), computed full graph cyclomatic complexity (`β₁ = 19`), max geodesic (`80.34 m`), max tortuosity (`τ = 17.459`), and wayfinding entropy (`16.81 bits`), and verified every doorway (`min 1.14 m`) against a G1 humanoid traversability gate.

:::figure 4

Encouraged by that clean blueprint audit, I used Neon to build a full 3D visual museum inside **Infinigen Indoors** [4] (Figure 5). From the two-story marble atrium and lobby directory kiosk with its green interactive button, to individual galleries lined with glass vitrines, classical busts, terracotta vessels, paintings, and wall plaques, both visual realism and multi-room spatial logic jumped an entire tier over earlier procedural baselines.

:::figure 5

Even so, there is no getting around its structural bottleneck: **it still depends on Infinigen baking heavy geometric assets.** Neon automates the blueprint and spatial audit in minutes, yet turning fluted columns, sculptures, glass cases, and lighting into runnable simulation scenes still grinds through Blender's procedural mesh generation and offline texture baking.

### 2.2 Google DeepMind’s October Gemini 4 Argon Report: Real2Sim Wish-Making

At the ecosystem level, Google DeepMind’s October 2026 **Gemini 4 Argon for Robotics** report [5] showed just how far model-driven Real2Sim "wish-making" has come across manipulation (Figure 6):

- **Robot view to simulation:** Given synchronized real teleoperation video across head and wrist cameras plus tactile logs, Argon reconstructs a calibrated MuJoCo twin that aligns both multi-view pixels and Sharpa fingertip tactile forces (under strict no-sim-cheating constraints).
- **Human view to simulation:** From an egocentric human RGB video, Argon identifies task objects, replaces crude bounding boxes with compound convex-decomposed meshes so concave bowls and wooden trays accept interior placements physically, and retargets human hand trajectories onto a 76-DoF bimanual humanoid at 500 Hz in MuJoCo + Blender Cycles.
- **Sketch to simulation:** Snap a rough pen-on-paper stick figure (`Apollo 2`, `throw something at boxes`, 3-2-1 pyramid), and Argon compiles a GPU-accelerated `mujoco_warp` scene, synthesizes a 50 Hz whole-body balanced throw with ankle-hip CoM compensation, verifies 6/6 target knockdown (`< 3 cm` pelvis drift), and exports a raytraced Cycles render.

:::figure 6

Elsewhere in the same post, Argon turns a single overhead tabletop RGB photo into a calibrated MuJoCo scene to collect 4,500+ randomized episodes, boosting real-world VLA success from 56% to 75% (and cutting completion time from 35 s to 24 s). Both in tabletop manipulation (via RUA) and in my own indoor navigation + loco-manipulation tests, code-guided policies are clearly working well.

Yet returning to our main theme: **every environment discussed up to this point still rests on pre-existing assets**—whether procedural Blender/Infinigen libraries or Real2Sim reconstructions tethered to real-world videos and object geometry. As long as scenes require heavy external meshes and textures, environment scale stays bound to asset creation.

## 3 Environments as Pure Code: Autoregression, Demoscene, and Unified Code Modalities

### 3.1 Standing with Code and Autoregression

For the past several years, "AI-generated visual environments" largely meant either **diffusion video world models** (denoising pixel frames) or **3D asset generators** (producing meshes and UV textures). Advocates of diffusion-based world models routinely argued that autoregressive discrete-token models were structurally incapable of unified multimodal visual generation.

Having entered this field from LLM coding, my engineering instinct naturally favors autoregression and code—and makes me viscerally uneasy with the lack of controllability in diffusion models. **Ilya Sutskever**’s August 2023 lecture at UC Berkeley’s Simons Institute [10] offered a far more authoritative intuition and backing for the autoregressive view: **unsupervised learning and next-token prediction are fundamentally compression.** Under Kolmogorov complexity, predicting better means finding a shorter program that captures the shared regularities generating the data.

If you accept that the essence of intelligence is compression, a direct corollary follows: **compressing a 3D world into frame-by-frame pixel latents is a remarkably inefficient form of compression**, whereas writing the governing geometry, lighting equations, materials, and acoustic laws directly as **executable code** gets much closer to true Kolmogorov compression.

### 3.2 Fable 5.2 on AI Arcade: Demoscene Craftsmanship Reborn

What turned that theoretical intuition into undeniable public proof was **Claude Fable 5.2** on **AI Arcade** [11].

Look at the 3D worlds in Figure 7—*Saltline* (1.4 MB single-file HTML), *Qingyun Sect: Sword Flight* (2.2 MB single-file HTML), and *Evensong*—or the **96 KB** underwater showcase *Abyssal Garden* running at 180 FPS in a browser [12]. People's first reaction is disbelief: how can a single self-contained HTML file measured in kilobytes or a single megabyte, with **zero external models, textures, or audio clips**, deliver lighting, wetness, and visual atmosphere close to a modern 3D game?

:::figure 7

Inspect the source code and the mystery disappears: **everything is synthesized on load by code.** Seasoned graphics programmers immediately recognized classic **demoscene** craftsmanship—the lost art of fitting 3D worlds into 4 KB or 64 KB executables—rediscovered autonomously by an autoregressive coding model:

- **Audio via waveform superposition:** Instead of bundling hundreds of megabytes of recorded WAVs, the code drives the Web Audio API with layered trigonometric oscillators, frequency modulation, and filtered noise to synthesize rain, footsteps, and gunfire in real time.
- **Materials via procedural noise & shaders:** Container rust, rain-slick asphalt reflections, puddle roughness, and weathered stone are never fetched from PNG texture packs; they emerge from compact procedural noise loops and fragment shaders.
- **Geometry via parametric math & vertex shaders:** From container ribs and rifle rails to mountain spires and billowing robes animated in the vertex shader, tiny mathematical primitives replace massive static mesh buffers.

Seeing Fable 5.2 pull this off made one thing clear: it turned out we had dramatically underestimated how much of the visual and acoustic world fits cleanly inside code.

### 3.3 The Industry Converges on Pure-Code Multimodal Generation

Once that barrier cracked, major labs moved fast to generalize code beyond WebGL games into general multimodal representations:

- On December 1, 2026, Baidu’s ERNIE Multimodal Team released **Unlimited-SVG** [13]: using compressed visual tokens and just **~0.5B activated MoE parameters**, it projects dense `2048 × 2048` images—including small text, fine lines, and occlusion order—into 10K+ tokens of layered, editable SVG code. Notably, the authors explicitly highlight embodied intelligence as a downstream payoff, because SVG forces explicit representation of part-whole structure and foreground/background occlusion (such as a handle on a drawer).
- Days later on December 9, 2026, Alibaba’s **Qwen Team** introduced **Qwen-SVG** [14], unifying vision, motion, text, and sound in a single pure-code format: `<path>` and `<linearGradient>` for `CodeImage`, `<animateTransform>` / CSS keyframes for `CodeVideo`, glyphs and stroke paths for `CodeLanguage`, and Qwen-SVG’s CodeAudio encoding windowed frequency coefficients in XML.

Compact, controllable, semantically editable, and orders of magnitude smaller than latent pixel tensors—one cannot help wondering what pure-diffusion world-model teams make of this shift. At today’s pace, **photorealistic, controllable visual generation for embodied environments looks firmly on track to be solved through code.**

## 4 The Physics Frontier: From RoboDojo’s Cracks to AI-Written Simulators?

### 4.1 The Unresolved Problem of Simulating Physics

Look closely beneath **MuJoCo** or **Isaac Sim**, and their solvers still rely heavily on **human-engineered heuristics** distilled from classical rigid-body mechanics: soft contact penetration springs, linearized Coulomb friction cones, unmodeled joint compliance, and numerical stabilization shortcuts to keep multi-step rollouts from exploding.

When those heuristics or parameter bindings slip, a simulator silently turns into a visual illusion. In November 2026, Bo Peng, Wenhao Chai, and Zhifei Li published a surgical audit of **RoboDojo** (54 bimanual tasks built on Isaac Sim) [15] that exposed a surprisingly foolish collection of Sim2Real gaps rooted in physics-engine design (Figure 8):

:::figure 8

Tracing one physical quantity from the real world to the benchmark leaderboard revealed breakages at every link: written friction of `10,000` arrived after engine initialization, leaving **every object in every task running at default `0.5`**; a `3.5×` heavier T-block spun identically to the light one because mass was updated after inertia caching; toy cubes carried the density of osmium (`22,400 kg/m³`) and wrists bent `573°` (`1.6` full turns, tainting half the released demos); switching on a stabilization shortcut caused a pushed bottle to slide *further* at finer `1 ms` steps (`37 mm`) than `4 ms` steps (`28 mm`), while a dropped steel bottle bounced `+14 cm` *higher* than where it was released; and hovering a mallet over a xylophone without touching a bar scored 100%.

### 4.2 Surely AI-Written Physics Simulators Will Beat Hand-Stacked Heuristics?

If AI can now write multi-floor architectural logic, WebGL shaders, and synthesized audio from scratch, a natural thought follows: **will AI eventually write next-generation physics simulators that outperform human heuristics?**

Checking the literature as of December 2026, people are indeed already trying this—though the frontier foundation labs have stayed quiet, and most of what is out there still looks like toy academic research:

1. **Agents writing and auditing physics simulations in code is already real:** Over the past few months, multiple "Code-as-World" frameworks have moved well beyond visual-only scenes. **ChronoAgentic** [16] pairs planning, coding, visual-analysis, and deterministic physics-check agents to compile prompts into executable PyChrono programs (hitting **82.5%** physical + semantic correctness on PhyWorldBench vs. **52.5%** for the best text-to-video model). Likewise, **Code as Worlds** [17], **Code2Worlds-2** [18], and **Text2Sim** [19] wrap MuJoCo MJCF and Genesis inside simulator-in-the-loop refiner harnesses that inspect penetration depth, collision pairs, contact stability, and joint limits until the dynamics execute physically.
2. **Automated discovery of solver rules and physical kernels is starting to emerge:** Inside numerical science, DeepMind’s evolutionary coding agent **AlphaEvolve** [20] has already discovered faster matrix algorithms and improved scientific force-field models, while LLM-driven frameworks are beginning to synthesize physics-constrained constitutive material equations directly from experimental stress-strain data. Simultaneously, **MuJoCo Warp**, **NVIDIA Warp / Newton**, and **Genesis** are refactoring rigid-body contact and differentiable physics kernels out of opaque C++ monoliths into readable Python/GPU modules.
3. **What has not happened yet:** To date, **no AI has autonomously written a general-purpose multi-body contact and friction engine from scratch that replaces MuJoCo, PhysX, or Newton** across arbitrary robotic benchmarks. Today’s coding agents still write scene harnesses and physical specifications on top of human-authored LCP/convex contact solvers.

Even so, the trajectory is hard to miss. Once contact kernels become modular, differentiable code—and once Real2Sim loops like Argon can anchor simulation rollouts directly against synchronized multi-camera video and real fingertip tactile forces—AI will no longer be limited to tweaking parameters inside someone else’s engine. Using code synthesis and evolutionary verification to iteratively rewrite contact, friction, and compliance modules themselves looks less like speculation and much more like the next frontier of embodied simulation.

From a pure-text museum topology built in early 2026 to bypass contact headaches, to Gemini Neon auditing 3-story Infinigen mazes, to Claude Fable 5.2 conjuring rainy container ports out of 1.4 MB of pure HTML—the lesson across the year feels consistent. The scalable path to embodied worlds is neither endless asset scanning nor pixel-hallucinating video models, but **treating environments as compressed, inspectable, and executable code.**
