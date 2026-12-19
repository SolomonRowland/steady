/* ---------- body: weigh-ins, measurements, health numbers, monthly check-in ----------
   The profile is living: weight and measurements always come from the latest log,
   while profile.base keeps the starting point for comparison. */
const MEAS_HOW={waist:"Around your bare belly, just above the hip bones, after breathing out.",hips:"Around the widest part of your buttocks.",chest:"Around the fullest part of your chest, tape level under the armpits.",thigh:"Around one thigh, halfway between hip and knee, standing relaxed.",arm:"Around one upper arm, halfway between shoulder and elbow, arm relaxed."};

// Adult reference ranges. Sources: AHA/ACC 2025 (blood pressure), NHLBI/CDC (cholesterol), ADA/CDC (blood sugar), AHA (resting heart rate).
const LABS={
 bp:{n:"Blood pressure",u:"mm Hg",kb:"bp",what:"The force of blood on your artery walls. The top number is when your heart beats, the bottom is between beats."},
 rhr:{n:"Resting heart rate",u:"bpm",kb:"rhr",step:1,what:"Beats per minute when you're sitting calmly. It tends to fall as you get fitter.",bands:()=>[{l:"Below 60, often normal if you're fit",max:60,lv:0},{l:"Usual resting range",max:101,lv:0},{l:"Above the usual range",lv:2}]},
 chol:{n:"Total cholesterol",u:"mg/dL",f:0.02586,mm:[5.2,6.2],kb:"cholesterol",step:1,what:"All the cholesterol in your blood, from a lipid panel.",bands:()=>[{l:"Desirable",max:200,lv:0},{l:"Borderline high",max:240,lv:1},{l:"High",lv:3}]},
 ldl:{n:"LDL cholesterol",u:"mg/dL",f:0.02586,mm:[2.6,3.4,4.1,4.9],kb:"cholesterol",step:1,what:"The kind that builds up in artery walls. Lower is better.",bands:()=>[{l:"Optimal",max:100,lv:0},{l:"Near optimal",max:130,lv:0},{l:"Borderline high",max:160,lv:1},{l:"High",max:190,lv:3},{l:"Very high",lv:3}]},
 hdl:{n:"HDL cholesterol",u:"mg/dL",f:0.02586,mm:()=>[S.profile.sex==="f"?1.3:1.0,1.6],kb:"cholesterol",step:1,what:"The kind that carries cholesterol away. Higher is better.",bands:()=>[{l:"Low",max:S.profile.sex==="f"?50:40,lv:2},{l:"Good",max:60,lv:0},{l:"Protective",lv:0}]},
 tg:{n:"Triglycerides",u:"mg/dL",f:0.01129,mm:[1.7,2.3,5.6],kb:"cholesterol",step:1,what:"Fat carried in your blood. Sugar, alcohol and extra calories raise it.",bands:()=>[{l:"Normal",max:150,lv:0},{l:"Borderline high",max:200,lv:1},{l:"High",max:500,lv:3},{l:"Very high",lv:3}]},
 glu:{n:"Fasting blood sugar",u:"mg/dL",f:0.0555,mm:[3.9,5.6,7.0],kb:"bloodsugar",step:1,what:"Glucose in your blood after at least 8 hours without food.",bands:()=>[{l:"Low",max:70,lv:2},{l:"Normal",max:100,lv:0},{l:"Prediabetes range",max:126,lv:2},{l:"Diabetes range",lv:3}]},
 a1c:{n:"A1C",u:"%",kb:"bloodsugar",step:.1,what:"Your average blood sugar over about 3 months.",bands:()=>[{l:"Normal",max:5.7,lv:0},{l:"Prediabetes range",max:6.5,lv:2},{l:"Diabetes range",lv:3}]}
};
const BP_ROWS=[["Normal","Under 120 and under 80"],["Elevated","120 to 129 and under 80"],["Stage 1 high","130 to 139 or 80 to 89"],["Stage 2 high","140 or higher, or 90 or higher"],["Very high","Over 180 or over 120"]];
function bpCat(s,d){return s>180||d>120?["Very high",3]:s>=140||d>=90?["Stage 2 high",3]:s>=130||d>=80?["Stage 1 high",2]:s>=120?["Elevated",1]:["Normal",0]}
const labMmol=k=>!!LABS[k].f&&S.profile.labU==="mmol";
const labUnit=k=>labMmol(k)?"mmol/L":LABS[k].u;
const labShow=(k,v)=>labMmol(k)?(v*LABS[k].f).toFixed(1):LABS[k].step<1?r1(v).toFixed(1):r0(v);
// Bands with their cut-offs in the unit being shown. mmol/L uses the standard published mmol cut-offs, not converted ones.
function labBands(k){const L=LABS[k],bs=L.bands();if(!labMmol(k))return bs;const mm=typeof L.mm==="function"?L.mm():L.mm;return bs.map((b,i)=>Object.assign({},b,{max:b.max==null?null:mm[i]}))}
function labCat(k,x){if(k==="bp")return bpCat(x.v,x.v2);const v=Number(labShow(k,x.v)),b=labBands(k).find(b=>b.max==null||v<b.max);return[b.l,b.lv]}
function labRows(k){
  if(k==="bp")return BP_ROWS;
  const bs=labBands(k),st=labMmol(k)?.1:LABS[k].step,f=v=>st<1?v.toFixed(1):v;
  return bs.map((b,i)=>{const lo=i?bs[i-1].max:null;return[b.l,lo==null?"Under "+f(b.max):b.max==null?f(lo)+" or higher":f(lo)+" to "+f(b.max-st)]});
}
const labLatest=k=>S.labs.filter(x=>x.k===k).sort((a,b)=>a.d<b.d?-1:1).pop();
const lvPill=lv=>lv===0?"":lv===1?"b":"p";

function deltaTxt(a,b,u,conv){if(a==null||b==null)return"";const d=r1(conv(b)-conv(a));return d===0?"no change":(d<0?"down ":"up ")+Math.abs(d)+" "+u}
function startNowCard(){
  const P=S.profile,B=P.base,m=curMeas(),kg=latestKg();
  const rows=[["Weight",B.kg?wt(B.kg)+" "+wU():"–",wt(kg)+" "+wU(),deltaTxt(B.kg,kg,wU(),wt)]].concat(Object.keys(MEAS).filter(k=>m[k]||B.meas[k]).map(k=>[MEAS[k],B.meas[k]?len(B.meas[k])+" "+lU():"–",m[k]?len(m[k])+" "+lU():"–",deltaTxt(B.meas[k],m[k],lU(),len)]));
  const since=Math.round((fromKey(TODAY())-fromKey(B.d))/864e5);
  return`<div class="card" style="margin-top:12px"><div class="st-top"><h3>Start to now</h3><span class="mut" style="font-size:14px">${since>0?since+" day"+(since===1?"":"s"):"Day one"}</span></div>
  <table class="tbl"><tr><th></th><th>${fmtShort(B.d)}</th><th>Now</th><th>Change</th></tr>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td><b>${r[2]}</b></td><td class="mut">${r[3]}</td></tr>`).join("")}</table>
  <p class="note">Your starting point is saved once. Your profile always uses your latest numbers.</p></div>`;
}
function measCard(){
  const T=calc(),m=curMeas(),last=S.meas[S.meas.length-1];
  return`<h2>Measurements</h2><div class="card"><div class="kv">${Object.keys(MEAS).map(k=>`<div><b>${m[k]?len(m[k])+" "+lU():"–"}</b><span>${MEAS[k].toLowerCase()}</span></div>`).join("")}<button data-a="kb" data-v="waist"><b>${T.whr||"–"}</b><span>waist to height${T.whr?", "+(T.whr<.5?"healthy (under 0.5)":"aim for under 0.5"):""}</span></button></div>
  <button class="btn full" style="margin-top:12px" data-a="body">Log measurements</button>
  <p class="note">${last?"Last measured "+fmtShort(last.d)+". ":""}Once a month is plenty. A tape measure often shows change before the scale does.</p></div>`;
}
function labsCard(){
  return`<h2>Health numbers</h2><div class="card" style="padding:0 14px">${Object.keys(LABS).map(k=>{const x=labLatest(k),c=x&&labCat(k,x);
    return`<button class="rowb" data-a="lab" data-v="${k}"><div class="ico b">${k==="bp"||k==="rhr"?svgI.heart:svgI.drop}</div><div class="grow">${LABS[k].n}<small class="mut" style="display:block;font-size:14px">${x?(k==="bp"?x.v+"/"+x.v2:labShow(k,x.v))+" "+labUnit(k)+" · "+fmtShort(x.d):"Not added"}</small></div>${c?`<span class="pill ${lvPill(c[1])}">${c[0].split(",")[0]}</span>`:""}${svgI.chev}</button>`}).join("")}</div>
  <p class="note">Optional. Add numbers from a home cuff, a check-up or a blood test to see them in one place. Ranges are for adults; your doctor may set different targets for you. <button class="lnk" data-a="kb" data-v="checkups">Which tests to ask about</button></p>`;
}

function bodySheet(){
  const lw=S.weights[S.weights.length-1],m=curMeas();
  sheet("Weigh-in and measurements",`<form id="wf"><div class="two"><div><label class="f" for="wkg">Weight (${wU()})</label><input class="in" id="wkg" type="number" step="0.1" inputmode="decimal" placeholder="${lw?wt(lw.kg):""}" autofocus></div><div><label class="f" for="wdt">Date</label><input class="in" id="wdt" type="date" max="${TODAY()}" value="${CUR()}"></div></div>
  <p class="f" style="margin-top:16px;color:var(--ink);font-weight:700;font-size:16px">Measurements <span class="mut" style="font-weight:500;font-size:14px">(${lU()}, all optional)</span></p>
  <div class="two">${Object.keys(MEAS).map(k=>`<div><label class="f" for="m_${k}">${MEAS[k]}</label><input class="in" id="m_${k}" type="number" step="0.1" inputmode="decimal" placeholder="${m[k]?len(m[k]):""}"></div>`).join("")}</div>
  <button class="btn pri full" style="margin-top:14px">Save</button>
  <details class="how"><summary>How to measure</summary>${Object.keys(MEAS).map(k=>`<p><b>${MEAS[k]}.</b> ${MEAS_HOW[k]}</p>`).join("")}<p>Use a soft tape, snug but not tight, at the same time of day.</p></details>
  <p class="note">Fill in only what you measured today. Grey numbers are your last entries. Weigh at the same time of day, ideally in the morning; daily ups and downs of 1 to 2 ${wU()} are normal.</p></form>`,b=>{
    b.querySelector("#wf").onsubmit=e=>{e.preventDefault();const n=id=>Number(b.querySelector(id).value)||0,dt=b.querySelector("#wdt").value||TODAY();
      const saved=logBody(dt,n("#wkg"),Object.fromEntries(Object.keys(MEAS).map(k=>[k,n("#m_"+k)])));
      if(!saved)return toast("Enter a weight or a measurement");closeSheet();render();toast("Saved. Your profile is up to date.")}});
}
// One place that records body numbers, in the user's units, and keeps the profile in step.
function logBody(dt,w,meas){
  const us=US();let any=false;
  if(w>0){const kg=r2(us?w*0.45359237:w);S.weights=S.weights.filter(x=>x.d!==dt);S.weights.push({d:dt,kg});S.weights.sort((a,b)=>a.d<b.d?-1:1);S.profile.kg=latestKg();any=true}
  const e={};for(const k in meas)if(meas[k]>0)e[k]=r1(us?meas[k]*2.54:meas[k]);
  if(Object.keys(e).length){const old=S.meas.find(x=>x.d===dt);if(old)Object.assign(old,e);else S.meas.push(Object.assign({d:dt},e));S.meas.sort((a,b)=>a.d<b.d?-1:1);any=true}
  return any;
}
function labSheet(k){
  const L=LABS[k],hist=S.labs.filter(x=>x.k===k).sort((a,b)=>a.d<b.d?1:-1),P=S.profile;
  sheet(L.n,`<p>${L.what}</p>
  ${L.f?`<label class="f">Units</label>${seg("lu",[["mg","mg/dL (US)"],["mmol","mmol/L"]],P.labU)}`:""}
  <form id="lf"><div class="two">${k==="bp"?`<div><label class="f" for="lv">Top (systolic)</label><input class="in" id="lv" type="number" inputmode="numeric" required></div><div><label class="f" for="lv2">Bottom (diastolic)</label><input class="in" id="lv2" type="number" inputmode="numeric" required></div>`:`<div><label class="f" for="lv">Result (${labUnit(k)})</label><input class="in" id="lv" type="number" step="0.1" inputmode="decimal" required></div>`}<div><label class="f" for="ld">Date</label><input class="in" id="ld" type="date" max="${TODAY()}" value="${TODAY()}"></div></div><button class="btn pri full" style="margin-top:14px">Add</button></form>
  <h3 style="margin-top:18px">What the numbers mean</h3><table class="tbl">${labRows(k).map(r=>`<tr><td>${r[0]}</td><td class="mut">${r[1]} ${k==="bp"?"":labUnit(k)}</td></tr>`).join("")}</table>
  ${k==="bp"?`<p class="note">Over 180 or over 120 with chest pain, shortness of breath, weakness, or trouble seeing or speaking is an emergency. Call 911.</p>`:""}
  ${k==="hdl"?`<p class="note">Low means under 40 for men and under 50 for women.</p>`:""}
  ${hist.length?`<h3 style="margin-top:18px">Your results</h3><div class="card" style="padding:0 14px;margin-top:8px">${hist.map(x=>{const c=labCat(k,x);return`<div class="row"><div class="grow">${k==="bp"?x.v+"/"+x.v2:labShow(k,x.v)} ${labUnit(k)}<small>${fmtShort(x.d)} · ${c[0]}</small></div><button class="x" data-del="${S.labs.indexOf(x)}" aria-label="Delete this result">${svgI.x}</button></div>`}).join("")}</div>`:""}
  <button class="btn full" style="margin-top:14px" data-x="kb">More about this number</button>
  <p class="note">Adult ranges, for general guidance. One reading is a snapshot; talk with your doctor about what your results mean for you.</p>`,b=>{
    b.onclick=e=>{const s=segClick(e);if(s&&s.parentNode.id==="lu"){P.labU=s.dataset.seg;save();return labSheet(k)}
      const d=e.target.closest("[data-del]");if(d){S.labs.splice(Number(d.dataset.del),1);render();return labSheet(k)}
      if(e.target.closest("[data-x=kb]"))kbSheet(L.kb)};
    b.querySelector("#lf").onsubmit=e=>{e.preventDefault();let v=Number(b.querySelector("#lv").value);const v2=k==="bp"?Number(b.querySelector("#lv2").value):undefined;if(!(v>0)||(k==="bp"&&!(v2>0)))return;
      if(labMmol(k))v=v/L.f;S.labs.push({d:b.querySelector("#ld").value||TODAY(),k,v:k==="a1c"?r1(v):L.f?r1(v):r0(v),v2});render();labSheet(k);toast("Added")}});
}

/* Monthly check-in: about every 30 days Steady asks you to refresh the numbers your plan is built on. */
function reviewDue(){return Math.round((fromKey(TODAY())-fromKey(S.profile.reviewed))/864e5)>=30}
function reviewSheet(){
  const P=S.profile,m=curMeas(),before=calc();
  sheet("Monthly check-in",`<p>Two minutes to keep your profile true to you. Your plan and numbers follow whatever you enter here.</p><form id="rf">
  <div class="two"><div><label class="f" for="rw">Weight (${wU()})</label><input class="in" id="rw" type="number" step="0.1" inputmode="decimal" placeholder="${wt(latestKg())}"></div>${["waist","hips"].map(k=>`<div><label class="f" for="r_${k}">${MEAS[k]} (${lU()})</label><input class="in" id="r_${k}" type="number" step="0.1" inputmode="decimal" placeholder="${m[k]?len(m[k]):""}"></div>`).join("")}</div>
  <details class="how"><summary>More measurements</summary><div class="two">${["chest","thigh","arm"].map(k=>`<div><label class="f" for="r_${k}">${MEAS[k]} (${lU()})</label><input class="in" id="r_${k}" type="number" step="0.1" inputmode="decimal" placeholder="${m[k]?len(m[k]):""}"></div>`).join("")}</div></details>
  <p class="f" style="margin-top:16px;color:var(--ink);font-weight:700;font-size:16px">Is this still you?</p>
  <label class="f" for="rj">Work</label><select class="in" id="rj">${Object.entries(JOBS).map(([k,v])=>`<option value="${k}" ${k===P.job?"selected":""}>${v[0]}</option>`).join("")}</select>
  <label class="f">Workout days you can keep up</label>${seg("rdw",[[2,"2"],[3,"3"],[4,"4"],[5,"5"],[6,"6"]],P.daysWk)}
  <label class="f" for="rg">Main goal</label><select class="in" id="rg">${Object.entries(GOALS).map(([k,v])=>`<option value="${k}" ${k===P.goal?"selected":""}>${v}</option>`).join("")}</select>
  <button class="btn pri full" style="margin-top:16px">Update my profile</button><button type="button" class="btn full" style="margin-top:8px" data-x="later">Nothing changed</button></form>`,b=>{
    const done=msg=>{P.reviewed=TODAY();const after=calc();render();
      sheet("Profile updated",`<p>${msg}</p><div class="kv" style="margin-top:12px"><div><b>${after.kcal.toLocaleString()}</b><span>calories a day${after.kcal!==before.kcal?", was "+before.kcal.toLocaleString():""}</span></div><div><b>${after.protein} g</b><span>protein a day${after.protein!==before.protein?", was "+before.protein:""}</span></div></div><p class="note">Steady will ask again in about a month. You can update any time from Settings.</p><button class="btn pri full" style="margin-top:14px" data-x="ok">Done</button>`,c=>{c.querySelector("[data-x=ok]").onclick=closeSheet})};
    b.onclick=e=>{if(segClick(e))return;if(e.target.closest("[data-x=later]"))done("Good. Steady keeps your plan as it is.")};
    b.querySelector("#rf").onsubmit=e=>{e.preventDefault();const n=id=>Number(b.querySelector(id).value)||0;
      logBody(TODAY(),n("#rw"),Object.fromEntries(Object.keys(MEAS).map(k=>[k,n("#r_"+k)])));
      P.job=b.querySelector("#rj").value;P.daysWk=Number(segVal(b,"rdw"))||P.daysWk;P.goal=b.querySelector("#rg").value;
      done("Your numbers and plan now match where you are today.")}});
}
