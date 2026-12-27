/* ---------- rendering ---------- */
const $=s=>document.querySelector(s);
const pane=$("#pane");
const P_=(d,extra="")=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
const svgI={
 food:P_('<path d="M4 3v8a3 3 0 0 0 6 0V3M7 3v18M17 21V3c-2 1-3 4-3 8h3"/>'),
 drop:P_('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
 shoe:P_('<path d="M3 17h18v-2c0-1.5-1-2.5-3-3l-4-1-2-4H6L5 9 3 9z"/>'),
 chair:P_('<path d="M7 3v9h10M7 12v9M17 12v9M7 16h10"/>'),
 moon:P_('<path d="M20 15A8 8 0 1 1 9 4a7 7 0 0 0 11 11z"/>'),
 bolt:P_('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
 scale:P_('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9a5 5 0 0 1 8 0M12 9l1-2"/>'),
 user:P_('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
 brief:P_('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3"/>'),
 flag:P_('<path d="M5 21V4h11l-2 4 2 4H5"/>'),
 dumb:P_('<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>'),
 ruler:P_('<path d="M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2"/>'),
 copy:P_('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'),
 book:P_('<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>'),
 reset:P_('<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>'),
 wind:P_('<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>'),
 heart:P_('<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>'),
 baby:P_('<circle cx="12" cy="7" r="3"/><path d="M6 21c0-4 2.7-7 6-7s6 3 6 7"/>'),
 band:P_('<path d="M8 3h8l-1 6H9zM9 15h6l1 6H8z"/><circle cx="12" cy="12" r="3"/>'),
 star:P_('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
 help:P_('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>'),
 bulb:P_('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'),
 chart:P_('<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>'),
 pulse:P_('<path d="M2.5 12h4l2.5-6.5 5 13 2.5-6.5h5"/>'),
 sun:P_('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>'),
 bell:P_('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>'),
 cal:P_('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
 leaf:P_('<path d="M5 19c0-8.5 5.5-14 14.5-14C19.5 14 14 19 5 19z"/><path d="M5 19 13.5 10.5"/>'),
 check:P_('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
 search:P_('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
 trash:P_('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
 flame:P_('<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.5 1 2.3 2 2.5-.5-3 0-6 1-8z"/>'),
 cup:P_('<path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h2a2 2 0 0 1 0 5h-2M8 3v2M12 3v2"/>'),
 glass:P_('<path d="M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v6M8.5 21h7"/>'),
 pill:P_('<rect x="3" y="8.75" width="18" height="6.5" rx="3.25" transform="rotate(-45 12 12)"/><path d="m9.5 9.5 5 5"/>'),
 plate:P_('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/>'),
 clock:P_('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
 smile:P_('<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>'),
 users:P_('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>'),
 lock:P_('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'),
 ban:P_('<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>'),
 cube:P_('<path d="M12 3 4 7.5v9l8 4.5 8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>'),
 shaker:P_('<path d="M8 3h8l1 4H7zM7 7l1 14h8l1-14M11 11h.01M13 14h.01M11 17h.01"/>'),
 target:P_('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
 down:P_('<path d="M12 4v12M6.5 11 12 16.5 17.500 11M5 20h14"/>'),
 left:P_('<path d="m15 6-6 6 6 6"/>'),right:P_('<path d="m9 6 6 6-6 6"/>'),
 chev:'<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>',
 x:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>'
};
// What a number box says before there is anything to show.
const NOLOG='<span class="nolog">Not logged yet</span>';
const bar=(v,max,c)=>`<div class="bar"><i style="width:${clamp(max?v/max*100:0,0,100)}%;${c?"background:"+c:""}"></i></div>`;
const fmtShort=k=>fromKey(k).toLocaleDateString(undefined,{month:"short",day:"numeric"});
const rowBtn=(attr,ico,t,sub,cls="")=>`<button class="rowb" ${attr}><div class="ico ${cls}">${ico}</div><div class="grow">${tc(t)}${sub?`<small class="mut" style="display:block;font-size:14px">${sub}</small>`:""}</div>${svgI.chev}</button>`;
// Lets you step back to fill in or fix an earlier day. You can't log the future.
function dateBar(){
  const c=CUR(),t=TODAY(),lab=c===t?"Today":c===addDays(t,-1)?"Yesterday":fromKey(c).toLocaleDateString(undefined,{weekday:"long"});
  return`<div class="datebar"><button class="icob" data-a="dprev" aria-label="Previous day">${svgI.left}</button><button class="dlab" data-a="dpick" aria-label="Pick a day"><b>${lab}</b> <span>${fmtShort(c)}</span></button><button class="icob" data-a="dnext" aria-label="Next day" ${c===t?"disabled":""}>${svgI.right}</button>${c===t?"":`<button class="btn sm" data-a="dtoday" aria-label="Back to today">Today</button>`}</div>`;
}

function render(){
  $("#hdate").textContent=fromKey(TODAY()).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
  document.documentElement.dataset.theme=S.profile.theme==="auto"?"":S.profile.theme;
  document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===S.tab));
  pane.innerHTML=({today:vToday,diet:vDiet,fitness:vFitness,recovery:vRecovery,plan:vPlan}[S.tab]||vToday)();
  titles(pane);
  if(S.tab==="plan")drawChart();
  try{celebrate()}catch(e){}
  save();
}
// Activity, Nutrition and Recovery each split into three short pages, so nothing is far down a long scroll.
// Opening a tab always starts on its first page unless a link names another.
const SUBS={fitness:[["day","Today"],["work","Workouts"],["hist","History"]],diet:[["day","Today"],["meals","Meals"],["hist","History"]],recovery:[["day","Today"],["calm","Wind Down"],["hist","History"]]};
const subOf=t=>(S.sub&&S.sub[t])||"day";
const subBar=t=>`<div class="st-seg wide sub" role="group" aria-label="Sections">${SUBS[t].map(([k,l])=>`<button data-a="sub" data-v="${k}" aria-pressed="${subOf(t)===k}">${k==="day"&&CUR()!==TODAY()?"Day":l}</button>`).join("")}</div>`;
function go(tab,sub){S.tab=tab;if(tab==="plan"){if(sub)S.planTab=sub}else if(SUBS[tab]){S.sub=S.sub||{};S.sub[tab]=sub||"day"}render();$("#main").scrollTop=0}

function ringSvg(R,score){
  // Each ring starts where its colour starts in the Steady logo (red at about 8 o'clock, green at 1, blue at 4) and fills clockwise.
  const rs=[60,46,32],st=[-150,-60,30];
  return`<div class="rings"><svg viewBox="0 0 150 150">${R.map(([n,v,c],i)=>{const C=2*Math.PI*rs[i];return`<circle cx="75" cy="75" r="${rs[i]}" fill="none" stroke="${c}" stroke-opacity=".09" stroke-width="12"/><circle cx="75" cy="75" r="${rs[i]}" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C*clamp(v,0,1)} ${C}" opacity="${v>0.01?1:0}" transform="rotate(${st[i]} 75 75)"/>`}).join("")}</svg><div><b>${score}</b></div></div>`;
}
function statusCard(){
  const st=status(),t=TIERS[st.i],gs=typeof isNew==="function"&&isNew()&&st.i===0,col=gs?"var(--g)":t[2];
  const next=st.i===4?"The gold standard. Keep your steady days coming to hold it.":st.next.left===1?`One more steady day to reach ${st.next.name}.`:`${st.next.left} more steady days to reach ${st.next.name}.`;
  const cell=d=>`<i class="${d.pre?"pre":d.steady?"s3":d.skip?"sk":"s"+d.n}${d.today?" td":""}" title="${fmtShort(d.k)}"></i>`;
  const RN=[["Activity","var(--r)"],["Nutrition","var(--g)"],["Recovery","var(--b)"]];
  return`<div class="card status">
  <div class="medal"><div class="m" style="color:${col}"><b>${st.steady}</b></div><div><h4>${gs?"Getting Started":t[0]}</h4><p class="mut" style="font-size:14px">${st.steady} steady day${st.steady===1?"":"s"} in the last 30${st.skip?` · ${st.skip} skipped`:""}</p></div></div>
  <div class="ladder">${TIERS.map((x,j)=>`<div style="${j<=st.i?"background:"+col:""}"></div>`).join("")}</div>
  <div class="ladn">${TIERS.map((x,j)=>`<span class="${j===st.i?"on":""}">${gs&&!j?"Getting Started":x[0]}<small>${j?st.need(j)+"+ days":""}</small></span>`).join("")}</div>
  <p style="font-size:15px;margin-top:12px">${gs?"Your first weeks are for finding your rhythm. Each steady day moves you up, and a full month of them earns Steady.":next}</p>
  <h3 style="margin-top:16px">Your last 30 days</h3>
  <div class="month" aria-label="Last 30 days, oldest first">${st.days.map(cell).join("")}</div>
  <div class="mkey"><span><i class="s3"></i>Steady day</span><span><i class="s2"></i>Two rings</span><span><i class="s1"></i>One ring</span><span><i class="sk"></i>Skipped</span></div>
  <h3 style="margin-top:16px">Days each ring counted</h3>
  <div class="rdays">${RN.map(([n,c],r)=>`<div><span>${n}</span><div class="bar"><i style="width:${st.rings[r]/30*100}%;background:${c}"></i></div><b>${st.rings[r]}</b></div>`).join("")}</div>
  <p class="note">A ring counts when it reaches three-quarters of its goal. A steady day is one where all three count. Skipped days are left out, so they never count against you. <button class="lnk" data-a="help" data-v="status">How it works</button></p></div>`;
}
const FEELS=["Low energy","Headache","Bloated","Cravings","Trouble sleeping","Low mood","Achy or stiff","Poor focus"]; // keep an even number so the grid has no odd one out
const SLEEPQ=["Poorly","OK","Well"];
const sleepTxt=d=>d.sleep?d.sleep+" h"+(d.sleepQ!=null?" · slept "+SLEEPQ[d.sleepQ].toLowerCase():""):"";
// A section heading on Today with a link to that ring's own tab.
const secHead=(t,tab)=>`<div class="h2row"><h2>${t}</h2><button class="lnk" data-a="tab" data-v="${tab}">See all</button></div>`;
// Days since you started. The first week is treated as getting started: softer words, no empty charts.
const daysIn=()=>Math.round((fromKey(TODAY())-fromKey(S.profile.start||TODAY()))/864e5);
const isNew=()=>daysIn()<7;
// A slim banner just above the rings on Today. One glance at your Steady status; a tap opens the details.
function statusLine(){
  const st=status(),gs=isNew()&&st.i===0,c=gs?"var(--g)":TIERS[st.i][2];
  return`<button class="stline" data-a="status" aria-label="Steady status: ${gs?"Getting Started":TIERS[st.i][0]}. Open details"><span class="dot" style="background:${c}"></span><span class="grow">Steady Status: <b>${gs?"Getting Started":TIERS[st.i][0]}</b></span>${svgI.chev}</button>`;
}
function statusSheet(){sheet("Steady status",statusCard(),b=>{b.onclick=e=>{const t=e.target.closest("[data-a]");if(t&&t.dataset.a==="help")helpSheet(t.dataset.v)}})}
// The one piece of advice Today shows: what Steady noticed in your logs, or else a single timely pointer.
function oneAdvice(){
  const n=noticedCards();if(n)return n;
  if(!S.profile.nudge.live)return"";
  const p=pointers()[0];if(!p)return"";
  return`<div class="card nudge" style="margin-top:12px"><div class="ico p">${p.ico}</div><div class="grow"><p style="color:var(--ink)">${esc(p.t)}</p></div>${p.act?`<button class="btn sm" ${p.act}>${p.lab}</button>`:""}<button class="x" data-a="pdis" data-v="${p.id}" aria-label="Dismiss">${svgI.x}</button></div>`;
}
// Today is short on purpose: where you stand, one piece of advice, and one agenda where everything is logged.
function vToday(){
  const T=calc(),d=day(),tt=totals(d),G=rings(),ses=todaySession(),r=readiness(d),isT=CUR()===TODAY();
  const first=S.profile.name.trim().split(/\s+/)[0],name=first?", "+esc(first):""; // greet by first name only
  const h=new Date().getHours(),greet=h<12?"Good morning":h<17?"Good afternoon":"Good evening";
  const mealsIn=["Breakfast","Lunch","Dinner"].filter(m=>d.foods.some(x=>x.m===m)).length,nm=isT?mealNow():"Breakfast";
  const tabs=["fitness","diet","recovery"];
  // done, title, detail, what a tap on the row opens, the quick button
  const agenda=[
    [d.sleep>0,isT?"Last night's sleep":"Sleep the night before",sleepTxt(d)?sleepTxt(d)+" · goal "+T.sleep+" h":"How long, and how well?",'data-a="sleep"',`<button class="btn sm ${d.sleep?"":"pri"}" data-a="sleep">${d.sleep?"Edit":"Log"}</button>`],
    [!!r,isT?"Morning check-in":"Check-in",r?r.l+(d.feel.length?" · "+d.feel.map(f=>f.toLowerCase()).join(", "):""):"How you feel sets today's pace",'data-a="checkin"',`<button class="btn sm ${r?"":"pri"}" data-a="checkin">${r?"Redo":"Start"}</button>`],
    [mealsIn>=3,"Meals",r0(tt.k).toLocaleString()+" of "+T.kcal.toLocaleString()+" cal · "+mealsIn+" of 3 meals",'data-a="tab" data-v="diet"',`<button class="btn sm ${mealsIn>=3?"":"pri"}" data-a="addfood" data-v="${nm}" aria-label="Add food to ${nm.toLowerCase()}">Add</button>`],
    [d.water>=T.glasses,"Water",d.water+" of "+T.glasses+" glasses",'data-a="tab" data-v="diet"',`<button class="btn sm" data-a="inc" data-f="water" data-v="1" aria-label="Add one glass of water">+1</button>`],
    [d.done,ses.t,d.done?"Done":"About "+ses.min+" minutes"+(ses.swapped?" · adjusted for today":""),'data-a="tab" data-v="fitness"',d.done?"":`<button class="btn sm pri" data-a="go">Start</button>`],
    [d.steps>=T.steps,"Steps",d.steps.toLocaleString()+" of "+T.steps.toLocaleString(),'data-a="num" data-f="steps" data-l="Steps"',`<button class="btn sm" data-a="inc" data-f="steps" data-v="1000" aria-label="Add 1,000 steps">+1,000</button>`],
    [d.breaks>=6,"Stand-up breaks",d.breaks+" so far · two minutes each",'data-a="tab" data-v="recovery"',`<button class="btn sm" data-a="inc" data-f="breaks" data-v="1" aria-label="Add a stand-up break">+1</button>`]].filter(Boolean);
  const left=agenda.filter(a=>!a[0]).length,notes=dayNotes(d),adv=isT&&!notes.adj.length?(noticedCards()||(notes.tip?"":oneAdvice())):"";
  return dateBar()+`
  <h1>${isT?greet+name:fmtDay(CUR())}</h1>
  ${isT?todayCards():`<p class="note" style="margin:-6px 0 12px">You're filling in an earlier day. Everything you log here counts toward your week.</p>`}
  ${isT?statusLine():""}
  <div class="card hero">${ringSvg(G.R,G.score)}
    <div class="legend">${G.R.map(([n,v,c],i)=>`<button data-a="tab" data-v="${tabs[i]}" aria-label="${n}, ${r0(v*100)} percent. Open ${n}"><i style="background:${c}"></i>${n}<span>${r0(v*100)}%</span>${svgI.chev}</button>`).join("")}</div>
  </div>
  ${isT&&isNew()&&consistency().n<2?`<p class="note" style="text-align:center">Welcome. Log one thing below to start filling your rings.</p>`:""}

  ${notes.adj.length||(notes.tip&&!adv)?`<div class="card adj" style="margin-top:12px"><div class="ico b">${svgI.heart}</div><div class="grow"><h3>${notes.adj.length?"Adjusted for today":"For today"}</h3>${notes.adj.concat(notes.tip||[]).map(n=>`<p>${esc(n)}</p>`).join("")}</div></div>`:adv}

  <div class="h2row"><h2>${isT?"Today's agenda":"Agenda"}</h2><span class="mut" style="font-size:14px">${left?left+" to go":"All done"}</span></div>
  <div class="card ag" style="padding:0 14px">${agenda.map(([done,t,sub,attr,btn])=>`<div class="agr ${done?"done":""}"><button class="agm" ${attr}><span class="tick" aria-hidden="true"></span><span class="grow">${tc(esc(t))}<small>${esc(sub)}</small></span></button>${btn}</div>`).join("")}</div>
  <p class="note">${ses.swapped&&!d.done?`Today's session was ${esc(ses.swapped)}. <button class="lnk" data-a="full">Do the full session</button> `:""}${d.skip?`This day is skipped and won't count against your status. <button class="lnk" data-a="skip">Count it again</button>`:`Sick, travelling or just off? <button class="lnk" data-a="skip">Skip ${isT?"today":"this day"}</button>`}</p>

  <div class="h2row"><h2>Daily habits</h2><button class="lnk" data-a="edithab">Edit</button></div>
  <div class="card">${habits().map(([i,h])=>`<label class="chk"><input type="checkbox" id="hab${i}" data-a="hab" data-v="${i}" ${d.hab[i]?"checked":""}><span>${esc(h)}</span></label>`).join("")||`<p class="empty">No habits yet. Tap Edit to add one.</p>`}</div>

  ${isT?`<h2>Your progress</h2>
  <div class="card" style="padding:0 14px">
   ${rowBtn('data-a="gop" data-v="reports"',svgI.chart,"Weekly report","How last week went, and what to try","b")}
   ${rowBtn('data-a="gop" data-v="progress"',svgI.scale,"Weight and progress","Weigh-ins, measurements and milestones","b")}
  </div>`:""}`;
}

const plateHtml=()=>`<div class="plate2">
    <svg viewBox="0 0 100 100" role="img" aria-label="A plate: half vegetables and fruit, a quarter protein, a quarter whole grains"><g stroke="var(--card)" stroke-width="2.5" stroke-linejoin="round"><path d="M50 50V4a46 46 0 0 0 0 92Z" fill="var(--pl1)"/><path d="M50 50V4a46 46 0 0 1 46 46Z" fill="var(--pl2)"/><path d="M50 50h46a46 46 0 0 1-46 46Z" fill="var(--pl3)"/></g><g fill="#fff" font-size="15" font-weight="800" text-anchor="middle"><text x="27" y="55">½</text><text x="68" y="36">¼</text><text x="68" y="76">¼</text></g></svg>
    <ul>${[["--pl1","Half","Vegetables and Fruit","Greens, broccoli, peppers, berries, apples"],["--pl2","A quarter","Protein","Fish, chicken, beans, eggs, tofu"],["--pl3","A quarter","Whole Grains","Brown rice, oats, whole wheat, potatoes"]].map(([c,a,t,d])=>`<li><i style="background:var(${c})"></i><div><b>${t}</b><small><span style="color:var(--ink);font-weight:600">${a} of your plate.</span> ${d}</small></div></li>`).join("")}</ul></div>`;
function vDiet(){
  const T=calc(),d=day(),tt=totals(d),left=T.kcal-tt.k,G=rings(),isT=CUR()===TODAY();
  const wk=weekKeys(),kc=wk.map(k=>S.days[k]?totals(S.days[k]).k:0),mx=Math.max(T.kcal*1.2,...kc);
  const lg=kc.filter((v,i)=>v>0&&wk[i]<TODAY()),avg=lg.length?r0(lg.reduce((a,b)=>a+b,0)/lg.length):0;
  const y=S.days[addDays(CUR(),-1)];
  const sug=suggest(T,tt),m30=last30().map(k=>S.days[k]?r0(totals(S.days[k]).k):0);
  const sb=subOf("diet"),top=dateBar()+`<h1>Nutrition</h1>`+subBar("diet");
  if(sb==="meals")return top+`${mealsCard()}
  <h2>Ideas for what's left</h2>
  <div class="card">${sug.map(f=>`<button class="rowb" data-a="quick" data-v="${f.id}"><div class="ico">${svgI.food}</div><div class="grow">${esc(f.n)}<small class="mut" style="display:block;font-size:14px">${esc(f.s)} · ${f.k} cal · ${f.p} g protein · ${f.fb} g fiber</small></div><span class="pill">Add</span></button>`).join("")}</div>
  ${S.profile.diet!=="any"?`<p class="note">Ideas match your eating style: ${DIETS[S.profile.diet].toLowerCase()}.</p>`:""}
  <div class="card" style="padding:0 14px;margin-top:12px">${rowBtn('data-a="kb" data-v="plate"',svgI.plate,"Build a balanced plate","Half vegetables and fruit, a quarter protein, a quarter whole grains")}</div>`;
  if(sb==="hist")return top+(m30.some(v=>v>0)?`<div class="card"><p class="mut" style="font-size:14px">Calories per day, last 30 days, target ${T.kcal.toLocaleString()}${avg?" · this week's average "+avg.toLocaleString():""}</p>${monthBars(m30,T.kcal,"var(--g)")}</div>`:`<div class="card"><p class="empty">Your last 30 days show here once you've logged some meals.</p></div>`)+`
  <p class="note">Food values are approximate, from typical USDA servings. <button class="lnk" data-a="kbcat" data-v="food">Learn about food</button></p>`;
  return top+`
  <div class="card"><div style="display:flex;justify-content:space-between;align-items:end;gap:10px;flex-wrap:wrap"><div><p class="mut" style="font-size:14px">${left>=0?"Left "+(isT?"today":"that day"):"Past the day's target"}</p><p style="font-size:44px;font-weight:800;line-height:1;letter-spacing:-.03em">${Math.abs(r0(left)).toLocaleString()}<span style="font-size:16px;font-weight:500" class="mut"> cal</span></p></div><p class="mut" style="font-size:14px;text-align:right">${r0(tt.k).toLocaleString()} eaten of ${T.kcal.toLocaleString()}${avg?`<br>This week's average ${avg.toLocaleString()}`:""}</p></div>
  ${left<0?`<p class="note" style="margin-top:6px">That's fine. One day doesn't change much; your weekly average is what counts.</p>`:""}
  <div style="display:grid;gap:10px;margin-top:14px">${[["Protein",tt.p,T.protein,"g","protein"],["Fiber",tt.fb,T.fiber,"g","fiber"],["Carbs",tt.c,T.carbs,"g","carbs"],["Fat",tt.f,T.fat,"g","fats"]].map(([n,v,m,u,kb])=>`<button class="plain" data-a="kb" data-v="${kb}" aria-label="${n}: ${r0(v)} of ${m} ${u}. Learn about ${n.toLowerCase()}"><div style="display:flex;justify-content:space-between;font-size:14px"><span>${n}</span><span class="mut">${r0(v)} of ${m} ${u}</span></div>${bar(v,m)}</button>`).join("")}
  <button class="plain" data-a="kb" data-v="processed"><div style="display:flex;justify-content:space-between;font-size:14px"><span>From whole foods</span><span class="mut">${r0(G.whole*100)}% of calories</span></div>${bar(G.whole,1)}</button></div>
  <p class="note">Tap any line to learn what it is and why your number is what it is.</p></div>
  <div class="card" style="margin-top:12px;padding:4px 14px">${["Breakfast","Lunch","Dinner","Snacks"].map(m=>{const it=d.foods.map((x,i)=>[x,i]).filter(([x])=>x.m===m);const k=it.reduce((s,[x])=>s+food(x).k*x.q,0);const yc=y&&y.foods.some(x=>x.m===m),off=mealOffer(m);
   return`<div class="mealr"><div class="mealh"><div class="grow"><h3>${m}</h3><small class="mut">${it.length?r0(k)+" cal · "+it.length+" item"+(it.length===1?"":"s"):"Nothing logged yet"}</small></div><button class="btn sm ${it.length?"":"pri"}" data-a="addfood" data-v="${m}" aria-label="Add food to ${m.toLowerCase()}">Add</button></div>
   ${it.map(([x,i])=>{const f=food(x);return`<div class="food"><button class="grow" data-a="amt" data-v="${i}" aria-label="Change how much ${esc(f.n)}">${esc(f.n)}<small>${esc(amtTxt(x.q,f))} · ${r0(f.k*x.q)} cal · ${r0(f.p*x.q)} g protein${f.w?" · whole food":""}</small></div><button class="x del" data-a="rmfood" data-v="${i}" aria-label="Delete ${esc(f.n)}">${svgI.trash}</button></div>`}).join("")}
   ${yc&&!it.length?`<button class="btn sm" style="margin-bottom:10px" data-a="copyy" data-v="${m}">Same as the day before</button>`:""}${off?`<div class="offer"><p><b>You've logged this ${m.toLowerCase()} a few times.</b> Save it as a meal to add it in one tap?</p><div><button class="btn sm pri" data-a="savemeal" data-v="${m}">Save as a meal</button><button class="btn sm" data-a="mealno" data-v="${esc(off)}">No thanks</button></div></div>`:it.length?`<button class="btn sm" style="margin-bottom:10px" data-a="savemeal" data-v="${m}">Save as a meal</button>`:""}</div>`}).join("")}
  <div class="mealr"><div class="mealh"><div class="grow"><h3>Water</h3><small class="mut">${d.water} of ${T.glasses} glasses</small></div><button class="btn sm" data-a="inc" data-f="water" data-v="-1" aria-label="One less glass">−</button><button class="btn sm pri" data-a="inc" data-f="water" data-v="1" aria-label="One more glass">+1</button></div></div></div>
  <p class="note">Tap a food to change how much. Saved meals and ideas are under Meals.</p>`;
}
function suggest(T,tt){
  const needP=T.protein-tt.p,needF=T.fiber-tt.fb,left=T.kcal-tt.k;
  const L=FOODS.filter(f=>f.w&&f.k<=Math.max(150,left)&&f.g!=="Drinks"&&f.g!=="Fats"&&dietOK(f))
   .map(f=>({f,s:(needP>0?f.p/Math.max(f.k,1)*needP:0)+(needF>0?f.fb/Math.max(f.k,1)*needF*2:0)}))
   .sort((a,b)=>b.s-a.s).map(x=>x.f);
  // the best pick from each food group first, so the list is a mix
  const seen=new Set(),mix=L.filter(f=>!seen.has(f.g)&&seen.add(f.g));
  return mix.concat(L.filter(f=>!mix.includes(f))).slice(0,4);
}

function vFitness(){
  const T=calc(),wk=weekKeys(),am=wk.map(k=>S.days[k]?actMin(S.days[k]):0),tot=am.reduce((a,b)=>a+b,0),isT=CUR()===TODAY();
  const sd=wk.filter(k=>S.days[k]&&S.days[k].work.some(w=>w.cat==="Strength")).length;
  const mx=Math.max(45,...am),d=day(),av=new Set(S.profile.limits.flatMap(l=>AVOID[l]||[]));
  const cats=["All","Strength","Cardio","Mobility","Balance","Desk"];
  const lib=EX.filter(e=>S.lib==="All"||e.cat===S.lib);
  const plan=buildPlan(),di=(new Date().getDay()+6)%7;
  const anyWk=am.some(v=>v>0),m30=last30().map(k=>S.days[k]?r0(actMin(S.days[k])):0);
  const sb=subOf("fitness"),top=dateBar()+`<h1>Activity</h1>`+subBar("fitness");
  if(sb==="work")return top+`  <div class="h2row" style="margin-top:4px"><h2>This week's plan</h2><button class="lnk" data-a="set" data-v="exercise">Change</button></div>
  <div class="card days">${plan.map((w,i)=>`<details class="day ${i===di?"now":""}"><summary><span class="d">${DOW[(i+1)%7]}<small>${fromKey(wk[i]).getDate()}</small></span><span style="flex:1"><b>${esc(w.t)}</b>${i===di?' <span class="tdy">Today</span>':""}<br><span class="mut" style="font-size:14px">About ${w.min} minutes</span></span><span class="pill ${w.kind==="str"?"":w.kind==="car"?"p":"g"}">${w.kind==="str"?"Strength":w.kind==="car"?"Cardio":"Easy"}</span></summary><ol>${w.items.map(([n,dose])=>`<li><b>${esc(n)}</b> <span class="mut">${esc(dose)}</span></li>`).join("")}</ol></details>`).join("")}</div>
  ${S.profile.adj?`<p class="note">Adjusted ${S.profile.adj>0?"up":"down"} from how your sessions felt.</p>`:""}
  ${routinesCard()}
  <h2>Exercises</h2>
  <div class="card" style="padding:0 14px">${rowBtn('data-a="library"',svgI.dumb,"Exercise library",EX.length+" moves with how-to steps, easier and harder versions")}</div>`;
  if(sb==="hist")return top+`${m30.some(v=>v>0)?`<div class="card"><p class="mut" style="font-size:14px">Active minutes per day, last 30 days</p>${monthBars(m30,30,"var(--r)")}</div>`:`<div class="card"><p class="empty">Your last 30 days show here once you've logged some activity.</p></div>`}`;
  return top+`
  <div class="card"><div class="kv"><div><b>${r0(tot)} <small class="mut" style="font-size:14px;font-weight:500">of 150</small></b><span>active minutes this week</span>${bar(tot,150,"var(--r)")}</div><div><b>${sd} <small class="mut" style="font-size:14px;font-weight:500">of ${T.strengthDays}</small></b><span>strength days this week</span>${bar(sd,T.strengthDays,"var(--r)")}</div></div>
  ${anyWk?`<div class="week act">${wk.map((k,i)=>`<div class="${k===TODAY()?"now":""}"><span>${am[i]?r0(am[i]):""}</span><i class="${am[i]?"":"lo"}" style="height:${am[i]/mx*80}%"></i>${DOW[(i+1)%7]}</div>`).join("")}</div>`:`<p class="note">Your week fills in here as you move. A 10-minute walk counts.</p>`}
  <p class="note">Vigorous minutes count double, as in the WHO guidelines. <button class="lnk" data-a="kb" data-v="activity">Why 150?</button></p></div>
  <div style="display:flex;gap:8px;margin-top:12px"><button class="btn pri" style="flex:1" data-a="go">Start session</button><button class="btn" style="flex:1" data-a="logact">Log activity</button></div>
  <h2>${isT?"Today":fmtShort(CUR())}</h2>
  <div class="card" style="padding:4px 14px">
   <div class="mealr"><div class="mealh"><div class="grow"><h3>Steps</h3><small class="mut">${d.steps.toLocaleString()} of ${T.steps.toLocaleString()}</small></div><button class="btn sm" data-a="num" data-f="steps" data-l="Steps">Edit</button><button class="btn sm pri" data-a="inc" data-f="steps" data-v="1000" aria-label="Add 1,000 steps">+1,000</button></div></div>
   <div class="mealr"><div class="mealh"><div class="grow"><h3>Active Minutes</h3><small class="mut">${r0(actMin(d))} ${isT?"today":"that day"}</small></div><button class="btn sm pri" data-a="walk" data-v="10" aria-label="Add a 10-minute walk">+10 min walk</button></div>
   ${d.work.map((w,i)=>`<div class="food"><div class="grow">${esc(w.n)}<small>${w.min} min · ${{light:"Light",mod:"Moderate",vig:"Vigorous"}[w.int]}${w.feel?" · felt "+esc(w.feel):""}</small></div><button class="x del" data-a="rmwork" data-v="${i}" aria-label="Delete ${esc(w.n)}">${svgI.trash}</button></div>`).join("")}</div>
  </div>
`;
}
// The exercise library on its own page, so the Activity tab stays short.
function libSheet(){
  const cats=["All","Strength","Cardio","Mobility","Balance","Desk"],av=new Set(S.profile.limits.flatMap(l=>AVOID[l]||[]));
  const lib=EX.filter(e=>S.lib==="All"||e.cat===S.lib);
  sheet("Exercise library",`<div class="chips c3">${cats.map(c=>`<button data-a="lib" data-v="${c}" aria-pressed="${S.lib===c}">${c==="Desk"?"Desk breaks":c}</button>`).join("")}</div>
  <div style="margin-top:10px">${lib.map(e=>`<button class="rowb" data-a="ex" data-v="${e.id}"><div class="ico ${e.cat==="Strength"?"":"p"}">${e.cat==="Strength"?svgI.dumb:e.cat==="Cardio"?svgI.shoe:e.cat==="Desk"?svgI.chair:svgI.user}</div><div class="grow">${tc(esc(e.n))}<small class="mut" style="display:block;font-size:14px">${esc(e.mus)} · ${["","Beginner","Intermediate","Advanced"][e.lv]}${e.eq!=="none"?" · "+(e.eq==="db"?"Dumbbells or bands":"Gym or pool"):""}</small></div>${av.has(e.n)?'<span class="pill g">Swap suggested</span>':""}${svgI.chev}</button>`).join("")}</div>`,b=>{b.onclick=e=>{const t=e.target.closest("[data-a]");if(!t)return;if(t.dataset.a==="lib"){S.lib=t.dataset.v;save();libSheet()}else if(t.dataset.a==="ex")exSheet(t.dataset.v,libSheet)}},{full:true});
}

function tipsSheet(){
  sheet("Guidance for your profile",`<div>${tips().map(t=>`<div class="tip"><div class="ico ${t.tag==="Food"?"":"p"}">${t.tag==="Food"?svgI.food:t.tag==="Work"?svgI.brief:t.tag==="Rest"?svgI.moon:svgI.flag}</div><div><h3>${esc(t.t)}</h3><p>${esc(t.b)}</p></div></div>`).join("")}</div><p class="note">General guidance, not medical advice.</p>`);
}
function vPlan(){
  const tabs=[["plan","My plan"],["progress","Progress"],["reports","Reports"]];
  return `<h1>Your plan</h1>
  <div class="st-seg wide" role="group" aria-label="Plan sections">${tabs.map(([k,l])=>`<button data-a="ptab" data-v="${k}" aria-pressed="${S.planTab===k}">${l}</button>`).join("")}</div>
  ${({plan:planMain,progress:planProgress,reports:planReports})[S.planTab]()}`;
}
function planMain(){
  const T=calc(),P=S.profile,wn=weekNo();
  const ph=wn<=2?0:wn<=6?1:wn<=12?2:3,pp=ph===0?wn/2:ph===1?(wn-2)/4:ph===2?(wn-6)/6:1;
  const nums=[[T.kcal.toLocaleString(),"calories a day","calories"],[T.pLo+"–"+T.pHi+" g","protein a day","protein"],[T.fiber+" g","fiber a day","fiber"],[T.glasses+" glasses","water a day","water"],[T.steps.toLocaleString(),"steps a day","steps"],["150+ min","active a week","activity"],[T.strengthDays+" days","strength a week","strength"],[T.sleep+" h","sleep a night","sleep"]];
  const log=S.sug.log.slice(-4).reverse();
  return`<div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap"><h3>Week ${wn}: ${PHASES[ph][0]}</h3><span class="pill">${esc(GOALS[P.goal])}</span></div>
  <div class="phase">${PHASES.map((_,i)=>`<div class="${i<ph?"done":i===ph?"cur":""}" style="--p:${r0(pp*100)}%"></div>`).join("")}</div>
  <div class="phl">${PHASES.map(p=>`<span><b>${p[0]}</b>${p[1]}</span>`).join("")}</div>
  <p style="margin-top:12px;font-size:15px">${PHASES[ph][2]}</p></div>
  ${sugCards()}
  <h2>Your daily numbers</h2>
  <div class="kv">${nums.map(([b,s,kb])=>`<button data-a="kb" data-v="${kb}"><b>${b}</b><span>${s}</span></button>`).join("")}</div>
  <p class="note">Tap a number to see where it comes from. ${T.A?"Calories are based on your own logs.":"Calories are estimated from your body and day: resting "+T.bmr.toLocaleString()+" (Mifflin-St Jeor) plus work and exercise."}${T.stageAdd?" Includes "+T.stageAdd+" extra for "+STAGES[P.stage].toLowerCase()+".":P.goal==="lose"&&T.loseRate>0?" A gentle cut of about "+T.loseRate+" "+wU()+" a week.":""}</p>
  <h2>What your plan is built on</h2>
  <div class="card" style="padding:0 14px">
   ${rowBtn('data-a="set" data-v="goal"',svgI.flag,"Goal",esc(GOALS[P.goal]))}
   ${rowBtn('data-a="set" data-v="exercise"',svgI.dumb,"Exercise",`${["","Beginner","Some experience","Experienced"][P.level]} · ${P.daysWk} days a week`)}
   ${rowBtn('data-a="tab" data-v="fitness"',svgI.cal,"This week's sessions","See each day on the Activity tab","b")}
   ${rowBtn('data-a="set" data-v="focus"',svgI.target,"Head-to-toe focus areas",P.focus.length?esc(AREAS.filter(a=>P.focus.includes(a.id)).map(a=>a.n).join(", ")):"Optional. Neck, posture, core, gut, feet and more")}
   ${rowBtn('data-a="edithab"',svgI.check,"Daily habits",habits().length+" habits")}
   ${rowBtn('data-a="tips"',svgI.bulb,"Guidance for your profile",tips().length+" notes built from your answers")}
  </div>
  ${log.length?`<h2>Changes you accepted</h2><div class="card">${log.map(l=>`<div class="row"><div class="ico">${svgI.check}</div><div class="grow">${esc(l.t)}<small>${fmtShort(l.d)}</small></div><button class="btn sm" data-a="undosug" data-v="${esc(l.id)}">Undo</button></div>`).join("")}</div>`:""}
  <p class="note">General guidance, not medical advice. Check with your doctor before starting if you have a health condition or are pregnant. <button class="lnk" data-a="kbsrc">Sources</button></p>`;
}
function planProgress(){
  const T=calc(),P=S.profile,ws=S.weights,first=ws[0],last=ws[ws.length-1],cs=consistency(),M=milestones();
  return`${startNowCard()}
  <h2>Weight</h2>
  <div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px"><p><b style="font-size:28px;letter-spacing:-.02em">${last?wt(last.kg)+" "+wU():NOLOG}</b> <span class="mut">${first&&last&&ws.length>1?(last.kg<=first.kg?"down ":"up ")+Math.abs(r1(wt(last.kg)-wt(first.kg)))+" "+wU()+" since "+fmtShort(first.d):""}</span></p><button class="btn sm" data-a="body">Log weigh-in</button></div>
  <svg id="chart" role="img" aria-label="Weight over time"></svg>
  <div class="kv" style="margin-top:10px"><button data-a="set" data-v="goal"><b>${P.goal==="lose"?wt(P.goalKg)+" "+wU():"Hold steady"}</b><span>${P.goal==="lose"?"goal weight":"no weight goal"}</span></button><button data-a="kb" data-v="bmi"><b>${T.bmi}</b><span>BMI, ${T.bmi<18.5?"under the healthy range":T.bmi<25?"in the healthy range":T.bmi<30?"above the healthy range":"well above the healthy range"}</span></button></div>
  <p class="note">BMI doesn't tell muscle from fat, so your waist and how you feel count just as much.</p></div>
  ${measCard()}
  ${labsCard()}
  <h2>Consistency</h2>
  <div class="card"><p><b style="font-size:28px;letter-spacing:-.02em">${cs.n} of 14</b> <span class="mut">days you showed up</span></p><div class="dots">${cs.a.map(x=>`<i class="${x?"on":""}"></i>`).join("")}</div><p class="note">No streaks to break. Missed days just stay empty, and every day you show up counts.</p></div>
  <h2>Milestones</h2>
  <div class="badges">${M.map(([b,l,on])=>`<div class="${on?"on":""}"><b>${b}</b>${esc(l)}</div>`).join("")}</div>`;
}
const chartRO=new ResizeObserver(()=>drawChart());
function drawChart(){
  const svg=document.getElementById("chart");if(!svg)return;chartRO.observe(svg);
  const W=svg.clientWidth||320,H=190,ws=S.weights;if(ws.length<1){svg.innerHTML="";return}
  const lose=S.profile.goal==="lose",g=S.profile.goalKg,vals=ws.map(w=>w.kg).concat(lose?[g]:[]),lo=Math.min(...vals)-1,hi=Math.max(...vals)+1;
  const t0=fromKey(ws[0].d).getTime(),t1=Math.max(fromKey(ws[ws.length-1].d).getTime(),t0+864e5);
  const x=d=>34+(fromKey(d).getTime()-t0)/(t1-t0)*(W-48),y=v=>14+(hi-v)/(hi-lo)*(H-40);
  const ticks=[hi-1,(hi+lo)/2,lo+1];
  svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
  svg.innerHTML=ticks.map(v=>`<line x1="34" x2="${W-6}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="0" y="${y(v)+4}" font-size="12" fill="var(--mut)">${r0(wt(v))}</text>`).join("")+
   (lose?`<line x1="34" x2="${W-6}" y1="${y(g)}" y2="${y(g)}" stroke="var(--pinki)" stroke-dasharray="5 5"/><text x="${W-8}" y="${y(g)-6}" font-size="12" text-anchor="end" fill="var(--pinki)">Goal ${wt(g)}</text>`:"")+
   `<polyline points="${ws.map(w=>`${x(w.d).toFixed(1)},${y(w.kg).toFixed(1)}`).join(" ")}" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`+
   ws.map(w=>`<circle cx="${x(w.d)}" cy="${y(w.kg)}" r="4" fill="var(--card)" stroke="var(--acc)" stroke-width="2.5"/>`).join("")+
   `<text x="34" y="${H-4}" font-size="12" fill="var(--mut)">${fmtShort(ws[0].d)}</text><text x="${W-6}" y="${H-4}" font-size="12" text-anchor="end" fill="var(--mut)">${fmtShort(ws[ws.length-1].d)}</text>`;
}
