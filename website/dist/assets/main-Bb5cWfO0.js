(function(){const a=document.createElement("link").relList;if(a&&a.supports&&a.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))t(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&t(o)}).observe(document,{childList:!0,subtree:!0});function n(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function t(i){if(i.ep)return;i.ep=!0;const r=n(i);fetch(i.href,r)}})();async function T(){const e=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!e.ok)throw new Error(`HTTP ${e.status}`);const a=await e.json();if(a.schema!==1||!Array.isArray(a.claims))throw new Error("unexpected data shape");return a}function j(e,a){try{const n=localStorage.getItem(e);if(!n)return a;const t=JSON.parse(n);return typeof t=="object"&&t!==null?{...a,...t}:a}catch{return a}}function A(e,a){try{localStorage.setItem(e,JSON.stringify(a))}catch{}}function O(e,a,n,t){const i={schema:1,package_version:n.package_version,data_sha256:n.data_sha256,claim_ids:t,exported_at:new Date().toISOString(),...a},r=new Blob([JSON.stringify(i,null,1)],{type:"application/json"}),o=document.createElement("a");o.href=URL.createObjectURL(r),o.download=e,o.click(),URL.revokeObjectURL(o.href)}const q=window.matchMedia("(prefers-reduced-motion: reduce)");class H{constructor(a,n,t,i){this.steps=a,this.intervalMs=n,this.onStep=t,this.onState=i,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if(q.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(a){this.step=Math.max(0,Math.min(a,this.steps-1)),this.onStep(this.step)}stop(a){window.clearInterval(this.timer),this.timer=void 0,this.onState(a)}}const S="study-079-bench",$=document.querySelector("#status"),C=document.querySelector("#error"),m=document.querySelector("#app"),h=e=>e.replace(/[&<>"]/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[a]),y=e=>e.toFixed(2),k=e=>Number.isInteger(e)?String(e):e.toFixed(1);function d(e,a){const n=e.claims.find(t=>t.id===a);return n?`<span class="claim" data-claim="${a}">${h(n.text)} <span class="cid">[${a}]</span></span>`:""}function v(e){return e.d<0?"fitted":e.d>0?"control":"equal"}function w(e,a,n){const r=l=>40+(l-1)*34,o={fitted:58,truth:128,control:198},x=Array.from({length:8},(l,g)=>g+1).map(l=>`<line class="slot" x1="22" x2="234" y1="${r(l)}" y2="${r(l)}"/><text class="slotnum" x="8" y="${r(l)+4}">${l}</text>`).join(""),p=(l,g)=>`<line class="span" x1="${l}" x2="${l}" y1="${r(g)}" y2="${r(e.rank)}"/><line class="span" x1="${l}" x2="${o.truth}" y1="${r(e.rank)}" y2="${r(e.rank)}" stroke-dasharray="2 3"/>`,u=`${a}, held-out model ${e.model}: true rank ${k(e.rank)}, fitted prediction ${y(e.pred_fit)}, control prediction ${y(e.pred_ctrl)}; ${v(e)==="equal"?"both equally close":`the ${v(e)} prediction is closer`}.`;return`<svg class="rail" viewBox="0 0 248 330" role="img" aria-labelledby="${n}-t"><title id="${n}-t">${h(u)}</title>
    <text class="colhead" x="${o.fitted}" y="18">fitted</text><text class="colhead" x="${o.truth}" y="18">true</text><text class="colhead" x="${o.control}" y="18">control</text>
    ${x}${p(o.fitted,e.pred_fit)}${p(o.control,e.pred_ctrl)}
    <circle class="peg-fit" cx="${o.fitted}" cy="${r(e.pred_fit)}" r="9"/>
    <circle class="peg-ctrl" cx="${o.control}" cy="${r(e.pred_ctrl)}" r="9"/>
    <circle class="peg-true" cx="${o.truth}" cy="${r(e.rank)}" r="10"/>
    <text class="pegval" x="${o.fitted}" y="${r(e.pred_fit)+26}">${y(e.pred_fit)}</text>
    <text class="pegval" x="${o.control}" y="${r(e.pred_ctrl)+26}">${y(e.pred_ctrl)}</text>
    <text class="pegval true" x="${o.truth}" y="${r(e.rank)+27}">${k(e.rank)}</text>
  </svg>`}function P(e){const o=u=>280+u/e.margin*130,x=e.games.map((u,l)=>{const g=e.per_game_d[u.id],s=30+l*44,f=Math.min(280,o(g)),c=Math.abs(o(g)-280),b=e.claims.find(E=>E.id==="C5").text.match(new RegExp(`${u.name} (minus )?([0-9]+(?:\\.[0-9]+)?)`)),M=b?`${b[1]?"minus ":""}${b[2]}`:"";return`<text class="glabel" x="138" y="${s+20}">${h(u.name)}</text><rect class="bar" x="${f}" y="${s+6}" width="${c}" height="20"/><text class="bval" x="${o(g)+(g<0?-8:8)}" y="${s+21}" text-anchor="${g<0?"end":"start"}">${M}</text>`}).join(""),p=30+e.games.length*44+30;return`<svg class="chart" viewBox="0 0 520 ${p}" role="img" aria-labelledby="chart-t"><title id="chart-t">Mean held-out difference per game, fitted error minus control error, inside a band from minus 0.5 to 0.5 rank. ${h(e.claims.find(u=>u.id==="C5").text)}</title>
    <rect class="band" x="${o(-e.margin)}" y="20" width="${o(e.margin)-o(-e.margin)}" height="${p-50}"/>
    <line class="zero" x1="280" x2="280" y1="16" y2="${p-26}"/>
    <text class="axis" x="${o(-e.margin)}" y="${p-8}" text-anchor="middle">minus 0.5</text><text class="axis" x="280" y="${p-8}" text-anchor="middle">0</text><text class="axis" x="${o(e.margin)}" y="${p-8}" text-anchor="middle">0.5</text>
    <text class="axis" x="${o(-e.margin)}" y="12">fitted closer</text><text class="axis" x="${o(e.margin)}" y="12" text-anchor="end">control closer</text>
    ${x}
  </svg>`}function _(e,a){const n=v(e);return`<dl class="pair-list evidence">
    <dt>Game</dt><dd id="ev-game">${h(a)}</dd>
    <dt>Held-out model</dt><dd class="mono" id="ev-model">${h(e.model)}</dd>
    <dt>True rank</dt><dd class="mono">${k(e.rank)}</dd>
    <dt>Fitted prediction</dt><dd class="mono">${y(e.pred_fit)}, miss ${y(Math.abs(e.pred_fit-e.rank))}</dd>
    <dt>Control prediction</dt><dd class="mono">${y(e.pred_ctrl)}, miss ${y(Math.abs(e.pred_ctrl-e.rank))}</dd>
    <dt>Difference d</dt><dd class="mono" id="ev-d">${e.d<0?"minus ":""}${y(Math.abs(e.d))}</dd>
    <dt>Closer</dt><dd id="ev-closer">${n==="equal"?"equal":n==="fitted"?"the fitted weights":"the unweighted control"}</dd>
  </dl>`}function R(e){const a=s=>e.games.find(f=>f.id===s).name,n=(s,f)=>e.rows.find(c=>c.game===s&&c.model===f),t=j(S,{game:e.games[0].id,model:e.models[0],compare:"arms",other:e.games[1].id});e.games.some(s=>s.id===t.game)||(t.game=e.games[0].id),e.models.includes(t.model)||(t.model=e.models[0]),e.games.some(s=>s.id===t.other)||(t.other=e.games[1].id),t.compare!=="arms"&&t.compare!=="game"&&(t.compare="arms");const i=n(e.games[0].id,e.models[0]);m.innerHTML=`
  <section class="hero" aria-labelledby="q">
    <div class="hero-text">
      <h1 id="q">Do game weights predict a held-out model?</h1>
      <p class="lede">lmgame-Bench fits game rankings from benchmark skills. We leave one model out, then compare its predicted rank with an unweighted control.</p>
      <div class="opening-result" aria-labelledby="opening-result-title">
        <h2 id="opening-result-title">The held-out check: no useful gain</h2>
        <p>${d(e,"C1")}</p>
        <p class="note">${d(e,"C2")}</p>
      </div>
      <p class="note">A different test from the paper's in-sample fit. Some released baseline values did not reproduce; <a href="#paper">see the mismatches</a>.</p>
      <p class="opening-actions"><a class="button" href="#bench">Compare the predictions</a><a href="#study">Read the full result</a></p>
    </div>
    <figure class="card saved" aria-labelledby="saved-cap">
      <figcaption id="saved-cap"><span class="label">One saved held-out cell</span> ${h(a(i.game))}, held-out model <span class="mono">${h(i.model)}</span></figcaption>
      ${w(i,a(i.game),"saved")}
      <p class="note">Filled peg: the model's true game rank. Outlined peg: the Table 3 design fitted without this model. Grey peg: the control. Each line is the miss.</p>
      <p><a class="button" href="#bench">Inspect any cell</a></p>
    </figure>
  </section>

  <div class="halves">
    <section class="card half" aria-labelledby="paper">
      <h2 id="paper">The paper: in-sample fit on 8 models</h2>
      <p>For each game, Table 3 fits the models' game rank as an offset plus non-negative weights on their ranks in 5 benchmark categories: language, physics, visual, math and coding. The paper reads each game's weights as the blend of capabilities that game probes, and scores the fit on the same 8 models it was fitted on.</p>
      <p>The paper builds a design matrix per combination of benchmark rows, scales ranks by the number of models, fits the weights by projected gradient descent and reports the mean Pearson r between fitted and observed game ranks.</p>
      <p>${d(e,"C12")}</p>
      <h3>Our replay of Table 3 on the released files</h3>
      <p>${d(e,"C7")}</p>
      <p>${d(e,"C8")}</p>
      <p class="note">Because of these misses, our test is framed against our recomputed fit on the released files, not the paper's exact numbers. Both arms use the same inputs.</p>
    </section>
    <section class="card half" id="study" aria-labelledby="study-h">
      <h2 id="study-h">Our study: each model held out, same 8 models and 5 games</h2>
      <p>Fit on the other models, predict the held-out one, and compare the miss with a control that uses an offset plus the unweighted mean of the same category ranks, fitted the same way.</p>
      <h3>Held-out result (leave-one-model-out)</h3>
      <p>${d(e,"C1")}</p>
      <p>${d(e,"C2")}</p>
      <p>${d(e,"C3")}</p>
      <h3>Control beside it (held-out error, both arms)</h3>
      <p>${d(e,"C4")}</p>
      <p class="note">This is a difference in setup from the paper: in-sample r measures fit on the models used to fit, while this test measures prediction for a model left out. The paper makes no out-of-sample claim.</p>
    </section>
  </div>

  <section class="card" aria-labelledby="chart-h">
    <h2 id="chart-h">Held-out difference per game (leave-one-model-out, 8 models each)</h2>
    <div class="scroll-region" role="region" tabindex="0" aria-label="Per game difference chart">${P(e)}</div>
    <p class="note">${d(e,"C5")} Shaded band: the preregistered equivalence margin. Right of zero means the unweighted control missed by less.</p>
  </section>

  <section class="card bench" id="bench" aria-labelledby="bench-h">
    <h2 id="bench-h">Cell bench: one held-out game and model at a time</h2>
    <div class="controls">
      <fieldset><legend>Game</legend><div class="seg" id="games">${e.games.map(s=>`<label><input type="radio" name="game" value="${s.id}" data-game="${s.id}"><span>${h(s.name)}</span></label>`).join("")}</div></fieldset>
      <label class="field">Held-out model<select id="model">${e.models.map(s=>`<option value="${h(s)}">${h(s)}</option>`).join("")}</select></label>
      <fieldset><legend>Compare with</legend><div class="seg" id="compare">
        <label><input type="radio" name="compare" value="arms" data-compare="arms"><span>Fitted against control</span></label>
        <label><input type="radio" name="compare" value="game" data-compare="game"><span>This model in another game</span></label>
      </div></fieldset>
      <label class="field" id="other-wrap">Other game<select id="other">${e.games.map(s=>`<option value="${s.id}">${h(s.name)}</option>`).join("")}</select></label>
    </div>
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
      <p>${d(e,"C9")}</p><p>${d(e,"C10")}</p><p>${d(e,"C11")}</p>
    </details>
    <details><summary>Development slice (Sokoban, excluded from the result)</summary>
      <p>${d(e,"C6")}</p>
    </details>
    <details><summary>Methods and limits</summary>
      <p>${d(e,"C13")}</p>
      <ul>
        <li>The 8 models are the only independent units, so the bootstrap interval is coarse; another set of models could move it.</li>
        <li>Game ranks are rebuilt from per-run scores in the released rank file; the paper's own rank column is not released.</li>
        <li>Ranks are treated as interval values, and averaged tie ranks are truncated to integers as in the release.</li>
        <li>Novelty of the held-out check against later work was not searched.</li>
      </ul>
    </details>
    <details><summary>Evidence and claims</summary>
      <ul class="claims">${e.claims.map(s=>`<li>${d(e,s.id)}</li>`).join("")}</ul>
      <p class="mono small-print">data sha256 ${h(e.data_sha256)}</p>
    </details>
    <details><summary>Sources and licenses</summary>
      <ul>
        <li>Paper: lmgame-Bench: How Good are LLMs at Playing Games?, arXiv 2505.15146v2, <a href="https://arxiv.org/abs/2505.15146v2">arxiv.org/abs/2505.15146v2</a>.</li>
        <li>Released outputs: GamingAgent repository, MIT license, <a href="https://github.com/lmgame-org/GamingAgent">github.com/lmgame-org/GamingAgent</a>.</li>
        <li>Interface review used the Unslop signs list by Damir Sokolovsky, CC BY 4.0.</li>
      </ul>
    </details>
  </section>`;const r=m.querySelector("#model"),o=m.querySelector("#other"),x=m.querySelector("#other-wrap"),p=m.querySelector("#play"),u=m.querySelector("#playstate"),l=()=>{const s=n(t.game,t.model);m.querySelectorAll("input[name=game]").forEach(c=>c.checked=c.value===t.game),m.querySelectorAll("input[name=compare]").forEach(c=>c.checked=c.value===t.compare),r.value=t.model,o.value=t.other,x.hidden=t.compare!=="game",m.querySelector("#bench-rail").innerHTML=w(s,a(s.game),"bench"),m.querySelector("#bench-ev").innerHTML=_(s,a(s.game));const f=m.querySelector("#bench-compare");if(t.compare==="game"){const c=n(t.other,t.model);f.innerHTML=`<h3>Same model in ${h(a(c.game))}</h3>${w(c,a(c.game),"cmp")}${_(c,a(c.game)).replace(/id="ev-[a-z]+"/g,"")}`}else f.innerHTML=`<h3>Fitted against control in this cell</h3><p>The fitted weights miss by ${y(Math.abs(s.pred_fit-s.rank))} rank and the unweighted control by ${y(Math.abs(s.pred_ctrl-s.rank))}, so ${v(s)==="fitted"?"the fitted weights are closer here":v(s)==="control"?"the control is closer here":"they are equally close"}.</p>`;A(S,t)};m.querySelector("#games").addEventListener("change",s=>{t.game=s.target.value,l()}),m.querySelector("#compare").addEventListener("change",s=>{t.compare=s.target.value,l()}),r.addEventListener("change",()=>{t.model=r.value,l()}),o.addEventListener("change",()=>{t.other=o.value,l()});const g=new H(e.games.length,1200,s=>{t.game=e.games[s].id,l()},s=>{u.textContent=s,p.textContent=s==="playing"?"Pause":"Step through the games"});p.hidden=q.matches,p.addEventListener("click",()=>{u.textContent==="playing"?g.pause():(u.textContent==="done"&&g.reset(),g.play())}),m.querySelector("#export").addEventListener("click",()=>{const s=n(t.game,t.model),f=[s];t.compare==="game"&&f.push(n(t.other,t.model));const c=f.map(b=>({...b,game_name:a(b.game),closer:v(b)}));O(`study-079-cell-${s.game}.json`,{compare:t.compare,cells:c},e,["C1","C4","C5"])}),l()}async function L(){$.hidden=!1,$.setAttribute("aria-busy","true"),$.textContent="Loading saved results",C.hidden=!0;try{const e=await T();if(!Array.isArray(e.rows)||!Array.isArray(e.games)||!Array.isArray(e.models))throw new Error("unexpected data shape");R(e),m.hidden=!1,m.setAttribute("data-ready",""),$.setAttribute("aria-busy","false"),$.textContent="Saved results loaded",$.hidden=!0}catch{$.setAttribute("aria-busy","false"),$.textContent="",C.hidden=!1}}document.querySelector("#retry").addEventListener("click",()=>{L()});L();
