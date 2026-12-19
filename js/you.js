/* ---------- you: the "For you" logic ----------
   No AI here. These are plain if-this-then-that rules that read your profile, your last 7 days of logs,
   today's check-in and what you said is bothering you, then put two and two together.
   Every general statement repeats something in the knowledge base, which is checked against public health sources.
   Every personal statement is a fact from your own logs. Wording stays cautious ("may", "can"): this is guidance, not a diagnosis. */

// One snapshot of everything the rules need.
function youCtx(){
  const T=calc(),P=S.profile,t=TODAY(),d=day(t),W=weekStats(t),tt=totals(d),h=new Date().getHours(),dp=clamp((h-6)/15,.25,1);
  const ks=Array.from({length:7},(_,i)=>addDays(t,i-6)),ds=ks.map(k=>S.days[k]).filter(Boolean);
  const poorNights=ds.filter(x=>x.sleepQ===0).length,hardRecent=ks.slice(-3).some(k=>S.days[k]&&S.days[k].work.some(w=>w.feel==="too hard"));
  const c=d.check||{};
  return{T,P,d,W,tt,h,dp,age:T.age,poorNights,hardRecent,c,
    days:n=>(W.feels[n]||0), // how many of the last 7 days a feeling was marked
    on:{ // what your logs show right now
      sleep:(d.sleep>0&&d.sleep<7)||(W.sleep>0&&W.sleep<7),
      sleepq:d.sleepQ===0||poorNights>=2,
      water:(h>=11&&d.water<T.glasses*dp*.5)||(W.shown>=2&&W.water<T.glasses*.6),
      cal:(W.foodDays>=2&&W.cal<T.kcal*.8)||(h>=14&&!d.foods.length&&W.foodDays>0),
      pro:W.foodDays>=2&&W.pro<T.protein*.8,
      fib:W.foodDays>=2&&W.fib<T.fiber*.7,
      whole:W.foodDays>=2&&W.whole<.5,
      move:W.shown>=3&&W.am<75,
      stress:c.stress===2||W.stress>=2,
      sit:(d.sit>=6&&d.breaks<3)||(W.sit>=6&&W.breaks<4),
      hard:hardRecent
    }};
}
// Each possible cause: the fact from your logs, why it matters (from the knowledge base), what to do, and where to read more.
const CAUSE={
  sleep:{n:"sleep",fact:C=>C.d.sleep>0&&C.d.sleep<7?`you slept ${C.d.sleep} hours last night`:`your sleep has averaged ${C.W.sleep} hours`,why:"Adults need at least 7 hours, and a short night makes the whole next day feel harder.",tip:"Aim for an earlier night tonight.",kb:"sleep"},
  sleepq:{n:"how you're sleeping",fact:C=>C.d.sleepQ===0?"you said you slept poorly last night":`you slept poorly on ${C.poorNights} of the last 7 nights`,why:"A steady wake time, morning light and no caffeine after early afternoon are the habits that help most.",tip:"Pick one sleep habit to try this week.",kb:"sleephabits"},
  water:{n:"water",fact:C=>C.h>=11&&C.d.water<C.T.glasses*C.dp*.5?`you've had ${C.d.water} of ${C.T.glasses} glasses of water so far today`:`your water has averaged ${C.W.water} of ${C.T.glasses} glasses`,why:"Even mild dehydration can feel like tiredness, a headache or hunger.",tip:"Have a glass or two now and see if it eases.",kb:"water",act:['data-a="inc" data-f="water" data-v="1"',"+1 glass"]},
  cal:{n:"how much you're eating",fact:C=>C.W.foodDays>=2&&C.W.cal<C.T.kcal*.8?`you've eaten about ${C.W.cal.toLocaleString()} calories a day against a target of ${C.T.kcal.toLocaleString()}`:"you haven't logged a meal yet today",why:"Eating well under what you burn brings hunger and tiredness.",tip:"A balanced meal with protein is a good next step.",kb:"calories",act:C=>['data-a="addfood" data-v="'+mealNow()+'"',"Add a meal"]},
  pro:{n:"protein",fact:C=>`your protein has averaged ${C.W.pro} of ${C.T.protein} g`,why:"Protein keeps you full longer than carbs or fat, and it's what muscle rebuilds from.",tip:"Add a palm-sized portion to your next meal.",kb:"protein"},
  fib:{n:"fiber",fact:C=>`your fiber has averaged ${C.W.fib} of ${C.T.fiber} g`,why:"Fiber keeps you regular and feeds the helpful bacteria in your gut.",tip:"Add one high-fiber food a day. Raise it slowly and drink more water as you do.",kb:"fiber"},
  whole:{n:"processed food",fact:C=>`about ${r0(C.W.whole*100)}% of your calories came from whole foods`,why:"Highly processed foods are easy to overeat and don't keep you full for long.",tip:"Try one whole-food swap today.",kb:"processed"},
  move:{n:"movement",fact:C=>`you've logged ${C.W.am} active minutes in the last 7 days`,why:"Regular movement lifts mood, eases tension and helps you sleep.",tip:"A 10-minute walk today is a real start.",kb:"activity"},
  stress:{n:"stress",fact:C=>C.c.stress===2?"you rated your stress as high today":`your stress was high on ${C.W.stress} of the last 7 days`,why:"Stress that doesn't let up wears on your sleep, appetite and mood.",tip:"Try one minute of slow breathing.",kb:"stress",act:['data-a="breathe"',"Breathe"]},
  sit:{n:"sitting",fact:C=>C.d.sit>=6&&C.d.breaks<3?`you've sat ${C.d.sit} hours today with ${C.d.breaks} stand-up break${C.d.breaks===1?"":"s"}`:`you've averaged ${C.W.sit} hours of sitting a day with few breaks`,why:"Long sitting stiffens hips, upper back and shoulders, and short breaks undo much of it.",tip:"Stand up and move for two minutes every 30 to 60 minutes.",kb:"sitting",act:['data-a="inc" data-f="breaks" data-v="1"',"Took a break"]},
  hard:{n:"a hard session",fact:()=>"a recent session felt too hard",why:"You get fitter while you recover. Soreness usually peaks a day or two after and fades by itself.",tip:"Keep today easy: a walk and some gentle stretching.",kb:"recovery"}
};
// What may sit behind each feeling, most likely first. Only links the knowledge base supports are listed.
const SYM={
  "Low energy":{say:"low energy",c:["sleep","sleepq","water","cal","pro","move","stress"]},
  "Headache":{say:"a headache",c:["water","sleep","stress","cal"],care:"See a doctor about headaches that are severe, sudden or frequent."},
  "Bloated":{say:"feeling bloated",c:["fib","whole"],care:"See a doctor if bloating is painful or doesn't go away.",area:"gut"},
  "Cravings":{say:"cravings",c:["sleep","pro","cal","stress","whole"],w:{sleep:"Short sleep raises the hormone that drives appetite and lowers the one that tells you you're full, so cravings climb the next day."}},
  "Trouble sleeping":{say:"trouble sleeping",c:["stress","move","sleepq"],care:"If you sleep badly most nights for a month, mention it to your doctor."},
  "Low mood":{say:"low mood",c:["sleep","move","stress"],care:"If low mood lasts two weeks or more, talk to your doctor. In the US you can call or text 988 any time."},
  "Achy or stiff":{say:"feeling achy or stiff",c:["sit","hard","move","sleep"],area:"posture"},
  "Poor focus":{say:"poor focus",c:["sleep","cal","stress"]},
  "Sore":{say:"a lot of soreness",c:["hard","pro","sleep"],w:{sleep:"Rest, food and sleep are when your body rebuilds, so short nights slow recovery."}},
  "Poor sleep":{say:"a poor night's sleep",c:["stress","move"]}
};
// Words people type that mean one of the feelings above.
const SYM_WORDS=[["Headache",/headache|migraine|head hurts/],["Low energy",/tired|fatigue|exhaust|low energy|no energy|sluggish|drained/],["Bloated",/bloat|gas\b|gassy|constipat/],["Cravings",/craving|always hungry|so hungry|snacking|sweet tooth/],["Trouble sleeping",/can'?t sleep|cant sleep|insomnia|trouble sleeping|fall asleep|waking up at night/],["Low mood",/low mood|sad\b|feeling down|depress|unmotivated/],["Achy or stiff",/stiff|achy|aches|back hurts|tight (hips|back|neck|shoulders)/],["Poor focus",/focus|concentrat|brain fog|foggy/],["Sore",/\bsore\b|soreness|doms/]];
const symOf=q=>{const s=q.toLowerCase(),m=SYM_WORDS.find(([,re])=>re.test(s));return m?m[0]:null};

// Which feelings are active for you: marked today, marked on 2+ of the last 7 days, or shown by today's check-in and sleep.
function activeSyms(C){
  const out=[];Object.keys(SYM).forEach(k=>{if(C.d.feel.includes(k))out.push([k,"today"]);else if(C.days(k)>=2)out.push([k,"week"])});
  if(C.c.sore===2)out.push(["Sore","today"]);
  if(C.c.energy===0&&!out.some(x=>x[0]==="Low energy"))out.push(["Low energy","today"]);
  if((C.d.sleepQ===0||(C.d.sleep>0&&C.d.sleep<6))&&!out.some(x=>x[0]==="Trouble sleeping"))out.push(["Poor sleep","today"]);
  return out;
}
// Builds one connection: the feeling, the facts in your logs that may be behind it, why, and what to try.
function connect(sym,when,C,asked){
  const D=SYM[sym],hits=D.c.filter(k=>C.on[k]).slice(0,2),n=C.days(sym);
  const lead=asked?"":when==="today"?(sym==="Sore"||sym==="Poor sleep"?`You reported ${D.say} today. `:`You marked ${D.say} today. `):`You've marked ${D.say} on ${n} of the last 7 days. `;
  if(!hits.length)return{sym,hits,kb:null,t:tcap(D.say),b:lead+(asked?`Nothing in your logs stands out as a likely cause right now. `:`Nothing in your logs stands out as a cause yet. `)+"Keep logging your sleep, water and meals and Steady will look for a pattern."+(D.care&&(asked||n>=3)?" "+D.care:"")};
  const top=CAUSE[hits[0]],facts=hits.map(k=>CAUSE[k].fact(C));
  return{sym,hits,kb:top.kb,area:D.area,act:typeof top.act==="function"?top.act(C):top.act,
    t:tcap(D.say)+": "+hits.map(k=>CAUSE[k].n).join(" and ")+" may be part of it",
    b:lead+`In your logs, ${facts.join(", and ")}. ${(D.w&&D.w[hits[0]])||top.why} ${top.tip}`+(D.care&&(asked||n>=3)?" "+D.care:"")};
}
const tcap=s=>s.replace(/^a (lot of |poor )?/,"").replace(/^feeling /,"").replace(/^night's sleep$/,"poor sleep").replace(/^./,c=>c.toUpperCase());
// Everything Steady has noticed for you right now, most specific first.
function connections(){
  try{const C=youCtx(),seen=new Set();
    return activeSyms(C).map(([s,w])=>connect(s,w,C)).filter(x=>x.hits.length).filter(x=>{const k=x.hits[0];if(seen.has(k))return false;seen.add(k);return true}).slice(0,1);
  }catch(e){return[]}
}
// The "Steady noticed" cards on Today.
function noticedCards(){
  const L=connections();if(!L.length)return"";
  return`<h2>Steady noticed</h2><div class="card">${L.map(x=>`<div class="sug"><div style="display:flex;gap:12px"><div class="ico b">${svgI.bulb}</div><div class="grow"><h3>${esc(x.t)}</h3><p>${esc(x.b)}</p><div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">${x.act?`<button class="btn sm pri" ${x.act[0]}>${x.act[1]}</button>`:""}<button class="btn sm" data-a="kb" data-v="${x.kb}">Why this helps</button>${x.area?`<button class="btn sm" data-a="area" data-v="${x.area}">${x.area==="gut"?"Gut health":"Posture"}</button>`:""}</div></div></div></div>`).join("")}
  <p class="note">Built from your own logs and check-in. A pattern, not a diagnosis.</p></div>`;
}
// For search: "why am I tired", "headache" and the like get an answer from your own logs.
function symAnswer(q){
  const s=symOf(q);if(!s)return null;
  try{const C=youCtx(),x=connect(s,"today",C,true);return{t:x.t,b:x.b,kb:x.kb||{"Low energy":"sleep","Headache":"water","Bloated":"fiber","Cravings":"sleepweight","Trouble sleeping":"sleephabits","Low mood":"mood","Achy or stiff":"mobility","Poor focus":"sleep","Sore":"recovery"}[s]}}catch(e){return null}
}

/* ----- extra "For you" lines for knowledge base articles: where you stand, then anything your logs connect to it ----- */
const vs=(v,goal,u)=>v>=goal*.95?`right on your ${goal} ${u} target`:v>=goal*.8?`a little under your ${goal} ${u} target`:`well under your ${goal} ${u} target`;
const needLogs="Log a few days of meals and Steady will show how you're doing.";
const YOU_MORE={
  calories:C=>C.W.foodDays>=2?`Over your last ${C.W.foodDays} logged days you averaged ${C.W.cal.toLocaleString()}.`:needLogs,
  protein:C=>(C.W.foodDays>=2?`Over your last ${C.W.foodDays} logged days you averaged ${C.W.pro} g, ${vs(C.W.pro,C.T.protein,"g")}.`:needLogs)+(C.age>=60?` At ${C.age}, the top of your range helps you hold on to muscle.`:C.P.goal==="lose"?" While you lose fat, enough protein protects your muscle.":C.P.goal==="strong"?" Since your goal is to get stronger, Steady sets you at the top of your range.":"")+(C.P.diet==="vegan"||C.P.diet==="veg"?" Eating "+(C.P.diet==="vegan"?"vegan":"vegetarian")+", a mix of beans, lentils, tofu, nuts and whole grains across the day covers all the amino acids.":""),
  carbs:C=>C.W.foodDays>=2?`Your fiber, a good sign of carb quality, has averaged ${C.W.fib} of ${C.T.fiber} g.`:"",
  fats:()=>{const x=labLatest("ldl");return x?`Your last LDL cholesterol was ${labShow("ldl",x.v)} ${labUnit("ldl")} (${labCat("ldl",x)[0].toLowerCase()})${labCat("ldl",x)[1]>0?", so swapping saturated fat for unsaturated fat matters more for you":""}.`:""},
  fiber:C=>C.W.foodDays>=2?`Over your last ${C.W.foodDays} logged days you averaged ${C.W.fib} g, ${vs(C.W.fib,C.T.fiber,"g")}.`:needLogs,
  water:C=>`Today you've logged ${C.d.water}.`+(C.W.shown>=2?` Your 7-day average is ${C.W.water}.`:"")+(C.T.stageAdd?" Your goal is higher because of what you told Steady about pregnancy or breastfeeding.":""),
  salt:()=>{const x=labLatest("bp");if(!x)return"Add a blood pressure reading and Steady will tell you how much this matters for you.";const c=bpCat(x.v,x.v2);return`Your last blood pressure reading was ${x.v}/${x.v2} (${c[0].toLowerCase()})`+(c[1]>=2?", so cutting sodium is one of the most useful changes you can make.":c[1]===1?", so watching sodium now helps keep it from climbing.":". Keeping sodium moderate helps it stay there.")},
  processed:C=>C.W.foodDays>=2?`Over your last ${C.W.foodDays} logged days, about ${r0(C.W.whole*100)}% of your calories came from whole or lightly processed foods.`:needLogs,
  alcohol:C=>C.P.stage==="preg2"||C.P.stage==="preg3"?"You told Steady you're pregnant, so the advice for you is not to drink at all.":C.on.sleepq?"You've logged poor sleep lately. Alcohol close to bedtime breaks up sleep, so it's worth a look.":"",
  caffeine:C=>C.P.stage==="preg2"||C.P.stage==="preg3"?"You told Steady you're pregnant, so the 200 mg a day limit is the one for you.":C.on.sleepq||C.on.sleep?"Your sleep has been short or poor lately. Try no caffeine after early afternoon for a week and see if it helps.":"",
  vitamins:C=>C.P.diet==="vegan"?"You eat vegan, so a vitamin B12 supplement or B12-fortified foods matter for you.":C.P.sex==="f"&&C.age>=18&&C.age<50?"The folic acid and iron notes below are the ones most likely to apply to you. Ask your doctor.":"",
  plate:C=>C.P.diet!=="any"?`Your eating style is ${DIETS[C.P.diet].toLowerCase()}, so your protein quarter is ${C.P.diet==="pesc"?"fish, eggs, beans, tofu and dairy":C.P.diet==="veg"?"eggs, dairy, beans, lentils and tofu":"beans, lentils, tofu, tempeh and nuts"}.`:"",
  strength:C=>`You've done ${C.W.str} so far in the last 7 days. Your plan is set for ${["","a beginner","some experience","an experienced lifter"][C.P.level]} with ${{none:"no equipment",db:"dumbbells or bands",gym:"a gym"}[C.P.equip]}.`+(C.P.limits.length?` Moves that tend to bother your ${C.P.limits.map(l=>LIMITS[l].toLowerCase()).join(" and ")} are swapped out.`:""),
  cardio:C=>`You've logged ${C.W.am} active minutes in the last 7 days.`+(C.P.limits.includes("knee")?" With your knees in mind, walking, cycling and swimming are good low-impact choices.":""),
  mobility:C=>(C.age>=65?"At your age the guidelines add balance work on 3 days a week. ":"")+(C.P.sitH>=6?`You sit about ${C.P.sitH} hours a day, so hips and upper back are the places to start.`:""),
  recovery:C=>{const r=readiness(C.d);return r?`Your check-in today reads “${r.l}”. ${r.k===0?"Take the easy day.":r.k===1?"A comfortable effort is right for today.":"You're recovered enough for a full session."}`:C.hardRecent?"A recent session felt too hard, so an easy day is a good idea.":""},
  sleephabits:C=>(C.W.sleep?`You've averaged ${C.W.sleep} hours over the last 7 days`+(C.poorNights?`, and slept poorly on ${C.poorNights} night${C.poorNights===1?"":"s"}.`:"."):"Log your sleep on Today and Steady will track how these habits are working.")+(C.on.stress?" Your stress has been high, and the two feed each other.":""),
  sleepweight:C=>C.on.sleep&&(C.days("Cravings")||C.d.feel.includes("Cravings"))?"You've marked cravings and your sleep has been short. For you, sleep is the first thing to work on.":C.on.sleep?"Your sleep has been under 7 hours lately, so this applies to you right now.":"",
  stress:C=>C.c.stress===2?"You rated your stress as high today. One minute of slow breathing is a good first step.":C.W.stress?`You rated your stress as high on ${C.W.stress} of the last 7 days.`:"Your check-ins haven't shown high stress this week.",
  habits:()=>{const c=consistency();return`You've shown up ${c.n} of the last 14 days. ${c.n>=10?"That's the habit working.":c.n>=5?"You're building it. Keep the bar low and the days regular.":"Start with one small thing a day, such as logging breakfast."}`},
  mood:C=>(C.days("Low mood")||C.d.feel.includes("Low mood")?`You've marked low mood ${C.days("Low mood")>1?"on "+C.days("Low mood")+" of the last 7 days":"recently"}. `:"")+`You've logged ${C.W.am} active minutes in the last 7 days.`+(C.on.sleep?" Your sleep has been short too, which weighs on mood.":""),
  checkups:C=>{const need=[];if(!labLatest("bp"))need.push("blood pressure");if(C.age>=20&&!labLatest("ldl")&&!labLatest("chol"))need.push("cholesterol");if(C.age>=35&&C.age<=70&&C.T.bmi>=25&&!labLatest("a1c")&&!labLatest("glu"))need.push("blood sugar");
    return(need.length?`From your age${C.T.bmi>=25?" and BMI":""}, the checks you haven't added to Steady yet are ${need.join(", ")}.`:"You've added the main numbers. Keep them up to date after each check-up.")+(C.age>=45&&C.age<=75?" At your age, colorectal cancer screening is also recommended.":"")},
  essentials:C=>{const have=[["blood pressure",labLatest("bp")],["cholesterol",labLatest("ldl")||labLatest("chol")],["blood sugar",labLatest("a1c")||labLatest("glu")]].filter(x=>x[1]).map(x=>x[0]);return`Steady tracks seven of the eight for you: food, activity, sleep, weight and, when you add them, your three numbers. ${have.length?"You've added "+have.join(", ")+".":"You haven't added blood pressure, cholesterol or blood sugar yet."}`},
  muscle:C=>`You've done ${C.W.str} strength day${C.W.str===1?"":"s"} in the last 7.`+(C.W.foodDays>=2?` Your protein has averaged ${C.W.pro} of ${C.T.protein} g.`:"")
};
// Causes each article speaks to. If one is showing in your logs and you've marked a feeling it can explain, the article says so.
const KB_CAUSE={protein:["pro"],water:["water"],sleep:["sleep"],sleephabits:["sleepq"],fiber:["fib"],calories:["cal"],stress:["stress"],activity:["move"],mood:["move"],sitting:["sit"],recovery:["hard"],processed:["whole"]};
function youMore(id){
  try{const C=youCtx(),out=[];
    if(YOU_MORE[id]){const s=YOU_MORE[id](C);if(s)out.push(s)}
    const cs=(KB_CAUSE[id]||[]).filter(k=>C.on[k]);
    if(cs.length){const s=activeSyms(C).map(x=>x[0]).filter(k=>SYM[k].c.some(c=>cs.includes(c)));if(s.length)out.push(`You've also reported ${s.slice(0,2).map(k=>SYM[k].say).join(" and ")} lately, and this may be part of why.`)}
    return out.join(" ");
  }catch(e){return""}
}
/* ----- "For you" for the head-to-toe areas ----- */
const AREA_YOU={
  mind:C=>C.on.stress||C.on.sleepq?"Your stress or sleep has been off this week, so this area is worth adding now.":"",
  neck:C=>C.P.sitH>=6?`You sit about ${C.P.sitH} hours a day, which is when necks tighten up.`:"",
  posture:C=>(C.P.sitH>=6?`You sit about ${C.P.sitH} hours a day. `:"")+(C.days("Achy or stiff")||C.d.feel.includes("Achy or stiff")?"You've marked achy or stiff lately, so this is a good one for you.":""),
  core:C=>C.P.limits.includes("back")?"You told Steady your lower back bothers you. A steady core is one of the best supports for it.":"",
  gut:C=>(C.days("Bloated")||C.d.feel.includes("Bloated")?"You've marked bloated lately. ":"")+(C.W.foodDays>=2?`Your fiber has averaged ${C.W.fib} of ${C.T.fiber} g.`:""),
  fat:C=>C.T.waist?`Your waist is ${len(C.T.waist)} ${lU()}, ${C.T.whr} of your height. ${C.T.whr<.5?"That's under half, the healthy side.":"Under half is the aim."}`:"Add your waist under Weight and measurements to see where you stand.",
  heart:C=>{const x=labLatest("rhr");return`You've logged ${C.W.am} of 150 active minutes in the last 7 days.`+(x?` Your last resting heart rate was ${r0(x.v)}.`:"")},
  hips:C=>C.P.sitH>=6?`Sitting about ${C.P.sitH} hours a day shortens the front of the hips, so this is a good one for you.`:"",
  knees:C=>C.P.limits.includes("knee")?"You told Steady your knees bother you, so your plan already swaps the moves that tend to aggravate them.":"",
  feet:C=>C.W.stepDays?`You've averaged ${C.W.steps.toLocaleString()} steps a day this week.`:""
};
function areaYou(id){try{return AREA_YOU[id]?AREA_YOU[id](youCtx()).trim():""}catch(e){return""}}
