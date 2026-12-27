/* ---------- insights: weekly report, suggestions you can accept, and live pointers ----------
   Everything here is rule-based and reads only your own logs. Suggestions never change the plan
   until you accept them, and each one can be undone from the Plan tab. */
const mondayOf=k=>addDays(k,-((fromKey(k).getDay()+6)%7));
const lastWeekEnd=()=>addDays(mondayOf(TODAY()),-1);

// Stats for the 7 days ending on `end`
// Colour for a week's count of steady days, on the same scale as the monthly status (about 1.4 levels a week).
const weekColor=n=>n>=6?"var(--gold)":n>=5?"var(--r)":n>=3?"var(--g)":n>=2?"var(--b)":"var(--mut)";
function weekStats(end){
  const T=calc(),ks=Array.from({length:7},(_,i)=>addDays(end,i-6)),ds=ks.filter(showedUp).map(k=>S.days[k]);
  const fd=ds.map(totals).filter(t=>t.k>=600),pos=f=>ds.map(f).filter(v=>v>0);
  const feels={};ds.forEach(d=>d.feel.forEach(f=>feels[f]=(feels[f]||0)+1));
  const ck=ds.map(d=>d.check).filter(Boolean),wf=ds.flatMap(d=>d.work.map(w=>w.feel));
  const ws=S.weights.filter(w=>w.d>=addDays(end,-14)&&w.d<=end),span=ws.length>1?(fromKey(ws[ws.length-1].d)-fromKey(ws[0].d))/864e5:0;
  return{T,end,ks,shown:ds.length,steady:ks.filter(k=>isSteadyDay(k,T)).length,foodDays:fd.length,cal:r0(avgOf(fd.map(t=>t.k))),pro:r0(avgOf(fd.map(t=>t.p))),fib:r0(avgOf(fd.map(t=>t.fb))),
    whole:fd.length?avgOf(fd.map(t=>t.wk/t.k)):0,water:r1(avgOf(pos(d=>d.water))),steps:r0(avgOf(pos(d=>d.steps))),stepDays:pos(d=>d.steps).length,
    sleep:r1(avgOf(pos(d=>d.sleep))),sit:r1(avgOf(pos(d=>d.sit))),breaks:r1(avgOf(ds.map(d=>d.breaks))),am:r0(ds.reduce((s,d)=>s+actMin(d),0)),
    str:ds.filter(d=>d.work.some(w=>w.cat==="Strength")).length,stress:ck.filter(c=>c.stress===2).length,lowE:ck.filter(c=>c.energy===0).length,
    hard:wf.filter(f=>f==="too hard").length,easy:wf.filter(f=>f==="too easy").length,feels,
    dw:span>=6?ws[ws.length-1].kg-ws[0].kg:null,dwRate:span>=10?(ws[0].kg-ws[ws.length-1].kg)/ws[0].kg/span*7:0,
    score:Math.round(ks.reduce((a,k)=>a+dayScore(k,T),0)/7)};
}

/* Each suggestion: when it applies, why, and how it changes the plan (and how to undo that). */
const hasHabit=t=>S.profile.habits.includes(t);
const habitSug=(id,text,title)=>({t:title,act:"Add this habit",on:()=>!hasHabit(text),apply:()=>S.profile.habits.push(text),undo:()=>{S.profile.habits=S.profile.habits.filter(h=>h!==text)}});
const focusSug=(area,title)=>({t:title,act:"Add to my plan",on:()=>!S.profile.focus.includes(area),apply:()=>S.profile.focus.push(area),undo:()=>{S.profile.focus=S.profile.focus.filter(f=>f!==area)}});
const WALK=["After-meal walk","10 minutes after your biggest meal"];
const SUG={
  sleep:habitSug("sleep","In bed on time, screens off 30 minutes before","Protect your sleep"),
  protein:habitSug("protein","Protein at breakfast","Front-load your protein"),
  fiber:habitSug("fiber","Beans, lentils or whole grains once today","Add one high-fiber food a day"),
  water:habitSug("water","A glass of water with each meal","Drink with every meal"),
  whole:habitSug("whole","Swap one packaged snack for fruit or nuts","One whole-food swap a day"),
  mind:focusSug("mind","Add two minutes of calm"),
  posture:focusSug("posture","Loosen up your upper back"),
  gut:focusSug("gut","Look after your gut"),
  walk:{t:"Add a 10-minute walk after a meal",act:"Add to my plan",on:()=>!S.profile.extras.some(x=>x[0]===WALK[0]),apply:()=>S.profile.extras.push(WALK),undo:()=>{S.profile.extras=S.profile.extras.filter(x=>x[0]!==WALK[0])}},
  easier:{t:"Ease your strength sessions a little",act:"Ease my plan",on:()=>S.profile.level+S.profile.adj>1,apply:()=>S.profile.adj--,undo:()=>S.profile.adj++},
  harder:{t:"Step your strength sessions up a little",act:"Step it up",on:()=>S.profile.level+S.profile.adj<4,apply:()=>S.profile.adj++,undo:()=>S.profile.adj--},
  fewer:{t:"Make your plan smaller so it fits your week",act:"Use one less workout day",on:()=>S.profile.daysWk>2,apply:()=>S.profile.daysWk--,undo:()=>S.profile.daysWk++}
};
function suggestions(W){
  const T=W.T,out=[],add=(id,why)=>{if(SUG[id].on()&&S.sug.off[id]!==W.end&&!out.some(o=>o.id===id))out.push({id,why,t:SUG[id].t,act:SUG[id].act})};
  if(W.shown<=3&&W.shown>0)add("fewer",`You showed up ${W.shown} of 7 days. A plan you can keep beats a bigger one you can't, so try ${S.profile.daysWk-1} workout days for now. You can always add one back.`);
  if(W.sleep&&W.sleep<7)add("sleep",`You averaged ${W.sleep} hours of sleep. Adults need at least 7. Short sleep raises hunger hormones and makes everything feel harder.`);
  if(W.foodDays>=3&&W.pro<T.protein*.8)add("protein",`You averaged ${W.pro} g of protein against a target of ${T.protein} g. A protein-rich breakfast makes the rest of the day easier to hit.`);
  if(W.foodDays>=3&&W.fib<T.fiber*.7)add("fiber",`You averaged ${W.fib} g of fiber against a target of ${T.fiber} g. Fiber keeps you full and feeds your gut.`);
  if(W.shown>=3&&W.water<T.glasses*.6)add("water",`You averaged ${W.water} glasses of water against a goal of ${T.glasses}. Mild dehydration can feel like tiredness, hunger or a headache.`);
  if(W.foodDays>=3&&W.whole<.5)add("whole",`About ${r0(W.whole*100)}% of your calories came from whole foods. One swap a day moves that number without a diet.`);
  if(W.stepDays>=3&&W.steps<T.steps*.6)add("walk",`You averaged ${W.steps.toLocaleString()} steps. Ten minutes after a meal adds about 1,000 steps and steadies your blood sugar.`);
  if(W.hard>=2)add("easier","You rated two or more sessions too hard. Easing off a little keeps you coming back.");
  else if(W.easy>=2)add("harder","You rated two or more sessions too easy. A small step up keeps you progressing.");
  if(W.stress>=3||(W.feels["Low mood"]||0)>=2||(W.feels["Trouble sleeping"]||0)>=2)add("mind","Stress or sleep came up several times this week. A two-minute breathing routine before bed is a small, proven place to start.");
  if((W.feels["Achy or stiff"]||0)>=2)add("posture","You felt achy or stiff on several days. A couple of minutes of upper-back work a day helps undo long sitting.");
  if((W.feels["Bloated"]||0)>=2)add("gut","You felt bloated on several days. Steady fiber, enough water and a daily fermented food help most people. Raise fiber slowly.");
  return out.slice(0,4);
}
// What in your own logs may be behind how you felt. Only shown for feelings you marked on 2 or more days.
function contributors(W){
  const T=W.T,c={sleep:W.sleep&&W.sleep<7&&`sleep averaged ${W.sleep} hours`,water:W.shown>=3&&W.water<T.glasses*.6&&`water averaged ${W.water} of ${T.glasses} glasses`,
    cal:W.foodDays>=3&&W.cal<T.kcal*.8&&`you ate about ${W.cal.toLocaleString()} calories a day, well under your ${T.kcal.toLocaleString()} target`,
    pro:W.foodDays>=3&&W.pro<T.protein*.8&&`protein averaged ${W.pro} of ${T.protein} g`,fib:W.foodDays>=3&&W.fib<T.fiber*.7&&`fiber averaged ${W.fib} of ${T.fiber} g`,
    move:W.am<75&&`only ${W.am} active minutes`,stress:W.stress>=2&&`stress was high on ${W.stress} days`,sit:W.sit>=6&&W.breaks<4&&`about ${W.sit} hours of sitting a day with few breaks`,
    hard:W.hard>=1&&"a session that felt too hard",whole:W.foodDays>=3&&W.whole<.5&&`about ${r0(W.whole*100)}% of calories from whole foods`};
  const MAP={"Low energy":["sleep","cal","water","pro","move"],"Headache":["water","sleep","stress"],"Bloated":["fib","water","whole"],"Cravings":["sleep","pro","cal"],"Trouble sleeping":["stress","move"],"Low mood":["sleep","move","stress"],"Achy or stiff":["sit","hard","move"],"Poor focus":["sleep","water","cal","stress"]};
  const CARE={"Headache":"See a doctor about headaches that are severe, sudden or frequent.","Low mood":"If low mood lasts two weeks or more, talk to your doctor. In the US you can call or text 988 any time.","Trouble sleeping":"If you sleep badly most nights for a month, mention it to your doctor.","Bloated":"See a doctor if bloating is painful or doesn't go away."};
  return Object.entries(W.feels).filter(([,n])=>n>=2).map(([f,n])=>({f,n,why:(MAP[f]||[]).map(k=>c[k]).filter(Boolean),care:CARE[f]}));
}
function wins(W){
  const T=W.T,L=[];
  if(W.shown>=5)L.push(`You showed up ${W.shown} of 7 days.`);
  if(W.am>=150)L.push(`${W.am} active minutes, past the 150 goal.`);
  if(W.str>=T.strengthDays)L.push(`${W.str} strength days.`);
  if(W.sleep>=7)L.push(`Sleep averaged ${W.sleep} hours.`);
  if(W.foodDays>=3&&W.pro>=T.protein*.9)L.push(`Protein averaged ${W.pro} g, right on target.`);
  if(W.foodDays>=3&&W.whole>=.7)L.push(`${r0(W.whole*100)}% of your calories came from whole foods.`);
  if(W.stepDays>=3&&W.steps>=T.steps)L.push(`Steps averaged ${W.steps.toLocaleString()} a day.`);
  if(!L.length&&W.shown)L.push("You came back and logged. That is the habit everything else is built on.");
  return L;
}
function cautions(W){
  const T=W.T,P=S.profile,L=[],floor=P.sex==="m"?1500:1200;
  if(W.foodDays>=4&&W.cal<floor*.9)L.push(`Your logged meals averaged ${W.cal.toLocaleString()} calories a day, under the safe minimum of ${floor.toLocaleString()}. If that's everything you ate, please eat more. Eating too little slows you down and is hard to sustain.`);
  if(W.dwRate>.01)L.push("You're losing more than 1% of your weight a week. Slower loss protects muscle and is far more likely to last.");
  if(W.shown>=4&&W.str<2)L.push(`You did ${W.str} strength day${W.str===1?"":"s"}. Two a week is the level linked to better health at every age.`);
  return L;
}
function acceptSug(id){const s=SUG[id];if(!s||!s.on())return;s.apply();S.sug.log.push({id,d:TODAY(),t:s.t});render();toast("Added to your plan")}
function undoSug(id){const s=SUG[id];if(s)s.undo();S.sug.log=S.sug.log.filter(l=>l.id!==id);render();toast("Removed from your plan")}
const sugHtml=(s,end)=>`<div class="sug"><h3>${esc(s.t)}</h3><p>${esc(s.why)}</p><div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm pri" data-sug="${s.id}">${esc(s.act)}</button><button class="btn sm" data-sugno="${s.id}" data-end="${end}">Not now</button></div></div>`;
function sugClick(e){
  const y=e.target.closest("[data-sug]"),n=e.target.closest("[data-sugno]");
  if(y){acceptSug(y.dataset.sug);return true}
  if(n){S.sug.off[n.dataset.sugno]=n.dataset.end;render();toast("No problem. It won't come up again this week.");return true}
  return false;
}
// Pending suggestions shown on the Plan tab
function sugCards(){
  const end=lastWeekEnd(),W=weekStats(end);if(!W.shown)return"";
  const L=suggestions(W).slice(0,1);if(!L.length)return"";
  return`<h2>One thing to try this week</h2><div class="card">${L.map(s=>sugHtml(s,end)).join("")}</div><p class="note">From last week's logs. Nothing changes unless you say yes.</p>`;
}

const weekLabel=end=>fmtShort(addDays(end,-6))+" to "+fmtShort(end);
function reportSheet(end=lastWeekEnd()){
  const W=weekStats(end),T=W.T,wc=weekColor(W.steady),C=contributors(W),L=suggestions(W),wn=wins(W),ca=cautions(W);
  if(end===lastWeekEnd()){S.rep.seen=end;save()}
  const kv=[[W.shown+" of 7","days you showed up"],[W.am+" min","active, goal 150"],[W.str+" of "+T.strengthDays,"strength days"],[W.sleep?W.sleep+" h":NOLOG,"average sleep"],[W.cal?W.cal.toLocaleString():NOLOG,"average calories"],[W.pro?W.pro+" g":NOLOG,"average protein"],[W.steps?W.steps.toLocaleString():NOLOG,"average steps"],[W.dw!=null?(W.dw<=0?"−":"+")+Math.abs(r1(wt(W.dw)))+" "+wU():'<span class="nolog">Not enough weigh-ins</span>',"weight, two weeks"]];
  sheet("Weekly report",`<p class="mut" style="font-size:14px">${weekLabel(end)}</p>
  <div class="medal" style="margin:10px 0 14px"><div class="m" style="color:${wc}"><b>${W.steady}</b></div><div><h4>${W.steady} of 7 steady days</h4><p class="mut" style="font-size:14px">Each one counts toward your monthly Steady status</p></div></div>
  <div class="kv">${kv.map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join("")}</div>
  ${!W.shown?`<p style="margin-top:14px">Nothing was logged this week. That happens. Life has seasons, and the next day you show up counts just as much.</p>`:""}
  ${wn.length?`<h3 style="margin-top:18px">What went well</h3><ul class="ticks">${wn.map(w=>`<li>${esc(w)}</li>`).join("")}</ul>`:""}
  ${C.length?`<h3 style="margin-top:18px">How you felt, and what may be behind it</h3>${C.map(c=>`<div class="myth" style="margin-top:8px"><b>${esc(c.f)}</b> on ${c.n} days. ${c.why.length?"This may be contributing: "+esc(c.why.join("; "))+".":"Nothing in your logs stands out as a cause. Keep logging and Steady will keep looking."}${c.care?" "+c.care:""}</div>`).join("")}`:""}
  ${ca.length?`<h3 style="margin-top:18px">Worth a look</h3><ul>${ca.map(w=>`<li style="margin-top:6px">${esc(w)}</li>`).join("")}</ul>`:""}
  ${L.length?`<h3 style="margin-top:18px">Suggestions</h3><p class="mut" style="font-size:14px">Do any of these sound good? Say yes and Steady updates your plan.</p>${L.map(s=>sugHtml(s,end)).join("")}`:W.shown?`<p style="margin-top:14px">No changes suggested. Your plan fits you well right now, so keep going.</p>`:""}
  <button class="btn full" style="margin-top:16px" data-x="copy">Copy a recap to share</button>
  <p class="note">Steady looks for patterns in your own logs. It can't diagnose anything. If something worries you, talk to your doctor.</p>`,b=>{
    b.onclick=e=>{if(sugClick(e))return reportSheet(end);if(e.target.closest("[data-x=copy]"))copyRecap(end)}});
}
function planReports(){
  const t=TODAY(),W=weekStats(t),ends=Array.from({length:8},(_,i)=>addDays(lastWeekEnd(),-7*i)).filter(e=>e>=S.profile.start||Array.from({length:7},(_,i)=>addDays(e,-i)).some(showedUp));
  return`<div class="card" style="margin-top:12px"><h3>The last 7 days</h3><div class="kv" style="margin-top:10px">${[[W.shown+" of 7","days you showed up"],[W.am+" min","active, goal 150"],[W.cal?W.cal.toLocaleString():NOLOG,"average calories"],[W.sleep?W.sleep+" h":NOLOG,"average sleep"]].map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join("")}</div>
  <p style="margin-top:12px;font-size:15px">${W.T.A?`Steady compared ${W.T.A.n} days of meals with your weigh-ins. You really burn about <b>${W.T.A.est.toLocaleString()}</b> calories a day (the formula guessed ${W.T.formula.toLocaleString()}), so your target is now <b>${W.T.kcal.toLocaleString()}</b>.`:`Log meals and weigh in for about two weeks and Steady will measure what you really burn, then adjust your calorie target.`}</p>
  <button class="btn full" style="margin-top:12px" data-a="recap">Copy a recap to share</button></div>
  <h2>Weekly reports</h2>
  ${ends.length?`<div class="card" style="padding:0 14px">${ends.map(e=>{const w=weekStats(e),wc=weekColor(w.steady);return`<button class="rowb" data-a="report" data-v="${e}"><div class="ico" style="background:none;border:2.5px solid ${wc};color:var(--ink);border-radius:50%;font-weight:800;font-size:14px">${w.steady}</div><div class="grow">${weekLabel(e)}<small class="mut" style="display:block;font-size:14px">${w.steady} of 7 steady days · showed up ${w.shown} of 7${e===lastWeekEnd()&&S.rep.seen!==e?" · new":""}</small></div>${svgI.chev}</button>`}).join("")}</div>`:`<div class="card"><p class="empty">Your first report arrives on Monday, after your first week.</p></div>`}
  <p class="note">A new report is ready each Monday. It shows what went well, what may be behind how you felt, and changes you can accept or skip.</p>`;
}
async function copyRecap(end=TODAY()){
  const R=weekStats(end),txt=`My week with Steady: showed up ${R.shown} of 7 days, ${R.am} active minutes, ${R.str} strength day${R.str===1?"":"s"}${R.sleep?", "+R.sleep+" h average sleep":""}${R.dw!=null&&R.dw<0?", down "+Math.abs(r1(wt(R.dw)))+" "+wU()+" in two weeks":""}.`;
  try{await navigator.clipboard.writeText(txt);toast("Recap copied. Send it to someone who cheers you on.")}catch(e){sheet("Your weekly recap",`<textarea class="in" readonly>${esc(txt)}</textarea><p class="note">Select the text and copy it.</p>`)}
}

/* Cards at the top of Today: the monthly check-in, a new weekly report, and up to two live pointers. */
function pointers(){
  const P=S.profile,T=calc(),d=day(TODAY()),tt=totals(d),h=new Date().getHours(),L=[],lw=S.weights[S.weights.length-1];
  const add=(id,ico,t,act,lab)=>{if(!d.pd.includes(id))L.push({id,ico,t,act,lab})};
  if(d.sleep>0&&d.sleep<6)add("sleep",svgI.moon,`Short night (${d.sleep} h). Go a little easier today and aim for an earlier bedtime.`);
  if(h>=13&&!d.foods.length)add("food",svgI.food,"Nothing logged yet today. Your last meal takes a few taps.",'data-a="addfood" data-v="'+mealNow()+'"',"Add food");
  if(h>=14&&d.water<T.glasses*.4)add("water",svgI.drop,`Water check: ${d.water} of ${T.glasses} glasses so far.`,'data-a="inc" data-f="water" data-v="1"',"+1 glass");
  if((d.sit>=6||(P.sitH>=6&&h>=15))&&d.breaks<3)add("sit",svgI.chair,"You've been sitting a lot. Stand up and move for two minutes.",'data-a="inc" data-f="breaks" data-v="1"',"Did it");
  if(h>=18&&d.foods.length&&tt.p<T.protein*.6){const s=suggest(T,tt)[0];add("pro",svgI.food,`Protein is at ${r0(tt.p)} of ${T.protein} g.${s?" "+s.n+" would help close the gap.":""}`,'data-a="tab" data-v="diet"',"See ideas")}
  if(h>=17&&d.steps>0&&d.steps<T.steps*.5)add("steps",svgI.shoe,"A 10-minute walk after dinner adds about 1,000 steps.");
  if(P.nudge.weigh&&lw){const n=Math.round((fromKey(TODAY())-fromKey(lw.d))/864e5);if(n>=10)add("weigh",svgI.scale,`It's been ${n} days since your last weigh-in. Your calorie target follows your latest weight.`,'data-a="body"',"Log it")}
  return L.slice(0,1);
}
function todayCards(){
  const P=S.profile,out=[],card=(ico,cls,t,sub,btn)=>`<div class="card nudge"><div class="ico ${cls}">${ico}</div><div class="grow"><b>${t}</b>${sub?`<p>${sub}</p>`:""}</div>${btn}</div>`;
  if(P.nudge.review&&reviewDue())out.push(card(svgI.user,"","Monthly check-in","Two minutes to update your weight, measurements and plan.",`<button class="btn sm pri" data-a="review">Start</button>`));
  const end=lastWeekEnd();
  if(P.nudge.report&&S.rep.seen!==end&&end>=P.start&&weekStats(end).shown)out.push(card(svgI.chart,"b","Your weekly report is ready",weekLabel(end),`<button class="btn sm pri" data-a="report" data-v="${end}">Open</button>`));
  if(!P.setup)out.unshift(card(svgI.user,"","Set up your plan","A few short questions, about two minutes. Until then your targets use typical numbers.",`<button class="btn sm pri" data-a="set" data-v="setup">Start</button>`));
  return out.length?`<div class="nudges">${out.join("")}</div>`:"";
}
