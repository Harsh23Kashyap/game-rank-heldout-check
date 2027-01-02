(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))t(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&t(o)}).observe(document,{childList:!0,subtree:!0});function n(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function t(i){if(i.ep)return;i.ep=!0;const r=n(i);fetch(i.href,r)}})();async function E(){const e=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!e.ok)throw new Error(`HTTP ${e.status}`);const s=await e.json();if(s.schema!==1||!Array.isArray(s.claims))throw new Error("unexpected data shape");return s}function j(e,s){try{const n=localStorage.getItem(e);if(!n)return s;const t=JSON.parse(n);return typeof t=="object"&&t!==null?{...s,...t}:s}catch{return s}}function A(e,s){try{localStorage.setItem(e,JSON.stringify(s))}catch{}}function O(e,s,n,t){const i={schema:1,package_version:n.package_version,data_sha256:n.data_sha256,claim_ids:t,exported_at:new Date().toISOString(),...s},r=new Blob([JSON.stringify(i,null,1)],{type:"application/json"}),o=document.createElement("a");o.href=URL.createObjectURL(r),o.download=e,o.click(),URL.revokeObjectURL(o.href)}const L=window.matchMedia("(prefers-reduced-motion: reduce)");class H{constructor(s,n,t,i){this.steps=s,this.intervalMs=n,this.onStep=t,this.onState=i,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if(L.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(s){this.step=Math.max(0,Math.min(s,this.steps-1)),this.onStep(this.step)}stop(s){window.clearInterval(this.timer),this.timer=void 0,this.onState(s)}}const q="study-079-bench",v=document.querySelector("#status"),_=document.querySelector("#error"),m=document.querySelector("#app"),p=e=>e.replace(/[&<>"]/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[s]),y=e=>e.toFixed(2),C=e=>Number.isInteger(e)?String(e):e.toFixed(1);function h(e,s){const n=e.claims.find(t=>t.id===s);return n?`<span class="claim" data-claim="${s}">${p(n.text)} <span class="cid">[${s}]</span></span>`:""}function x(e){return e.d<0?"fitted":e.d>0?"control":"equal"}function S(e,s,n){const r=c=>40+(c-1)*34,o={fitted:58,truth:128,control:198},w=Array.from({length:8},(c,d)=>d+1).map(c=>`<line class="slot" x1="22" x2="234" y1="${r(c)}" y2="${r(c)}"/><text class="slotnum" x="8" y="${r(c)+4}">${c}</text>`).join(""),u=(c,d)=>`<line class="span" x1="${c}" x2="${c}" y1="${r(d)}" y2="${r(e.rank)}"/><line class="span" x1="${c}" x2="${o.truth}" y1="${r(e.rank)}" y2="${r(e.rank)}" stroke-dasharray="2 3"/>`,g=`${s}, held-out model ${e.model}: true rank ${C(e.rank)}, fitted prediction ${y(e.pred_fit)}, control prediction ${y(e.pred_ctrl)}; ${x(e)==="equal"?"both equally close":`the ${x(e)} prediction is closer`}.`;return`<svg class="rail" viewBox="0 0 248 330" role="img" aria-labelledby="${n}-t"><title id="${n}-t">${p(g)}</title>
    <text class="colhead" x="${o.fitted}" y="18">fitted</text><text class="colhead" x="${o.truth}" y="18">true</text><text class="colhead" x="${o.control}" y="18">control</text>
    ${w}${u(o.fitted,e.pred_fit)}${u(o.control,e.pred_ctrl)}
    <circle class="peg-fit" cx="${o.fitted}" cy="${r(e.pred_fit)}" r="9"/>
    <circle class="peg-ctrl" cx="${o.control}" cy="${r(e.pred_ctrl)}" r="9"/>
    <circle class="peg-true" cx="${o.truth}" cy="${r(e.rank)}" r="10"/>
    <text class="pegval" x="${o.fitted}" y="${r(e.pred_fit)+26}">${y(e.pred_fit)}</text>
    <text class="pegval" x="${o.control}" y="${r(e.pred_ctrl)+26}">${y(e.pred_ctrl)}</text>
    <text class="pegval true" x="${o.truth}" y="${r(e.rank)+27}">${C(e.rank)}</text>
  </svg>`}function P(e){const o=g=>280+g/e.margin*130,w=e.games.map((g,c)=>{const d=e.per_game_d[g.id],a=30+c*44,l=Math.min(280,o(d)),b=Math.abs(o(d)-280),$=e.claims.find(f=>f.id==="C5").text.match(new RegExp(`${g.name} (minus )?([0-9]+(?:\\.[0-9]+)?)`)),k=$?`${$[1]?"minus ":""}${$[2]}`:"";return`<text class="glabel" x="138" y="${a+20}">${p(g.name)}</text><rect class="bar" x="${l}" y="${a+6}" width="${b}" height="20"/><text class="bval" x="${o(d)+(d<0?-8:8)}" y="${a+21}" text-anchor="${d<0?"end":"start"}">${k}</text>`}).join(""),u=30+e.games.length*44+30;return`<svg class="chart" viewBox="0 0 520 ${u}" role="img" aria-labelledby="chart-t"><title id="chart-t">Mean held-out difference per game, fitted error minus control error, inside a band from minus 0.5 to 0.5 rank. ${p(e.claims.find(g=>g.id==="C5").text)}</title>
    <rect class="band" x="${o(-e.margin)}" y="20" width="${o(e.margin)-o(-e.margin)}" height="${u-50}"/>
    <line class="zero" x1="280" x2="280" y1="16" y2="${u-26}"/>
    <text class="axis" x="${o(-e.margin)}" y="${u-8}" text-anchor="middle">minus 0.5</text><text class="axis" x="280" y="${u-8}" text-anchor="middle">0</text><text class="axis" x="${o(e.margin)}" y="${u-8}" text-anchor="middle">0.5</text>
    <text class="axis" x="${o(-e.margin)}" y="12">fitted closer</text><text class="axis" x="${o(e.margin)}" y="12" text-anchor="end">control closer</text>
    ${w}
  </svg>`}function T(e,s){const n=x(e);return`<dl class="pair-list evidence">
    <dt>Game</dt><dd id="ev-game">${p(s)}</dd>
    <dt>Held-out model</dt><dd class="mono" id="ev-model">${p(e.model)}</dd>
    <dt>True rank</dt><dd class="mono">${C(e.rank)}</dd>
    <dt>Fitted prediction</dt><dd class="mono">${y(e.pred_fit)}, miss ${y(Math.abs(e.pred_fit-e.rank))}</dd>
    <dt>Control prediction</dt><dd class="mono">${y(e.pred_ctrl)}, miss ${y(Math.abs(e.pred_ctrl-e.rank))}</dd>
    <dt>Difference d</dt><dd class="mono" id="ev-d">${e.d<0?"minus ":""}${y(Math.abs(e.d))}</dd>
    <dt>Closer</dt><dd id="ev-closer">${n==="equal"?"equal":n==="fitted"?"the fitted weights":"the unweighted control"}</dd>
  </dl>`}function R(e){const s=a=>e.games.find(l=>l.id===a).name,n=(a,l)=>e.rows.find(b=>b.game===a&&b.model===l),t=j(q,{game:e.games[0].id,model:e.models[0],compare:"arms",other:e.games[1].id});e.games.some(a=>a.id===t.game)||(t.game=e.games[0].id),e.models.includes(t.model)||(t.model=e.models[0]),e.games.some(a=>a.id===t.other)||(t.other=e.games[1].id),t.compare!=="arms"&&t.compare!=="game"&&(t.compare="arms");const i=n(e.games[0].id,e.models[0]);m.innerHTML=`
  <section class="hero" aria-labelledby="q">
    <div class="hero-text">
      <h1 id="q">Do game weights predict a held-out model?</h1>
      <p class="lede">lmgame-Bench fits game rankings from benchmark skills. We leave one model out, then compare its predicted rank with an unweighted control.</p>
      <section class="opening-result" aria-labelledby="opening-result-title">
        <h2 id="opening-result-title">The held-out check: no useful gain</h2>
        <p>${h(e,"C1")}</p>
        <p class="note">${h(e,"C2")}</p>
      </section>
      <p class="note">The paper fits rankings to all eight models. This study holds each model out in turn. <a href="#paper">See which released baseline values differed in our replay</a>.</p>
      <p class="opening-actions"><a class="button" href="#bench">Compare the predictions</a><a href="#study">Read the full result</a></p>
    </div>
    <figure class="card saved" aria-labelledby="saved-cap">
      <figcaption id="saved-cap"><span class="label">One saved held-out cell</span> ${p(s(i.game))}, held-out model <span class="mono">${p(i.model)}</span></figcaption>
      ${S(i,s(i.game),"saved")}
      <p class="note">Filled peg: the model's true game rank. Outlined peg: the Table 3 design fitted without this model. Grey peg: the control. Each line is the miss.</p>
    </figure>
  </section>

  <div class="halves">
    <section class="card half" aria-labelledby="paper">
      <h2 id="paper">The paper: in-sample fit on 8 models</h2>
      <p>For each game, Table 3 fits the models' game rank as an offset plus non-negative weights on their ranks in 5 benchmark categories: language, physics, visual, math and coding. The paper reads each game's weights as the blend of capabilities that game probes, and scores the fit on the same 8 models it was fitted on.</p>
      <p>The paper builds a design matrix per combination of benchmark rows, scales ranks by the number of models, fits the weights by projected gradient descent and reports the mean Pearson r between fitted and observed game ranks.</p>
      <p>${h(e,"C12")}</p>
      <h3>Our replay of Table 3 on the released files</h3>
      <p>${h(e,"C7")}</p>
      <p>${h(e,"C8")}</p>
      <p class="note">Because of these misses, our test is framed against our recomputed fit on the released files, not the paper's exact numbers. Both arms use the same inputs.</p>
    </section>
    <section class="card half" id="study" aria-labelledby="study-h">
      <h2 id="study-h">Our study: each model held out, same 8 models and 5 games</h2>
      <p>Fit on the other models, predict the held-out one, and compare the miss with a control that uses an offset plus the unweighted mean of the same category ranks, fitted the same way.</p>
      <h3>Held-out result (leave-one-model-out)</h3>
      <p>${h(e,"C1")}</p>
      <p>${h(e,"C2")}</p>
      <p>${h(e,"C3")}</p>
      <h3>Control beside it (held-out error, both arms)</h3>
      <p>${h(e,"C4")}</p>
      <p class="note">This is a difference in setup from the paper: in-sample r measures fit on the models used to fit, while this test measures prediction for a model left out. The paper makes no out-of-sample claim.</p>
    </section>
  </div>

  <section class="card" aria-labelledby="chart-h">
    <h2 id="chart-h">Held-out difference per game (leave-one-model-out, 8 models each)</h2>
    <div class="scroll-region" role="region" tabindex="0" aria-label="Per game difference chart">${P(e)}</div>
    <p class="note">${h(e,"C5")} Shaded band: the preregistered equivalence margin. Right of zero means the unweighted control missed by less.</p>
  </section>

  <section class="card bench" id="bench" aria-labelledby="bench-h">
    <h2 id="bench-h">Cell bench: one held-out game and model at a time</h2>
    <div class="controls">
      <fieldset><legend>Game</legend><div class="seg" id="games">${e.games.map(a=>`<label><input type="radio" name="game" value="${a.id}" data-game="${a.id}"><span>${p(a.name)}</span></label>`).join("")}</div></fieldset>
      <label class="field">Held-out model<select id="model">${e.models.map(a=>`<option value="${p(a)}">${p(a)}</option>`).join("")}</select></label>
      <fieldset><legend>Compare with</legend><div class="seg" id="compare">
        <label><input type="radio" name="compare" value="arms" data-compare="arms"><span>Fitted against control</span></label>
        <label><input type="radio" name="compare" value="game" data-compare="game"><span>This model in another game</span></label>
      </div></fieldset>
      <label class="field" id="other-wrap">Other game<select id="other">${e.games.map(a=>`<option value="${a.id}">${p(a.name)}</option>`).join("")}</select></label>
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
      <p>${h(e,"C9")}</p><p>${h(e,"C10")}</p><p>${h(e,"C11")}</p>
    </details>
    <details><summary>Development slice (Sokoban, excluded from the result)</summary>
      <p>${h(e,"C6")}</p>
    </details>
    <details><summary>Methods and limits</summary>
      <p>${h(e,"C13")}</p>
      <ul>
        <li>The 8 models are the only independent units, so the bootstrap interval is coarse; another set of models could move it.</li>
        <li>Game ranks are rebuilt from per-run scores in the released rank file; the paper's own rank column is not released.</li>
        <li>Ranks are treated as interval values, and averaged tie ranks are truncated to integers as in the release.</li>
        <li>Novelty of the held-out check against later work was not searched.</li>
      </ul>
    </details>
    <details><summary>Evidence and claims</summary>
      <ul class="claims">${e.claims.map(a=>`<li>${h(e,a.id)}</li>`).join("")}</ul>
      <p class="mono small-print">data sha256 ${p(e.data_sha256)}</p>
    </details>
    <details><summary>Sources and licenses</summary>
      <ul>
        <li>Paper: lmgame-Bench: How Good are LLMs at Playing Games?, arXiv 2505.15146v2, <a href="https://arxiv.org/abs/2505.15146v2">arxiv.org/abs/2505.15146v2</a>.</li>
        <li>Released outputs: GamingAgent repository, MIT license, <a href="https://github.com/lmgame-org/GamingAgent">github.com/lmgame-org/GamingAgent</a>.</li>
        <li>Interface review used the Unslop signs list by Damir Sokolovsky, CC BY 4.0.</li>
      </ul>
    </details>
  </section>`;const r=m.querySelector("#model"),o=m.querySelector("#other"),w=m.querySelector("#other-wrap"),u=m.querySelector("#play"),g=m.querySelector("#playstate"),c=(a=!1)=>{const l=n(t.game,t.model);m.querySelectorAll("input[name=game]").forEach(f=>f.checked=f.value===t.game),m.querySelectorAll("input[name=compare]").forEach(f=>f.checked=f.value===t.compare),r.value=t.model,o.value=t.other,w.hidden=t.compare!=="game",m.querySelector("#bench-rail").innerHTML=S(l,s(l.game),"bench"),m.querySelector("#bench-ev").innerHTML=T(l,s(l.game));const b=m.querySelector("#bench-compare");if(t.compare==="game"){const f=n(t.other,t.model);b.innerHTML=`<h3>Same model in ${p(s(f.game))}</h3>${S(f,s(f.game),"cmp")}${T(f,s(f.game)).replace(/id="ev-[a-z]+"/g,"")}`}else b.innerHTML=`<h3>Fitted against control in this cell</h3><p>The fitted weights miss by ${y(Math.abs(l.pred_fit-l.rank))} rank and the unweighted control by ${y(Math.abs(l.pred_ctrl-l.rank))}, so ${x(l)==="fitted"?"the fitted weights are closer here":x(l)==="control"?"the control is closer here":"they are equally close"}.</p>`;const $=x(l),k=$==="fitted"?"The fitted weights are closer.":$==="control"?"The unweighted control is closer.":"The predictions are equally close.";m.querySelector("#bench-status").textContent=a?`${s(l.game)}, ${t.model}. ${k}${t.compare==="game"?` Comparing with ${s(t.other)}.`:""}`:"",A(q,t)};m.querySelector("#games").addEventListener("change",a=>{t.game=a.target.value,d.pause(),c(!0)}),m.querySelector("#compare").addEventListener("change",a=>{t.compare=a.target.value,d.pause(),c(!0)}),r.addEventListener("change",()=>{t.model=r.value,d.pause(),c(!0)}),o.addEventListener("change",()=>{t.other=o.value,d.pause(),c(!0)});const d=new H(e.games.length,1200,a=>{t.game=e.games[a].id,c()},a=>{g.textContent=a,u.textContent=a==="playing"?"Pause":"Step through the games"});u.hidden=L.matches,u.addEventListener("click",()=>{g.textContent==="playing"?d.pause():(g.textContent==="done"&&d.reset(),d.play())}),m.querySelector("#export").addEventListener("click",()=>{const a=n(t.game,t.model),l=[a];t.compare==="game"&&l.push(n(t.other,t.model));const b=l.map($=>({...$,game_name:s($.game),closer:x($)}));O(`study-079-cell-${a.game}.json`,{compare:t.compare,cells:b},e,["C1","C4","C5"])}),c()}async function M(){v.hidden=!1,v.setAttribute("aria-busy","true"),v.textContent="Loading saved results",_.hidden=!0;try{const e=await E();if(!Array.isArray(e.rows)||!Array.isArray(e.games)||!Array.isArray(e.models))throw new Error("unexpected data shape");R(e),m.hidden=!1,m.setAttribute("data-ready",""),v.setAttribute("aria-busy","false"),v.textContent="Saved results loaded",v.hidden=!0}catch{v.setAttribute("aria-busy","false"),v.textContent="",_.hidden=!1}}document.querySelector("#retry").addEventListener("click",()=>{M()});M();
