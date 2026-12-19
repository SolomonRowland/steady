/* ---------- getting started: a short questionnaire that builds the profile and the first plan ----------
   onboard(false) is the first visit: there is no data yet, and finishing creates it.
   onboard(true) is "retake": it keeps every log and only rebuilds the plan.
   It is a normal scrolling page (#ob), not a fixed overlay, so the phone keyboard can't shift or cover its buttons. */
const LB=0.45359237;
// On iPhones and iPads each step is a fresh page load. Swapping the page in place after a tap crashed the
// browser there, while drawing the same content at load does not. Answers ride along in sessionStorage.
const OBK="steady.ob";
function obSaved(){try{return JSON.parse(sessionStorage.getItem(OBK)||"null")}catch(e){return null}}
function obClear(){try{sessionStorage.removeItem(OBK)}catch(e){}}
function onboard(retake){
  const keep=!!retake&&!!S,P0=keep?S.profile:null,inch0=keep?Math.round(P0.cm/2.54):0,ob=$("#ob");
  const A=keep?{name:P0.name,dob:P0.dobGuess?"":P0.dob,sex:P0.sex,units:P0.units,ft:Math.floor(inch0/12),inch:inch0%12,cm:r0(P0.cm),w:"",meas:{},job:P0.job,sit:P0.sitH,stand:P0.standH,sleep:P0.sleepGoal,level:P0.level,equip:P0.equip,days:P0.daysWk,limits:[...P0.limits],diet:P0.diet,stage:P0.stage,goal:P0.goal,gw:P0.goal==="lose"?(P0.units==="us"?r1(P0.goalKg/LB):r1(P0.goalKg)):"",focus:[...P0.focus]}
    :{name:"",dob:"",sex:"",units:"us",ft:"",inch:"",cm:"",w:"",meas:{},job:"desk",sit:8,stand:1,sleep:7.5,level:1,equip:"none",days:3,limits:[],diet:"any",stage:"none",goal:"feel",gw:"",focus:[]};
  let step=keep?1:0;
  const us=()=>A.units==="us",wu=()=>us()?"lb":"kg",lu=()=>us()?"in":"cm";
  const num=(b,id)=>{const v=b.querySelector(id);return v&&v.value!==""?Number(v.value):""};
  const cmOf=()=>us()?((Number(A.ft)||0)*12+(Number(A.inch)||0))*2.54:Number(A.cm)||0;
  const kgOf=()=>A.w?r2(us()?A.w*LB:A.w):keep?latestKg():0;
  const ageOf=()=>{if(!A.dob)return 0;const b=fromKey(A.dob),n=new Date();let a=n.getFullYear()-b.getFullYear();if(n<new Date(n.getFullYear(),b.getMonth(),b.getDate()))a--;return a};
  const list=(id,obj,val)=>`<div class="seg" id="${id}" role="group" style="flex-direction:column">${Object.entries(obj).map(([k,v])=>`<button type="button" data-seg="${k}" aria-pressed="${k===val}" style="text-align:left;padding:0 14px">${Array.isArray(v)?v[0]:v}</button>`).join("")}</div>`;
  const mField=k=>`<div><label class="f" for="o_${k}">${MEAS[k]} (${lu()})</label><input class="in" id="o_${k}" type="number" step="0.1" inputmode="decimal" value="${A.meas[k]||""}" placeholder="${keep&&curMeas()[k]?len(curMeas()[k]):""}"></div>`;

  const STEPS=[
   {t:"Welcome to Steady",html:()=>`<div class="ob0"><svg class="obicon" viewBox="18 18 114 114" aria-hidden="true">${RINGS_SVG}</svg><p class="tag">${TAGLINE}</p>
     <p class="oblead">Build a healthy life you can keep: how you eat, move, sleep and feel, in one place.</p>
     <ul class="obcards">${[["cal","","A plan that fits you","Built around your body, your work and your week."],["star","p","A status you earn","By showing up, not by being perfect."],["book","b","Plain answers","Food, fitness, sleep and your health numbers."],["heart","","Free and private","No ads. Works with or without a watch."]].map(([i,c,h,d])=>`<li><span class="ico ${c}">${svgI[i]}</span><span><b>${h}</b><small>${d}</small></span></li>`).join("")}</ul>
     <p class="note">About two minutes. Your answers stay on this device.</p></div>`,next:"Get started"},
   {t:"About you",html:()=>`<label class="f" for="o_name">First name</label><input class="in" id="o_name" autocomplete="off" value="${esc(A.name)}">
     <label class="f">Date of birth</label>${dobField("o_dob",A.dob)}
     <label class="f">Sex</label>${seg("o_sex",[["f","Female"],["m","Male"],["x","Prefer not to say"]],A.sex)}
     <label class="f">Units</label>${seg("o_units",[["us","Pounds and inches"],["metric","Kilograms and centimeters"]],A.units)}
     <p class="note">Age and sex set your calorie, protein and water needs. Your date of birth keeps your age right every year.</p>`,
    read:b=>{A.name=b.querySelector("#o_name").value.trim();A.dob=dobVal(b,"o_dob")||"";A.sex=segVal(b,"o_sex")||"";A.units=segVal(b,"o_units")||"us";
      if(!A.dob||A.dob>=TODAY())return"Enter your date of birth as MM/DD/YYYY, like 04/12/1985.";if(ageOf()<13)return"Steady is for ages 13 and up.";if(ageOf()>110)return"Check your date of birth.";if(!A.sex)return"Pick an option for sex. Prefer not to say works too."}},
   {t:"Your body",html:()=>`<div class="two">${us()?`<div><label class="f" for="o_ft">Height (ft)</label><input class="in" id="o_ft" type="number" inputmode="numeric" value="${A.ft}"></div><div><label class="f" for="o_in">Height (in)</label><input class="in" id="o_in" type="number" inputmode="numeric" value="${A.inch}"></div>`:`<div><label class="f" for="o_cm">Height (cm)</label><input class="in" id="o_cm" type="number" inputmode="numeric" value="${A.cm}"></div>`}
     <div><label class="f" for="o_w">Weight (${wu()})</label><input class="in" id="o_w" type="number" step="0.1" inputmode="decimal" value="${A.w}" placeholder="${keep?wt(latestKg()):""}"></div></div>
     <p class="f" style="margin-top:18px;color:var(--ink);font-weight:700;font-size:16px">Measurements <span class="mut" style="font-weight:500;font-size:14px">(optional)</span></p>
     <p class="mut" style="font-size:14px">A tape measure often shows progress before the scale does. Waist is the most useful one. Skip any you like.</p>
     <div class="two">${mField("waist")}${mField("hips")}</div>
     <details class="how"><summary>More measurements</summary><div class="two">${mField("chest")}${mField("thigh")}${mField("arm")}</div></details>
     <details class="how"><summary>How to measure</summary>${Object.keys(MEAS).map(k=>`<p><b>${MEAS[k]}.</b> ${MEAS_HOW[k]}</p>`).join("")}</details>
     <p class="note">${keep?"Leave weight or measurements empty to keep your latest entries.":"This becomes your starting point. Your profile then follows every weigh-in, so it never goes stale."}</p>`,
    read:b=>{if(us()){A.ft=num(b,"#o_ft");A.inch=num(b,"#o_in")||0}else A.cm=num(b,"#o_cm");A.w=num(b,"#o_w");for(const k in MEAS)A.meas[k]=num(b,"#o_"+k);
      const cm=cmOf();if(!cm||cm<120||cm>230)return"Check your height.";const kg=kgOf();if(!kg||kg<30||kg>320)return"Check your weight."}},
   {t:"Your day",html:()=>`<label class="f">What does a normal work day look like?</label>${list("o_job",JOBS,A.job)}
     <div class="two"><div><label class="f" for="o_sit">Hours sitting a day</label><input class="in" id="o_sit" type="number" step="0.5" inputmode="decimal" value="${A.sit}"></div><div><label class="f" for="o_stand">Hours on your feet</label><input class="in" id="o_stand" type="number" step="0.5" inputmode="decimal" value="${A.stand}"></div></div>
     <label class="f">Sleep you'd like to get</label>${seg("o_sleep",[[7,"7 h"],[7.5,"7½ h"],[8,"8 h"],[8.5,"8½ h"]],A.sleep)}
     <p class="note">Count driving and screen time as sitting. Adults need at least 7 hours of sleep.</p>`,
    mount:b=>{b.querySelector("#o_job").addEventListener("click",e=>{const s=e.target.closest("[data-seg]");if(s){const j=JOBS[s.dataset.seg];b.querySelector("#o_sit").value=j[2];b.querySelector("#o_stand").value=j[3]}})},
    read:b=>{A.job=segVal(b,"o_job")||"desk";A.sit=clamp(Number(num(b,"#o_sit"))||0,0,18);A.stand=clamp(Number(num(b,"#o_stand"))||0,0,18);A.sleep=Number(segVal(b,"o_sleep"))||7.5}},
   {t:"Moving your body",html:()=>`<label class="f">How much do you exercise now?</label>${seg("o_lv",[[1,"Little or none"],[2,"Some weeks"],[3,"Most weeks"]],A.level)}
     <label class="f">What can you use?</label>${seg("o_eq",[["none","Just me"],["db","Dumbbells or bands"],["gym","A gym"]],A.equip)}
     <label class="f">Workout days a week you could keep up for a year</label>${seg("o_dw",[[2,"2"],[3,"3"],[4,"4"],[5,"5"],[6,"6"]],A.days)}
     <p class="note">Be honest, not ambitious. Two days you keep beat five you drop.</p>
     <label class="f" style="margin-top:14px">Anything that bothers you?</label>${Object.entries(LIMITS).map(([k,v])=>`<label class="chk"><input type="checkbox" id="o_lim_${k}" ${A.limits.includes(k)?"checked":""}><span style="text-decoration:none;color:var(--ink)">${v}</span></label>`).join("")}
     <p class="note">Steady swaps out moves that tend to aggravate these.</p>`,
    read:b=>{A.level=Number(segVal(b,"o_lv"))||1;A.equip=segVal(b,"o_eq")||"none";A.days=Number(segVal(b,"o_dw"))||3;A.limits=Object.keys(LIMITS).filter(k=>b.querySelector("#o_lim_"+k).checked)}},
   {t:"Food",html:()=>`<label class="f">How do you eat?</label>${list("o_diet",DIETS,A.diet)}<p class="note">Used for food ideas only. Steady never bans a food.</p>
     ${A.sex!=="m"?`<label class="f" style="margin-top:14px">Pregnant or breastfeeding?</label>${list("o_stage",STAGES,A.stage)}<p class="note">Adds the extra calories, protein and water you need and turns off any calorie cut.</p>`:""}`,
    read:b=>{A.diet=segVal(b,"o_diet")||"any";A.stage=A.sex!=="m"?segVal(b,"o_stage")||"none":"none"}},
   {t:"What matters most",html:()=>{const m=(cmOf()/100)**2,lo=18.5*m,hi=24.9*m,f=kg=>us()?r0(kg/LB):r0(kg);
     return`<label class="f">Pick the one that matters most right now</label>${list("o_goal",GOALS,A.goal)}
     <div id="o_gwbox" ${A.goal==="lose"?"":"hidden"}><label class="f" for="o_gw">Goal weight (${wu()}), optional</label><input class="in" id="o_gw" type="number" step="0.1" inputmode="decimal" value="${A.gw}"><p class="note">The healthy range for your height is about ${f(lo)} to ${f(hi)} ${wu()}. Leave it empty and Steady aims for a first milestone of 10% less, slowly.</p></div>
     <label class="f" style="margin-top:14px">Want extra attention on any of these? Tap all that apply. Optional.</label><div class="picks" id="o_focus">${AREAS.filter(a=>a.add||a.habit).map(a=>`<button type="button" data-fo="${a.id}" aria-pressed="${A.focus.includes(a.id)}"><span><b>${a.n}</b><small>${esc(a.sum)}</small></span><i aria-hidden="true"></i></button>`).join("")}</div>
     <p class="note">Whatever you pick, the real goal is the same: habits you can keep for life.</p>`},
    mount:b=>{b.querySelector("#o_goal").addEventListener("click",e=>{const s=e.target.closest("[data-seg]");if(s)b.querySelector("#o_gwbox").hidden=s.dataset.seg!=="lose"});
      b.querySelector("#o_focus").onclick=e=>{const x=e.target.closest("[data-fo]");if(x)x.setAttribute("aria-pressed",x.getAttribute("aria-pressed")!=="true")}},
    read:b=>{A.goal=segVal(b,"o_goal")||"feel";A.gw=num(b,"#o_gw");A.focus=[...b.querySelectorAll("#o_focus [aria-pressed=true]")].map(x=>x.dataset.fo);
      if(A.goal==="lose"&&A.gw){const g=us()?A.gw*LB:A.gw,min=18.5*(cmOf()/100)**2;if(g<min-.5)return`That's below the healthy range for your height. Pick ${us()?r0(min/LB)+1:r0(min)+1} ${wu()} or more.`}}},
   {t:"Your steady plan",html:()=>{const old=S;let T,plan,hb,P;try{S=build();T=calc();plan=buildPlan();hb=habits().slice(0,3);P=S.profile}finally{S=old}
     return`<p>${A.name?esc(A.name)+", here":"Here"} is where you start. Nothing extreme, and all of it adjusts as you log.</p>
     <div class="kv" style="margin-top:12px">${[[T.kcal.toLocaleString(),"calories a day"],[T.pLo+"–"+T.pHi+" g","protein a day"],[T.steps.toLocaleString(),"steps a day"],[T.sleep+" h","sleep a night"],[T.strengthDays+" days","strength a week"],[T.glasses+" glasses","water a day"]].map(([x,y])=>`<div><b>${x}</b><span>${y}</span></div>`).join("")}</div>
     <h3 style="margin-top:18px">Your week</h3><div class="obweek">${plan.map((w,i)=>`<div class="${w.kind}"><small>${DOW[(i+1)%7]}</small><b>${w.kind==="str"?"Strength":w.kind==="car"?"Cardio":"Easy"}</b><small>${w.min} min</small></div>`).join("")}</div>
     <h3 style="margin-top:18px">Three habits to start with</h3><ul class="ticks">${hb.map(([,h])=>`<li>${esc(h)}</li>`).join("")}</ul>
     ${P.goal==="lose"&&T.loseRate>0?`<p class="note">Includes a gentle calorie cut, about ${T.loseRate} ${wu()} a week. Steady never goes faster than 1% of your weight a week or below a safe minimum.</p>`:""}
     ${T.age<18?`<p class="note">You're under 18, so Steady doesn't cut calories. Talk with a parent or doctor before changing how you eat.</p>`:""}
     ${T.stageAdd?`<p class="note">Includes about ${T.stageAdd} extra calories a day for ${STAGES[P.stage].toLowerCase()}.</p>`:""}
     <p class="note">General guidance, not medical advice. If you have a health condition, are pregnant, or have a history of disordered eating, check with your doctor first.</p>`},next:keep?"Update my plan":"Start"}
  ];

  // Turn the answers into app state. A retake keeps every log and the original starting point.
  function build(){
    const cm=cmOf(),kg=kgOf(),t=TODAY(),meas={};for(const k in MEAS)if(A.meas[k]>0)meas[k]=r1(us()?A.meas[k]*2.54:A.meas[k]);
    const gw=A.goal==="lose"?(A.gw?r1(us()?A.gw*LB:A.gw):r1(Math.max(kg*.9,18.5*(cm/100)**2))):kg;
    const prof={name:A.name,sex:A.sex,dob:A.dob,cm,kg,goalKg:gw,job:A.job,sitH:A.sit,standH:A.stand,level:A.level,equip:A.equip,daysWk:A.days,goal:A.goal,units:A.units,sleepGoal:A.sleep,stage:A.stage,limits:A.limits,diet:A.diet,focus:A.focus,adj:0};
    if(keep){const s=JSON.parse(JSON.stringify(S));Object.assign(s.profile,prof,{reviewed:t,labU:A.units===S.profile.units?S.profile.labU:A.units==="us"?"mg":"mmol"});delete s.profile.dobGuess;
      if(A.w){s.weights=s.weights.filter(w=>w.d!==t);s.weights.push({d:t,kg})}
      if(Object.keys(meas).length){const o=s.meas.find(x=>x.d===t);if(o)Object.assign(o,meas);else s.meas.push(Object.assign({d:t},meas))}
      return norm(s)}
    return norm({v:1,profile:Object.assign(prof,{start:t,reviewed:t}),days:{},weights:[{d:t,kg}],meas:Object.keys(meas).length?[Object.assign({d:t},meas)]:[],tab:"today",lib:"All"});
  }
  let hard=document.documentElement.classList.contains("ios")&&!window.claude,leaving=false;
  if(hard)try{sessionStorage.setItem(OBK+".t","1");sessionStorage.removeItem(OBK+".t")}catch(e){hard=false} // needs storage to carry the answers across loads
  const sv=obSaved();if(sv&&!!sv.keep===keep&&sv.A){Object.assign(A,sv.A);step=clamp(sv.step|0,keep?1:0,STEPS.length-1)}
  const persist=()=>{try{sessionStorage.setItem(OBK,JSON.stringify({keep,step,A}))}catch(e){}};
  const move=()=>{persist();if(hard){leaving=true;trace("reload s"+step);location.reload();return}show();trace("shown s"+step);requestAnimationFrame(()=>trace("painted"));setTimeout(()=>trace("alive 2s"),2000)};
  function done(){obClear();document.body.classList.remove("ob");ob.classList.remove("center");ob.onclick=null;ob.innerHTML=""}
  function show(err){
    const st=STEPS[step],n=STEPS.length-1;
    ob.innerHTML=`<div class="obtop"><h2 id="obtitle" tabindex="-1">${st.t}</h2>${keep?`<button class="btn sm" data-o="cancel">Cancel</button>`:""}</div>
    ${step?`<div class="obprog" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${step}" aria-label="Step ${step} of ${n}"><i style="width:${step/n*100}%"></i></div><p class="mut" style="font-size:13px;margin:6px 0 12px">Step ${step} of ${n}</p>`:""}
    <div id="obody">${st.html()}</div><p class="note" id="oerr" role="alert" style="color:var(--warn)">${err||""}</p>
    <div class="obnav">${step>(keep?1:0)?`<button class="btn" data-o="back">Back</button>`:""}<button class="btn pri" style="flex:1" data-o="next">${st.next||"Next"}</button></div>${step?"":`<p class="note" style="margin-top:14px">Version ${VERSION}</p>${window.TRACE_PREV?`<p class="note" style="margin-top:10px;font-size:11px;user-select:text;-webkit-user-select:text;word-break:break-word">Last visit: ${esc(TRACE_PREV)}</p>`:""}`}`;
    ob.classList.toggle("center",step===0);ob.scrollTop=0;if(st.mount)st.mount(ob);
  }
  ob.onclick=e=>{
    if(leaving)return;segClick(e);const o=e.target.closest("[data-o]");if(!o)return;const k=o.dataset.o,st=STEPS[step],fail=m=>{const x=ob.querySelector("#oerr");x.textContent=m;x.scrollIntoView({block:"nearest"})};
    const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))ae.blur(); // put the phone keyboard away before the page changes
    trace("tap "+k+" s"+step);
    try{
      if(k==="cancel"){done();render();return}
      if(k==="back"){if(st.read)st.read(ob);step--;return move()}
      const er=st.read?st.read(ob):null;if(er)return fail(er);
      if(step===STEPS.length-1){S=build();VD=null;if(hard){leaving=true;S.tab="today";save();obClear();trace("reload done");location.reload();return}done();go("today");toast(keep?"Your plan is updated":"Your plan is ready. Welcome to Steady.");return}
      step++;move();
    }catch(x){trace("ERR "+(x&&x.message||x));fail("Something went wrong on this step ("+(x&&x.message||x)+"). Check your answers and try again.")}
  };
  closeSheet();$("#res").classList.remove("on");document.body.classList.add("ob");
  show();trace("drawn s"+step);
}
