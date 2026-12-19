/* ---------- more: sleep, the Recovery tab, saved meals, workout routines, month charts and app versions ---------- */

/* ----- a small 30-day bar chart, used on Activity, Nutrition and Recovery ----- */
const last30=()=>Array.from({length:30},(_,i)=>addDays(TODAY(),i-29));
function monthBars(vals,goal,color){
  if(!vals.some(v=>v>0))return`<p class="empty">Nothing logged in the last 30 days yet. Your history builds here as you log.</p>`;
  const ks=last30(),mx=Math.max(goal*1.25,...vals,1);
  return`<div class="mon" style="--goal:${(goal/mx*100).toFixed(1)}%">${vals.map((v,i)=>`<i class="${v?"":"lo"}" style="height:${v?Math.max(4,v/mx*100):0}%;${v?"background:"+color:""}" title="${fmtShort(ks[i])}: ${v||"nothing logged"}"></i>`).join("")}</div>
  <div class="monl"><span>${fmtShort(ks[0])}</span><span>Dashed line is your goal</span><span>Today</span></div>`;
}

/* ----- sleep: hours and how it felt ----- */
function sleepSheet(){
  const d=day(),isT=CUR()===TODAY();
  sheet(isT?"Last night's sleep":"Sleep the night before",`<form id="slf"><label class="f" for="slh">Hours slept</label><input class="in" id="slh" type="number" inputmode="decimal" min="0" max="16" step="0.5" value="${d.sleep||""}" placeholder="Like 7.5">
  <label class="f">How did you sleep?</label>${seg("slq",SLEEPQ.map((x,i)=>[i,x]),d.sleepQ==null?"":d.sleepQ)}</form>
  <p class="note">Your goal is ${calc().sleep} hours. Sleep fills half of your Recovery ring, and Steady uses it for your readiness.</p>${foot("Save","slf")}`,b=>{
    b.onclick=segClick;
    b.querySelector("#slf").onsubmit=e=>{e.preventDefault();const h=Number(b.querySelector("#slh").value)||0,q=segVal(b,"slq");
      if(!(h>0&&h<=16))return toast("Enter the hours you slept");
      d.sleep=h;d.sleepQ=q==null?null:Number(q);closeSheet();render();toast("Saved")}});
}

/* ----- the Recovery tab ----- */
function vRecovery(){
  const T=calc(),d=day(),isT=CUR()===TODAY(),r=readiness(d);
  const sl=last30().map(k=>S.days[k]?S.days[k].sleep||0:0),lg=sl.filter(v=>v>0),l7=sl.slice(-7).filter(v=>v>0);
  const qs=last30().map(k=>S.days[k]&&S.days[k].sleepQ).filter(q=>q!=null),well=qs.filter(q=>q===2).length;
  return dateBar()+`<h1>Recovery</h1>
  <div class="card"><div class="kv"><div><b>${d.sleep||"–"} <small class="mut" style="font-size:14px;font-weight:500">of ${T.sleep} h</small></b><span>${isT?"last night":"the night before"}${d.sleepQ!=null?", slept "+SLEEPQ[d.sleepQ].toLowerCase():""}</span>${bar(d.sleep,T.sleep,"var(--b)")}</div><div><b>${l7.length?r1(avgOf(l7)):"–"} <small class="mut" style="font-size:14px;font-weight:500">h</small></b><span>7-day average</span>${bar(l7.length?avgOf(l7):0,T.sleep,"var(--b)")}</div></div>
  <button class="btn ${d.sleep?"":"pri"} full" style="margin-top:12px" data-a="sleep">${d.sleep?"Edit sleep":"Log sleep"}</button></div>
  <h2>Sleep, last 30 days</h2>
  <div class="card">${lg.length?monthBars(sl,T.sleep,"var(--b)")+`<p class="note">${lg.length} night${lg.length===1?"":"s"} logged, averaging ${r1(avgOf(lg))} hours. ${lg.filter(v=>v>=7).length} at 7 hours or more.${qs.length?" You slept well on "+well+" of "+qs.length+".":""}</p>`:`<p class="empty">No sleep logged yet. Add last night's to start your history.</p>`}</div>
  <h2>Readiness</h2>
  <div class="card">${r?`<div class="ready"><div class="ico ${r.k?"":"p"}">${svgI.heart}</div><div class="grow"><h3>${r.l}</h3><small class="mut" style="font-size:14px">${r.s}</small></div></div>`:`<div class="ready"><div class="ico b">${svgI.heart}</div><div class="grow"><h3>No check-in yet</h3><small class="mut" style="font-size:14px">Your check-in and sleep set your readiness for the day.</small></div><button class="btn sm pri" data-a="tab" data-v="today">Check in</button></div>`}</div>
  <h2>Sitting and breaks</h2>
  <div class="card"><div class="kv"><div><b>${d.breaks}</b><span>stand-up breaks ${isT?"today":"that day"}</span></div><div><b>${d.sit||0} h</b><span>sitting, aim under ${T.sitGoal} h</span></div></div>
  <div style="display:flex;gap:8px;margin-top:12px"><button class="btn pri" style="flex:1" data-a="inc" data-f="breaks" data-v="1">Add a break</button><button class="btn" style="flex:1" data-a="inc" data-f="sit" data-v="1" aria-label="Add one hour of sitting">+1 h sitting</button><button class="btn" data-a="num" data-f="sit" data-l="Hours sitting">Edit</button></div>
  <p class="note">Stand-up breaks fill the other half of your Recovery ring. Two minutes every 30 to 60 minutes is enough.</p></div>
  <h2>Wind down</h2>
  <div class="card" style="padding:0 14px">
   ${rowBtn('data-a="breathe"',svgI.wind,"One-minute calm","Breathe in for 4, out for 6","b")}
   ${rowBtn('data-a="kb" data-v="sleephabits"',svgI.clock,"Sleeping better","Habits that make sleep come easier","b")}
   ${rowBtn('data-a="kb" data-v="sleep"',svgI.moon,"How much sleep you need","And why it matters","b")}
   ${rowBtn('data-a="kb" data-v="recovery"',svgI.heart,"Rest and recovery","Why easy days make you fitter","b")}
   ${rowBtn('data-a="kb" data-v="stress"',svgI.smile,"Stress","What helps, in plain words","b")}
  </div>`;
}

/* ----- small celebrations: a ring closing, all three closing, a milestone earned. A banner, never a pop-up to dismiss. ----- */
function cheer(t,sub){
  let e=$("#cheer");if(!e){e=document.createElement("div");e.id="cheer";e.setAttribute("role","status");document.body.appendChild(e)}
  e.innerHTML=`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="var(--r)" stroke-width="4"/><circle cx="20" cy="20" r="10" fill="none" stroke="var(--g)" stroke-width="4"/><circle cx="20" cy="20" r="4" fill="var(--b)"/></svg><div><b>${esc(t)}</b><span>${esc(sub)}</span></div>`;
  e.classList.remove("on");void e.offsetWidth;e.classList.add("on");clearTimeout(cheer.t);cheer.t=setTimeout(()=>e.classList.remove("on"),3800);
}
// Runs after every render. Remembers what was already celebrated so nothing fires twice, or for things earned before this update.
function celebrate(){
  const t=TODAY(),R=ringsFor(day(t),clamp((new Date().getHours()-6)/15,.25,1),calc()).R.map(x=>x[1]>=1),M=milestones().filter(m=>m[2]).map(m=>m[1]);
  if(!S.cele){S.cele={d:t,r:R,m:M};return}
  const C=S.cele;if(C.d!==t){C.d=t;C.r=[false,false,false]}
  const newR=R.map((v,i)=>v&&!C.r[i]),newM=M.filter(m=>!C.m.includes(m));
  C.r=R.map((v,i)=>v||C.r[i]);C.m=C.m.concat(newM);
  if(CUR()!==t)return;
  const names=["Activity","Nutrition","Recovery"];
  if(newR.some(Boolean)&&C.r.every(Boolean))cheer("All three rings closed","A full, steady day. Well done.");
  else if(newR.some(Boolean))cheer(names[newR.indexOf(true)]+" ring closed","Nice work. That one is done for today.");
  else if(newM.length)cheer("Milestone: "+newM[0],"See all of them under Plan, Progress.");
}

/* ----- saved meals: name a set of foods once, then log all of it in one tap ----- */
const mealTot=m=>m.items.reduce((t,x)=>{const f=food(x);if(f){t.k+=f.k*x.q;t.p+=f.p*x.q}return t},{k:0,p:0});
const mealSub=m=>{const t=mealTot(m);return`${m.items.length} item${m.items.length===1?"":"s"} · ${r0(t.k)} cal · ${r0(t.p)} g protein`};
function logMeal(m,slot){m.items.forEach(x=>day().foods.push(Object.assign(JSON.parse(JSON.stringify(x)),{m:slot})))}
function mealsCard(){
  return`<div class="h2row"><h2>My meals</h2><button class="lnk" data-a="meal" data-v="-1">Create</button></div>
  <div class="card" ${S.meals.length?'style="padding:4px 14px"':""}>${S.meals.length?S.meals.map((m,i)=>`<div class="row"><button class="plain grow" data-a="meal" data-v="${i}" aria-label="Edit ${esc(m.n)}">${esc(m.n)}<small class="mut" style="display:block;font-size:14px">${mealSub(m)}</small></button><button class="btn sm pri" data-a="logmeal" data-v="${i}">Add</button></div>`).join(""):`<p class="empty">Save what you eat often, like your usual breakfast, and log all of it in one tap.</p><button class="btn full" style="margin-top:6px" data-a="meal" data-v="-1">Create a meal</button>`}</div>
  ${S.meals.length?`<p class="note">Add logs the meal to ${mealNow().toLowerCase()}. Tap a meal's name to change it.</p>`:""}`;
}
// i is the meal's place in the list, or -1 for a new one. The draft holds unsaved changes while you add foods.
function mealSheet(i,draft){
  const cur=i>=0?S.meals[i]:null;draft=draft||(cur?JSON.parse(JSON.stringify(cur)):{n:"",items:[]});
  const t=mealTot(draft);
  sheet(cur?"Edit meal":"New meal",`<form id="mf"><label class="f" for="mn">Meal name</label><input class="in" id="mn" maxlength="40" placeholder="Like: My usual breakfast" value="${esc(draft.n)}"></form>
  <p class="f grp" style="margin-top:16px;color:var(--ink);font-weight:700;font-size:16px">What's in it</p>
  <div class="card" style="padding:0 14px;margin-top:8px">${draft.items.map((x,j)=>{const f=food(x);return`<div class="row"><div class="grow">${esc(f.n)}<small>${x.q!==1?x.q+" × ":""}${esc(f.s)} · ${r0(f.k*x.q)} cal · ${r0(f.p*x.q)} g protein</small></div><button class="x del" type="button" data-rmi="${j}" aria-label="Delete ${esc(f.n)}">${svgI.trash}</button></div>`}).join("")||`<p class="empty" style="padding:12px 0">No foods yet. Add the first one below.</p>`}</div>
  <button class="btn full" type="button" style="margin-top:10px" data-x="addf">Add a food</button>
  ${draft.items.length?`<p class="note">Total: ${r0(t.k)} calories and ${r0(t.p)} g protein.</p>`:""}
  <div class="sfoot">${cur?`<button class="btn delo" type="button" data-x="del">Delete</button>`:""}<button class="btn pri" form="mf">Save</button></div>`,b=>{
    const keep=()=>{draft.n=b.querySelector("#mn").value.trim()};
    b.onclick=e=>{const rm=e.target.closest("[data-rmi]");
      if(rm){keep();const j=Number(rm.dataset.rmi);return confirmDel("“"+esc(food(draft.items[j]).n)+"” from this meal",()=>{draft.items.splice(j,1);mealSheet(i,draft)})}
      if(e.target.closest("[data-x=addf]")){keep();return foodSheet("this meal","",x=>{draft.items.push(x);mealSheet(i,draft)},()=>mealSheet(i,draft))}
      if(e.target.closest("[data-x=del]"))confirmDel("the meal “"+esc(cur.n)+"”",()=>{S.meals.splice(i,1);closeSheet();render();toast("Meal deleted")})};
    b.querySelector("#mf").onsubmit=e=>{e.preventDefault();keep();
      if(!draft.n)return toast("Give the meal a name");if(!draft.items.length)return toast("Add at least one food");
      if(cur)S.meals[i]=draft;else S.meals.push(draft);closeSheet();render();toast("Meal saved")}});
}

/* ----- workout routines: your own list of moves, started like any guided session ----- */
const rtSub=r=>`${r.items.length} move${r.items.length===1?"":"s"} · about ${rtMin(r)} minutes`;
const rtMin=r=>Math.max(10,r.items.length*5);
function routinesCard(){
  return`<div class="h2row"><h2>My routines</h2><button class="lnk" data-a="routine" data-v="-1">Create</button></div>
  <div class="card" ${S.routines.length?'style="padding:4px 14px"':""}>${S.routines.length?S.routines.map((r,i)=>`<div class="row"><button class="plain grow" data-a="routine" data-v="${i}" aria-label="Edit ${esc(r.n)}">${esc(r.n)}<small class="mut" style="display:block;font-size:14px">${rtSub(r)}</small></button><button class="btn sm pri" data-a="startrt" data-v="${i}">Start</button></div>`).join(""):`<p class="empty">Build your own workout from the exercise library and start it whenever you like.</p><button class="btn full" style="margin-top:6px" data-a="routine" data-v="-1">Create a routine</button>`}</div>
  ${S.routines.length?`<p class="note">Tap a routine's name to change it.</p>`:""}`;
}
function routineSheet(i,draft){
  const cur=i>=0?S.routines[i]:null;draft=draft||(cur?JSON.parse(JSON.stringify(cur)):{n:"",items:[]});
  const cats=["Strength","Cardio","Mobility","Balance","Desk"];
  sheet(cur?"Edit routine":"New routine",`<form id="rtf"><label class="f" for="rn">Routine name</label><input class="in" id="rn" maxlength="40" placeholder="Like: Morning strength" value="${esc(draft.n)}"></form>
  <p class="f grp" style="margin-top:16px;color:var(--ink);font-weight:700;font-size:16px">Moves</p>
  <div class="card" style="padding:0 14px;margin-top:8px">${draft.items.map(([n,dose],j)=>`<div class="row"><div class="grow">${esc(n)}<small>${esc(dose)}</small></div><button class="x del" type="button" data-rmi="${j}" aria-label="Delete ${esc(n)}">${svgI.trash}</button></div>`).join("")||`<p class="empty" style="padding:12px 0">No moves yet. Add the first one below.</p>`}</div>
  <label class="f" for="rx">Add a move</label><select class="in" id="rx">${cats.map(c=>`<optgroup label="${c==="Desk"?"Desk breaks":c}">${EX.filter(e=>e.cat===c).map(e=>`<option>${esc(e.n)}</option>`).join("")}</optgroup>`).join("")}</select>
  <label class="f" for="rd">How much (optional)</label><input class="in" id="rd" maxlength="40" placeholder="Like: 3 sets of 10">
  <button class="btn full" type="button" style="margin-top:10px" data-x="addx">Add to routine</button>
  <div class="sfoot">${cur?`<button class="btn delo" type="button" data-x="del">Delete</button>`:""}<button class="btn pri" form="rtf">Save</button></div>`,b=>{
    const keep=()=>{draft.n=b.querySelector("#rn").value.trim()};
    b.onclick=e=>{const rm=e.target.closest("[data-rmi]");
      if(rm){keep();const j=Number(rm.dataset.rmi);return confirmDel("“"+esc(draft.items[j][0])+"” from this routine",()=>{draft.items.splice(j,1);routineSheet(i,draft)})}
      if(e.target.closest("[data-x=addx]")){keep();const n=b.querySelector("#rx").value,ex=EX.find(x=>x.n===n);
        draft.items.push([n,b.querySelector("#rd").value.trim()||(ex&&ex.cat==="Strength"?"3 sets of 10":"5 minutes")]);return routineSheet(i,draft)}
      if(e.target.closest("[data-x=del]"))confirmDel("the routine “"+esc(cur.n)+"”",()=>{S.routines.splice(i,1);closeSheet();render();toast("Routine deleted")})};
    b.querySelector("#rtf").onsubmit=e=>{e.preventDefault();keep();
      if(!draft.n)return toast("Give the routine a name");if(!draft.items.length)return toast("Add at least one move");
      if(cur)S.routines[i]=draft;else S.routines.push(draft);closeSheet();render();toast("Routine saved")}});
}
// Turns a saved routine into the shape the guided session uses.
const routineSession=r=>({t:r.n,items:r.items,min:rtMin(r),kind:r.items.some(([n])=>(EX.find(e=>e.n===n)||{}).cat==="Strength")?"str":"car",custom:true});

/* ----- app versions: update button on top, then what changed in each version ----- */
const CHANGELOG=[
 ["5.5",["Today is much shorter: your rings, one piece of advice, and one agenda where everything is logged with a tap","The exercise library has its own page, so Activity is quick to scroll","Less advice at once: one note on Today and one thing to try on Plan","A kinder first week: “Getting Started” instead of a low status, and no empty charts","Nutrition fits all four meals and water in one card, and food ideas are a mix instead of all lean protein","Quick buttons: +1,000 steps, +10 minute walk, +1 glass, +1 break","Bigger buttons and links, and your weekly report and progress are one tap from Today","A small celebration when you close a ring or earn a milestone"]],
 ["5.4",["“Steady noticed”: when you mark a headache, low energy, soreness and the like, Steady checks your sleep, water, food, stress, sitting and training for a likely cause and says what to try","Every knowledge base article has a fuller “For you” note built from your profile, your last 7 days and your check-ins","Ask search how you feel, such as “why am I tired”, and it answers from your own logs","Head-to-toe areas have “For you” notes too","Knowledge base facts rechecked against their sources"]],
 ["5.3",["The morning check-in now includes “Anything bothering you?”, above its Save button, in an even grid","Search results have a Close button","The balanced plate on Nutrition is redrawn with a clear colour key","Zooming is switched off, so the page can't be pinched or double-tapped out of place"]],
 ["5.2",["Five tabs: Today, Activity, Nutrition, Recovery and Plan, one for each ring","Today rebuilt as ordered cards: status, sleep, check-in, agenda, then a card for each ring","Add any meal straight from Today","Saved meals you can name, search and log in one tap","Food search opens full screen, with the best matches at the top","Your own workout routines on the Activity tab","New Recovery tab with 30 days of sleep","30-day history on Activity and Nutrition","Sleep now records how well you slept","This App Versions page, with Update App at the top"]],
 ["5.1",["Pull down on any page to check for an update","Headers and titles in Title Case","Rings renamed Activity, Nutrition and Recovery","Every page that opens has a back arrow or an X, and a Save button at the bottom","Every delete asks you to confirm first","Icons throughout the knowledge base and help center"]],
 ["5.0",["Guided setup: a short walk through your details that builds your plan"]],
 ["4.10",["The greeting uses your first name only"]],
 ["4.9",["Steady opens straight on Today, with typical numbers until you set up your plan"]],
 ["4.4",["Dates are typed into one box as MM/DD/YYYY","Choices line up in even grids or one clean row per item"]],
 ["4.3",["Sample data removed","Pages start a little lower on iPhone so the top lettering stays sharp"]],
 ["4.0",["Knowledge base, help center and search","Health numbers such as blood pressure and cholesterol","Weekly report with suggestions you can accept","Monthly check-in"]],
 ["3.0",["The Steady name, three rings and Steady status","Light and dark appearance"]]
];
function versionsSheet(){
  sheet("App versions",`<button class="btn pri full" data-x="upd" style="min-height:50px">Update App</button>
  <p class="note">You have version ${VERSION}. Update App checks for a newer one and loads it. Your data stays on this device.</p>
  <h3 style="margin-top:20px">Version history</h3>
  ${CHANGELOG.map(([v,items])=>`<div class="card ver"><div class="st-top"><h3>Version ${v}</h3>${v===VERSION?'<span class="pill">On this device</span>':""}</div><ul class="ticks">${items.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}`,b=>{
    b.onclick=e=>{if(e.target.closest("[data-x=upd]"))checkUpdate()}},{back:settingsSheet});
}
