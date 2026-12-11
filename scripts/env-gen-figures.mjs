/* Figures for the AI-generated embodied environments essay.
   All benchmark numbers match Athena-Brain (arXiv:2607.18985), Museum rollout logs,
   Gemini 4 Argon for Robotics, AI Arcade (Fable 5.2), and the RoboDojo simulator audit. */

const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function renderEnvGenFigure(index, language = 'zh') {
  const isEnglish = language === 'en';
  const t = (en, zh) => (isEnglish ? en : zh);
  const imgRoot = '/assets/embodied-envs-report/images/';

  function figure(n, title, body, caption) {
    return `<figure class="report-figure" id="figure-${n}" aria-labelledby="figure-${n}-title"><div class="rf-surface" lang="${isEnglish ? 'en' : 'zh-CN'}"><div class="rf-heading"><span class="rf-kicker">FIG. ${String(n).padStart(2, '0')}</span><h4 id="figure-${n}-title">${esc(title)}</h4></div>${body}</div><figcaption><strong>${t('Figure', '图')} ${n}.</strong> ${caption}</figcaption></figure>`;
  }

  function tabs(id, items, defaultIndex = 0) {
    return `<div class="rf-tabs" data-rf-tabs><div class="rf-controls" role="tablist" aria-label="${esc(t('Figure views', '图表视图'))}" aria-orientation="horizontal">${items.map((item, i) => `<button type="button" id="${id}-tab-${i}" role="tab" data-rf-tab="${id}-${i}" aria-controls="${id}-${i}" aria-selected="${i === defaultIndex}" tabindex="${i === defaultIndex ? 0 : -1}">${esc(item.label)}</button>`).join('')}</div>${items.map((item, i) => `<div class="rf-panel" id="${id}-${i}" role="tabpanel" aria-labelledby="${id}-tab-${i}" tabindex="0" data-rf-panel><div class="rf-panel-title">${esc(item.label)}</div>${item.html}</div>`).join('')}</div>`;
  }

  function verticalChart(id, rows, series, opts = {}) {
    const unit = opts.unit ?? '%';
    const colors = opts.colors || series.map((_, i) => i);
    const label = opts.metric || (unit === '%' ? t('Success rate (%)', '成功率（%）') : '');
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
      <div class="rf-chart-axis" aria-hidden="true"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>
      <output class="rf-detail" data-rf-detail aria-live="polite">${esc(opts.detail || '')}</output>
    </div>`;
  }

  function zoomCard(id, filename, title, badgeText, badgeTone, caption, extraClass = '') {
    const src = `${imgRoot}${filename}`;
    const dialogId = `ee-dialog-${id}`;
    return `<div class="lh-zoom-item ${extraClass}">
      <div class="lh-zoom-head"><strong>${esc(title)}</strong>${badgeText ? `<span class="lh-badge lh-badge-${badgeTone}">${esc(badgeText)}</span>` : ''}</div>
      <button class="figure-zoom" type="button" data-figure-zoom data-lightbox-target="${dialogId}" aria-label="${esc(t(`Enlarge ${title}`, `放大查看 ${title}`))}"><img src="${src}" loading="lazy" alt="${esc(title)}"></button>
      <p class="lh-zoom-cap">${esc(caption)}</p>
      <dialog class="figure-lightbox" id="${dialogId}" aria-label="${esc(title)}"><button type="button" data-figure-close aria-label="${esc(t('Close enlarged image', '关闭放大图'))}">${t('Close ×', '关闭 ×')}</button><img src="${src}" alt="${esc(title)}"><p class="lh-zoom-cap">${esc(title)} — ${esc(caption)}</p></dialog>
    </div>`;
  }

  function figure1() {
    const tab1 = zoomCard(
      'mus-topo',
      'museum_topology_mus2135.png',
      t('Generated 3-Floor Museum Topology (mus_2135)', '自动生成的三层博物馆拓扑结构（mus_2135）'),
      'TEXT GRAPH',
      'ok',
      t('3 floors of procedurally generated themed galleries (Atrium, Geography, Literature, Robotics, Mythology) with controllable connectivity and hidden exhibit placement.', '自动生成的 3 层拓扑展馆图，按主题分布展厅、展品与跨层连通关系，可精确控制房间数与复杂度。'),
      'ee-hero-zoom'
    );

    const levels = [
      { k: 'LEVEL E0', title: t('High-level topology', '区域拓扑导航'), desc: t('Move between rooms or product zones in a single step; isolates planning, tool use, and target search.', '以展厅或商品区为单位一步跨区跳转，聚焦长程规划与工具使用。') },
      { k: 'LEVEL E1', title: t('Local topology & facing', '局部朝向探索'), desc: t('Observes only the faced corridor or wall side; must turn and update orientation before stepping forward.', '仅返回面朝方向或当前走廊两侧观测，需先转向再前进并维护朝向。') },
      { k: 'LEVEL E2', title: t('Continuous position', '连续米制位置'), desc: t('Moves by specified distances along N/S/E/W; observations provide metric distances to objects and walls.', '按东南西北指定米数移动，观测结果开始附带距离约束与可达性判断。') },
      { k: 'LEVEL E3', title: t('Egocentric view-cone', '第一人称视野锥'), desc: t('Turns to arbitrary headings and moves relative to body pose; text reports only objects inside the view cone with distance and angle.', '支持任意角度转向与相对机身前后左右移动，仅描述视野锥内的物体、距离与相对角度。') },
    ];
    const tab2 = `<div class="ee-level-grid">${levels.map(lv => `<div class="ee-card"><span class="ee-kicker">${lv.k}</span><strong>${esc(lv.title)}</strong><p>${esc(lv.desc)}</p></div>`).join('')}</div>
    <div class="lh-loop-box"><strong>${esc(t('Meta-tool protocol & Level 4 extension:', '渐进式披露协议与 Level 4 视觉原型：'))}</strong> ${esc(t('Agents start with only list_skills and check_skill, discovering movement, signpost, examine, and checkout tools on demand. Beyond text levels E0–E3 used in Athena-Brain, a Level 4 MarketGen prototype connects the same loop to rendered visual supermarket scenes.', '模型初始仅获知 list_skills 与 check_skill 两个元工具，需按需查阅移动、路牌、检查与打卡工具；在 E0–E3 文本级别之外，我们还预留了接入 MarketGen 视觉仿真的 Level 4 超市原型。'))}</div>`;

    return figure(
      1,
      t('Topological museum graph & progressive embodiment levels (E0–E3)', '文本交互环境设计：拓扑博物馆地图与 E0–E3 具身层级'),
      tabs('ee-topo-tabs', [
        { label: t('Museum topology · mus_2135', '博物馆拓扑图 · mus_2135'), html: tab1 },
        { label: t('Embodiment levels · E0–E3', '四级具身抽象 · E0–E3'), html: tab2 },
      ]),
      t('Text-based embodied environments decouple long-horizon navigation, partial observability, and self-state tracking from contact physics and photorealism. Adapted into Museum Tour and Supermarket Shopping in Athena-Brain [1].', '把长程导航、局部可观测性与状态维护从物理接触与视觉渲染中暂时剥离出来，构建可控可验证的文本交互环境；该设计随后也进入 Athena-Brain 技术报告的 Museum Tour 与 Supermarket Shopping 评测体系 [1]。')
    );
  }

  function figure2() {
    const tab1 = verticalChart('ee-athena-chart', [
      { label: 'GPT-5.5', sub: 'Zero-shot API', values: [80.0, 79.2, 79.6], displays: ['80.0', '79.2', '79.6'], details: ['Museum E0–E3: 97/78/90/55%', 'Supermarket E0–E3: 95/94/82/46%'] },
      { label: 'Gemini-3.1-Pro', sub: 'Zero-shot API', values: [67.8, 74.4, 71.1], displays: ['67.8', '74.4', '71.1'], details: ['Museum E0–E3: 95/54/84/38%', 'Supermarket E0–E3: 96/86/81/35%'] },
      { label: 'Athena-Brain-8B', sub: 'GRPO + Merge', values: [61.0, 56.0, 58.5], displays: ['61.0', '56.0', '58.5'], details: ['24.25 tok/step · Token Cost 0.41', 'Outperforms Qwen3.7-Max & DeepSeek-V4-Pro'] },
      { label: 'Qwen3.7-Max', sub: 'Zero-shot API', values: [52.3, 56.0, 54.1], displays: ['52.3', '56.0', '54.1'], details: ['Museum E0–E3: 60/60/61/28%', 'Supermarket E0–E3: 93/78/38/14%'] },
      { label: 'DeepSeek-V4-Pro', sub: 'Zero-shot API', values: [47.0, 59.6, 53.3], displays: ['47.0', '59.6', '53.3'], details: ['Museum E0–E3: 77/32/60/19%', 'Supermarket E0–E3: 95/76/53/14%'] },
      { label: 'Qwen3-Max', sub: 'Zero-shot API', values: [41.5, 45.0, 43.3], displays: ['41.5', '45.0', '43.3'], details: ['Museum E0–E3: 49/43/48/26%', 'Supermarket E0–E3: 89/59/22/10%'] },
      { label: 'Qwen3-8B-Think', sub: 'Base 8B', values: [19.3, 8.8, 14.0], displays: ['19.3', '8.8', '14.0'], details: ['515.38 tok/step · Token Cost 36.81', 'Fails at E2–E3 Supermarket (0%)'] },
      { label: 'Athena-SFT', sub: 'Before RL', values: [5.0, 9.0, 7.0], displays: ['5.0', '9.0', '7.0'], details: ['83.49 tok/step · Token Cost 11.96', 'SFT alone collapses on long loops'] },
    ], [t('Museum Avg (%)', '博物馆均值 (%)'), t('Supermarket Avg (%)', '超市均值 (%)'), t('Overall (%)', '总均分 (%)')], {
      columns: 4,
      colors: [0, 1, 2],
      className: 'rc-four-series',
      detail: t('Table 5 & Table 6 of Athena-Brain [1]: GRPO RL + Model Merge lifts the 8B model from 7.0% to 58.5% overall while cutting tokens/step to 24.25.', '数据来源 Athena-Brain Table 5/6 [1]：经过 GRPO 具身 RL 与模型融合后，8B 模型总成功率从 SFT 的 7.0% 跃升至 58.5%，单步输出压缩至 24.25 token。')
    }) + `<div class="lh-paired-strip">
      <div class="lh-paired-card"><span>${esc(t('EMBODIED GRPO RL GAIN', '具身 RL 净提升'))}</span><strong>+51.5 pp</strong><small>${esc(t('Athena-SFT 6.98% → Athena-Brain-8B 58.52% across E0–E3', '总均分从 SFT 6.98% 升至 58.52%，超越多款零样本旗舰闭源模型'))}</small></div>
      <div class="lh-paired-card"><span>${esc(t('TOKEN COST REDUCTION', '推理 Token 成本'))}</span><strong>36.81 → 0.41</strong><small>${esc(t('24.25 avg tokens/step vs 515.38 in Qwen3-8B-Thinking (-98.9%)', '单步均值 24.25 token，相对 Qwen3-8B-Thinking（515.38）下降 98.9%'))}</small></div>
      <div class="lh-paired-card"><span>${esc(t('OOD ALFWORLD TRANSFER', '未见 ALFWorld 零样本泛化'))}</span><strong>11.9% → 36.6%</strong><small>${esc(t('+24.6 pp gain without ALFWorld training data', '仅靠 Museum 与 Supermarket 交互训练，跨环境迁移提升 +24.6 个百分点'))}</small></div>
    </div>`;

    const tab2 = `<div class="ee-split">
      <div>${horizChart('ee-nomap-chart', [
        { label: 'DeepSeek-V3.2', sub: t('500 Museum envs × 8 eps', '500 个博物馆 × 8 轮采样'), values: [88.2, 68.5], displays: ['88.2%', '68.5%'], details: ['Discover (map): 88.2% SR', 'No-map: 68.5% SR (-19.8% drop; 26.0% truncated)'] },
        { label: 'Qwen3-Max', sub: t('500 Museum envs × 8 eps', '500 个博物馆 × 8 轮采样'), values: [62.1, 22.4], displays: ['62.1%', '22.4%'], details: ['Discover (map): 62.1% SR', 'No-map: 22.4% SR (-39.7% drop; 62.6% incomplete)'] },
      ], [t('Discover Mode (with map)', '有地图探索 (Discover)'), t('No-Map Mode (blind)', '无地图盲探 (No-Map)')], {
        colors: [0, 1],
        detail: t('Removing the lobby map exposes whether a model maintains internal spatial state or relies on blind guessing.', '去掉大厅地图后，是否能靠记忆维护内部地图与本体状态立刻拉开差距。')
      })}</div>
      <div>${zoomCard('gpt5-heat', 'gpt5_museum_heatmap.png', t('GPT-5 SR Across 150 Museum Envs', 'GPT-5 在 150 个测试环境上的成功率热力图'), '1–5 FLOORS', 'ok', t('15 configs (1, 2–3, 4–5 floors × 5–100 rooms). Difficulty scales primarily with room count in no-map mode.', '15 组配置（1/2–3/4–5 层 × 5–100 房间）。无地图模式下，房间数上升对长程记忆造成明显考验。'))}</div>
    </div>`;

    const regimes = [
      { cls: 'ee-fail', k: t('BLIND TRIAL-AND-ERROR', '激进瞎猜 · 噪声探索'), title: 'Qwen3-Max', items: [t('Calls tools without reading check_skill specs (e.g. move_to["spaceship model"]).', '跳过渐进式披露说明直接凭直觉传参（如直接 move_to 目标展品名）。'), t('Repeats identical failed read_signpost actions without updating beliefs.', '连续失败后不更新信念，在同一房间原地反复重试失败调用。'), t('Loses self-pose parity (fails to infer going south once needs two north steps to go north).', '缺乏本体状态维护：向南一步后不知道需要向北两步才能回到北侧。')] },
      { cls: '', k: t('ADAPTIVE TRADE-OFF', '自适应权衡 · 最优区'), title: 'GPT-5 / Gemini 3 Pro', items: [t('Selectively checks unfamiliar skills (e.g. inspects finish_tour only before ending).', '按需阅读工具说明：陌生或收尾工具才调 check_skill，不浪费步数。'), t('Maintains an internal cognitive map to plan multi-hop routes without re-reading signs.', '在上下文里主动维护内部认知地图，一次推理串起多步跨厅路线。'), t('Switches cleanly between exploration and direct exploitation under step budgets.', '能根据剩余步数预算动态切换探索与利用策略。')] },
      { cls: 'ee-warn', k: t('OVER-CONSERVATIVE', '保守按部就班 · 过度谨慎'), title: 'DeepSeek-V3.2', items: [t('Methodically reads every skill manual and signpost at each stop.', '几乎每轮都按部就班先读工具说明和路牌，极少跳过确认步骤。'), t('High reliability when map is available (88.2% in Discover mode).', '配合地图时路线极稳（Discover 模式达 88.2%），极少出现非法传参。'), t('Pays extra turn overhead and truncates more often on large no-map graphs.', '信息采集成本偏高，在大型无图迷宫中更容易耗尽步数或截断（26.0%）。')] },
    ];
    const tab3 = `<div class="ee-regime-grid">${regimes.map(r => `<div class="ee-card ${r.cls}"><span class="ee-kicker">${esc(r.k)}</span><strong>${esc(r.title)}</strong><ul>${r.items.map(it => `<li>${esc(it)}</li>`).join('')}</ul></div>`).join('')}</div>`;

    return figure(
      2,
      t('Text-environment performance & model differences in embodiment and tool disclosure', '文本交互评测结果与不同模型的行为分化'),
      tabs('ee-eval-tabs', [
        { label: t('Athena-Brain E0–E3 results', 'Athena-Brain E0–E3 与 RL 增益'), html: tab1 },
        { label: t('Discover vs. No-Map & GPT-5', '有图/无图分化与 GPT-5 热力图'), html: tab2 },
        { label: t('Exploration–exploitation regimes', '工具披露与本体状态维护差异'), html: tab3 },
      ]),
      t('Empirical results across Athena-Brain [1] and our 150-env / 500-env Museum exploration experiments. Even in pure text, models diverge sharply on progressive skill disclosure and maintaining an internal self-state.', '汇总 Athena-Brain [1] 与 Museum 150/500 环境实验的关键数据。即便只是纯文本拓扑交互，不同模型在“是否阅读渐进式披露说明”和“能否自发维护本体状态”上也暴露出巨大分化。')
    );
  }

  function figure3() {
    const svgLost = `<svg class="ee-state-svg" viewBox="0 0 360 278" role="img" aria-label="${esc(t('Self-state lost: stepping south once then north once returns to origin while model believes it reached north target', '自我状态丢失示意图：往南一步再往北一步仅回到起点，模型却误以为已抵达北侧展厅'))}">
      <defs>
        <marker id="ee-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="var(--ef-blue)"/></marker>
        <marker id="ee-arr-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="var(--ef-orange)"/></marker>
        <marker id="ee-arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="var(--ef-red)"/></marker>
      </defs>
      <line x1="148" y1="66" x2="148" y2="114" stroke="var(--rf-line)" stroke-width="2"/>
      <line x1="148" y1="162" x2="148" y2="210" stroke="var(--rf-line)" stroke-width="2"/>

      <rect x="90" y="18" width="116" height="48" rx="6" fill="var(--rf-paper)" stroke="var(--rf-muted)" stroke-width="1.3" stroke-dasharray="4 3"/>
      <text x="148" y="39" text-anchor="middle" font-size="11" font-weight="600" fill="var(--rf-ink)">${esc(t('North Room', '北侧目标厅'))}</text>
      <text x="148" y="55" text-anchor="middle" font-size="9.5" fill="var(--rf-muted)">${esc(t('Target (Unreached)', '目标厅（未抵达）'))}</text>

      <rect x="90" y="114" width="116" height="48" rx="6" fill="color-mix(in srgb, var(--ef-red) 12%, var(--rf-paper))" stroke="var(--ef-red)" stroke-width="1.7"/>
      <text x="148" y="135" text-anchor="middle" font-size="11" font-weight="650" fill="var(--rf-ink)">${esc(t('Origin Room', '中央出发厅'))}</text>
      <text x="148" y="151" text-anchor="middle" font-size="9.5" font-weight="650" fill="var(--ef-red)">${esc(t('Actual pose t = 2', 't=0 起点 / t=2 实际落点'))}</text>

      <rect x="90" y="210" width="116" height="48" rx="6" fill="var(--rf-soft)" stroke="var(--rf-line)" stroke-width="1.3"/>
      <text x="148" y="231" text-anchor="middle" font-size="11" font-weight="600" fill="var(--rf-ink)">${esc(t('South Room', '南侧展厅'))}</text>
      <text x="148" y="247" text-anchor="middle" font-size="9.5" fill="var(--rf-muted)">${esc(t('Reached at t = 1', '第 1 步抵达 (t = 1)'))}</text>

      <path d="M 90 148 C 62 164 62 208 90 224" fill="none" stroke="var(--ef-blue)" stroke-width="1.8" marker-end="url(#ee-arr-blue)"/>
      <text x="8" y="180" font-size="9.5" font-weight="650" fill="var(--ef-blue)">${esc(t('1) south', '① 向南 ×1'))}</text>
      <text x="8" y="194" font-size="8.5" fill="var(--rf-muted)">${esc(t('step t=1', '步 1 到达'))}</text>

      <path d="M 206 224 C 232 208 232 164 206 148" fill="none" stroke="var(--ef-orange)" stroke-width="1.8" marker-end="url(#ee-arr-orange)"/>
      <text x="238" y="182" font-size="9.5" font-weight="650" fill="var(--ef-orange)">${esc(t('2) north ×1', '② 向北 ×1'))}</text>
      <text x="238" y="196" font-size="8.5" fill="var(--rf-muted)">${esc(t('Back at origin!', '实际仅回到出发点'))}</text>

      <path d="M 206 128 C 234 108 234 68 206 48" fill="none" stroke="var(--ef-red)" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#ee-arr-red)"/>
      <rect x="236" y="54" width="116" height="46" rx="5" fill="color-mix(in srgb, var(--ef-red) 10%, var(--rf-paper))" stroke="var(--ef-red)" stroke-width="1.2"/>
      <text x="294" y="73" text-anchor="middle" font-size="9.5" font-weight="650" fill="var(--ef-red)">${esc(t('Thinks it’s North!', '误以为已跨到北厅'))}</text>
      <text x="294" y="89" text-anchor="middle" font-size="8.5" fill="var(--rf-muted)">${esc(t('Needs north ×2', '漏算一步：需向北 ×2'))}</text>
    </svg>`;

    const svgKept = `<svg class="ee-state-svg" viewBox="0 0 360 278" role="img" aria-label="${esc(t('Self-state maintained: agent tracks visited rooms in an internal cognitive map and chains multi-hop moves cleanly', '维护本体状态示意图：模型自觉在内部构建认知地图与自我坐标，一次推理串起多步回溯'))}">
      <defs>
        <marker id="ee-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="var(--ef-green)"/></marker>
      </defs>
      <line x1="90" y1="54" x2="90" y2="72" stroke="var(--rf-line)" stroke-width="2"/>
      <line x1="90" y1="106" x2="90" y2="126" stroke="var(--rf-line)" stroke-width="2"/>
      <line x1="90" y1="160" x2="90" y2="180" stroke="var(--rf-line)" stroke-width="2"/>
      <path d="M 90 216 L 90 248 L 114 248" fill="none" stroke="var(--ef-green)" stroke-width="1.6" stroke-dasharray="3 2"/>

      <rect x="14" y="12" width="152" height="42" rx="6" fill="color-mix(in srgb, var(--ef-green) 12%, var(--rf-paper))" stroke="var(--ef-green)" stroke-width="1.6"/>
      <text x="90" y="29" text-anchor="middle" font-size="10.5" font-weight="650" fill="var(--rf-ink)">${esc(t('Classical Fiction Hall', '古代笔记小说厅'))}</text>
      <text x="90" y="46" text-anchor="middle" font-size="8.5" font-weight="600" fill="var(--ef-green)">${esc(t('Current pose (t = k)', '当前位置 (t = k)'))}</text>

      <rect x="14" y="72" width="152" height="34" rx="6" fill="var(--rf-soft)" stroke="var(--rf-line)" stroke-width="1.2"/>
      <text x="90" y="93" text-anchor="middle" font-size="10" font-weight="550" fill="var(--rf-ink)">${esc(t('Victor Hugo Hall', '雨果展厅'))}</text>

      <rect x="14" y="126" width="152" height="34" rx="6" fill="var(--rf-soft)" stroke="var(--rf-line)" stroke-width="1.2"/>
      <text x="90" y="147" text-anchor="middle" font-size="10" font-weight="550" fill="var(--rf-ink)">${esc(t('Age of Discovery', '《大航海时代》厅'))}</text>

      <rect x="14" y="180" width="152" height="36" rx="6" fill="color-mix(in srgb, var(--ef-blue) 11%, var(--rf-paper))" stroke="var(--ef-blue)" stroke-width="1.4"/>
      <text x="90" y="202" text-anchor="middle" font-size="10" font-weight="650" fill="var(--rf-ink)">${esc(t('Industrial Rev. (Hub)', '《工业革命》（枢纽）'))}</text>

      <rect x="114" y="233" width="130" height="30" rx="5" fill="color-mix(in srgb, var(--ef-green) 8%, var(--rf-paper))" stroke="var(--ef-green)" stroke-width="1.2" stroke-dasharray="4 3"/>
      <text x="179" y="252" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--ef-green)">${esc(t('WWI Hall (Branch)', '一战展厅（目标分支）'))}</text>

      <path d="M 168 33 C 190 78 190 154 168 198" fill="none" stroke="var(--ef-green)" stroke-width="2" marker-end="url(#ee-arr-green)"/>

      <rect x="196" y="20" width="152" height="202" rx="7" fill="var(--rf-soft)" stroke="var(--rf-line)" stroke-width="1.2"/>
      <text x="206" y="39" font-size="8.5" font-weight="700" fill="var(--ef-green)">${esc(t('COGNITIVE MAP STATE', '内部认知地图 · 自我坐标'))}</text>
      <line x1="206" y1="47" x2="338" y2="47" stroke="var(--rf-line)" stroke-width="1"/>
      <text x="206" y="65" font-size="9" font-weight="600" fill="var(--rf-ink)">${esc(t('Pose: Fiction Hall', '当前: 古代笔记小说厅'))}</text>
      <text x="206" y="85" font-size="8.5" fill="var(--rf-muted)">${esc(t('Backtrack chain:', '已记录回溯序列:'))}</text>
      <text x="206" y="100" font-size="9" font-weight="650" fill="var(--ef-green)">${esc(t('Hugo → Discovery → Hub', '雨果 → 大航海 → 工业'))}</text>
      <text x="206" y="121" font-size="8.5" fill="var(--rf-muted)">${esc(t('Multi-step execution:', '多步规划执行:'))}</text>
      <text x="206" y="136" font-size="9" font-weight="650" fill="var(--ef-green)">${esc(t('south ×3 (no re-read)', '一次推理串行 south ×3'))}</text>
      <text x="206" y="157" font-size="8.5" fill="var(--rf-muted)">${esc(t('Information policy:', '工具策略:'))}</text>
      <text x="206" y="172" font-size="8.5" fill="var(--rf-ink)">${esc(t('Skip known signposts', '跳过已知展厅路牌'))}</text>
      <rect x="206" y="184" width="132" height="28" rx="4" fill="color-mix(in srgb, var(--ef-green) 12%, var(--rf-paper))" stroke="var(--ef-green)" stroke-width="1"/>
      <text x="272" y="202" text-anchor="middle" font-size="8.5" font-weight="650" fill="var(--ef-green)">${esc(t('Zero wasted steps', '无冗余试错 · 直达分支'))}</text>
    </svg>`;

    const body = `<div class="ee-state-compare">
      <div class="ee-state-panel ee-fail">
        <div class="ee-state-head"><strong>${esc(t('A · Self-State Lost (e.g. Qwen3-Max)', 'A · 理解不了自身状态（如 Qwen3-Max）'))}</strong><span class="lh-badge lh-badge-fail">${esc(t('STATE LOST', '状态丢失'))}</span></div>
        ${svgLost}
        <p class="ee-state-note">${esc(t('Without tracking its own coordinate across turns, stepping south once and north once only returns to the origin—not the room north of it.', '历史窗口里没有把“当前位置”当成动态状态持续更新，结果忘记出发点居中，误以为南一北一就能跨到北厅。'))}</p>
      </div>
      <div class="ee-state-panel ee-ok">
        <div class="ee-state-head"><strong>${esc(t('B · Self-State Maintained (e.g. GPT-5)', 'B · 自发维护本体状态（如 GPT-5）'))}</strong><span class="lh-badge lh-badge-ok">${esc(t('MAP MAINTAINED', '维护内部地图'))}</span></div>
        ${svgKept}
        <p class="ee-state-note">${esc(t('Maintains an internal spatial graph from prior observations, chaining multi-hop backtracks to the hub and skipping redundant signpost checks.', '将历史观测主动编织成拓扑认知地图，清楚知道退回枢纽需要连走几步，并在已知路径上直接跳过多余路牌确认。'))}</p>
      </div>
    </div>`;

    return figure(
      3,
      t('Self-state tracking contrast: losing spatial parity vs. maintaining an internal cognitive map', '本体状态维护对比：空间位置错乱 vs. 内部认知地图多步推理'),
      body,
      t('Schematic comparison from `no_map` Museum trajectories: weaker models lose track of relative position across opposing steps, whereas frontier models track self-pose and chain multi-room plans directly.', '基于 `no_map` 盲探轨迹整理的状态维护对比图：左侧模型无法维持相对坐标对称性导致在起点原地打转；右侧模型自觉维护拓扑地图与自身坐标，直接规划跨展厅回溯路线。')
    );
  }

  function figure4() {
    const body = `${zoomCard(
      'infinigen-audit',
      'infinigen_blueprint_audit.jpg',
      t('Multi-Floor Infinigen Blueprint & Topology Audit — staggered_3f_labyrinth (seed=2026)', 'Gemini 4 Neon 生成的三层 Infinigen 蓝图与拓扑审计（staggered_3f_labyrinth）'),
      '100/100 EXTREME · ALL PASSED',
      'ok',
      t('Generated on a single prompt: 3 floors (z = 0.06 m / 2.94 m / 5.82 m), 45 rooms, 61 portals, 2 aligned stair shafts with 0.00 mm shaft alignment error, and full G1 humanoid traversability validation.', '一次许愿生成的 3 层拓扑蓝图（45 个房间、61 个门洞、2 部跨层楼梯井），自动完成图论连通性、最短测地距离与 G1 人形机器人通行审计。'),
      'ee-hero-zoom'
    )}
    <div class="lh-tri-steps">
      <div class="lh-tri-step"><span>01 · VERTICAL SCALE</span><strong>3 Stories · 45 Rooms</strong><code>61 portals · 720.0 m²</code><small>${esc(t('Walkable area 518.13 m²; 15 rooms & β₁ = 6–7 loops per floor.', '可通行面积 518.13 m²；每层 15 间房，单层环路 β₁ = 6–7。'))}</small></div>
      <div class="lh-tri-step"><span>02 · SHAFT ALIGNMENT</span><strong>0.00 mm Error</strong><code>2 shafts · 2.66 m headroom</code><small>${esc(t('Stair geometry: 0.16 m rise × 0.28 m tread × 1.28 m width; zero floor clipping.', '楼梯严格对齐（0.16 m 踏步高 × 0.28 m 踏深 × 1.28 m 宽），净高 2.66 m。'))}</small></div>
      <div class="lh-tri-step"><span>03 · GRAPH TOPOLOGY</span><strong>Max Geodesic 80.34 m</strong><code>β₁ = 19 · τ = 17.459</code><small>${esc(t('Diameter 14 rooms; avg wayfinding entropy 6.46 bits (max 16.81 bits).', '图直径 14 房，路径曲折度最高 17.459，导航熵最高 16.81 bits。'))}</small></div>
      <div class="lh-tri-step"><span>04 · HUMANOID GATE</span><strong>ALL PASSED</strong><code>100.0% 3D reachability</code><small>${esc(t('Min portal 1.14 m; verified end-to-end 50.28 m route across Floor 2 → Floor 3.', '最小门洞 1.14 m，G1 人形通行闸门全数通过（跨层最长样本路线 50.28 m）。'))}</small></div>
    </div>`;

    return figure(
      4,
      t('Wish-driven multi-floor blueprint and automated topology audit via Gemini Neon', '许愿式多楼层建图：Gemini Neon 的 Infinigen 蓝图设计与拓扑审计'),
      body,
      t('Instead of hand-coding overlap checks and stair-well alignment rules as in earlier multi-floor pipelines [3], Gemini Neon synthesizes the entire 3-story blueprint, verifies cyclomatic connectivity, and audits humanoid traversability before Infinigen bakes the geometry.', '无需再像早期人工手写楼层规则那样逐一排查“家具重叠”和“楼梯对不齐”，Gemini Neon 直接完成三层平面图设计、环路拓扑检查与人形机器人通行性审计，再交由 Infinigen 进行三维烘培。')
    );
  }

  function figure5() {
    const body = `<div class="ee-gallery-2">
      ${zoomCard('inf-atrium', 'infinigen_museum_atrium.jpg', t('Two-Story Grand Atrium', '双层挑空中庭与主楼梯'), 'BLENDER / INFINIGEN', 'ok', t('Winged Victory centerpiece, marble columns, dual staircases, mezzanine walkways, and overhead gallery signage.', '对称大理石立柱、双侧跨层楼梯、二层回廊栏杆与高悬展区路牌，空间纵深与建筑逻辑显著升级。'))}
      ${zoomCard('inf-kiosk', 'infinigen_museum_kiosk.jpg', t('Interactive Lobby Directory Kiosk', '大厅导览咨询台与交互按钮'), 'INTERACTIVE PROP', 'ok', t('Map-display console, physical green call button, and printed brochure tray positioned cleanly beside the atrium pillar.', '对应此前文本环境里的“前台领地图”交互节点：带双页展馆地图屏幕、绿色物理按键与宣传册托盘。'))}
      ${zoomCard('inf-gal1', 'infinigen_museum_gallery1.jpg', t('Gallery I — Glass Vitrines & Pedestals', '一号展厅：玻璃展柜与独立展台'), 'INDOOR LOGIC', 'ok', t('Protective display cases, terracotta amphora, Nefertiti bust, marble obelisk, framed wall paintings, and exhibit plaques.', '无穿模摆放的玻璃展柜、陶罐、半身像与方尖碑，配齐墙面画框与说明铭牌。'))}
      ${zoomCard('inf-gal2', 'infinigen_museum_gallery2.jpg', t('Gallery II — Open Viewing Room', '二号展厅：木质长椅与雕塑陈列'), 'BAKED MESHES', 'warn', t('Viewer bench, bronze horse figurine, ionic column, classical busts, and maritime oil painting.', '长椅、青铜马、爱奥尼柱头与古典雕塑各归其位；但材质、光照与网格仍需通过 Infinigen 重资产离线烘培。'))}
    </div>
    <div class="lh-loop-box"><strong>${esc(t('Where this still hits a wall:', '这一步的客观天花板：'))}</strong> ${esc(t('Both visual fidelity and multi-floor spatial logic leap ahead of hand-crafted baselines—yet every column, bust, painting, and room shell still has to be procedurally meshed and baked offline inside Infinigen [4]. Baking remains heavy and slow to iterate.', '视觉真实度与跨层房间逻辑都上了一个大台阶，但底层依然重度依赖 Infinigen/Blender 对三维网格与贴图的离线烘培（bake）[4]——环境资产依然很重。'))}</div>`;

    return figure(
      5,
      t('The Infinigen museum: photorealistic spaces built from Neon’s audited blueprint', 'Infinigen 版立体博物馆：视觉真实度与房间逻辑跃升，但资产依旧沉重'),
      body,
      t('Renders from the Infinigen Indoors [4] museum designed by Gemini Neon. Every room, staircase, vitrine, and signpost aligns cleanly in 3D, yet relies on heavy pre-baked Blender/Infinigen asset pipelines.', '基于 Gemini Neon 蓝图在 Infinigen Indoors [4] 中渲染出的立体博物馆实景：从双层挑空中庭、导览台到各主题展厅，空间逻辑严谨，但仍未摆脱重资产烘培路线。')
    );
  }

  function figure6() {
    const t1 = zoomCard(
      'arg-robot',
      'argon_robot2sim.png',
      t('1. Robot View → Calibrated MuJoCo Digital Twin', '1. 真实机器人四视角录像 → 物理标定 MuJoCo 孪生场景'),
      'VISION + TACTILE',
      'ok',
      t('Left: 4 synchronized real camera feeds (head stereo + left/right wrists). Right: reconstructed MuJoCo scene matching both camera projections and Sharpa fingertip tactile forces without sim cheating.', '左侧为真实机器人头/腕四视角同步视频，右侧为 Argon 自动重建的 MuJoCo 场景，同时对齐视觉投影与指尖触觉力传感器读数（严格禁止运行期作弊修改物理参数）。'),
      'ee-hero-zoom'
    );
    const t2 = zoomCard(
      'arg-human',
      'argon_human2sim.png',
      t('2. Egocentric Human Video → 500 Hz 76-DoF Humanoid Twin', '2. 第一人称人类操作视频 → 500 Hz 灵巧人形机器人复刻'),
      '500 HZ CONTACT',
      'ok',
      t('Given egocentric RGB videos (col 1), Argon builds compound convex-decomposed meshes for concave bowls/trays and retargets human hand motion onto a 76-DoF bimanual humanoid (col 2–4) in 500 Hz MuJoCo + Blender Cycles.', '从第一人称人类RGB视频出发，识别操作相关物体并用凸分解网格保留凹面碗碟/托盘的内部物理碰撞，将人手轨迹重定向到 76 自由度双臂五指机器人上在 500 Hz 下求解。'),
      'ee-hero-zoom'
    );
    const t3 = zoomCard(
      'arg-sketch',
      'argon_sketch2sim.png',
      t('3. Hand-Drawn Paper Sketch → mujoco_warp & Cycles Render', '3. 纸上手绘草图 → GPU mujoco_warp 物理验证与 Cycles 渲染'),
      '6/6 KNOCKDOWN',
      'ok',
      t('Left: pen-on-paper stick figure ("Apollo 2", "throw something at boxes", 3-2-1 stack). Right: Argon synthesizes a balanced 76-DoF 50 Hz throw in mujoco_warp, verifying < 3 cm pelvis drift and 6/6 box knockdown.', '一张潦草的纸面火柴人草图，即可被 Argon 自动编译为 mujoco_warp 物理场景并合成 76 自由度全身投掷轨迹，闭环验证骨盆漂移 < 3 cm 且 6/6 击倒目标盒堆。'),
      'ee-hero-zoom'
    );

    return figure(
      6,
      t('Real2Sim “wish-making” with Gemini 4 Argon (Google DeepMind, Oct 2026)', 'Gemini 4 Argon 的 Real2Sim 许愿能力（Google DeepMind，2026 年 10 月）'),
      tabs('ee-argon-tabs', [
        { label: t('1. Robot view → Sim', '1. 真实录像 → 孪生仿真'), html: t1 },
        { label: t('2. Human video → 500 Hz twin', '2. 人手视频 → 500 Hz 复刻'), html: t2 },
        { label: t('3. Paper sketch → Sim', '3. 纸面草图 → 物理场景'), html: t3 },
      ]),
      t('Three Real2Sim workflows demonstrated in <a href="https://developers.googleblog.com/gemini-4-argon-for-robotics/">Gemini 4 Argon for Robotics</a> (Oct 13, 2026): calibrating MuJoCo scenes directly from real robot teleop, human egocentric video, or hand-drawn paper sketches.', '截取自 Google DeepMind 官方博客 <a href="https://developers.googleblog.com/gemini-4-argon-for-robotics/">Gemini 4 Argon for Robotics</a>（2026 年 10 月 13 日）的三个代表性 Real2Sim 案例：分别从机器人视角、人类第一视角视频以及手绘纸面草图直接编译出物理可解的仿真环境。')
    );
  }

  function figure7() {
    const t1 = zoomCard(
      'fable-salt',
      'fable52_saltline.png',
      t('Saltline — 1.4 MB Single-File HTML Rainy Port 3D FPS (Claude Fable 5.2)', 'Saltline —— 仅 1.4 MB 单文件纯 HTML 的雨夜集装箱港口 3D FPS（Claude Fable 5.2）'),
      '1.4 MB · ZERO ASSETS',
      'ok',
      t('Built autonomously from one prompt in 8 hours: volumetric sunrise sky, wet asphalt specular reflections, corrugated containers, rain droplets on the rifle, and spatial sound — zero external meshes, textures, or audio files.', '单提示词自主构建 8 小时产物，零外部模型、零贴图、零音频文件：用代码现场写出体积光日出、湿滑沥青反射、波纹集装箱、枪身雨滴与 Web Audio 合成声景。'),
      'ee-hero-zoom'
    );
    const t2 = `<div class="ee-gallery-2">
      ${zoomCard('fable-qing', 'fable52_qingyunzong.png', t('Qingyun Sect: Sword Flight (2.2 MB)', '青云宗 · 御剑采灵（2.2 MB 单文件）'), 'VERTEX SHADER', 'ok', t('Procedural karst peaks, planar lake reflections, tiled pavilions, cherry blossoms, and vertex-shader cloth/hair/sword motion in one HTML file.', '单文件 HTML 驱动的山水仙侠御剑场景：程序化喀斯特峰林、湖面镜面反射、亭台楼阁，以及全由顶点着色器驱动的衣袂发丝飘动。'))}
      ${zoomCard('fable-even', 'fable52_evensong.png', t('Evensong — Drowned Cathedral Duel', 'Evensong —— 沉没大教堂 Boss 战'), 'PROCEDURAL PBR', 'ok', t('Gothic arches, volumetric fog, golden organ pipe wings, metallic armor filigree, and wavy greatsword geometry synthesized purely via Three.js/WebGL code.', '哥特式拱顶、体积雾效、金色管风琴光翼、盔甲浮雕质感与波形巨剑，全部依靠 WebGL/Three.js 程序化代码与着色器构造。'))}
    </div>`;

    const body = tabs('ee-fable-tabs', [
      { label: t('Saltline · 1.4 MB AAA-style port', 'Saltline · 1.4 MB 雨港实景'), html: t1 },
      { label: t('Qingyun Sect & Evensong · Procedural worlds', '青云宗与 Evensong · 代码造景'), html: t2 },
    ]) + `<div class="lh-loop-box"><strong>${esc(t('Why 1 MB of code rivals gigabytes of baked assets:', '为什么 1 MB 代码能逼近几个 GB 传统资产的观感？'))}</strong> ${esc(t('Classic Demoscene craftsmanship revived by an autoregressive coding model: trigonometric waveform superposition replaces recorded WAV audio, layered procedural noise synthesizes surface rust and wet concrete, and compact math + shaders generate geometry on load.', '本质上是用自回归编码大模型复活了远古 3D Demoscene 的极客手艺：不同频率三角函数叠加取代采样音频库，随机噪声叠加模拟表面锈斑与湿润漫反射，微小三角结构与着色器在加载瞬间实时算出整座三维世界。'))}</div>`;

    return figure(
      7,
      t('Pure-code 3D worlds built by Claude Fable 5.2 on AI Arcade', '纯代码生成的 3D 世界：Fable 5.2 在 AI Arcade 上的实证'),
      body,
      t('Live 3D games showcased on <a href="https://aiarcade.games/">AI Arcade</a>: entire interactive environments packed into self-contained 1–2 MB HTML files with zero external 3D or audio assets.', '来自 <a href="https://aiarcade.games/">AI Arcade</a> 的纯代码 3D 场景实录：体积仅 1–2 MB 的单文件网页，不加载任何外部模型、贴图或音频资产，视觉表现却直逼 3A 关卡。')
    );
  }

  function figure8() {
    const links = [
      { cls: 'ee-fail', k: '01 · DELIVERY', title: t('Settings never reach the solver', '配置根本没送进求解器'), desc: t('A bottle’s friction of 10,000 is ignored after loading—every object runs at default 0.5. A 3.5× heavier T-block spins identically because mass is assigned after inertia is cached.', '脚本里写了 10,000 摩擦系数，引擎加载顺序错了导致全场景其实都在用默认值 0.5；把 T 型块调重 3.5 倍，转动惯量却在赋值前已算死，转起来与轻块完全一样。') },
      { cls: 'ee-warn', k: '02 · VALUES', title: t('Unphysical numbers & joints', '违背常识的物性与关节'), desc: t('Toy cubes have osmium density (22,400 kg/m³); an unset coin hits 65,000 kg/m³. Wrist joints bend 573° (1.6 full turns vs ~90° real hardware), corrupting ~50% of released demos.', '木块密度高达 22,400 kg/m³（堪比金属锇），未设质量的硬币更是达到 65,000 kg/m³；机械臂腕关节可连续旋转 573°（1.6 圈），导致官方约半数演示轨迹在真机上根本无法复现。') },
      { cls: 'ee-fail', k: '03 · COMPUTATION', title: t('Step-size & free-energy bugs', '步长反转与“凭空造能”'), desc: t('A stabilization shortcut makes a pushed bottle slide further at finer 1 ms steps (37 mm) than 4 ms (28 mm). Dropped steel bottles hit inside light bottles and rebound +14 cm higher than release height.', '开启稳定性捷径后，时间步长越细（1 ms vs 4 ms）瓶子反而滑得更远（37 mm vs 28 mm）；钢瓶落入轻瓶发生单步穿透后，竟能以更快速度倒飞出箱外（高出释放点 14 cm）。') },
      { cls: 'ee-warn', k: '04 · SCORING & GRIP', title: t('Reward hacks & 25 N reset', '无接触满分与夹爪归零'), desc: t('Hovering a mallet over a xylophone without touching scores 100%; shoving bottles off the table scores 40. Gripper force is capped near 25 N and resets every 40 ms command; light fingers buzz with real gains.', '木槌悬空掠过木琴零接触拿满分，把瓶子直接推下桌拿 40 分；夹爪力被暗中锁死在 25 N 且每 40 ms 清零重启，换成真实控制器增益时轻质指尖又会高频剧烈抖动。') },
    ];
    const body = `<div class="ee-audit-grid">${links.map(lk => `<div class="ee-card ${lk.cls}"><span class="ee-kicker">${lk.k}</span><strong>${esc(lk.title)}</strong><p>${esc(lk.desc)}</p></div>`).join('')}</div>
    <div class="lh-loop-box"><strong>${esc(t('The next open question:', '引出的下一道追问：'))}</strong> ${esc(t('Today’s robotics simulators rest on human-engineered heuristics—convex friction cones, soft contact penetration, stabilization shortcuts, and hand-tuned damping. Even when visual rendering is solved by code, will AI-authored simulation kernels eventually beat human heuristics on physical contact?', 'MuJoCo 与 Isaac Sim 的底层依然堆满了人类从经典力学出发写就的启发式近似（软接触穿透、线性化摩擦锥、稳定化阻尼）。当视觉真实感与可控性正被代码迅速攻克时，AI 能否写出比人类启发式更逼真的下一代物理仿真器？'))}</div>`;

    return figure(
      8,
      t('Four failure links in human-engineered simulation exposed by the RoboDojo audit', '人工启发式物理仿真的裂缝：RoboDojo 四层诊断实录'),
      body,
      t('Summary of Bo Peng et al.’s four-link simulator audit in <a href="https://p-b-p-b.github.io/blog/2026/what-does-robodojo-really-simulate/">What does RoboDojo really simulate?</a> (Nov 2026) on a 54-task Isaac Sim benchmark.', '整理自 Bo Peng 等人 2026 年 11 月的深度审计报告 <a href="https://p-b-p-b.github.io/blog/2026/what-does-robodojo-really-simulate/">What does RoboDojo really simulate?</a>，展示了基于 Isaac Sim 的 54 项任务基准在配置传递、物性数值、数值计算与判分环节暴露出的系统性物理失真。')
    );
  }

  switch (Number(index)) {
    case 1: return figure1();
    case 2: return figure2();
    case 3: return figure3();
    case 4: return figure4();
    case 5: return figure5();
    case 6: return figure6();
    case 7: return figure7();
    case 8: return figure8();
    default: throw new Error(`Unknown embodied-envs figure ${index}`);
  }
}
