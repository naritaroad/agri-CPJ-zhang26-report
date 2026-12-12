// Screen logic. Paper numbers are read from data/facts.json via fact(); nothing from the paper is typed here
// except labels. Demo settings (weights, demo scores) are marked as such on the page.
import { $, $$, fact, get, set, watch, tex } from "./core.js";

const f2 = (x) => (Math.round(x * 100) / 100).toFixed(2);
const lang = () => document.documentElement.dataset.lang;
const L = (en, zh) => (lang() === "zh" ? zh : lang() === "both" ? `${en} / ${zh}` : en);

/* pressed-state helper for button groups */
function pick(buttons, btn) {
  for (const b of buttons) b.setAttribute("aria-pressed", String(b === btn));
}

/* ---------- 01 task ---------- */
function s01() {
  const rule = $("#qtype-rule");
  const rules = {
    crop: () => L("Crop question: correct if the answer contains the label's crop name (here “wheat”).", "作物題：答案裡有標準答案的作物名（這裡是「wheat」）就算對。"),
    disease: () => L("Disease question: correct if the answer contains the label's disease name.", "病害題：答案裡有標準答案的病名就算對。"),
    qa: () => L(`Knowledge QA (${fact("F122:n")} questions): GPT-4 grades each answer 1–10, rescaled to 100.`, `知識問答（${fact("F122:n")} 題）：GPT-4 對每個答案打 1–10 分，再換算成 100 分。`),
  };
  let cur = "crop";
  const btns = $$("[data-qtype]");
  const show = () => { rule.textContent = rules[cur](); };
  for (const b of btns) b.addEventListener("click", () => { cur = b.dataset.qtype; pick(btns, b); show(); });
  show();
  const inp = $("#try-ans"), out = $("#try-out");
  const check = () => { out.textContent = /\bwheat\b/i.test(inp.value) ? "✓ correct" : "✗ wrong"; };
  inp.addEventListener("input", check);
  check();
  new MutationObserver(show).observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
}

/* ---------- 02 pipeline ---------- */
function s02() {
  const btns = $$("[data-step]");
  for (const b of btns) b.addEventListener("click", () => {
    pick(btns, b);
    for (const p of $$("[data-step-panel]")) p.hidden = p.dataset.stepPanel !== b.dataset.step;
  });
  const rows = [
    ["Caption", "描述初稿", fact("F200:calls")], ["Refine", "精修", fact("F201:calls")],
    ["Answers", "兩個答案", fact("F202:calls")], ["Judge", "評審", fact("F203:calls")],
  ];
  const box = $("#calls-bars");
  const draw = () => {
    box.innerHTML = rows.map(([en, zh, v]) =>
      `<div class="bar"><span>${L(en, zh)}</span><span class="track"><span class="fill" style="width:${(v / 2) * 100}%"></span></span><output>${v.toFixed(1)}</output></div>`).join("")
      + `<div class="bar"><b>${L("Calls per query", "每題呼叫")}</b><span></span><output><b>${fact("F204:calls").toFixed(1)}</b></output></div>`;
  };
  draw();
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
}

/* ---------- 03 caption ---------- */
function s03() {
  const dims = [["Accuracy", "正確"], ["Completeness", "完整"], ["Specificity", "具體"], ["Relevance", "相關"], ["Clarity", "清楚"]];
  const start = [7, 7, 6, 8, 7]; // demo: mean 7.0, matching Fig. 2's first-caption rating of 7
  const box = $("#d-sliders");
  box.innerHTML = dims.map(([en, zh], i) =>
    `<div class="ctl"><label for="d${i}"><span class="c-cap">d<sub>${i + 1}</sub></span> <span class="en">${en}</span><span class="zh">${zh}</span></label>` +
    `<input id="d${i}" type="range" min="0" max="10" step="1" value="${start[i]}" data-bind="d${i}"><output data-out="d${i}">${start[i]}</output></div>`).join("");
  for (let i = 0; i < 5; i++) {
    set(`d${i}`, start[i]);
    $(`#d${i}`).addEventListener("input", (e) => set(`d${i}`, Number(e.target.value)));
  }
  set("tau", 8);
  const keys = ["d0", "d1", "d2", "d3", "d4", "tau"];
  watch(keys, () => {
    const d = [0, 1, 2, 3, 4].map((i) => get(`d${i}`) ?? start[i]);
    const tau = get("tau") ?? 8;
    const s = d.reduce((a, b) => a + b, 0) / 5;
    tex($("#eq2-sub"), `\\htmlClass{sym-s}{s}(C_0)=\\tfrac{1}{5}(${d.map((x) => `1\\cdot${x}`).join("+")})=${s.toFixed(1)}`);
    const pass = s >= tau;
    tex($("#eq3-sub"), pass
      ? `${s.toFixed(1)}\\ge ${tau.toFixed(1)}\\;\\Rightarrow\\; C^{*}=C_0\\quad(\\text{${L("paper: 4 calls", "論文算法 4 次呼叫")}})`
      : `${s.toFixed(1)}<${tau.toFixed(1)}\\;\\Rightarrow\\; C^{*}=\\mathcal{M}_{\\mathrm{VLM}}(I,\\mathcal{R}(C_0))\\quad(\\text{${L("paper: 5 calls", "論文算法 5 次呼叫")}})`);
  });
}

/* ---------- 04 answers, Eq. (6) ---------- */
function s04() {
  set("pa1", 0.6); set("prodE", 0.06);
  watch(["pa1", "prodE"], () => {
    const p = get("pa1"), c = get("prodE");
    const u1 = p * c, u2 = (1 - p) * c;
    tex($("#eq6-sub"),
      `P(A^{(1)}\\mid\\cdot,\\mathcal{E})=\\frac{${p.toFixed(2)}\\times${c.toFixed(2)}}{${p.toFixed(2)}\\times${c.toFixed(2)}+${(1 - p).toFixed(2)}\\times${c.toFixed(2)}}` +
      `=\\frac{${u1.toFixed(4)}}{${(u1 + u2).toFixed(4)}}=${(u1 / (u1 + u2)).toFixed(2)}=P(A^{(1)}\\mid\\cdot)`);
  });
}

/* ---------- 05 judge ---------- */
function s05() {
  const crit = ["plant_accuracy", "disease_accuracy", "symptom_accuracy", "format_adherence", "completeness"];
  // Demo scores whose sums equal Fig. 1's printed totals (A1 3.5, A2 4.2). 4.2 cannot be reached with the
  // prompt's 0 / 0.5 / 1 anchors, so the sliders move in steps of 0.1.
  const a1 = [0.5, 1, 1, 0.5, 0.5];
  const a2fig = [1, 0.7, 1, 1, 0.5];
  const tb = $("#crit tbody");
  tb.innerHTML = crit.map((c, i) =>
    `<tr><td class="mono">${c}</td>` +
    `<td><input type="range" min="0" max="1" step="0.1" value="${a1[i]}" data-bind="g1_${i}" aria-label="A1 ${c}"></td><td class="v"><output data-out="g1_${i}" data-fmt="1">${a1[i].toFixed(1)}</output></td>` +
    `<td><input type="range" min="0" max="1" step="0.1" value="${a2fig[i]}" data-bind="g2_${i}" aria-label="A2 ${c}"></td><td class="v"><output data-out="g2_${i}" data-fmt="1">${a2fig[i].toFixed(1)}</output></td></tr>`).join("");
  const keys = [];
  crit.forEach((_, i) => {
    set(`g1_${i}`, a1[i]); set(`g2_${i}`, a2fig[i]); keys.push(`g1_${i}`, `g2_${i}`);
    for (const k of [`g1_${i}`, `g2_${i}`]) $(`input[data-bind="${k}"]`).addEventListener("input", (e) => set(k, Number(e.target.value)));
  });
  watch(keys, () => {
    const g1 = crit.map((_, i) => get(`g1_${i}`)), g2 = crit.map((_, i) => get(`g2_${i}`));
    const s1 = g1.reduce((a, b) => a + b, 0), s2 = g2.reduce((a, b) => a + b, 0);
    tex($("#eq7-sub"),
      `\\mathrm{Score}(A^{(1)})=\\tfrac{${f1(s1)}}{5}=${(s1 / 5).toFixed(2)},\\quad \\mathrm{Score}(A^{(2)})=\\tfrac{${f1(s2)}}{5}=${(s2 / 5).toFixed(2)}\\quad(\\times5:\\ ${f1(s1)}\\ \\text{vs}\\ ${f1(s2)})`);
    const win = s2 > s1 ? "A^{(2)}" : s1 > s2 ? "A^{(1)}" : "\\text{tie (rule not stated)}";
    tex($("#eq9-sub"), `A^{*}=\\arg\\max=${win}\\qquad\\text{code: } A^{*}=\\text{the judge's own “choice”}`);
  });
}
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

/* ---------- 06 cost ---------- */
function s06() {
  const btns = $$("[data-cost]");
  const fill = (k) => { for (const td of $$(`#cost [data-c-${k}]`)) td.textContent = td.getAttribute(`data-c-${k}`); };
  for (const b of btns) b.addEventListener("click", () => { pick(btns, b); fill(b.dataset.cost); });
  fill("gpt");
}

/* ---------- 07 Table 2 ---------- */
const T2 = {
  "qwen|qvl": ["F221", "F222", "F223", "F224"],
  "qwen|nano": ["F225", "F226", "F227", "F228"],
  "gpt|qvl": ["F221", "F229", "F230", "F231"],
  "gpt|nano": ["F232", "F233", "F234", "F235"],
};
const STAGES = [["Zero-shot", "零樣本"], ["+ Caption", "＋描述"], ["+ Few-shot", "＋示範"], ["+ Judge", "＋評審"]];

function ztest(p1, p2, n) {
  const pb = (p1 + p2) / 2;
  return (p2 - p1) / Math.sqrt(pb * (1 - pb) * (2 / n));
}

function s07() {
  const st = { gen: "qwen", vqa: "nano", met: "disease", sel: 3 };
  const N = fact("F121:q");
  const draw = () => {
    const ids = T2[`${st.gen}|${st.vqa}`];
    const vals = ids.map((id) => fact(`${id}:${st.met}`));
    const max = st.met === "qa" ? 100 : 70;
    const unit = st.met === "qa" ? "" : "%";
    $("#t2-bars").innerHTML = vals.map((v, i) =>
      `<div class="bar" role="button" tabindex="0" data-i="${i}" aria-pressed="${i === st.sel}">` +
      `<span>${L(...STAGES[i])}${i === 0 && st.gen === "gpt" && st.vqa === "qvl" ? " *" : ""}</span>` +
      `<span class="track"><span class="fill ${i === 1 ? "cap" : i === 3 ? "judge" : ""}" style="width:${(v / max) * 100}%"></span></span>` +
      `<output>${v.toFixed(st.met === "qa" ? 1 : 2)}${unit}</output></div>`).join("")
      + (st.gen === "gpt" && st.vqa === "qvl" ? `<p class="demo-note">* ${L("No zero-shot row in this block; the Qwen-caption block's row is used (zero-shot uses no caption).", "這一區沒有零樣本列，借用 Qwen 描述區的那一列（零樣本不用描述）。")}</p>` : "");
    for (const b of $$("#t2-bars .bar[data-i]")) {
      const go = () => { st.sel = Math.max(1, Number(b.dataset.i)); draw(); };
      b.addEventListener("click", go);
      b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    }
    const tbody = $("#t2-steps tbody");
    tbody.innerHTML = [1, 2, 3].map((i) => {
      const d = vals[i] - vals[i - 1];
      const z = st.met === "qa" ? null : ztest(vals[i - 1] / 100, vals[i] / 100, N);
      return `<tr${i === st.sel ? ' class="sel"' : ""}><td>${L(...STAGES[i])}</td><td class="v">${d >= 0 ? "+" : "−"}${Math.abs(d).toFixed(2)}</td>` +
        `<td class="v">${z === null ? "—" : (z >= 0 ? "" : "−") + Math.abs(z).toFixed(2) + (Math.abs(z) < 1.96 ? " n.s." : "")}</td></tr>`;
    }).join("");
    if (st.met === "qa") {
      tex($("#t2-z"), `\\text{${L(`Knowledge QA has ${fact("F122:n")} questions: no z.`, `知識問答只有 ${fact("F122:n")} 題：不算 z`)}}`);
    } else {
      const p1 = vals[st.sel - 1] / 100, p2 = vals[st.sel] / 100, pb = (p1 + p2) / 2, z = ztest(p1, p2, N);
      tex($("#t2-z"), `z=\\frac{${p2.toFixed(4)}-${p1.toFixed(4)}}{\\sqrt{${pb.toFixed(4)}(1-${pb.toFixed(4)})\\cdot\\frac{2}{${N}}}}=${z.toFixed(2)}`);
    }
  };
  for (const b of $$("[data-pick]")) b.addEventListener("click", () => {
    st[b.dataset.pick] = b.dataset.val;
    pick($$(`[data-pick="${b.dataset.pick}"]`), b);
    draw();
  });
  for (const b of $$("[data-show]")) b.addEventListener("click", () => {
    const [g, v, m] = b.dataset.show.split(",");
    st.gen = g; st.vqa = v; st.met = m; st.sel = 1;
    for (const k of ["gen", "vqa", "met"]) for (const x of $$(`[data-pick="${k}"]`)) x.setAttribute("aria-pressed", String(x.dataset.val === st[k]));
    draw();
  });
  draw();
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
}

/* ---------- 08 Table 5 ---------- */
const COLS = ["dis", "ins", "spe", "man", "sym"];
const NS = { dis: 139, ins: 144, spe: 145, man: 161, sym: 178 };
const T5 = [
  ["F275", "GPT-5-Nano", "Zero-shot (no caption)", true],
  ["F276", "GPT-5-Nano", "Zero-shot (caption, refined)", true],
  ["F277", "GPT-5-Nano", "+ Few-shot", false],
  ["F278", "GPT-5-Nano", "+ LLM-as-a-Judge", true],
  ["F279", "Qwen-VL-Chat", "Zero-shot (no caption)", false],
  ["F280", "Qwen-VL-Chat", "Zero-shot (caption, refined)", false],
  ["F281", "Qwen-VL-Chat", "+ Few-shot", false],
  ["F282", "Qwen-VL-Chat", "+ LLM-as-a-Judge", true],
];
const isWhole = (p, n) => Math.abs(Math.round((p * n) / 100) / n * 100 - p) < 0.006;

function s08() {
  const st = { recover: true, swap: false, all: false, sel: "F278" };
  const draw = () => {
    const tb = $("#t5 tbody");
    tb.innerHTML = T5.filter((r) => st.all || r[3]).map(([id, m, step]) => {
      const p = COLS.map((c) => fact(`${id}:${c}`));
      const cells = COLS.map((c, i) => {
        const v = p[i];
        let cls = "";
        let extra = "";
        if (st.recover) {
          const ok = isWhole(v, NS[c]);
          cls = ok ? "ok" : "bad";
          const k = (v * NS[c]) / 100;
          extra = `<br><span class="mono" style="font-size:.8em">${k.toFixed(2)}</span>`;
        }
        return `<td class="${cls}">${v.toFixed(2)}${extra}</td>`;
      }).join("");
      return `<tr data-row="${id}"${id === st.sel ? ' class="sel"' : ""} tabindex="0" role="button"><td>${m}<br><span class="kind">${step}</span></td>${cells}<td>${fact(`${id}:avg`).toFixed(2)}</td></tr>`;
    }).join("");
    for (const tr of $$("#t5 tbody tr")) {
      const go = () => { st.sel = tr.dataset.row; draw(); };
      tr.addEventListener("click", go);
      tr.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    }
    const p = Object.fromEntries(COLS.map((c) => [c, fact(`${st.sel}:${c}`)]));
    const flagged = ["F276", "F278", "F282"].includes(st.sel);
    const doSwap = st.swap && flagged;
    const spe = doSwap ? p.man : p.spe, man = doSwap ? p.spe : p.man;
    const avg = (139 * p.dis + 144 * p.ins + 145 * spe + 161 * man + 178 * p.sym) / 767;
    const printed = fact(`${st.sel}:avg`);
    const sub = $("#t5-sub");
    sub.innerHTML = '<div class="f"></div><p class="mono t5-diff"></p>';
    tex(sub.querySelector(".f"),
      `\\frac{139(${p.dis})+144(${p.ins})+145(${spe})+161(${man})+178(${p.sym})}{767}=${avg.toFixed(2)}`);
    const diff = Math.abs(avg - printed) < 0.005 ? 0 : avg - printed;
    sub.querySelector(".t5-diff").textContent =
      `${L("printed", "表上")} ${printed.toFixed(2)}  →  ${L("difference", "差")} ${diff >= 0 ? "+" : "−"}${Math.abs(diff).toFixed(2)}` +
      (doSwap ? `  (${L("Species and Mgmt swapped", "物種與管理已對調")})` : st.swap ? `  (${L("clean row: no swap needed", "這一列本來就整除，不需對調")})` : "");
  };
  const tog = (id, key) => {
    const b = $(id);
    b.addEventListener("click", () => { st[key] = !st[key]; b.setAttribute("aria-pressed", String(st[key])); draw(); });
  };
  tog("#t5-recover", "recover"); tog("#t5-swap", "swap"); tog("#t5-all", "all");
  draw();
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
}

/* ---------- 09 validation ---------- */
function s09() {
  set("po", 0.96); set("pe", 0.6);
  watch(["po", "pe"], () => {
    const po = get("po"), pe = get("pe");
    tex($("#eq10-sub"), `\\kappa=\\frac{${po.toFixed(3)}-${pe.toFixed(2)}}{1-${pe.toFixed(2)}}=${((po - pe) / (1 - pe)).toFixed(2)}`);
  });
  const rows = [
    [L("Judge-selected (p.12)", "評審選中（p.12）"), fact("F334:sel"), "judge"],
    [L("Random pick (p.12)", "隨機挑一個（p.12）"), fact("F334:rand"), ""],
    [L("Best in Table 2", "表 2 最好"), fact("F244"), "cap"],
  ];
  const draw = () => {
    $("#v-bars").innerHTML = `<p class="kind" style="margin:0 0 4px">${L("CDDMBench disease “correct”", "CDDMBench 病害「正確」")}</p>` +
      rows.map(([t, v, c]) => `<div class="bar"><span>${t}</span><span class="track"><span class="fill ${c}" style="width:${v}%"></span></span><output>${v.toFixed(v % 1 ? 2 : 0)}%</output></div>`).join("");
  };
  draw();
}

export function initScreens() {
  s01(); s02(); s03(); s04(); s05(); s06(); s07(); s08(); s09();
}
