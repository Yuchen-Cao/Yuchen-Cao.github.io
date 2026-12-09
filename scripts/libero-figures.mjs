/* Figures for the LIBERO-90 bare-API harness report.
   All numbers, coordinates, and tool traces match Astra 6.2 LIBERO 测试.pdf and verified decisions.json logs. */
import { reportIcon } from './report-icons.mjs';

const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function renderLiberoFigure(index, language = 'zh') {
  const isEnglish = language === 'en';
  const t = (en, zh) => (isEnglish ? en : zh);
  const imgRoot = '/assets/libero-harness-report/images/';

  function figure(n, title, body, caption) {
    return `<figure class="report-figure" id="figure-${n}" aria-labelledby="figure-${n}-title"><div class="rf-surface" lang="${isEnglish ? 'en' : 'zh-CN'}"><div class="rf-heading"><span class="rf-kicker">FIG. ${String(n).padStart(2, '0')}</span><h4 id="figure-${n}-title">${esc(title)}</h4></div>${body}</div><figcaption><strong>${t('Figure', '图')} ${n}.</strong> ${caption}</figcaption></figure>`;
  }

  function tabs(id, items, defaultIndex = 0) {
    return `<div class="rf-tabs" data-rf-tabs><div class="rf-controls" role="tablist" aria-label="Figure views" aria-orientation="horizontal">${items.map((item, i) => `<button type="button" id="${id}-tab-${i}" role="tab" data-rf-tab="${id}-${i}" aria-controls="${id}-${i}" aria-selected="${i === defaultIndex}" tabindex="${i === defaultIndex ? 0 : -1}">${esc(item.label)}</button>`).join('')}</div>${items.map((item, i) => `<div class="rf-panel" id="${id}-${i}" role="tabpanel" aria-labelledby="${id}-tab-${i}" tabindex="0" data-rf-panel><div class="rf-panel-title">${esc(item.label)}</div>${item.html}</div>`).join('')}</div>`;
  }

  function verticalChart(id, rows, series, opts = {}) {
    const unit = opts.unit ?? '%';
    const colors = opts.colors || series.map((_, i) => i);
    const label = opts.metric || (unit === '%' ? t('Percentage (%)', '百分比（%）') : '');
    return `<div class="rf-chart rc-vertical ${opts.className || ''}" id="${esc(id)}" data-rf-chart>
      <div class="rf-chart-toolbar"><div class="rf-legend">${series.map((name, i) => `<span><i class="rf-swatch rf-c${colors[i]}"></i>${esc(name)}</span>`).join('')}</div></div>
      ${label ? `<div class="rc-v-unit">${esc(label)}</div>` : ''}
      <div class="rc-v-grid" style="--rc-columns:${opts.columns || Math.min(rows.length, 4)}">
        ${rows.map((row) => `<div class="rc-v-row" data-rf-row>
          <div class="rc-v-plot"><div class="rc-v-ticks" aria-hidden="true"><span>100</span><span>50</span><span>0</span></div><div class="rc-v-bars" style="--rc-series:${series.length}">
            ${row.values.map((value, si) => {
              const display = row.displays?.[si] ?? (value == null ? '—' : `${value}${unit}`);
              const description = `${row.label} · ${series[si]}: ${display}${row.details?.[si] ? ` · ${row.details[si]}` : ''}`;
              return `<div class="rc-v-bar-wrap rf-c${colors[si]}" style="--rc-height:${value == null ? 0 : value}%"><div class="rc-v-bar" tabindex="0" role="img" aria-label="${esc(description)}" data-rf-value="${esc(description)}"><span class="rc-v-fill"></span></div><span class="rc-v-value" aria-hidden="true">${esc(display)}</span></div>`;
            }).join('')}
          </div></div>
          <div class="rc-v-label"><strong>${esc(row.label)}</strong>${row.sub ? `<small>${esc(row.sub)}</small>` : ''}</div>
        </div>`).join('')}
      </div><output class="rf-detail" data-rf-detail aria-live="polite">${esc(opts.detail || '')}</output>
    </div>`;
  }

  function horizChart(id, rows, series, opts = {}) {
    return `<div class="rf-chart" id="${esc(id)}" data-rf-chart>
      <div class="rf-chart-toolbar"><div class="rf-legend">${series.map((s, i) => `<span><i class="rf-swatch rf-c${opts.colors?.[i] ?? i}"></i>${esc(s)}</span>`).join('')}</div></div>
      <div class="rf-chart-rows">${rows.map(row => `<div class="rf-chart-row" data-rf-row><div class="rf-row-label">${esc(row.label)}${row.sub ? `<small>${esc(row.sub)}</small>` : ''}</div><div class="rf-bars">${row.values.map((pct, si) => `<div class="rf-bar-line"><span class="rf-series-label">${esc(series[si])}</span><div class="rf-track"><div class="rf-bar rf-c${opts.colors?.[si] ?? si}" style="--rf-value:${pct}%" tabindex="0" aria-label="${esc(`${row.label}; ${series[si]}: ${row.displays[si]}${row.details?.[si] ? `; ${row.details[si]}` : ''}`)}" data-rf-value="${esc(`${row.label} · ${series[si]}: ${row.displays[si]}${row.details?.[si] ? ` · ${row.details[si]}` : ''}`)}"><span class="rf-bar-fill"></span></div></div><span class="rf-value">${esc(row.displays[si])}</span></div>`).join('')}</div></div>`).join('')}</div>
      <div class="rf-chart-axis" aria-hidden="true"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>${esc(t('100% of row max', '每项最大值 100%'))}</span></div>
      <output class="rf-detail" data-rf-detail aria-live="polite">${esc(opts.detail || '')}</output>
    </div>`;
  }

  function zoomCard(id, filename, title, badgeText, badgeTone, caption) {
    const src = `${imgRoot}${filename}`;
    const dialogId = `lh-dialog-${id}`;
    return `<div class="lh-zoom-item">
      <div class="lh-zoom-head"><strong>${esc(title)}</strong>${badgeText ? `<span class="lh-badge lh-badge-${badgeTone}">${esc(badgeText)}</span>` : ''}</div>
      <button class="figure-zoom" type="button" data-figure-zoom data-lightbox-target="${dialogId}" aria-label="${esc(t(`Enlarge ${title}`, `放大查看 ${title}`))}"><img src="${src}" loading="lazy" alt="${esc(title)}"></button>
      <p class="lh-zoom-cap">${esc(caption)}</p>
      <dialog class="figure-lightbox" id="${dialogId}" aria-label="${esc(title)}"><button type="button" data-figure-close aria-label="${esc(t('Close enlarged image', '关闭放大图'))}">${t('Close ×', '关闭 ×')}</button><img src="${src}" alt="${esc(title)}"><p class="lh-zoom-cap">${esc(title)} — ${esc(caption)}</p></dialog>
    </div>`;
  }

  function figure1() {
    const node = (kind, label, detail, tone = '') => `<div class="rc-node ${tone ? `rc-tone-${tone}` : ''}">${reportIcon(kind)}<div><strong>${esc(label)}</strong>${detail ? `<small>${esc(detail)}</small>` : ''}</div></div>`;
    const arrow = (label = '') => `<div class="rc-arrow" aria-hidden="true"><span>↓</span>${label ? `<small>${esc(label)}</small>` : ''}</div>`;
    const body = `<div class="rc-icl-grid">
      <section class="rc-icl-column">
        <header class="rc-column-heading"><span class="rc-step">01</span><h5>${esc(t('Astranomy inside Codex (RoboLab)', 'Astranomy · Codex 持久化架构（RoboLab）'))}</h5><p>${esc(t('Persistent coding harness already surrounds the model', '自带持久化编码与历史管理上下文'))}</p></header>
        ${node('eye', t('3 views (384×216) + RoboLab state', '3 视角图像（384×216）+ 机器人状态'), t('Full text history + decision-time images', '完整历史规划、动作记录与图像上下文'), 'blue')}
        ${arrow()}
        ${node('brain', t('GPT-6 Astra inside Codex', 'Codex 会话内的 GPT-6 Astra'), t('86.0% (tools off) → 88.0% (tools on) · 30.9M tok/ep', '无工具 86.0% → 开工具 88.0% · 单条均值 30.9M token'), 'green')}
        ${arrow('19.7 calls/ep')}
        ${node('code', t('Optional Python & geometry tools', '可选 Python 与几何工具'), t('Marginal +2.0 pp gain (+3 / 150 episodes)', '30 题子集仅 +2.0 个百分点（129/150 → 132/150）'))}
      </section>
      <section class="rc-icl-column">
        <header class="rc-column-heading"><span class="rc-step">02</span><h5>${esc(t('Our Stripped Bare-API Harness (LIBERO-90)', '剥离 Codex 后的裸 API 对照架构（LIBERO-90）'))}</h5><p>${esc(t('Pure multimodal API loop isolating each layer', '仅保留结构化请求与采集器，逐层消融变量'))}</p></header>
        ${node('eye', t('2 views (256×256) + state7 + bounded prev/curr RGB', '双视角 256×256 + state7 + 上一轮与当前帧'), t('Strict text.format robot_decision JSON schema', '严格 JSON schema：thinking + move_to / done / give_up'), 'blue')}
        ${arrow()}
        ${node('brain', t('Arm 1 → Arm 2 → Arm 3 (n = 90 each)', '三组对照：默认 API → +几何 → +几何+Python'), t('58.9% → 83.3% (+24.4 pp) → 90.0% (+6.7 pp)', '成功率：58.9% → 83.3% → 90.0%（92k tok/ep）'), 'green')}
        ${arrow('4.87 calls/ep')}
        ${node('code', t('python_exec (Arm 3 only)', 'python_exec 沙箱（仅第三组开启）'), t('Up to 3 tool rounds / decision · frozen simulation step', '单决策最多 3 轮 · 仿真步冻结，仅加工图像与三角测量'))}
      </section>
    </div>
    <div class="lh-loop-box"><strong>${esc(t('Frozen-step tool loop:', '同一步内循环机制：'))}</strong> ${esc(t('python_exec → stdout / error / show_image() feeds back into the next API turn at the exact same simulation step without moving the arm; once the final move_to target arrives, the 20 Hz OSC_POSE controller interpolates and returns fresh observations.', '调用 python_exec 返回 stdout 与加工图时，仿真步完全冻结、机械臂不动；模型可连续放大、提亮、做三角测量并复核重投影误差，直到提交 move_to 才由 20 Hz OSC_POSE 控制器插值执行。'))}</div>`;
    return figure(1, t('From Codex-wrapped policy to a stripped bare-API ablation', '实验架构对照：为什么需要剥离 Codex？'), body, t('Comparison between Astranomy’s Codex-based Agentic Policy (15 Hz RoboLab) and our stripped bare-API harness on LIBERO-90 (20 Hz Franka Panda, n=90 per arm). Removing the coding-agent wrapper cleanly isolates what calibrated geometry and Python tools actually contribute.', '对比 Astranomy 在 Codex 中运行的 Agentic Policy（RoboLab 15 Hz）与本文剥离 Codex 后的裸 API 实验（LIBERO-90 20 Hz，每组 n=90）。剥离外层 coding harness 后，标定几何与 Python 工具的真实贡献才不再被混在一起。'));
  }

  function figure2() {
    const tab1 = verticalChart('lh-sr-chart', [
      { label: t('Baseline API', '默认 API'), sub: '53 / 90', values: [58.9], displays: ['58.9%'], details: ['25 false_done · 5 step_limit · 7 give_up'] },
      { label: t('+Geometry', '加几何'), sub: '75 / 90', values: [83.3], displays: ['83.3%'], details: ['13 false_done · 2 step_limit · 0 give_up'] },
      { label: t('+Geometry + Python', '加几何与 Python'), sub: '81 / 90', values: [90.0], displays: ['90.0%'], details: ['8 false_done · 0 step_limit · 1 give_up'] },
    ], [t('Success rate (%)', '任务成功率（%）')], { columns: 3, colors: [2], detail: t('Hover or focus bars to inspect failure modes per arm (n = 90 tasks, LIBERO-90 init_state=10).', '悬停或聚焦柱体查看各组失败分布（n = 90 题，LIBERO-90 init_state=10）。') })
    + `<div class="lh-paired-strip">
      <div class="lh-paired-card"><span>${esc(t('BASELINE → +GEOMETRY', '默认 API → 加几何'))}</span><strong>+24.4 pp</strong><small>${esc(t('24 recovered · 2 regressed · net +22 tasks', '24 题失败转成功 · 2 题回退 · 净增 +22 题'))}</small></div>
      <div class="lh-paired-card"><span>${esc(t('+GEOMETRY → +PYTHON', '加几何 → +几何+Python'))}</span><strong>+6.7 pp</strong><small>${esc(t('8 recovered · 2 regressed · net +6 tasks', '8 题失败转成功 · 2 题回退 · 净增 +6 题'))}</small></div>
      <div class="lh-paired-card"><span>${esc(t('BASELINE → +GEO+PYTHON', '默认 API → 加几何+Python'))}</span><strong>+31.1 pp</strong><small>${esc(t('28 recovered · 0 regressed · net +28 tasks', '28 题失败转成功 · 0 题回退 · 净增 +28 题'))}</small></div>
    </div>`;

    const tab2 = verticalChart('lh-term-chart', [
      { label: 'success', sub: '53 / 75 / 81', values: [58.9, 83.3, 90.0], displays: ['53', '75', '81'], details: ['58.9% (53/90)', '83.3% (75/90)', '90.0% (81/90)'] },
      { label: 'false_done', sub: '25 / 13 / 8', values: [27.8, 14.4, 8.9], displays: ['25', '13', '8'], details: ['27.8% (25/90)', '14.4% (13/90)', '8.9% (8/90)'] },
      { label: 'step_limit', sub: '5 / 2 / 0', values: [5.6, 2.2, 0], displays: ['5', '2', '0'], details: ['5.6% (5/90)', '2.2% (2/90)', '0.0% (0/90)'] },
      { label: 'give_up', sub: '7 / 0 / 1', values: [7.8, 0, 1.1], displays: ['7', '0', '1'], details: ['7.8% (7/90)', '0.0% (0/90)', '1.1% (1/90)'] },
    ], [t('Baseline API', '默认 API'), t('+Geometry', '加几何'), t('+Geometry + Python', '加几何与 Python')], { columns: 4, colors: [3, 1, 2], metric: t('Share of 90 tasks (%) · count shown above bar', '占 90 题比例（%）· 柱顶为实际题数'), detail: t('false_done drops by 68% from Baseline (25) to +Geometry + Python (8).', '误报完成（false_done）从默认组的 25 题降至几何+Python 组的 8 题。') });

    const tab3 = horizChart('lh-eff-chart', [
      { label: t('Avg action decisions', '平均动作决策数'), sub: t('Lower = fewer moves', '越低越果断'), values: [100, 52.2, 43.5], displays: ['21.39', '11.17', '9.31'], details: ['-47.8% with geometry', '-56.5% with geometry+Python'] },
      { label: t('Avg API requests', '平均 API 请求数'), sub: t('Includes tool turns', '含工具多轮请求'), values: [100, 52.2, 66.3], displays: ['21.39', '11.17', '14.18'], details: ['0 tool calls', '0 tool calls', '4.87 Python calls/ep'] },
      { label: t('Avg control steps', '平均控制步数 (20 Hz)'), sub: t('Budget = 900 steps', '总预算 900 步'), values: [100, 64.1, 57.2], displays: ['471.2', '302.2', '269.6'], details: ['~23.6s sim motion', '~15.1s sim motion', '~13.5s sim motion'] },
      { label: t('Avg total tokens', '平均总 Token'), sub: t('Prompt + reasoning + tools', '含上下文与工具图'), values: [100, 51.2, 73.9], displays: ['124.5k', '63.8k', '92.0k'], details: ['124,543 tokens', '63,789 tokens', '91,985 tokens'] },
      { label: t('Avg API wait (s)', '平均 API 等待（秒）'), sub: t('Wall-clock inference', '推理等待耗时'), values: [100, 60.4, 53.9], displays: ['281.2s', '169.8s', '151.7s'], details: ['Most waiting from 21.4 turns', 'Halved via fewer decisions', 'Fastest despite 14.2 requests'] },
      { label: t('Avg trajectory time (s)', '平均轨迹总耗时（秒）'), sub: t('API + simulation + save', 'API + 仿真 + 落盘'), values: [100, 62.6, 55.9], displays: ['411.3s', '257.5s', '230.1s'], details: ['Baseline slowest overall', '-37.4% vs Baseline', '-44.1% vs Baseline (fastest)'] },
    ], [t('Baseline API', '默认 API'), t('+Geometry', '加几何'), t('+Geometry + Python', '加几何与 Python')], { colors: [3, 1, 2], detail: t('Adding calibrated geometry and Python does not add overhead: it cuts wall time by 44% and tokens by 26% vs Baseline.', '加入几何与 Python 并没有“变慢变贵”：相比默认 API，平均轨迹耗时反而下降 44.1%，Token 消耗降低 26.1%。') });

    return figure(2, t('LIBERO-90 ablation results (n = 90 per arm)', 'LIBERO-90 总体评测与配对消融（每组 n = 90）'), tabs('lh-overall', [
      { label: t('Success rate & paired gains', '成功率与配对净增'), html: tab1 },
      { label: t('Terminal outcomes', '环境终态分布'), html: tab2 },
      { label: t('Efficiency & latency', '步数、Token 与耗时'), html: tab3 },
    ]), t('Results across all 90 LIBERO-90 tasks (init_state=10, GPT-6.2 Astra high reasoning, 20 Hz Franka Panda). Geometry and Python simultaneously raise success rate (+31.1 pp) and cut trajectory wall time from 411.3 s to 230.1 s.', 'LIBERO-90 全量 90 题评测结果（init_state=10，GPT-6.2 Astra reasoning_effort=high，20 Hz 控制）。几何与 Python 不仅将成功率从 58.9% 推高至 90.0%，还将单条轨迹平均总耗时从 411.3 秒压低至 230.1 秒。'));
  }

  function figure3() {
    const baseText = isEnglish
      ? `Closed-loop control of a LIBERO Franka Panda arm via dual-view 256×256 RGB (external agentview + wrist robot0_eye_in_hand) and proprioception.

State & Action Contract (20 Hz):
- state7 = [x, y, z, roll, pitch, yaw, gripper] in meters and extrinsic xyz Euler radians (world frame, z up).
- Observation gripper: continuous measured closure in [0, 1].
- Action gripper: persistent binary command (0 = keep open, 1 = keep closed); never flip to 0 just because fingers are occluded.
- Output strict JSON schema:
  {"thinking": "...", "decision": "move_to" | "done" | "give_up", "waypoints": [{"step": int, "state7": [...]}]}
- Each move_to requests 8–40 future steps at 20 Hz; controller interpolates SE(3) pose and returns actual state7 + position/rotation error.`
      : `闭环控制 LIBERO Franka Panda 机械臂（双视角 256×256 RGB：外部 agentview + 腕部 robot0_eye_in_hand；20 Hz）。

状态与动作约定：
- state7 = [x, y, z, roll, pitch, yaw, gripper]（世界坐标系米制，z 向上；固定轴 xyz 外旋欧拉角弧度）。
- 观测 gripper 为实测闭合度 [0, 1]；动作 gripper 为持续开合命令（0 全开 / 1 全闭），搬运时须保持 1。
- 严格结构化输出（robot_decision JSON schema）：
  {"thinking": "1–3 句公开决策说明", "decision": "move_to | done | give_up", "waypoints": [{"step": 绝对未来步数, "state7": [...]}]}
- 单段请求未来 8–40 步（最多执行 40 步）；下轮返回实测 actual_state7、位置/旋转误差，以及当前帧与上次决策前帧（共 4 张 RGB）。`;

    const geoText = isEnglish
      ? `Added on top of Baseline API (no object ground truth, depth maps, or contact flags):

1. Static & FK Geometry JSON (per current & previous observation_step):
   - tool_axis_world (local +Z), jaw_axis_world (local +Y)
   - finger_pad_centers_world_m, pad_half_sizes_m, pad_center_separation_m
   - pad_midpoint_offset_in_state7_hand_frame_m  (e.g. [0, -1.7e-6, -0.0036] m)
   - cameras.{agentview, robot0_eye_in_hand}: image_size_wh, K_pixels (fx=309.02 / 166.81), camera_origin_world_m, camera_to_world_R_opengl
   - eef_projection_px & eef_pixel_shift_for_world_plus_1cm_xyz
     e.g., Task 16 step 0 (agentview): +1 cm Y ≈ [+3.22, 0] px, +1 cm Z ≈ [-0.04, -2.96] px

2. OpenGL Coordinate Convention & Triangulation Warning:
   - Camera frame: +X right, +Y up, -Z forward; pixels u right, v down.
   - Wrist camera extrinsics move with the hand; always pair history images with their matching observation_step extrinsics.`
      : `在默认 API 基础上追加（零物体真值坐标、零深度图、零接触真值）：

1. 逐帧标定几何 JSON（对应 current 与 previous 观测步，由静态安装标定 + 关节编码器 FK 算得）：
   - tool_axis_world（手部局部 +Z）、jaw_axis_world（局部 +Y）
   - 两指垫中心 finger_pad_centers_world_m、半尺寸与中心间距
   - 指垫中点相对 state7 控制点偏移 pad_midpoint_offset_in_state7_hand_frame_m（如 [0, -1.7e-6, -0.0036] m）
   - 两相机内参 K_pixels（256×256 下外部 fx≈309.02，腕部 fx≈166.81）与 OpenGL 世界系外参 C, R
   - eef_projection_px 及局部像素尺度 eef_pixel_shift_for_world_plus_1cm_xyz：
     例如任务 16 初始帧外部相机中，+1 cm Y ≈ [+3.22, 0] px，+1 cm Z ≈ [-0.04, -2.96] px

2. 显式解释提示：
   - OpenGL 相机 +X 右、+Y 上、-Z 朝前；像素 u 右、v 下。
   - 腕部相机随手运动，解释历史帧必须配对同一步外参；单像素无法定深度，双视角三角测量需核对重投影误差。`;

    const pyText = isEnglish
      ? `Added on top of +Geometry (same robot action schema & step budget):

<python_exec sandbox>
- Preloaded modules only: np, scipy, PIL.Image, Rotation, math, json (note: PIL.ImageEnhance is NOT exposed, variables persist within the episode).
- Helper functions:
  - camera_ray(camera, uv) -> (origin_world_m, unit_ray_dir)
  - project(camera, point_world_m) -> [u, v]
  - triangulate(cam_a, uv_a, cam_b, uv_b) -> {point_world_m, positive_depths, ray_angle_degrees, ray_separation_m, reprojection_errors_px, caution}
  - show_image(pil_img) -> attaches up to 2 processed images (max side 1024 px) into the next model turn
- Budget & Isolation:
  - Max 3 tool rounds per decision, 80 tool calls per episode, 10s timeout per call.
  - Read-only access to current & observations; cannot advance simulation, control robot, or touch network/filesystem.`
      : `在“加几何”基础上再追加（机器人动作 JSON 与步数预算完全一致）：

<python_exec 计算与感知工具>
- 预置环境：np, scipy, Image (PIL.Image), Rotation, math, json（任务内变量持久复用；不开放任意包导入，如 PIL.ImageEnhance 会报 ImportError）。
- 几何辅助函数：
  - camera_ray(camera, uv) → 世界系起点与单位射线方向
  - project(camera, point_world_m) → 重投影像素 [u, v]
  - triangulate(cam_a, uv_a, cam_b, uv_b) → 返回三维交点、正深度检查、射线夹角、最近距离 ray_separation_m 与两视角重投影误差
  - show_image(pil_img) → 每次最多回传 2 张加工图（最长边 ≤1024 px）进入后续模型上下文
- 预算与隔离：
  - 每个动作决策最多 3 轮工具调用，整条轨迹最多 80 次，单次超时 10 秒。
  - 工具不推进仿真、不直接移动机器人，也无网络或宿主隐藏状态权限。`;

    return figure(3, t('Three-arm interface & tool contract inspector', '三组实验接口与工具契约对照'), tabs('lh-prompts', [
      { label: t('Arm 1 · Baseline API', '第一组 · 默认 API'), html: `<pre class="rf-prompt-code" tabindex="0">${esc(baseText)}</pre>` },
      { label: t('Arm 2 · +Geometry', '第二组 · 加几何'), html: `<pre class="rf-prompt-code" tabindex="0">${esc(geoText)}</pre>` },
      { label: t('Arm 3 · +Geometry + Python', '第三组 · 加几何与 Python'), html: `<pre class="rf-prompt-code" tabindex="0">${esc(pyText)}</pre>` },
    ]), t('Exact control contract tested across the three bare-API arms. Geometry adds calibrated camera/gripper kinematics computed purely from joint encoders; Python adds an isolated numpy/PIL sandbox that freezes simulation time.', '三组裸 API 实验的精确契约对照。“加几何”只提供由静态标定与关节编码器 FK 算得的机器人/相机自身几何，不含任何物体真值；“加几何与 Python”则在冻结仿真步内提供数值计算与图像加工回传。'));
  }

  function figure4() {
    const tab1 = `<div class="lh-strip lh-strip-3">
      ${zoomCard('t16-base', 'task16_baseline_final.png', t('Baseline API · Step 622', '默认 API · 步 622'), 'FALSE DONE', 'fail', t('25 dec · 131.9k tok · 581.4s. Front bowl slides tilted onto rim after blind visual retries.', '25 步决策 · 131.9k tok · 581.4s。仅凭像素对齐试探，前碗最终斜挂在中碗边缘即误报完成。'))}
      ${zoomCard('t16-geo', 'task16_geometry_final.png', t('+Geometry · Step 228', '加几何 · 步 228'), 'SUCCESS', 'ok', t('8 dec · 37.5k tok · 185.9s. Uses eef_pixel_shift + calibrated frame to stack cleanly.', '8 步决策 · 37.5k tok · 185.9s。直接用几何像素尺度和坐标换算对齐腕沿，一次叠稳。'))}
      ${zoomCard('t16-code', 'task16_code_final.png', t('+Geometry + Python · Step 200', '加几何与 Python · 步 200'), 'SUCCESS', 'ok', t('7 dec (10 API, 3 Py) · 52.5k tok · 178.0s. Computes both bowl coordinates upfront at D00.', '7 步决策（10 API / 3 Py）· 52.5k tok · 178.0s。D00 用 ray-plane + triangulate 算出两碗坐标。'))}
    </div>
    <div class="lh-loop-box"><strong>${esc(t('Metric grounding on Task 16 (D00–D01):', 'Task 16 实测几何定位（D00–D01）：'))}</strong> ${esc(t('ray-plane intersection at z = 0.953 m gives front bowl center [0.1225, 0.1746, 0.953] m and middle bowl [-0.0556, 0.2038, 0.953] m; D01 refines the front rim with triangulate() to ray_separation = 1.18 mm and reprojection errors 0.23 / 0.47 px, cutting control steps from 622 to 200.', '在 D00 通过 z=0.953 m 射线求交直接算出前碗 [0.1225, 0.1746, 0.953] m、中碗 [-0.0556, 0.2038, 0.953] m；D01 用新腕部图复核，射线距仅 1.18 mm、重投影误差 0.23 / 0.47 px，总控制步数从 622 降至 200。'))}</div>`;

    const tab2 = `<div class="lh-tri-steps">
      <div class="lh-tri-step"><span>STEP 000 · D00</span><strong>${esc(t('3× zoom + triangulate', '腕图放大 + 双视角三角测量'))}</strong><code>[-0.1070, 0.1761, 0.9190] m</code><small>${esc(t('ray_sep = 1.13 mm · reproj = 0.17 / 0.31 px · ray angle 56.4°', '射线最近距离 1.13 mm · 重投影误差 0.17 / 0.31 px · 夹角 56.4°'))}</small></div>
      <div class="lh-tri-step"><span>STEP 000 → 032</span><strong>${esc(t('Approach + feedback check', '先到上方 + 实测误差回传'))}</strong><code>pos_err = 23.2 mm</code><small>${esc(t('Command [-0.107, 0.176, 0.998] reaches [-0.1180, 0.1610, 1.0118]; harness reports 23.2 mm tracking offset.', '指令 [-0.107, 0.176, 0.998] 实际落到 [-0.1180, 0.1610, 1.0118]，反馈提示仍有 23.2 mm 偏差。'))}</small></div>
      <div class="lh-tri-step"><span>STEP 032 · D01</span><strong>${esc(t('Re-triangulate from new wrist', '用新腕部视图二次标定'))}</strong><code>[-0.1076, 0.1781, 0.9186] m</code><small>${esc(t('Fresh wrist frame [112, 161] gives ray_sep = 2.70 mm; descends directly to z = 0.899 m.', '结合新腕部像素 [112, 161] 复算，仅偏移 2 mm，随即精准下降至 z = 0.899 m。'))}</small></div>
      <div class="lh-tri-step"><span>STEP 058 → 092</span><strong>${esc(t('Grasp + lift verification', '夹紧 + 试抬验证'))}</strong><code>grip = 0.51 · err = 7.9 mm</code><small>${esc(t('Closes cleanly around rear butter box at D02, then runs 4 cm vertical lift check at D03.', 'D02 闭爪稳夹后排黄油（实测闭合度 0.51），D03 试抬 4 cm 确认随动无滑脱。'))}</small></div>
    </div>
    <div class="lh-loop-box"><strong>${esc(t('Why closed-loop metric estimation beats one-shot regression:', '为什么“闭环几何反馈”比单步回归稳得多？'))}</strong> ${esc(t('When OSC_POSE stops short of a long move (23.2 mm residual at step 32), a bare visual policy without geometry guesses pixel deltas blindly; with encoder FK + triangulation, Astra detects the residual in world meters and converges to 0.4 mm consistency within one extra step.', '当长位移在 32 步内尚未走完（残余 23.2 mm）时，默认组只能靠感觉猜像素微调；而有标定几何后，Astra 能在世界系直接对齐目标点与实测误差，仅一轮就收敛到亚厘米级。'))}</div>`;

    return figure(4, t('Calibrated geometry as a metric compass', '标定几何如何修正位移与抓取精度'), tabs('lh-geo-evidence', [
      { label: t('Task 16 · Visual outcomes & coordinates', 'Task 16 · 终态对比与坐标收敛'), html: tab1 },
      { label: t('Task 03 · Closed-loop re-triangulation', 'Task 03 · 闭环重三角测量收敛'), html: tab2 },
    ]), t('Click any image to inspect full-resolution frames. Geometry gives Astra a calibrated world metric before contact and a closed-loop error ruler after each segment.', '点击图片可放大检查细节。标定几何不仅提供物理尺度，还让每一段插值执行后的实际位置偏差可以直接反馈到下一轮世界坐标修正中。'));
  }

  function figure5() {
    const tab1 = `<div class="lh-strip lh-strip-2">
      ${zoomCard('t03-wrist-raw', 'task03_d00_wrist_raw.png', t('Raw 256×256 wrist frame (step 0)', '原始 256×256 腕部视角（step 0）'), 'INPUT', 'warn', t('At 256×256 resolution, the two red Farm Fresh Butter cartons and dark chocolate pudding box sit tightly clustered in the upper-left corner.', '256×256 原图下，左上角两盒红黄黄油与深色布丁盒紧挨在一起，边缘纹理压缩严重。'))}
      ${zoomCard('t03-wrist-zoom', 'task03_d00_wrist_zoom.png', t('3× crop (0,0,180,150) → 540×450', 'Python 3× 放大裁剪 → 540×450'), 'PYTHON D00', 'ok', t('show_image() magnifies the top-left ROI 3×, cleanly separating the back butter target from the adjacent pudding box before triangulation.', '调用 show_image() 局部放大 3 倍后，两盒黄油与布丁包装标签清晰可辨，再据此选点做双视角三角测量。'))}
    </div>`;

    const tab2 = `<div class="lh-strip lh-strip-3">
      ${zoomCard('t03-geo-final', 'task03_geometry_final.png', t('+Geometry · Step 483', '加几何 · 步 483'), 'FALSE DONE', 'fail', t('Stalls twice at y ≈ -0.115 m; from the uncropped 256×256 view the top drawer looks flush with the cabinet and triggers a false_done.', '两次沿 -Y 推至 y ≈ -0.115 m 受阻，256×256 原图中误以为抽屉前板已齐平，提前报错完成。'))}
      ${zoomCard('t03-seam-crop', 'task03_d12_seam_crop.png', t('5× seam crop (15,95,110,201) → 475×530', 'Python 5× 缝隙放大 → 475×530'), 'PYTHON D12', 'ok', t('At step 334, a 5× crop reveals the top handle still protrudes past the lower handle and the orange butter box peeks through the gap.', '步 334 放大 5 倍后，清晰看见上层把手仍比下层突出，且缝隙里露出一条橙色黄油盒，模型拒绝报 done。'))}
      ${zoomCard('t03-code-final', 'task03_code_final.png', t('+Geometry + Python · Step 397', '加几何与 Python · 步 397'), 'SUCCESS', 'ok', t('After seeing the seam, Astra backs out, flips wrist roll (3.13 → 2.05 → 2.19 rad) to push from the front face, and closes flush.', '确认未关紧后先退开改向（roll 3.13 → 2.05 → 2.19 rad），改从把手正面避开柜顶推平，步 397 通过。'))}
    </div>`;

    const tab3 = `<p class="lh-section-sub">${esc(t('A. Active illumination & crop inside the dark cabinet (step 105 & step 141)', 'A. 暗处柜体内层板主动提亮与裁剪（step 105 与 step 141）'))}</p>
    <div class="lh-strip lh-strip-3">
      ${zoomCard('t40-raw', 'task40_d04_raw.png', t('Raw 256×256 agentview (step 105)', '原始 256×256 外部图（step 105）'), 'INPUT', 'warn', t('Under dark cabinet shadow, the interior shelf boundary is nearly indistinguishable from the dark sidewall in 256×256 RGB.', '柜体内侧处于阴影中，256×256 原图下几乎看不清层板与侧壁的纵深落点。'))}
      ${zoomCard('t40-bright4x', 'task40_d04_bright4x.png', t('4× NumPy gain crop (D04)', 'NumPy ×4 提亮裁剪（D04）'), 'PYTHON D04', 'ok', t('After PIL.ImageEnhance raises ImportError, Astra falls back to np.minimum(im*4, 255) and crops (0,74,85,215) to expose the shelf.', '尝试 ImageEnhance 报 ImportError 后，模型立刻改用 np.minimum(im*4, 255) 提亮并裁剪出层板结构。'))}
      ${zoomCard('t40-gamma', 'task40_d05_gamma044.png', t('Gamma 0.44 crop (D05)', 'Gamma 0.44 校正裁剪（D05）'), 'PYTHON D05', 'ok', t('Next step switches to smooth power-law gamma (im/255)**0.44 to avoid highlight clipping while aligning pan height with project().', '下一轮进一步改用平滑幂律拉伸 (im/255)**0.44 避免过曝，并用 project() 对齐层板高度。'))}
    </div>
    <p class="lh-section-sub">${esc(t('B. Final states across the three arms on Task 40', 'B. Task 40 三组实验最终画面对比'))}</p>
    <div class="lh-strip lh-strip-3">
      ${zoomCard('t40-base-final', 'task40_baseline_final.png', t('Baseline API · Step 394', '默认 API · 步 394'), 'FALSE DONE', 'fail', t('Slides the frying pan onto the lower tabletop underneath the shelf and falsely declares done.', '直接把锅塞进了层板下方的桌面底格，随后误报完成。'))}
      ${zoomCard('t40-geo-final', 'task40_geometry_final.png', t('+Geometry · Step 603', '加几何 · 步 603'), 'FALSE DONE', 'fail', t('Over-lifts to z ≈ 1.18 m and sets the pan on the top roof of the cabinet instead of the interior shelf.', '高度估计偏高（z ≈ 1.18 m），把锅放在了柜子最顶面上。'))}
      ${zoomCard('t40-code-final', 'task40_code_final.png', t('+Geometry + Python · Step 175', '加几何与 Python · 步 175'), 'SUCCESS', 'ok', t('Enters the interior middle shelf cleanly at z ≈ 1.07 m in just 6 decisions (175 steps, 196.8s).', '仅用 6 次决策（175 步 / 196.8s）准确停在柜内层板中层并成功通过检查。'))}
    </div>`;

    return figure(5, t('Python as active computational perception: zoom, seam checks, and brightening', 'Python 工具的主动视觉感知：放大、验缝与提亮'), tabs('lh-py-vision', [
      { label: t('Task 03 · 3× wrist zoom', 'Task 03 · 腕部 3× 放大'), html: tab1 },
      { label: t('Task 03 · 5× seam verification', 'Task 03 · 5× 验缝防误报'), html: tab2 },
      { label: t('Task 40 · Dark shelf brightening', 'Task 40 · 暗部提亮与三组终态'), html: tab3 },
    ]), t('Real tool outputs returned by show_image() during evaluation (click to enlarge). Unlike Astranomy’s passive post-processing view, under a 256×256 bare API, Python acts as active computational perception—revealing occlusions, faint drawer seams, and shadowed shelf geometry.', '评测期间由 show_image() 实际回传给模型的加工图像（点击可放大）。在 256×256 裸 API 条件下，Python 起到了类似编码计算摄影的“主动感知”作用——看清拥挤物标、暴露未关严缝隙、并在阴影里拉出层板边界。'));
  }

  function figure6() {
    const t16 = `# Task 16 · Decision 00 (step 0) — Compute both bowl coordinates upfront
cams = current['geometry']['cameras']
a = cams['agentview']; w = cams['robot0_eye_in_hand']
print(triangulate(a, [135, 125], w, [104, 125]))
print(triangulate(a, [194, 148], w, [4, 62]))

def atz(cam, uv, z):
    C, d = camera_ray(cam, uv)
    return C + d * (z - C[2]) / d[2]

for uv in [[193, 193], [193, 148]]:
    print(atz(a, uv, .953))
# stdout -> front bowl [0.12250936, 0.17460097, 0.953]
#        -> middle bowl [-0.05561365, 0.20375014, 0.953]

# Task 16 · Decision 01 (step 40) — Refine front bowl rim using moved wrist camera
w = current['geometry']['cameras']['robot0_eye_in_hand']
print(triangulate(a, [193, 193], w, [139, 124]))
# stdout -> point_world_m: [0.12080, 0.17578, 0.95060],
#           ray_separation_m: 0.00118 (1.18 mm), reproj: [0.226, 0.470] px`;

    const t03 = `# Task 03 · Decision 00 (step 0) — 3x wrist crop + triangulation of rear butter
cams = current['geometry']['cameras']
print(triangulate(cams['agentview'], [181, 145], cams['robot0_eye_in_hand'], [47, 90]))
show_image(Image.open(current['images']['robot0_eye_in_hand']).crop((0, 0, 180, 150)).resize((540, 450)))
# stdout -> point_world_m: [-0.10700, 0.17614, 0.91895],
#           ray_separation_m: 0.00113 (1.13 mm), reproj: [0.171, 0.311] px

# Task 03 · Decision 01 (step 32) — Closed-loop re-triangulation after 23.2 mm residual
print(triangulate(cams['agentview'], [181, 145], cams['robot0_eye_in_hand'], [112, 161]))
# stdout -> point_world_m: [-0.10757, 0.17814, 0.91861], ray_separation_m: 0.00270 m

# Task 03 · Decision 12 (step 334) — 5x drawer seam crop exposes unclosed drawer
show_image(Image.open(current['images']['agentview']).crop((15, 95, 110, 201)).resize((475, 530)))
# ${t('Model observes protruding handle & visible butter box -> aborts false_done, flips wrist roll (3.13 -> 2.05 rad)', '模型看见突出把手与橙色黄油边沿 -> 拒绝报 done，外退并翻转手腕（roll 3.13 -> 2.05 rad）从正面推平')}`;

    const t40 = `# Task 40 · Decision 04 (step 105, tool_0) — Sandbox error recovery
from PIL import ImageEnhance
im = Image.open(current['images']['agentview'])
show_image(ImageEnhance.Brightness(im.crop((0, 74, 85, 215)).resize((255, 423))).enhance(3))
# error -> ImportError: cannot import name 'ImageEnhance' from 'PIL'

# Task 40 · Decision 04 (step 105, tool_1 & tool_2) — Self-heal with NumPy 4x gain + height projection
im = Image.open(current['images']['agentview'])
show_image(Image.fromarray(np.minimum(np.array(im).astype(float)*4, 255).astype('uint8')).crop((0, 74, 85, 215)).resize((255, 423)))
a = current['geometry']['cameras']['agentview']
for uv in [[60, 212], [75, 135], [48, 161], [69, 80], [56, 180]]:
    print(uv, atz(a, uv, .905))
for z in [.905, .945, .985, 1.025, 1.065, 1.105]:
    print(z, project(a, [.149, -.185, z]))

# Task 40 · Decision 05 (step 141, tool_0 & tool_1) — Smooth gamma 0.44 + vertical X-plane ray cut
im = Image.open(current['images']['agentview'])
show_image(Image.fromarray(np.uint8(255 * (np.array(im) / 255.) ** .44)).crop((0, 65, 85, 215)).resize((340, 600)))
for uv in [[105, 140], [105, 145], [55, 182], [220, 185]]:
    o, d = camera_ray(a, uv)
    print(uv, o + d * ((-.01 if uv[0] != 55 else .149) - o[0]) / d[0])
# stdout -> [105, 140] [-0.01, -0.06604, 1.02613] | [55, 182] [0.149, -0.18016, 1.02752]`;

    return figure(6, t('Verbatim Python tool calls executed inside the bare-API loop', '模型在裸 API 中实际编写并执行的 Python 代码实录'), tabs('lh-code-traces', [
      { label: 'Task 16 · Ray-plane + Triangulate', html: `<pre class="rf-prompt-code" lang="en" tabindex="0">${esc(t16)}</pre>` },
      { label: 'Task 03 · Zoom + Re-triangulate + Seam', html: `<pre class="rf-prompt-code" lang="en" tabindex="0">${esc(t03)}</pre>` },
      { label: 'Task 40 · Error recovery + 4×/Gamma + Project', html: `<pre class="rf-prompt-code" lang="en" tabindex="0">${esc(t40)}</pre>` },
    ]), t('Unedited tool calls and stdout excerpts from decisions.json logs. Notice how Astra handles ImportError mid-turn in Task 40, defines reusable helper functions (atz) persisted across turns, and combines ray-plane intersections with project() reprojection checks.', '来自各任务 decisions.json 的原始工具调用与输出节选。可以看到模型在 Task 40 遇到 ImportError 后当场改写 NumPy 线性提亮与 gamma 校正，并能定义可跨步复用的 atz() 函数、结合 project() 与水平面/竖直面射线求交来对齐三维高度。'));
  }

  switch (Number(index)) {
    case 1: return figure1();
    case 2: return figure2();
    case 3: return figure3();
    case 4: return figure4();
    case 5: return figure5();
    case 6: return figure6();
    default: throw new Error(`Unknown LIBERO harness figure ${index}`);
  }
}
