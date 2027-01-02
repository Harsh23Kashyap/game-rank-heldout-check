(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))t(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&t(r)}).observe(document,{childList:!0,subtree:!0});function l(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function t(i){if(i.ep)return;i.ep=!0;const o=l(i);fetch(i.href,o)}})();async function E(){const e=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!e.ok)throw new Error(`HTTP ${e.status}`);const s=await e.json();if(s.schema!==1||!Array.isArray(s.claims))throw new Error("unexpected data shape");return s}function j(e,s){try{const l=localStorage.getItem(e);if(!l)return s;const t=JSON.parse(l);return typeof t=="object"&&t!==null?{...s,...t}:s}catch{return s}}function A(e,s){try{localStorage.setItem(e,JSON.stringify(s))}catch{}}function O(e,s,l,t){const i={schema:1,package_version:l.package_version,data_sha256:l.data_sha256,claim_ids:t,exported_at:new Date().toISOString(),...s},o=new Blob([JSON.stringify(i,null,1)],{type:"application/json"}),r=document.createElement("a");r.href=URL.createObjectURL(o),r.download=e,r.click(),URL.revokeObjectURL(r.href)}const M=window.matchMedia("(prefers-reduced-motion: reduce)");class H{constructor(s,l,t,i){this.steps=s,this.intervalMs=l,this.onStep=t,this.onState=i,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if(M.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(s){this.step=Math.max(0,Math.min(s,this.steps-1)),this.onStep(this.step)}stop(s){window.clearInterval(this.timer),this.timer=void 0,this.onState(s)}}const _="study-079-bench",b=document.querySelector("#status"),q=document.querySelector("#error"),m=document.querySelector("#app"),u=e=>e.replace(/[&<>"]/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[s]),y=e=>e.toFixed(2),C=e=>Number.isInteger(e)?String(e):e.toFixed(1);function p(e,s){const l=e.claims.find(t=>t.id===s);return l?`<span class="claim" data-claim="${s}">${u(l.text)} <span class="cid">[${s}]</span></span>`:""}function x(e){return e.d<0?"fitted":e.d>0?"control":"equal"}function S(e,s,l){const o=n=>40+(n-1)*34,r={fitted:58,truth:128,control:198},w=Array.from({length:8},(n,d)=>d+1).map(n=>`<line class="slot" x1="22" x2="234" y1="${o(n)}" y2="${o(n)}"/><text class="slotnum" x="8" y="${o(n)+4}">${n}</text>`).join(""),g=(n,d)=>`<line class="span" x1="${n}" x2="${n}" y1="${o(d)}" y2="${o(e.rank)}"/><line class="span" x1="${n}" x2="${r.truth}" y1="${o(e.rank)}" y2="${o(e.rank)}" stroke-dasharray="2 3"/>`,h=`${s}, held-out model ${e.model}: true rank ${C(e.rank)}, fitted prediction ${y(e.pred_fit)}, control prediction ${y(e.pred_ctrl)}; ${x(e)==="equal"?"both equally close":`the ${x(e)} prediction is closer`}.`;return`<svg class="rail" viewBox="0 0 248 330" role="img" aria-labelledby="${l}-t"><title id="${l}-t">${u(h)}</title>
    <text class="colhead" x="${r.fitted}" y="18">fitted</text><text class="colhead" x="${r.truth}" y="18">true</text><text class="colhead" x="${r.control}" y="18">control</text>
    ${w}${g(r.fitted,e.pred_fit)}${g(r.control,e.pred_ctrl)}
    <circle class="peg-fit" cx="${r.fitted}" cy="${o(e.pred_fit)}" r="9"/>
    <circle class="peg-ctrl" cx="${r.control}" cy="${o(e.pred_ctrl)}" r="9"/>
    <circle class="peg-true" cx="${r.truth}" cy="${o(e.rank)}" r="10"/>
    <text class="pegval" x="${r.fitted}" y="${o(e.pred_fit)+26}">${y(e.pred_fit)}</text>
    <text class="pegval" x="${r.control}" y="${o(e.pred_ctrl)+26}">${y(e.pred_ctrl)}</text>
    <text class="pegval true" x="${r.truth}" y="${o(e.rank)+27}">${C(e.rank)}</text>
  </svg>`}function P(e){const r=h=>280+h/e.margin*130,w=e.games.map((h,n)=>{const d=e.per_game_d[h.id],a=30+n*44,c=Math.min(280,r(d)),v=Math.abs(r(d)-280),$=e.claims.find(f=>f.id==="C5").text.match(new RegExp(`${h.name} (minus )?([0-9]+(?:\\.[0-9]+)?)`)),k=$?`${$[1]?"minus ":""}${$[2]}`:"";return`<text class="glabel" x="138" y="${a+20}">${u(h.name)}</text><rect class="bar" x="${c}" y="${a+6}" width="${v}" height="20"/><text class="bval" x="${r(d)+(d<0?-8:8)}" y="${a+21}" text-anchor="${d<0?"end":"start"}">${k}</text>`}).join(""),g=30+e.games.length*44+30;return`<svg class="chart" viewBox="0 0 520 ${g}" role="img" aria-labelledby="chart-t"><title id="chart-t">Mean held-out difference per game, fitted error minus control error, inside a band from minus 0.5 to 0.5 rank. ${u(e.claims.find(h=>h.id==="C5").text)}</title>
    <rect class="band" x="${r(-e.margin)}" y="20" width="${r(e.margin)-r(-e.margin)}" height="${g-50}"/>
    <line class="zero" x1="280" x2="280" y1="16" y2="${g-26}"/>
    <text class="axis" x="${r(-e.margin)}" y="${g-8}" text-anchor="middle">minus 0.5</text><text class="axis" x="280" y="${g-8}" text-anchor="middle">0</text><text class="axis" x="${r(e.margin)}" y="${g-8}" text-anchor="middle">0.5</text>
    <text class="axis" x="${r(-e.margin)}" y="12">fitted closer</text><text class="axis" x="${r(e.margin)}" y="12" text-anchor="end">control closer</text>
    ${w}
  </svg>
  <div class="phone-ranks">
    <p>Fitted closer ← 0 → Control closer</p>
    ${e.games.map(h=>{const n=e.per_game_d[h.id],d=Math.abs(n)/(2*e.margin)*100,a=n<0?50-d:50,c=`${n<0?"−":n>0?"+":""}${y(Math.abs(n))} rank`;return`<div class="phone-rank-row">
        <span>${u(h.name)}</span><strong>${c}</strong>
        <div class="phone-rank-track" aria-hidden="true"><i style="left:${a}%;width:${d}%"></i></div>
      </div>`}).join("")}
    <p>Scale: −${e.margin} to +${e.margin} rank.</p>
  </div>`}function L(e,s){const l=x(e);return`<dl class="pair-list evidence">
    <dt>Game</dt><dd id="ev-game">${u(s)}</dd>
    <dt>Held-out model</dt><dd class="mono" id="ev-model">${u(e.model)}</dd>
    <dt>True rank</dt><dd class="mono">${C(e.rank)}</dd>
    <dt>Fitted prediction</dt><dd class="mono">${y(e.pred_fit)}, miss ${y(Math.abs(e.pred_fit-e.rank))}</dd>
    <dt>Control prediction</dt><dd class="mono">${y(e.pred_ctrl)}, miss ${y(Math.abs(e.pred_ctrl-e.rank))}</dd>
    <dt>Difference d</dt><dd class="mono" id="ev-d">${e.d<0?"minus ":""}${y(Math.abs(e.d))}</dd>
    <dt>Closer</dt><dd id="ev-closer">${l==="equal"?"equal":l==="fitted"?"the fitted weights":"the unweighted control"}</dd>
  </dl>`}function R(e){const s=a=>e.games.find(c=>c.id===a).name,l=(a,c)=>e.rows.find(v=>v.game===a&&v.model===c),t=j(_,{game:e.games[0].id,model:e.models[0],compare:"arms",other:e.games[1].id});e.games.some(a=>a.id===t.game)||(t.game=e.games[0].id),e.models.includes(t.model)||(t.model=e.models[0]),e.games.some(a=>a.id===t.other)||(t.other=e.games[1].id),t.compare!=="arms"&&t.compare!=="game"&&(t.compare="arms");const i=l(e.games[0].id,e.models[0]);m.innerHTML=`
  <section class="hero" aria-labelledby="q">
    <div class="hero-text">
      <h1 id="q">Do game weights predict a held-out model?</h1>
      <p class="lede">Across eight held-out models and five games, fitted game weights missed by <strong>0.161 ranks more</strong> on average than an unweighted baseline. The difference stayed within the preset half-rank tie margin.</p>
      <p class="opening-actions"><a class="button" href="#bench">Compare saved rank predictions</a><a href="#study">Read the full result</a></p>
      <details class="opening-result">
        <summary>See the interval and how the fits differ</summary>
        <p>${p(e,"C1")}</p>
        <p class="note">${p(e,"C2")}</p>
        <p class="note">The paper fits all eight models together. Here, we hold each model out in turn. <a href="#paper">See the baseline replay</a>.</p>
      </details>
    </div>
    <figure class="card saved" aria-labelledby="saved-cap">
      <figcaption id="saved-cap"><span class="label">One saved held-out cell</span> ${u(s(i.game))}, held-out model <span class="mono">${u(i.model)}</span></figcaption>
      ${S(i,s(i.game),"saved")}
      <p class="note">Filled peg: the model's true game rank. Outlined peg: the Table 3 design fitted without this model. Grey peg: the control. Each line is the miss.</p>
    </figure>
  </section>

  <div class="halves">
    <section class="card half" aria-labelledby="paper">
      <h2 id="paper">The paper: in-sample fit on 8 models</h2>
      <p>For each game, Table 3 fits the models' game rank as an offset plus non-negative weights on their ranks in 5 benchmark categories: language, physics, visual, math and coding. The paper reads each game's weights as the blend of capabilities that game probes, and scores the fit on the same 8 models it was fitted on.</p>
      <p>The paper builds a design matrix per combination of benchmark rows, scales ranks by the number of models, fits the weights by projected gradient descent and reports the mean Pearson r between fitted and observed game ranks.</p>
      <p>${p(e,"C12")}</p>
      <h3>Our replay of Table 3 on the released files</h3>
      <p>${p(e,"C7")}</p>
      <p>${p(e,"C8")}</p>
      <p class="note">Because of these misses, our test is framed against our recomputed fit on the released files, not the paper's exact numbers. Both arms use the same inputs.</p>
    </section>
    <section class="card half" id="study" aria-labelledby="study-h">
      <h2 id="study-h">Our study: each model held out, same 8 models and 5 games</h2>
      <p>Fit on the other models, predict the held-out one, and compare the miss with a control that uses an offset plus the unweighted mean of the same category ranks, fitted the same way.</p>
      <h3>Held-out result (leave-one-model-out)</h3>
      <p>${p(e,"C1")}</p>
      <p>${p(e,"C2")}</p>
      <p>${p(e,"C3")}</p>
      <h3>Control beside it (held-out error, both arms)</h3>
      <p>${p(e,"C4")}</p>
      <p class="note">This is a difference in setup from the paper: in-sample r measures fit on the models used to fit, while this test measures prediction for a model left out. The paper makes no out-of-sample claim.</p>
    </section>
  </div>

  <section class="card" aria-labelledby="chart-h">
    <h2 id="chart-h">Held-out difference per game (leave-one-model-out, 8 models each)</h2>
    <div class="scroll-region" role="region" tabindex="0" aria-label="Per game difference chart">${P(e)}</div>
    <p class="note">${p(e,"C5")} Shaded band: the preregistered equivalence margin. Right of zero means the unweighted control missed by less.</p>
  </section>

  <section class="card bench" id="bench" tabindex="-1" aria-labelledby="bench-h">
    <h2 id="bench-h">Cell bench: one held-out game and model at a time</h2>
    <div class="controls">
      <fieldset><legend>Game</legend><div class="seg" id="games">${e.games.map(a=>`<label><input type="radio" name="game" value="${a.id}" data-game="${a.id}"><span>${u(a.name)}</span></label>`).join("")}</div></fieldset>
      <label class="field">Held-out model<select id="model">${e.models.map(a=>`<option value="${u(a)}">${u(a)}</option>`).join("")}</select></label>
      <fieldset><legend>Compare with</legend><div class="seg" id="compare">
        <label><input type="radio" name="compare" value="arms" data-compare="arms"><span>Fitted against control</span></label>
        <label><input type="radio" name="compare" value="game" data-compare="game"><span>This model in another game</span></label>
      </div></fieldset>
      <label class="field" id="other-wrap">Other game<select id="other">${e.games.map(a=>`<option value="${a.id}">${u(a.name)}</option>`).join("")}</select></label>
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
      <p>${p(e,"C9")}</p><p>${p(e,"C10")}</p><p>${p(e,"C11")}</p>
    </details>
    <details><summary>Development slice (Sokoban, excluded from the result)</summary>
      <p>${p(e,"C6")}</p>
    </details>
    <details><summary>Methods and limits</summary>
      <p>${p(e,"C13")}</p>
      <ul>
        <li>The 8 models are the only independent units, so the bootstrap interval is coarse; another set of models could move it.</li>
        <li>Game ranks are rebuilt from per-run scores in the released rank file; the paper's own rank column is not released.</li>
        <li>Ranks are treated as interval values, and averaged tie ranks are truncated to integers as in the release.</li>
        <li>Novelty of the held-out check against later work was not searched.</li>
      </ul>
    </details>
    <details><summary>Evidence and claims</summary>
      <ul class="claims">${e.claims.map(a=>`<li>${p(e,a.id)}</li>`).join("")}</ul>
      <p class="mono small-print">data sha256 ${u(e.data_sha256)}</p>
    </details>
    <details><summary>Sources and licenses</summary>
      <ul>
        <li>Paper: lmgame-Bench: How Good are LLMs at Playing Games?, arXiv 2505.15146v2, <a href="https://arxiv.org/abs/2505.15146v2">arxiv.org/abs/2505.15146v2</a>.</li>
        <li>Released outputs: GamingAgent repository, MIT license, <a href="https://github.com/lmgame-org/GamingAgent">github.com/lmgame-org/GamingAgent</a>.</li>
        <li>Interface review used the Unslop signs list by Damir Sokolovsky, CC BY 4.0.</li>
      </ul>
    </details>
  </section>`;const o=m.querySelector("#model"),r=m.querySelector("#other"),w=m.querySelector("#other-wrap"),g=m.querySelector("#play"),h=m.querySelector("#playstate"),n=(a=!1)=>{const c=l(t.game,t.model);m.querySelectorAll("input[name=game]").forEach(f=>f.checked=f.value===t.game),m.querySelectorAll("input[name=compare]").forEach(f=>f.checked=f.value===t.compare),o.value=t.model,r.value=t.other,w.hidden=t.compare!=="game",m.querySelector("#bench-rail").innerHTML=S(c,s(c.game),"bench"),m.querySelector("#bench-ev").innerHTML=L(c,s(c.game));const v=m.querySelector("#bench-compare");if(t.compare==="game"){const f=l(t.other,t.model);v.innerHTML=`<h3>Same model in ${u(s(f.game))}</h3>${S(f,s(f.game),"cmp")}${L(f,s(f.game)).replace(/id="ev-[a-z]+"/g,"")}`}else v.innerHTML=`<h3>Fitted against control in this cell</h3><p>The fitted weights miss by ${y(Math.abs(c.pred_fit-c.rank))} rank and the unweighted control by ${y(Math.abs(c.pred_ctrl-c.rank))}, so ${x(c)==="fitted"?"the fitted weights are closer here":x(c)==="control"?"the control is closer here":"they are equally close"}.</p>`;const $=x(c),k=$==="fitted"?"The fitted weights are closer.":$==="control"?"The unweighted control is closer.":"The predictions are equally close.";m.querySelector("#bench-status").textContent=a?`${s(c.game)}, ${t.model}. ${k}${t.compare==="game"?` Comparing with ${s(t.other)}.`:""}`:"",A(_,t)};m.querySelector("#games").addEventListener("change",a=>{t.game=a.target.value,d.pause(),n(!0)}),m.querySelector("#compare").addEventListener("change",a=>{t.compare=a.target.value,d.pause(),n(!0)}),o.addEventListener("change",()=>{t.model=o.value,d.pause(),n(!0)}),r.addEventListener("change",()=>{t.other=r.value,d.pause(),n(!0)});const d=new H(e.games.length,1200,a=>{t.game=e.games[a].id,n()},a=>{h.textContent=a,g.textContent=a==="playing"?"Pause":"Step through the games"});g.hidden=M.matches,g.addEventListener("click",()=>{h.textContent==="playing"?d.pause():(h.textContent==="done"&&d.reset(),d.play())}),m.querySelector("#export").addEventListener("click",()=>{const a=l(t.game,t.model),c=[a];t.compare==="game"&&c.push(l(t.other,t.model));const v=c.map($=>({...$,game_name:s($.game),closer:x($)}));O(`study-079-cell-${a.game}.json`,{compare:t.compare,cells:v},e,["C1","C4","C5"])}),n()}async function T(){b.hidden=!1,b.setAttribute("aria-busy","true"),b.textContent="Loading saved results",q.hidden=!0;try{const e=await E();if(!Array.isArray(e.rows)||!Array.isArray(e.games)||!Array.isArray(e.models))throw new Error("unexpected data shape");R(e),m.hidden=!1,m.setAttribute("data-ready",""),b.setAttribute("aria-busy","false"),b.textContent="Saved results loaded",b.hidden=!0}catch{b.setAttribute("aria-busy","false"),b.textContent="",q.hidden=!1}}document.querySelector("#retry").addEventListener("click",()=>{T()});T();
