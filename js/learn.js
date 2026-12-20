/* ---------- learn: knowledge base, help center, and search ("ask me anything") ---------- */

// "For you" lines: what an article means for this person, from their own profile and logs.
const labYou=(k,add)=>{const x=labLatest(k);return x?`Your last ${LABS[k].n.toLowerCase()}, ${k==="bp"?x.v+"/"+x.v2:labShow(k,x.v)+" "+labUnit(k)} on ${fmtShort(x.d)}, is in the range: ${labCat(k,x)[0].toLowerCase()}.`:add};
const KB_YOU={
  calories:T=>`Your target is ${T.kcal.toLocaleString()} calories a day. Steady estimates you burn about ${T.tdee.toLocaleString()}${T.A?", measured from your own logs":""}${T.loseRate>0?`, and sets a gentle cut of about ${T.loseRate} ${wU()} a week`:""}.`,
  protein:T=>`Your range is ${T.pLo} to ${T.pHi} g a day. Steady sets your daily target at ${T.protein} g.`,
  carbs:T=>`About ${T.carbs} g a day fits your calorie target. You don't need to hit it exactly.`,
  sugar:T=>`On your ${T.kcal.toLocaleString()}-calorie day, 10% of calories is about ${r0(T.kcal*.1/4)} g of added sugar and 5% is about ${r0(T.kcal*.05/4)} g.`,
  fats:T=>`About ${T.fat} g of fat a day fits your target. Keeping saturated fat under 10% of calories means under about ${r0(T.kcal*.1/9)} g.`,
  fiber:T=>`Your target is ${T.fiber} g a day.`,
  water:T=>`Your goal is ${T.glasses} glasses of 8 ounces, based on about ${T.waterL} liters of total water a day.`,
  activity:()=>{const W=weekStats(TODAY());return`In the last 7 days you logged ${W.am} of 150 active minutes and ${W.str} strength day${W.str===1?"":"s"}.`},
  steps:T=>`Your goal is ${T.steps.toLocaleString()} steps a day${T.age>=60?", set a little lower because the benefit levels off earlier after 60":""}.`,
  strength:T=>`Your plan has ${T.strengthDays} strength days a week.`,
  sitting:()=>`You told Steady you sit about ${S.profile.sitH} hours a day. Your plan adds a short break every 30 to 60 minutes.`,
  sleep:T=>{const W=weekStats(TODAY());return`Your sleep goal is ${T.sleep} hours.${W.sleep?` Over the last 7 days you averaged ${W.sleep}.`:""}`},
  bp:()=>labYou("bp","Add a reading to see where you stand."),
  cholesterol:()=>labYou("ldl",labYou("chol","Add your results to see where you stand.")),
  bloodsugar:()=>labYou("a1c",labYou("glu","Add a result to see where you stand.")),
  rhr:()=>labYou("rhr","Add a reading to follow your trend."),
  waist:T=>T.waist?`Your waist is ${len(T.waist)} ${lU()}, which is ${T.whr} of your height. ${T.whr<.5?"That's under half, the healthy side of the line.":"Under 0.5 is the aim."}`:"Add your waist to see your waist-to-height ratio.",
  bmi:T=>`Your BMI is ${T.bmi}.`,
  muscle:T=>T.age>=50?"You're past 50, so Steady keeps at least two strength days and puts your protein near the top of your range.":""
};
const KB_ACT={bp:["Add a reading",()=>labSheet("bp")],cholesterol:["Add my results",()=>labSheet("ldl")],bloodsugar:["Add a result",()=>labSheet("a1c")],rhr:["Add a reading",()=>labSheet("rhr")],waist:["Log my waist",()=>bodySheet()],bmi:["Log a weigh-in",()=>bodySheet()],checkups:["Open my health numbers",()=>{closeSheet();go("plan","progress")}],habits:["Edit my daily habits",()=>habitsSheet()],stress:["Try one minute of calm",()=>breatheSheet()]};
// The base line (your number) plus whatever your recent logs and check-ins add to it. See you.js.
const kbYou=id=>{let a="";try{a=KB_YOU[id]?KB_YOU[id](calc())||"":""}catch(e){}const b=youMore(id);return(a+(a&&b?" ":"")+b).trim()};
const kbBody=b=>b.map(x=>x.startsWith("## ")?`<h3>${esc(x.slice(3))}</h3>`:x.startsWith("- ")?`<ul>${x.split("\n").map(l=>`<li>${esc(l.replace(/^- /,""))}</li>`).join("")}</ul>`:`<p>${esc(x)}</p>`).join("");

// A small picture for every article, area and help topic, so lists are easier to scan.
const KB_ICO={calories:"bolt",protein:"dumb",carbs:"leaf",sugar:"cube",fats:"flame",fiber:"leaf",water:"drop",salt:"shaker",processed:"food",limit:"ban",alcohol:"glass",caffeine:"cup",vitamins:"pill",plate:"plate",
  activity:"pulse",steps:"shoe",strength:"dumb",cardio:"heart",sitting:"chair",mobility:"user",recovery:"moon",sleep:"moon",sleephabits:"clock",sleepweight:"scale",stress:"wind",habits:"check",mood:"smile",
  bp:"heart",cholesterol:"drop",bloodsugar:"cube",rhr:"pulse",waist:"ruler",bmi:"scale",checkups:"cal",essentials:"star",muscle:"dumb",smoking:"ban",connection:"users"};
const AREA_ICO={mind:"moon",jaw:"smile",neck:"user",posture:"user",core:"target",gut:"leaf",fat:"scale",heart:"heart",hips:"user",knees:"band",feet:"shoe"};
const HELP_ICO={start:"flag",rings:"target",status:"star",food:"food",quick:"drop",checkin:"heart",workouts:"dumb",plan:"cal",report:"chart",learn:"book",data:"lock"};
const CAT_CLS={sleep:"b",numbers:"b",mind:"b",move:"p",life:"p"};
const ico=(map,id,fb)=>svgI[map[id]]||svgI[fb];
function kbHome(){
  sheet("Knowledge base",`<p class="mut" style="font-size:15px">The big things worth knowing about your health, in plain words. Short reads, checked against public health sources.</p>
  <div class="card" style="padding:0 14px;margin-top:12px">${KB_CATS.map(c=>rowBtn(`data-c="${c.id}"`,c.id==="food"?svgI.leaf:c.id==="move"?svgI.pulse:c.id==="sleep"?svgI.moon:c.id==="mind"?svgI.wind:c.id==="numbers"?svgI.heart:c.id==="life"?svgI.star:c.id==="body"?svgI.user:svgI.book,c.n,c.sum,CAT_CLS[c.id]||"")).join("")}</div>
  <div class="card" style="padding:0 14px;margin-top:12px">${rowBtn('data-x="links"',svgI.search,"Trusted places to learn more","Official sources we rely on")}</div>
  <p class="note">Tip: type a question in the search box at the top, such as “how much water should I drink”.</p>`,b=>{
    b.onclick=e=>{const c=e.target.closest("[data-c]");if(c)return kbCat(c.dataset.c);if(e.target.closest("[data-x=links]"))kbLinks()}},learnNav(settingsSheet));
}
function kbCat(id){
  const c=KB_CATS.find(x=>x.id===id);if(!c)return kbHome();
  const rows=id==="body"?AREAS.map(a=>rowBtn(`data-ar="${a.id}"`,ico(AREA_ICO,a.id,"user"),esc(a.n),esc(a.sum))):id==="lessons"?LESSONS.map((l,i)=>rowBtn(`data-ls="${i}"`,svgI.bulb,esc(l[0]),"","b")):KB.filter(k=>k.cat===id).map(k=>rowBtn(`data-k="${k.id}"`,ico(KB_ICO,k.id,"book"),esc(k.t),esc(k.a.split(". ")[0]+"."),CAT_CLS[id]||""));
  sheet(c.n,`<p class="mut" style="font-size:15px">${c.sum}.</p><div class="card" style="padding:0 14px;margin-top:12px">${rows.join("")}</div>${id==="body"?`<p class="note">Open an area to learn about it. Add only the ones you care about to your plan.</p>`:""}`,b=>{
    b.onclick=e=>{const k=e.target.closest("[data-k]"),a=e.target.closest("[data-ar]"),l=e.target.closest("[data-ls]");if(k)kbSheet(k.dataset.k);else if(a)areaSheet(a.dataset.ar);else if(l)lessonSheet(Number(l.dataset.ls))}},learnNav(kbHome));
}
function kbSheet(id){
  const k=KB.find(x=>x.id===id);if(!k)return kbHome();
  const you=kbYou(id),act=KB_ACT[id],rel=KB.filter(x=>x.cat===k.cat&&x.id!==id).slice(0,4);
  sheet(k.t,`<div class="art"><p class="lead">${esc(k.a)}</p>
  ${you?`<div class="you"><b>For you</b><p>${esc(you)}</p>${act?`<button class="btn sm" style="margin-top:8px" data-x="act">${act[0]}</button>`:""}</div>`:act?`<button class="btn full" style="margin-top:12px" data-x="act">${act[0]}</button>`:""}
  ${id==="plate"?`<div class="card" style="margin-top:14px">${plateHtml()}</div>`:""}
  ${kbBody(k.b)}
  <p class="note">Source: ${esc(k.src)}. General information, not medical advice.</p>
  ${rel.length?`<h3>Related</h3><div class="card" style="padding:0 14px;margin-top:8px">${rel.map(r=>rowBtn(`data-k="${r.id}"`,ico(KB_ICO,r.id,"book"),esc(r.t),"",CAT_CLS[r.cat]||"")).join("")}</div>`:""}</div>`,b=>{
    b.onclick=e=>{const r=e.target.closest("[data-k]");if(r)return kbSheet(r.dataset.k);if(e.target.closest("[data-x=act]"))act[1]()}},learnNav(()=>kbCat(k.cat)));
}
function kbLinks(){
  sheet("Trusted places to learn more",`<p class="mut" style="font-size:15px">Steady's knowledge base draws on these. They're free, official and written for the public.</p><div class="card" style="padding:0 14px;margin-top:12px">${KB_LINKS.map(([n,u])=>`<a class="rowb" href="${u}" target="_blank" rel="noopener"><div class="ico b">${svgI.search}</div><div class="grow">${esc(n)}<small class="mut" style="display:block;font-size:14px">${u.replace("https://","")}</small></div>${svgI.chev}</a>`).join("")}</div>
  <h3 style="margin-top:18px">What Steady's numbers are based on</h3><ul style="padding-left:20px;font-size:15px"><li>World Health Organization guidelines on physical activity and sedentary behaviour (2020)</li><li>Dietary Guidelines for Americans 2025–2030</li><li>National Academies Dietary Reference Intakes (water, fiber, pregnancy energy needs)</li><li>Mifflin-St Jeor equation for resting energy</li><li>American Heart Association and American College of Cardiology 2025 blood pressure guideline</li><li>American Diabetes Association and CDC ranges for blood sugar</li><li>The Lancet Public Health (2025) review of daily steps</li></ul>
  <p class="note">Links open the organization's own website. Steady isn't affiliated with any of them.</p>`,null,learnNav(kbHome));
}

function helpHome(){
  sheet("Help center",`<p class="mut" style="font-size:15px">How to use every part of Steady.</p>
  <div class="card" style="padding:0 14px;margin-top:12px">${HELP.map(h=>rowBtn(`data-h="${h.id}"`,ico(HELP_ICO,h.id,"help"),esc(h.t),esc(h.sum),"b")).join("")}</div>
  <h3 style="margin-top:18px">Common questions</h3>${FAQ.map(([q,a])=>`<details class="how faq"><summary><span class="ico b">${svgI.help}</span>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
  <p class="note">Looking for something else? Type it in the search box at the top.</p>`,b=>{b.onclick=e=>{const h=e.target.closest("[data-h]");if(h)helpSheet(h.dataset.h)}},learnNav(settingsSheet));
}
function helpSheet(id){
  const h=HELP.find(x=>x.id===id);if(!h)return helpHome();
  sheet(h.t,`<div class="art"><p class="lead">${esc(h.sum)}.</p>${h.img?`<img class="shot" src="help/${h.img}.jpg" alt="Screenshot: ${esc(h.t)}" loading="lazy" onerror="this.remove()">`:""}<ol class="steps">${h.steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ol></div>`,null,learnNav(helpHome));
}

/* ----- search: one box for everything. Questions are answered only from the knowledge base and help center. ----- */
const STOP=new Set("healthy long often best good really per day daily each every there any more less than too will if not no tell show go want like a an the is are am i my me do does did to of for in on at and or how what why when where which who can could should would much many need it this that be with about from your you we s t have has get".split(" "));
const stem=w=>w.length>4?w.replace(/(ing|es|s)$/,""):w.length>3?w.replace(/s$/,""):w;
const toks=q=>q.toLowerCase().replace(/[^a-z0-9% ]+/g," ").split(/\s+/).filter(w=>w&&!STOP.has(w)).map(stem);
function searchActions(){
  const set=k=>()=>openSetting(k),A=[
   ["Log food","add meal eat ate breakfast lunch dinner snack calories diet",()=>foodSheet(mealNow())],
   ["Log a weigh-in or measurements","weight weigh scale waist hips chest thigh arm measure body",bodySheet],
   ["Log activity","exercise workout walk run sport log minutes",()=>actSheet()],
   ["Start today's session","workout start session training guided",goSheet],
   ["Morning check-in","energy soreness stress readiness check in feel feeling morning busy sick travelling",()=>{go("today");morningSheet()}],
   ["Skip today","skip sick travel travelling rest day off missed",()=>{closeSheet();go("today")}],
   ["One-minute breathing","breathe breath calm relax meditation",breatheSheet],
   ["Open my weekly report","report week summary insights suggestions recap",()=>reportSheet()],
   ["Monthly check-in","update profile review month refresh",reviewSheet],
   ["Progress","chart weight trend milestones consistency start now",()=>{closeSheet();go("plan","progress")}],
   ["Health numbers","labs blood test results numbers",()=>{closeSheet();go("plan","progress")}],
   ["My plan and daily numbers","plan targets goals numbers phase",()=>{closeSheet();go("plan","plan")}],
   ["Weekly reports","reports history weeks",()=>{closeSheet();go("plan","reports")}],
   ["This week's sessions","schedule week workouts days",()=>{closeSheet();go("fitness","work")}],
   ["Exercise library","exercises moves library",()=>{closeSheet();libSheet()}],
   ["Go to another day","yesterday past day date earlier fill in backfill",dateSheet],
   ["Daily habits","habits edit add remove",habitsSheet],
   ["Profile","name birthday date of birth age height sex",set("profile")],
   ["Work and your day","job sitting standing desk hours",set("work")],
   ["Goal","goal weight lose maintain stronger target",set("goal")],
   ["Exercise settings","days equipment gym dumbbells experience level",set("exercise")],
   ["Eating style","vegetarian vegan pescatarian diet preference",set("diet")],
   ["Injuries or limits","knee back shoulder pain injury",set("limits")],
   ["Focus areas","head to toe neck posture core gut feet",set("focus")],
   ["Reminders","notifications nudges pointers alerts",set("reminders")],
   ["Appearance","dark mode light theme color",set("theme")],
   ["Units","pounds kilograms metric inches centimeters lb kg",set("units")],
   ["Watches and devices","fitbit apple watch garmin oura whoop sync connect",set("devices")],
   ["Guided setup","questionnaire setup get started rebuild plan walk through",set("setup")],
   ["Account and sync","account sign in login log in password sync devices cloud create",set("account")],
   ["Back up or restore","backup export import data save copy transfer",set("backup")],
   ["Delete everything","delete clear reset remove erase start over wipe",set("fresh")],
   ["App versions and updates","update version new latest refresh reload history changes what's new",set("versions")],
   ["Log sleep","sleep slept night hours rest",sleepSheet],
   ["Recovery","recovery sleep history breaks sitting readiness rest",()=>{closeSheet();go("recovery")}],
   ["Sleep history","sleep history last 30 nights trend",()=>{closeSheet();go("recovery","hist")}],
   ["Wind down","calm breathe breathing relax stress wind down",()=>{closeSheet();go("recovery","calm")}],
   ["My meals","saved meals custom meal create usual breakfast",()=>{closeSheet();go("diet","meals")}],
   ["My routines","workout routine create custom build own",()=>{closeSheet();go("fitness","work")}],
   ["About Steady","about mission tagline",set("about")],
   ["How Steady is different","compare other apps free ads",set("why")],
   ["Knowledge base","learn articles topics",kbHome],["Help center","help instructions how to use guide support",helpHome],
   ["Trusted places to learn more","sources links websites resources",kbLinks],["Settings","settings preferences",settingsSheet]
  ].concat(Object.keys(LABS).map(k=>["Add "+LABS[k].n.toLowerCase(),LABS[k].n+" add reading result log",()=>labSheet(k)]));
  if(S.profile.sex!=="m")A.push(["Pregnancy or breastfeeding","pregnant pregnancy breastfeeding nursing",set("stage")]);
  return A.map(([t,kw,run])=>({g:"Do",t,kw,txt:"",run}));
}
function searchIndex(){
  return searchActions().concat(
   KB.map(k=>({g:"Knowledge",t:k.t,kw:k.kw,sub:k.a,txt:k.a+" "+k.b.join(" "),kb:k,run:()=>kbSheet(k.id)})),
   AREAS.map(a=>({g:"Knowledge",t:a.n,kw:"",sub:a.sum,txt:a.sum+" "+a.why+" "+a.myth,run:()=>areaSheet(a.id)})),
   LESSONS.map((l,i)=>({g:"Knowledge",t:l[0],kw:"",sub:"Two-minute lesson",txt:l[1],run:()=>lessonSheet(i)})),
   HELP.map(h=>({g:"Help",t:h.t,kw:"how to help "+(h.kw||""),sub:h.sum,txt:h.sum+" "+h.steps.join(" "),help:h,run:()=>helpSheet(h.id)})),
   FAQ.map(([q,a])=>({g:"Help",t:q,kw:"",sub:a,txt:a,faq:a,run:()=>sheet(q,`<p style="font-size:17px">${esc(a)}</p>`)})),
   FOODS.concat(S.myFoods).map(f=>({g:"Foods",t:f.n,kw:f.g||"my food",sub:`${f.s} · ${f.k} cal · ${f.p} g protein`,txt:"",pill:"Log",run:()=>foodSheet(mealNow(),f.n)})),
   EX.map(e=>({g:"Exercises",t:e.n,kw:e.cat,sub:e.cat+" · "+e.mus,txt:e.mus,run:()=>exSheet(e.id)})));
}
function scoreItem(it,qt){
  const tw=toks(it.t),kw=toks(it.kw||""),sub=(it.sub||"").toLowerCase(),txt=(it.txt||"").toLowerCase();let sc=0,hit=0;
  qt.forEach(q=>{let s=tw.includes(q)?6:tw.some(w=>w.startsWith(q)||(q.length>3&&q.startsWith(w)&&w.length>3))?4:kw.includes(q)?4:kw.some(w=>w.startsWith(q))?3:sub.includes(q)?2:txt.includes(q)?1:0;if(s){sc+=s;hit++}});
  return hit>=Math.ceil(qt.length/2)?sc+(hit===qt.length?2:0)-(tw.length>qt.length+3?1:0):0;
}
let searchHits=[];
// Draws the results, then puts a bar with a Close button on top so the panel can always be dismissed in one tap.
function doSearch(q){
  searchBody(q);
  $("#res").insertAdjacentHTML("afterbegin",`<div class="reshd"><span>Search</span><button class="btn sm" data-rx aria-label="Close search">Close ${svgI.x}</button></div>`);
}
function searchBody(q){
  const r=$("#res"),raw=q.trim(),qt=toks(raw);
  if(raw.length<2){r.innerHTML=`<p class="mut" style="font-size:14px;padding:8px 0 2px">Ask a question or search for anything.</p><div class="picks" style="margin:6px 0 8px">${["How much protein do I need?","Why am I tired?","What is a healthy blood pressure?","Log a weigh-in","How many steps a day?","Weekly report"].map(x=>`<button data-try="${x}"><span><b>${x}</b></span>${svgI.chev}</button>`).join("")}</div>`;r.classList.add("on");return}
  if(!qt.length){r.innerHTML=`<p class="empty" style="padding:10px 0">Type a little more.</p>`;r.classList.add("on");return}
  let all=searchIndex().map(it=>({it,sc:scoreItem(it,qt)})).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc);
  if(all.length)all=all.filter(x=>x.sc>=Math.max(2,all[0].sc*.4)); // drop weak, passing mentions
  const isQ=/\?|^(how|what|why|when|which|should|can|is|are|do|does)\b/i.test(raw);
  const know=all.find(x=>x.it.kb||x.it.faq||x.it.help),top=all[0];
  const ans=know&&(isQ||know.sc>=top.sc)&&know.sc>=4?know.it:null,direct=top&&top.it.g==="Do"&&top.sc>=5;
  const groups=["Do","Knowledge","Help","Foods","Exercises"],cap={Do:4,Knowledge:5,Help:3,Foods:5,Exercises:5};
  searchHits=[];const reg=it=>searchHits.push(it)-1;
  const sy=symAnswer(raw),syKb=sy&&KB.find(k=>k.id===sy.kb);
  let html=(sy?`<div class="answer"><b>${esc(sy.t)}</b><p class="foryou"><b>For you:</b> ${esc(sy.b)}</p>${syKb?`<button class="btn sm" data-hit="${reg({run:()=>kbSheet(syKb.id)})}">Read: ${esc(syKb.t)}</button>`:""}</div>`:"")+(ans?`<div class="answer"><b>${esc(ans.t)}</b><p>${esc(ans.kb?ans.kb.a:ans.faq||ans.help.sum+". "+ans.help.steps[0])}</p>${ans.kb&&kbYou(ans.kb.id)?`<p class="foryou"><b>For you:</b> ${esc(kbYou(ans.kb.id))}</p>`:""}<button class="btn sm" data-hit="${reg(ans)}">${ans.faq?"Open":"Read more"}</button></div>`:isQ&&!direct&&!sy?`<div class="answer"><p>Steady doesn't have a verified answer for that yet, so it won't guess. Here's what it found, or ask your doctor.</p></div>`:"");
  groups.forEach(g=>{const l=all.filter(x=>x.it.g===g&&x.it!==ans).slice(0,cap[g]);if(l.length)html+=`<h4>${g==="Do"?"Go to":g}</h4>`+l.map(({it})=>`<button class="rowb" data-hit="${reg(it)}"><div class="grow">${esc(it.t)}${it.sub&&g!=="Knowledge"?`<small class="mut" style="display:block;font-size:14px">${esc(it.sub.length>90?it.sub.slice(0,88)+"…":it.sub)}</small>`:""}</div>${it.pill?`<span class="pill">${it.pill}</span>`:svgI.chev}</button>`).join("")});
  r.innerHTML=html||`<p class="empty" style="padding:10px 0">Nothing found for “${esc(raw)}”. Try fewer or different words.</p>`;
  r.classList.add("on");r.scrollTop=0;
}
function mealNow(){const h=new Date().getHours();return h<10?"Breakfast":h<14?"Lunch":h<17?"Snacks":"Dinner"}
