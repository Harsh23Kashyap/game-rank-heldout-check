import "./base.css";
import "./site.css";
import { loadData, type StudyData } from "./data";
import { readPrefs, writePrefs } from "./prefs";
import { downloadJson } from "./export";
import { Playback, reducedMotion } from "./playback";

interface Row { game: string; model: string; rank: number; pred_fit: number; pred_ctrl: number; d: number }
interface Game { id: string; name: string }
interface Data extends StudyData { games: Game[]; models: string[]; rows: Row[]; per_game_d: Record<string, number>; margin: number; decision: string }

const PREFS_KEY = "study-079-bench";
const status = document.querySelector<HTMLElement>("#status")!;
const errorBox = document.querySelector<HTMLElement>("#error")!;
const app = document.querySelector<HTMLElement>("#app")!;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const f2 = (x: number) => x.toFixed(2);
const fRank = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(1));

function claim(data: Data, id: string): string {
  const c = data.claims.find((x) => x.id === id);
  return c ? `<span class="claim" data-claim="${id}">${esc(c.text)} <span class="cid">[${id}]</span></span>` : "";
}

function closer(r: Row): "fitted" | "control" | "equal" {
  return r.d < 0 ? "fitted" : r.d > 0 ? "control" : "equal";
}

// Rank 1 sits at the top of the rail, rank 8 at the bottom, as on a standings card.
function rail(r: Row, gameName: string, idPrefix: string): string {
  const top = 40, step = 34, y = (k: number) => top + (k - 1) * step;
  const cols = { fitted: 58, truth: 128, control: 198 };
  const slots = Array.from({ length: 8 }, (_, i) => i + 1)
    .map((k) => `<line class="slot" x1="22" x2="234" y1="${y(k)}" y2="${y(k)}"/><text class="slotnum" x="8" y="${y(k) + 4}">${k}</text>`)
    .join("");
  const span = (x: number, from: number) => `<line class="span" x1="${x}" x2="${x}" y1="${y(from)}" y2="${y(r.rank)}"/><line class="span" x1="${x}" x2="${cols.truth}" y1="${y(r.rank)}" y2="${y(r.rank)}" stroke-dasharray="2 3"/>`;
  const label = `${gameName}, held-out model ${r.model}: true rank ${fRank(r.rank)}, fitted prediction ${f2(r.pred_fit)}, control prediction ${f2(r.pred_ctrl)}; ${closer(r) === "equal" ? "both equally close" : `the ${closer(r)} prediction is closer`}.`;
  return `<svg class="rail" viewBox="0 0 248 330" role="img" aria-labelledby="${idPrefix}-t"><title id="${idPrefix}-t">${esc(label)}</title>
    <text class="colhead" x="${cols.fitted}" y="18">fitted</text><text class="colhead" x="${cols.truth}" y="18">true</text><text class="colhead" x="${cols.control}" y="18">control</text>
    ${slots}${span(cols.fitted, r.pred_fit)}${span(cols.control, r.pred_ctrl)}
    <circle class="peg-fit" cx="${cols.fitted}" cy="${y(r.pred_fit)}" r="9"/>
    <circle class="peg-ctrl" cx="${cols.control}" cy="${y(r.pred_ctrl)}" r="9"/>
    <circle class="peg-true" cx="${cols.truth}" cy="${y(r.rank)}" r="10"/>
    <text class="pegval" x="${cols.fitted}" y="${y(r.pred_fit) + 26}">${f2(r.pred_fit)}</text>
    <text class="pegval" x="${cols.control}" y="${y(r.pred_ctrl) + 26}">${f2(r.pred_ctrl)}</text>
    <text class="pegval true" x="${cols.truth}" y="${y(r.rank) + 27}">${fRank(r.rank)}</text>
  </svg>`;
}

function chart(data: Data): string {
  const w = 520, rowH = 44, left = 150, scale = 260, zero = left + scale / 2;
  const x = (v: number) => zero + (v / data.margin) * (scale / 2);
  const rows = data.games.map((g, i) => {
    const v = data.per_game_d[g.id], yy = 30 + i * rowH;
    const x0 = Math.min(zero, x(v)), wBar = Math.abs(x(v) - zero);
    const shown = data.claims.find((c) => c.id === "C5")!.text.match(new RegExp(`${g.name} (minus )?([0-9]+(?:\\.[0-9]+)?)`));
    const text = shown ? `${shown[1] ? "minus " : ""}${shown[2]}` : "";
    return `<text class="glabel" x="${left - 12}" y="${yy + 20}">${esc(g.name)}</text><rect class="bar" x="${x0}" y="${yy + 6}" width="${wBar}" height="20"/><text class="bval" x="${x(v) + (v < 0 ? -8 : 8)}" y="${yy + 21}" text-anchor="${v < 0 ? "end" : "start"}">${text}</text>`;
  }).join("");
  const h = 30 + data.games.length * rowH + 30;
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="chart-t"><title id="chart-t">Mean held-out difference per game, fitted error minus control error, inside a band from minus 0.5 to 0.5 rank. ${esc(data.claims.find((c) => c.id === "C5")!.text)}</title>
    <rect class="band" x="${x(-data.margin)}" y="20" width="${x(data.margin) - x(-data.margin)}" height="${h - 50}"/>
    <line class="zero" x1="${zero}" x2="${zero}" y1="16" y2="${h - 26}"/>
    <text class="axis" x="${x(-data.margin)}" y="${h - 8}" text-anchor="middle">minus 0.5</text><text class="axis" x="${zero}" y="${h - 8}" text-anchor="middle">0</text><text class="axis" x="${x(data.margin)}" y="${h - 8}" text-anchor="middle">0.5</text>
    <text class="axis" x="${x(-data.margin)}" y="12">fitted closer</text><text class="axis" x="${x(data.margin)}" y="12" text-anchor="end">control closer</text>
    ${rows}
  </svg>
  <div class="phone-ranks">
    <p>Fitted closer ← 0 → Control closer</p>
    ${data.games.map((game) => {
      const difference = data.per_game_d[game.id];
      const percent = Math.abs(difference) / (2 * data.margin) * 100;
      const start = difference < 0 ? 50 - percent : 50;
      const label = `${difference < 0 ? "−" : difference > 0 ? "+" : ""}${f2(Math.abs(difference))} rank`;
      return `<div class="phone-rank-row">
        <span>${esc(game.name)}</span><strong>${label}</strong>
        <div class="phone-rank-track" aria-hidden="true"><i style="left:${start}%;width:${percent}%"></i></div>
      </div>`;
    }).join("")}
    <p>Scale: −${data.margin} to +${data.margin} rank.</p>
  </div>`;
}

function evidence(r: Row, gameName: string): string {
  const c = closer(r);
  return `<dl class="pair-list evidence">
    <dt>Game</dt><dd id="ev-game">${esc(gameName)}</dd>
    <dt>Held-out model</dt><dd class="mono" id="ev-model">${esc(r.model)}</dd>
    <dt>True rank</dt><dd class="mono">${fRank(r.rank)}</dd>
    <dt>Fitted prediction</dt><dd class="mono">${f2(r.pred_fit)}, miss ${f2(Math.abs(r.pred_fit - r.rank))}</dd>
    <dt>Control prediction</dt><dd class="mono">${f2(r.pred_ctrl)}, miss ${f2(Math.abs(r.pred_ctrl - r.rank))}</dd>
    <dt>Difference d</dt><dd class="mono" id="ev-d">${r.d < 0 ? "minus " : ""}${f2(Math.abs(r.d))}</dd>
    <dt>Closer</dt><dd id="ev-closer">${c === "equal" ? "equal" : c === "fitted" ? "the fitted weights" : "the unweighted control"}</dd>
  </dl>`;
}

function render(data: Data): void {
  const gameName = (id: string) => data.games.find((g) => g.id === id)!.name;
  const row = (game: string, model: string) => data.rows.find((r) => r.game === game && r.model === model)!;
  const prefs = readPrefs(PREFS_KEY, { game: data.games[0].id, model: data.models[0], compare: "arms", other: data.games[1].id });
  if (!data.games.some((g) => g.id === prefs.game)) prefs.game = data.games[0].id;
  if (!data.models.includes(prefs.model)) prefs.model = data.models[0];
  if (!data.games.some((g) => g.id === prefs.other)) prefs.other = data.games[1].id;
  if (prefs.compare !== "arms" && prefs.compare !== "game") prefs.compare = "arms";
  const saved = row(data.games[0].id, data.models[0]);

  app.innerHTML = `
  <section class="hero" aria-labelledby="q">
    <div class="hero-text">
      <h1 id="q">Do game weights predict a held-out model?</h1>
      <p class="lede">Across eight held-out models and five games, fitted game weights missed by <strong>0.161 ranks more</strong> on average than an unweighted baseline. The difference stayed within the preset half-rank tie margin.</p>
      <p class="opening-actions"><a class="button" href="#bench">Compare saved rank predictions</a><a href="#study">Read the full result</a></p>
      <details class="opening-result">
        <summary>See the interval and how the fits differ</summary>
        <p>${claim(data, "C1")}</p>
        <p class="note">${claim(data, "C2")}</p>
        <p class="note">The paper fits all eight models together. Here, we hold each model out in turn. <a href="#paper">See the baseline replay</a>.</p>
      </details>
    </div>
    <figure class="card saved" aria-labelledby="saved-cap">
      <figcaption id="saved-cap"><span class="label">One saved held-out cell</span> ${esc(gameName(saved.game))}, held-out model <span class="mono">${esc(saved.model)}</span></figcaption>
      ${rail(saved, gameName(saved.game), "saved")}
      <p class="note">Filled peg: the model's true game rank. Outlined peg: the Table 3 design fitted without this model. Grey peg: the control. Each line is the miss.</p>
    </figure>
  </section>

  <div class="halves">
    <section class="card half" aria-labelledby="paper">
      <h2 id="paper">The paper: in-sample fit on 8 models</h2>
      <p>For each game, Table 3 fits the models' game rank as an offset plus non-negative weights on their ranks in 5 benchmark categories: language, physics, visual, math and coding. The paper reads each game's weights as the blend of capabilities that game probes, and scores the fit on the same 8 models it was fitted on.</p>
      <p>The paper builds a design matrix per combination of benchmark rows, scales ranks by the number of models, fits the weights by projected gradient descent and reports the mean Pearson r between fitted and observed game ranks.</p>
      <p>${claim(data, "C12")}</p>
      <h3>Our replay of Table 3 on the released files</h3>
      <p>${claim(data, "C7")}</p>
      <p>${claim(data, "C8")}</p>
      <p class="note">Because of these misses, our test is framed against our recomputed fit on the released files, not the paper's exact numbers. Both arms use the same inputs.</p>
    </section>
    <section class="card half" id="study" aria-labelledby="study-h">
      <h2 id="study-h">Our study: each model held out, same 8 models and 5 games</h2>
      <p>Fit on the other models, predict the held-out one, and compare the miss with a control that uses an offset plus the unweighted mean of the same category ranks, fitted the same way.</p>
      <h3>Held-out result (leave-one-model-out)</h3>
      <p>${claim(data, "C1")}</p>
      <p>${claim(data, "C2")}</p>
      <p>${claim(data, "C3")}</p>
      <h3>Control beside it (held-out error, both arms)</h3>
      <p>${claim(data, "C4")}</p>
      <p class="note">This is a difference in setup from the paper: in-sample r measures fit on the models used to fit, while this test measures prediction for a model left out. The paper makes no out-of-sample claim.</p>
    </section>
  </div>

  <section class="card" aria-labelledby="chart-h">
    <h2 id="chart-h">Held-out difference per game (leave-one-model-out, 8 models each)</h2>
    <div class="scroll-region" role="region" tabindex="0" aria-label="Per game difference chart">${chart(data)}</div>
    <p class="note">${claim(data, "C5")} Shaded band: the preregistered equivalence margin. Right of zero means the unweighted control missed by less.</p>
  </section>

  <section class="card bench" id="bench" tabindex="-1" aria-labelledby="bench-h">
    <h2 id="bench-h">Cell bench: one held-out game and model at a time</h2>
    <div class="controls">
      <fieldset><legend>Game</legend><div class="seg" id="games">${data.games.map((g) => `<label><input type="radio" name="game" value="${g.id}" data-game="${g.id}"><span>${esc(g.name)}</span></label>`).join("")}</div></fieldset>
      <label class="field">Held-out model<select id="model">${data.models.map((m) => `<option value="${esc(m)}">${esc(m)}</option>`).join("")}</select></label>
      <fieldset><legend>Compare with</legend><div class="seg" id="compare">
        <label><input type="radio" name="compare" value="arms" data-compare="arms"><span>Fitted against control</span></label>
        <label><input type="radio" name="compare" value="game" data-compare="game"><span>This model in another game</span></label>
      </div></fieldset>
      <label class="field" id="other-wrap">Other game<select id="other">${data.games.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join("")}</select></label>
    </div>
    <p id="bench-status" class="note" role="status" aria-atomic="true"></p>
    <div class="bench-body">
      <div id="bench-rail"></div>
      <div><h3>Evidence for this cell</h3><div id="bench-ev"></div></div>
      <div id="bench-compare"></div>
    </div>
    <div class="actions">
      <button id="export" type="button" class="primary">Export this cell</button>
      <button id="play" type="button" class="secondary">Step through the games</button>
      <span class="mono" id="playstate" aria-live="polite">paused</span>
    </div>
    <p class="note">Values in the bench come from results/extension/extension.json through the checked projection. The export carries the package version, the data sha256 and the claim ids, and website/tools/check_export.py accepts it only if every value matches.</p>
  </section>

  <section class="disclosures" aria-label="Details">
    <details><summary>Checks on our result</summary>
      <p>${claim(data, "C9")}</p><p>${claim(data, "C10")}</p><p>${claim(data, "C11")}</p>
    </details>
    <details><summary>Development slice (Sokoban, excluded from the result)</summary>
      <p>${claim(data, "C6")}</p>
    </details>
    <details><summary>Methods and limits</summary>
      <p>${claim(data, "C13")}</p>
      <ul>
        <li>The 8 models are the only independent units, so the bootstrap interval is coarse; another set of models could move it.</li>
        <li>Game ranks are rebuilt from per-run scores in the released rank file; the paper's own rank column is not released.</li>
        <li>Ranks are treated as interval values, and averaged tie ranks are truncated to integers as in the release.</li>
        <li>Novelty of the held-out check against later work was not searched.</li>
      </ul>
    </details>
    <details><summary>Evidence and claims</summary>
      <ul class="claims">${data.claims.map((c) => `<li>${claim(data, c.id)}</li>`).join("")}</ul>
      <p class="mono small-print">data sha256 ${esc(data.data_sha256)}</p>
    </details>
    <details><summary>Sources and licenses</summary>
      <ul>
        <li>Paper: lmgame-Bench: How Good are LLMs at Playing Games?, arXiv 2505.15146v2, <a href="https://arxiv.org/abs/2505.15146v2">arxiv.org/abs/2505.15146v2</a>.</li>
        <li>Released outputs: GamingAgent repository, MIT license, <a href="https://github.com/lmgame-org/GamingAgent">github.com/lmgame-org/GamingAgent</a>.</li>
        <li>Interface review used the Unslop signs list by Damir Sokolovsky, CC BY 4.0.</li>
      </ul>
    </details>
  </section>`;

  const modelSel = app.querySelector<HTMLSelectElement>("#model")!;
  const otherSel = app.querySelector<HTMLSelectElement>("#other")!;
  const otherWrap = app.querySelector<HTMLElement>("#other-wrap")!;
  const playBtn = app.querySelector<HTMLButtonElement>("#play")!;
  const playState = app.querySelector<HTMLElement>("#playstate")!;

  const update = (announce = false) => {
    const r = row(prefs.game, prefs.model);
    app.querySelectorAll<HTMLInputElement>("input[name=game]").forEach((i) => (i.checked = i.value === prefs.game));
    app.querySelectorAll<HTMLInputElement>("input[name=compare]").forEach((i) => (i.checked = i.value === prefs.compare));
    modelSel.value = prefs.model;
    otherSel.value = prefs.other;
    otherWrap.hidden = prefs.compare !== "game";
    app.querySelector("#bench-rail")!.innerHTML = rail(r, gameName(r.game), "bench");
    app.querySelector("#bench-ev")!.innerHTML = evidence(r, gameName(r.game));
    const cmp = app.querySelector<HTMLElement>("#bench-compare")!;
    if (prefs.compare === "game") {
      const o = row(prefs.other, prefs.model);
      cmp.innerHTML = `<h3>Same model in ${esc(gameName(o.game))}</h3>${rail(o, gameName(o.game), "cmp")}${evidence(o, gameName(o.game)).replace(/id="ev-[a-z]+"/g, "")}`;
    } else {
      cmp.innerHTML = `<h3>Fitted against control in this cell</h3><p>The fitted weights miss by ${f2(Math.abs(r.pred_fit - r.rank))} rank and the unweighted control by ${f2(Math.abs(r.pred_ctrl - r.rank))}, so ${closer(r) === "fitted" ? "the fitted weights are closer here" : closer(r) === "control" ? "the control is closer here" : "they are equally close"}.</p>`;
    }
    const verdict = closer(r);
    const summary = verdict === "fitted" ? "The fitted weights are closer." : verdict === "control" ? "The unweighted control is closer." : "The predictions are equally close.";
    app.querySelector("#bench-status")!.textContent = announce
      ? `${gameName(r.game)}, ${prefs.model}. ${summary}${prefs.compare === "game" ? ` Comparing with ${gameName(prefs.other)}.` : ""}`
      : "";
    writePrefs(PREFS_KEY, prefs);
  };

  app.querySelector("#games")!.addEventListener("change", (e) => { prefs.game = (e.target as HTMLInputElement).value; playback.pause(); update(true); });
  app.querySelector("#compare")!.addEventListener("change", (e) => { prefs.compare = (e.target as HTMLInputElement).value; playback.pause(); update(true); });
  modelSel.addEventListener("change", () => { prefs.model = modelSel.value; playback.pause(); update(true); });
  otherSel.addEventListener("change", () => { prefs.other = otherSel.value; playback.pause(); update(true); });

  const playback = new Playback(data.games.length, 1200, (i) => { prefs.game = data.games[i].id; update(); }, (s) => {
    playState.textContent = s;
    playBtn.textContent = s === "playing" ? "Pause" : "Step through the games";
  });
  playBtn.hidden = reducedMotion.matches;
  playBtn.addEventListener("click", () => {
    if (playState.textContent === "playing") playback.pause();
    else { if (playState.textContent === "done") playback.reset(); playback.play(); }
  });

  app.querySelector("#export")!.addEventListener("click", () => {
    const r = row(prefs.game, prefs.model);
    const cells = [r];
    if (prefs.compare === "game") cells.push(row(prefs.other, prefs.model));
    const out = cells.map((c) => ({ ...c, game_name: gameName(c.game), closer: closer(c) }));
    downloadJson(`study-079-cell-${r.game}.json`, { compare: prefs.compare, cells: out }, data, ["C1", "C4", "C5"]);
  });

  update();
}

async function start(): Promise<void> {
  status.hidden = false;
  status.setAttribute("aria-busy", "true");
  status.textContent = "Loading saved results";
  errorBox.hidden = true;
  try {
    const data = (await loadData()) as Data;
    if (!Array.isArray(data.rows) || !Array.isArray(data.games) || !Array.isArray(data.models)) throw new Error("unexpected data shape");
    render(data);
    app.hidden = false;
    app.setAttribute("data-ready", "");
    status.setAttribute("aria-busy", "false");
    status.textContent = "Saved results loaded";
    status.hidden = true;
  } catch {
    status.setAttribute("aria-busy", "false");
    status.textContent = "";
    errorBox.hidden = false;
  }
}

document.querySelector("#retry")!.addEventListener("click", () => void start());
void start();
