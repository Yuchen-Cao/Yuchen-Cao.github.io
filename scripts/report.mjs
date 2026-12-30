import { readFileSync } from 'node:fs';
import { renderFigure } from './report-figures.mjs';
import { renderLiberoFigure } from './libero-figures.mjs';
import { renderEnvGenFigure } from './env-gen-figures.mjs';
import { renderVideoCases } from './report-cases.mjs';
import { englishReportTitle } from './report-locales.mjs';

const escape = (s = '') => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

const REPORT_CONFIGS = {
  'code-as-compression': {
    refsPrefix: 'code-as-compression-references',
    notesPrefix: 'code-as-compression-notes',
    eyebrow: 'RESEARCH ESSAY <span>·</span> HEURISTIC LEARNING',
    takeawaysRange: '01—02',
    singleLineTitle: true,
    heroTitle: () => '关于启发式学习和压缩即智能的思考',
    sectionLabels: () => ['Intro · Table Tennis', '01 · 从启发式到神经网络', '02 · 从五行改到四行', '03 · 换支粗笔', '04 · 把窍门写成代码', '05 · 我们绕路了吗？'],
    sourceChips: refs => [
      { label: '01 Wide & Deep ↗', url: refs[3].url },
      { label: '02 Ilya Sutskever ↗', url: refs[5].url },
      { label: '03 Miles Cranmer ↗', url: refs[6].url },
      { label: '04 Jiayi Weng ↗', url: refs[11].url },
    ],
    bibtex: ({ date, url }) => `@misc{cao2026codeascompression,
  author = {Cao, Yuchen},
  title = {{关于启发式学习和压缩即智能的思考}},
  year = {2026},
  month = dec,
  date = {${date}},
  url = {https://yuchen-cao.github.io${url}}
}`,
    renderFig: n => {
      const key = {1:'mnist', 2:'figure', 3:'pen'}[n];
      if (!key) throw new Error('Unknown code-as-compression figure ' + n);
      return readFileSync(new URL(`../content/reports/code-as-compression-${key}.html`, import.meta.url), 'utf8');
    },
  },
  astra: {
    refsPrefix: 'astra-references',
    notesPrefix: 'astra-notes',
    eyebrow: 'RESEARCH ESSAY <span>·</span> EMBODIED INTELLIGENCE',
    takeawaysRange: '01—06',
    heroTitle: tr => tr('Astra’s Robotics Exam<span>How Close Are General-Purpose Models<br class="desktop-break"> to Becoming Robot Brains?</span>', 'Astra Robotics 大考<span>大模型离真正的机器人大脑<br class="desktop-break">还有多远？</span>'),
    sectionLabels: isEnglish => isEnglish
      ? ['Overview · Three approaches', '01 · ICL and exploration budgets', '02 · The limits of general-purpose control', '03 · Anatomy of a policy', '04 · Generalization in trajectories', '05 · The constraints of physical time', '06 · Converging paths?']
      : ['Overview · 三种策略','01 · ICL 与探索预算','02 · 通用控制的边界','03 · Policy 的系统解剖','04 · 轨迹中的泛化','05 · 物理时间的约束','06 · 殊途同归？'],
    sourceChips: (refs) => [
      { label: '01 SenseNova ↗', url: refs[1].url },
      { label: '02 Galbot ↗', url: refs[2].url },
      { label: '03 Astranomy ↗', url: refs[3].url },
    ],
    bibtex: ({ date, url }) => `@misc{cao2026astrarobotics,
  author = {Cao, Yuchen},
  title = {{${englishReportTitle}}},
  year = {2026},
  month = oct,
  date = {${date}},
  url = {https://yuchen-cao.github.io${url}}
}`,
    renderFig: (number, language, inline, tr) => {
      if (number === 6) {
        return `<figure lang="en" class="failure-gallery" id="figure-6"><span class="figure-kicker">FIG. 06 · FAILURE CASES</span><h4 lang="en">Failures that persist with more budget</h4><button class="figure-zoom" type="button" data-figure-zoom aria-label="Enlarge failure cases"><img src="/assets/astra-report/failure-cases.png" loading="lazy" alt="SenseNova failure cases: physical verification, recovery from irreversible actions, and long-horizon progress"></button><figcaption><b>${tr('Figure', '图')} 6.</b> ${tr('SenseNova failure cases. From left to right: verifying physical states, recovering after irreversible actions, and preserving progress over long horizons. Arrows indicate key states before and after execution. These failures can persist even with ICL and expanded budgets. Source:', 'SenseNova 的失败案例：从左到右依次为物理状态验证、不可逆动作后的恢复，以及长时程任务中的进度保持。箭头指向执行前后的关键状态；即使提供 ICL 与扩展预算，仍可能发生这些失败。来源：')} ${inline('[1]')}${tr('.', '。')}</figcaption><dialog class="figure-lightbox" aria-label="Failure cases"><button type="button" data-figure-close aria-label="Close enlarged image">Close ×</button><img src="/assets/astra-report/failure-cases.png" alt="Three categories of SenseNova failure cases"></dialog></figure>`;
      }
      return renderFigure(number, language);
    },
  },
  'libero-harness': {
    refsPrefix: 'libero-harness-references',
    notesPrefix: 'libero-harness-notes',
    eyebrow: 'RESEARCH ESSAY <span>·</span> EMBODIED HARNESS',
    takeawaysRange: '01—05',
    heroTitle: tr => tr('Beyond Codex<span>How Embodied Harnesses Actually Use<br class="desktop-break"> Geometry and Python with Astra</span>', '剥离 Codex 之后<span>具身 Harness 究竟如何用几何<br class="desktop-break">与 Python 辅助 Astra？</span>'),
    sectionLabels: isEnglish => isEnglish
      ? ['Overview · Why revisit tools?', '01 · Setup & LIBERO-90 results', '02 · Geometry as metric compass', '03 · Python as active perception', '04 · Side-by-side rollouts', '05 · Reconciling Astranomy & limits']
      : ['Overview · 问题缘起', '01 · 实验设计与总体结果', '02 · 几何标定与位移精度', '03 · Python 工具的真实作用', '04 · 三个代表性轨迹对照', '05 · 回到 Astranomy 与边界'],
    sourceChips: (refs, isEnglish) => [
      { label: '01 Astranomy ↗', url: refs[1].url },
      { label: isEnglish ? '02 Previous Essay ↗' : '02 上一篇评测 ↗', url: refs[2].url },
      { label: '03 LIBERO ↗', url: refs[3].url },
    ],
    bibtex: ({ date, url }) => `@misc{cao2026libero_harness,
  author = {Cao, Yuchen},
  title = {{Beyond Codex: How Embodied Harnesses Actually Use Geometry and Python with Astra}},
  year = {2026},
  month = dec,
  date = {${date}},
  url = {https://yuchen-cao.github.io${url}}
}`,
    renderFig: (number, language) => renderLiberoFigure(number, language),
  },
  'embodied-envs': {
    refsPrefix: 'embodied-envs-references',
    notesPrefix: 'embodied-envs-notes',
    eyebrow: 'RESEARCH ESSAY <span>·</span> EMBODIED ENVIRONMENTS',
    takeawaysRange: '01—05',
    heroTitle: tr => tr('From Topological Mazes to Executable Worlds<span>Reshaping Embodied Environments with Code</span>', '从拓扑迷宫到代码世界<span>用代码重塑具身交互环境</span>'),
    sectionLabels: isEnglish => isEnglish
      ? ['Overview · Why environments bottleneck scale', '01 · Topological text & the asset wall', '02 · Wish-driven blueprints & Real2Sim', '03 · Environments as pure code', '04 · The physics wall & AI-written simulators']
      : ['Overview · 为什么切入点是环境', '01 · 拓扑文本环境与资产高墙', '02 · 许愿式建图与 Real2Sim', '03 · 用代码生成视觉世界', '04 · 物理失真与下一代仿真器'],
    sourceChips: (refs) => [
      { label: '01 Athena-Brain ↗', url: refs[1].url },
      { label: '02 Argon Robotics ↗', url: refs[5].url },
      { label: '03 AI Arcade ↗', url: refs[11].url },
      { label: '04 RoboDojo Audit ↗', url: refs[15].url },
    ],
    bibtex: ({ date, url }) => `@misc{cao2026embodied_envs,
  author = {Cao, Yuchen},
  title = {{From Topological Mazes to Executable Worlds: Reshaping Embodied Environments with Code}},
  year = {2026},
  month = dec,
  date = {${date}},
  url = {https://yuchen-cao.github.io${url}}
}`,
    renderFig: (number, language) => renderEnvGenFigure(number, language),
  },
};

export function renderReport(post, { languageSwitch = '' } = {}) {
  const reportId = post.reportId || 'astra';
  const cfg = REPORT_CONFIGS[reportId];
  if (!cfg) throw new Error(`Unknown reportId: ${reportId}`);
  const isEnglish = post.lang === 'en';
  const language = isEnglish ? 'en' : 'zh-CN';
  const tr = (en, zh) => isEnglish ? en : zh;
  const refs = JSON.parse(readFileSync(new URL(`../content/reports/${cfg.refsPrefix}${isEnglish ? '-en' : ''}.json`, import.meta.url), 'utf8'));
  const notes = JSON.parse(readFileSync(new URL(`../content/reports/${cfg.notesPrefix}${isEnglish ? '-en' : ''}.json`, import.meta.url), 'utf8'));
  const sectionLabels = cfg.sectionLabels(isEnglish);
  const counts = {}, backrefs = {}, seen = new Set(), toc = [];
  let section = -1, paragraphIndex = 0;
  function registerCitation(n) {
    counts[n] = (counts[n] || 0) + 1;
    const id = `cite-${n}-${counts[n]}`;
    (backrefs[n] ||= []).push(id);
    return id;
  }
  function marginSource(n, cited = false, note = null) {
    const ref = refs[n];
    const number = cited ? `<a id="${registerCitation(n)}" href="#ref-${n}" aria-label="${tr('Reference', '参考文献')} ${n}: ${escape(ref.short)}">${n}</a>` : n;
    const metadata = [ref.venue, ref.year || '2026'].filter(Boolean).join(' · ');
    return `<div class="margin-source"><span class="margin-number">${number}</span><div>${escape(ref.short).replace(/\.$/,'')}. <a href="${escape(ref.url)}" target="_blank" rel="noopener">${escape(ref.title)} <span class="reference-external" aria-hidden="true">↗</span></a><span class="source-year">${escape(metadata)}</span>${note?.text ? `<p>${inline(note.text)}</p>` : ''}</div></div>`;
  }
  function inline(s) {
    let t = escape(s).replace(/&lt;br\s*\/?&gt;/g, '<br>');
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/`([^`]+)`/g,'<code>$1</code>');
    if (reportId === 'code-as-compression') t = t.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1 ↗</a>');
    t = t.replace(/\[(\d+)\]/g, (_, n) => {
      if (!refs[n]) return `[${n}]`;
      const id = registerCitation(n);
      return `<sup class="citation"><a id="${id}" href="#ref-${n}" aria-label="${tr('Reference', '参考文献')} ${n}: ${escape(refs[n].short)}">${n}</a></sup>`;
    });
    return t;
  }
  function row(html, raw = '', extra = '') {
    const id = `paragraph-${++paragraphIndex}`;
    let side = '';
    for (const n of [...raw.matchAll(/\[(\d+)\]/g)].map(m=>m[1])) {
      if (seen.has(n) || !refs[n]) continue;
      seen.add(n);
      const sourceNote = notes.find(note => String(note.reference) === n && raw.includes(note.match));
      side += marginSource(n, false, sourceNote);
    }
    for (const note of notes) if (raw.includes(note.match)) {
      if (note.reference) {
        const n = String(note.reference);
        if (!raw.includes(`[${n}]`) && refs[n]) {
          side += marginSource(n, true, note);
          seen.add(n);
        }
        continue;
      }
      if (note.figure) {
        side += `<details class="margin-supplement" open><summary>${escape(note.kind)}</summary><div class="margin-supplement-body"><p>${inline(note.text)}</p>${citeFigure(cfg.renderFig(note.figure, language, inline, tr))}</div></details>`;
        continue;
      }
      if (note.references) {
        for (const n of note.references) if (refs[n]) {
          side += marginSource(n, true);
          seen.add(String(n));
        }
        continue;
      }
      side += `<div class="margin-comment">${note.kind === '' ? '' : `<span class="comment-label">${escape(note.kind || tr('Reading note', '阅读旁注'))}</span>`}<p>${inline(note.text)}</p>${note.url ? `<a class="note-source" href="${escape(note.url)}" target="_blank" rel="noopener">${tr('View source', '查看来源')} ↗</a>` : ''}</div>`;
    }
    return `<div class="report-row ${extra}" id="${id}"><div class="report-content">${html}</div>${side ? `<aside class="report-margin" aria-label="${tr('Sources and notes', '来源与旁注')}">${side}</aside>` : ''}</div>`;
  }
  function citeFigure(html) {
    const normalize=url=>url.split('#')[0].replace('/pdf/','/abs/').replace(/\.pdf$/,'').replace(/\/$/,'');
    return html.replace(/<figcaption>([\s\S]*?)<\/figcaption>/g,(_,caption)=>'<figcaption>'+caption.replace(/<a\b[^>]*href="([^"]+)"[^>]*>[\s\S]*?<\/a>/g,(link,url)=>{
      const ref=Object.entries(refs).find(([,r])=>[r.url,r.projectUrl].filter(Boolean).some(candidate=>normalize(candidate)===normalize(url)));
      const externalLink=!/^https?:\/\//.test(url)||link.includes('↗')?link:link.replace('</a>',' <span class="reference-external" aria-hidden="true">↗</span></a>');
      return ref?externalLink+inline(`[${ref[0]}]`):externalLink;
    })+'</figcaption>');
  }
  function renderBlocks(source) {
    const lines = source.trim().split('\n');
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i].trim();
      if (!line) {i++; continue;}
      if (line === ':::takeaways') {
        const body=[]; i++; while(i<lines.length && lines[i].trim()!==':::')body.push(lines[i++]); i++;
        const ps=body.join('\n').split(/\n\s*\n/).filter(Boolean);
        const takeaway = p => reportId === 'code-as-compression'
          ? inline(p.trim()).replace(/<strong>/g, '<strong style="display:inline">')
          : inline(p);
        out.push(row(`<section class="takeaways" id="takeaways"><div class="callout-kicker"><span>THE BIG PICTURE</span><span>${cfg.takeawaysRange}</span></div><h2>Key takeaways <span>& insights</span></h2><ol>${ps.map(p=>`<li>${takeaway(p)}</li>`).join('')}</ol></section>`,body.join('\n')));
        continue;
      }
      const fig=line.match(/^:::figure (\d+)$/);
      if(fig) {
        const number=Number(fig[1]);
        const rendered = cfg.renderFig(number, language, inline, tr);
        out.push(row(reportId === 'astra' && number === 6 ? rendered : citeFigure(rendered), line, 'figure-row')); i++;continue;
      }
      if(line===':::video-cases') {
        const body=[];i++;while(i<lines.length&&lines[i].trim()!==':::')body.push(lines[i++]);i++;
        out.push(row(renderVideoCases(language, reportId), '', 'figure-row report-row-wide'));continue;
      }
      const fence = line.match(/^```(.*)$/);
      if (fence) {
        const lang = fence[1].trim();
        const codeLines = [];
        i++;
        while (i < lines.length && lines[i].trim() !== '```') codeLines.push(lines[i++]);
        i++;
        const cls = lang ? ` class="language-${escape(lang)}"` : '';
        out.push(row(`<pre class="report-code" tabindex="0"><code${cls}>${escape(codeLines.join('\n'))}</code></pre>`, ''));
        continue;
      }
      const h = line.match(/^(#{2,3})\s+(.+)$/);
      if (h) {
        const level=h[1].length;
        let id;
        if(level===2){section++;id=`section-${section}`;seen.clear();toc.push({id,label:sectionLabels[section]||h[2],level:2});}
        else {id='section-'+(h[2].match(/^\d+\.\d+/)?.[0] || `subheading-${toc.length + 1}`);toc.push({id,label:reportId === 'code-as-compression' ? h[2].split('<br>')[0] : h[2],level:3});}
        const heading = (reportId === 'code-as-compression' ? h[2].replace(/^Intro — /,'') : h[2]).replace(level===2?/^\d+\s+/:/^$/,'');
        const [label, subtitle] = reportId === 'code-as-compression' ? heading.split('<br>', 2) : [heading];
        const sub = subtitle ? `<span class="chapter-subtitle" style="display:block;margin-top:6px;font-size:${level===2 ? ".65em" : ".81em"};font-weight:450;line-height:1.55;letter-spacing:0;color:var(--muted)">${inline(subtitle)}</span>` : '';
        out.push(row(`<h${level} id="${id}"${level===2?' class="chapter-heading"':''}>${level===2?`<span class="chapter-number">${section===0?(reportId==='code-as-compression'?'Intro':'OVERVIEW'):String(section).padStart(2,'0')}</span>`:''}${inline(label)}${sub}</h${level}>`, '', 'heading-row'));i++;continue;
      }
      if(line.startsWith('|')) {
        const rows=[];while(i<lines.length&&lines[i].trim().startsWith('|'))rows.push(lines[i++].trim());
        const cells=r=>r.slice(1,-1).split('|').map(c=>c.trim());
        const head=cells(rows[0]); const data=rows.slice(2);
        out.push(row(`<div class="report-table-wrap" tabindex="0" role="region" aria-label="${tr('Data table; scroll horizontally', '数据表，可横向滚动')}"><table><thead><tr>${head.map(c=>`<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${data.map(r=>`<tr>${cells(r).map(c=>`<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,rows.join('\n')));continue;
      }
      if(/^[-*] /.test(line)) {
        const ls=[];while(i<lines.length&&/^[-*] /.test(lines[i].trim()))ls.push(lines[i++].trim().slice(2));
        out.push(row(`<ul>${ls.map(s=>`<li>${inline(s)}</li>`).join('')}</ul>`,ls.join('\n')));continue;
      }
      if(/^\d+\.\s+/.test(line)) {
        const ls=[];while(i<lines.length&&/^\d+\.\s+/.test(lines[i].trim()))ls.push(lines[i++].trim().replace(/^\d+\.\s+/,''));
        out.push(row(`<ol>${ls.map(s=>`<li>${inline(s)}</li>`).join('')}</ol>`,ls.join('\n')));continue;
      }
      if(line.startsWith(':::')) throw new Error(`Unknown report directive: ${line}`);
      const p=[];
      while(i<lines.length&&lines[i].trim()&&!/^(#{2,3} |:::|\||```|[-*] |\d+\.\s+)/.test(lines[i]))p.push(lines[i++].trim());
      const raw=p.join(' ');
      out.push(row(['【WIP】', '[WIP]'].includes(raw)?`<div class="wip-marker">${tr('WIP · This section retains the current outline and will be expanded.', 'WIP · 本节保留当前提纲，后续继续补充。')}</div>`:`<p>${inline(raw)}</p>`,raw));
    }
    return out.join('\n');
  }
  const body=renderBlocks(post.body);
  const canonicalUrl = post.url || (isEnglish ? '/writing/astra-robotics-en/' : '/writing/astra-robotics/');
  const bibtex = cfg.bibtex({ date: post.date, url: canonicalUrl });
  const articleCitation = `<section id="cite-this-article" class="report-cite" aria-labelledby="cite-this-article-title"><div class="bibtex-heading"><div><span class="figure-kicker">BIBTEX</span><h2 id="cite-this-article-title">Cite this article</h2></div><div class="bibtex-copy"><span class="bibtex-copy-status" data-bibtex-status role="status" aria-live="polite"></span><button type="button" data-copy-bibtex aria-controls="article-bibtex" aria-label="${tr('Copy this article’s BibTeX citation', '复制本文 BibTeX')}" hidden>${tr('Copy', '复制')}</button></div></div><pre tabindex="0" aria-label="${tr('BibTeX citation for this article', '本文 BibTeX 引用')}"><code id="article-bibtex">${escape(bibtex)}</code></pre></section>`;
  const bibliography=Object.entries(refs).filter(([n])=>backrefs[n]).map(([n,r])=>`<li id="ref-${n}"><span class="reference-index">${n}</span><div>${escape(r.authors || r.short).replace(/\.$/,'')}. <a href="${escape(r.url)}" target="_blank" rel="noopener">${escape(r.title)} <span class="reference-external" aria-hidden="true">↗</span></a>. ${escape(r.venue || '')}${r.venue?', ':''}${escape(r.year||'2026')}. <span class="reference-backlinks">${backrefs[n].map((id,i)=>`<a href="#${id}" aria-label="${tr(`Return to citation ${n}, occurrence ${i+1}`, `返回引用 ${n}，第 ${i+1} 处`)}">${tr('Text', '正文')}${backrefs[n].length>1?i+1:''}</a>`).join(' ')}</span></div></li>`).join('');
  const chipsHtml = cfg.sourceChips(refs, isEnglish).map(c => `<a href="${escape(c.url)}">${escape(c.label)}</a>`).join('');
  return `<div class="report" lang="${language}"><aside class="report-toc"><a class="toc-home" href="${isEnglish ? '/en/writing/' : '/writing/'}">← Research notes</a><p class="toc-label">IN THIS ESSAY</p><nav aria-label="${tr('Article navigation', '文章导航')}"><a href="#takeaways">Key takeaways</a>${toc.map(t=>`<a href="#${t.id}" class="toc-level-${t.level}">${escape(t.label)}</a>`).join('')}<a href="#references">References</a><a href="#cite-this-article">Cite this article</a></nav><div class="reading-progress"><span>READING PROGRESS</span><div><i></i></div></div></aside><div class="report-body"><header class="report-row report-hero" id="report-top"><div class="report-content"${cfg.singleLineTitle ? ' style="container-type:inline-size"' : ''}><div class="report-eyebrow">${cfg.eyebrow}</div><h1${cfg.singleLineTitle ? ' style="font-size:min(46px,5.8cqi);white-space:nowrap"' : ''}>${cfg.heroTitle(tr)}</h1>${languageSwitch}<p class="report-deck">${escape(post.description)}</p><div class="report-byline"><time datetime="${post.date}">${escape(post.date.replaceAll('-', '.'))}</time><span>${escape(post.readingTime)}</span></div><div class="source-chips">${chipsHtml}</div></div></header>${body}${row(`<section id="references" class="report-references"><span class="figure-kicker">SOURCES & FURTHER READING</span><h2>References</h2><ol>${bibliography}</ol></section>`)}${row(articleCitation)}<footer class="report-end"><a href="#report-top">${tr('Back to top', '回到顶部')} ↑</a></footer></div></div><script src="/assets/report.js" defer></script><script src="/assets/report-figures.js" defer></script><script src="/assets/report-cases.js" defer></script>`;
}
