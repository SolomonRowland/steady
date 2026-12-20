
const JOBS={desk:["Desk or office",1.2,8,1],mixed:["Mixed, some walking",1.35,5,3],stand:["On my feet (retail, teaching, nursing)",1.45,2,7],manual:["Physical labor (trades, warehouse)",1.6,1,8],home:["At home or caregiving",1.35,4,4]};
const GOALS={feel:"Feel better and have more energy",lose:"Lose some fat",strong:"Get stronger",maintain:"Maintain my weight",heart:"Heart health and longevity"};
const HABITS0=["Vegetables or fruit at 2 meals","Protein with every meal","10-minute walk after a meal","Stood up at least every hour","5 minutes of stretching","Screens off 30 minutes before bed"];

/* ---------- dates ---------- */
const pad=n=>String(n).padStart(2,"0");
const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fromKey=k=>{const[y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d)};
const addDays=(k,n)=>{const d=fromKey(k);d.setDate(d.getDate()+n);return key(d)};
const TODAY=()=>key(new Date());
const DOW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const fmtDay=k=>fromKey(k).toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
// Title Case for headers, section names and titles. Short joining words stay small unless they come first or last.
const TC_SMALL=new Set("a an and as at but by for from in of on or per the to vs with".split(" "));
function tc(s){const w=String(s).split(/(\s+)/),n=w.filter(x=>x.trim()).length;let i=0,colon=true;
  return w.map(tok=>{if(!tok.trim())return tok;const edge=colon||i===n-1;i++;colon=/[:.?!]$/.test(tok);
    return tok.split("-").map((p,j)=>{const m=/^([^A-Za-z0-9&]*)([a-z])(.*)$/.exec(p);if(!m||/[A-Z]/.test(p))return p;
      if(!(edge&&j===0)&&TC_SMALL.has((m[2]+m[3]).replace(/[^a-z].*$/,"")))return p;return m[1]+m[2].toUpperCase()+m[3]}).join("-")}).join("")}
// Applies Title Case to every heading inside a freshly drawn page or sheet (only their own text, not numbers or notes inside them).
function titles(root){root.querySelectorAll("h1,h2,h3,h4,.lab,.grp,.st-seg button,.day summary b,.nudge b,summary").forEach(el=>el.childNodes.forEach(c=>{if(c.nodeType===3&&c.nodeValue.trim())c.nodeValue=tc(c.nodeValue)}))}
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const r0=n=>Math.round(n),r1=n=>Math.round(n*10)/10,r2=n=>Math.round(n*100)/100;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const avgOf=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;

const PROC=new Set(["Cheese pizza","Cheeseburger, fast food","French fries","Potato chips","Ice cream","Granola bar","Soda","Beer","Wine","Protein shake, whey with water","Turkey sandwich","Latte, 2% milk","Orange juice","Dark chocolate","Bacon","Chocolate chip cookie","Glazed donut","Sports drink","Bagel, plain","Flour tortilla"]);
const MEAT=new Set(["Chicken breast, grilled","Sirloin steak","Ground beef, 90% lean","Salad with grilled chicken","Turkey sandwich","Chicken burrito bowl","Cheeseburger, fast food","Turkey breast, roasted","Pork loin chop","Chicken thigh, skinless","Bacon"]);
const FISH=new Set(["Salmon, baked","Tuna, canned in water","Shrimp, cooked","Cod, baked"]);
const DAIRYEGG=new Set(["Eggs","Egg white omelet with veggies","Greek yogurt, plain nonfat","Cottage cheese, low-fat","Milk, 2%","Cheddar cheese","Cheese pizza","Latte, 2% milk","Ice cream","Protein shake, whey with water","Fruit and yogurt smoothie","String cheese","Kefir, plain low-fat","Butter","Glazed donut","Chocolate chip cookie"]);
const DIETS={any:"I eat everything",pesc:"Pescatarian (fish, no meat)",veg:"Vegetarian",vegan:"Vegan"};
function dietOK(f){const d=S.profile.diet;if(d==="any"||!f.id)return true;if(MEAT.has(f.n))return false;if(FISH.has(f.n))return d==="pesc";if(DAIRYEGG.has(f.n))return d!=="vegan";return true}
FOODS.forEach(f=>f.w=!PROC.has(f.n));
const AVOID={knee:["Reverse lunge","Step-up","Jog","Stair climbing","Squat","Goblet squat"],back:["Romanian deadlift","Farmer carry","Rowing machine"],shoulder:["Overhead press","Push-up","Dumbbell bench press","Lat pulldown"]};
const SWAP={"Reverse lunge":"Glute bridge","Step-up":"Glute bridge","Squat":"Sit-to-stand","Goblet squat":"Sit-to-stand","Jog":"Cycling","Stair climbing":"Brisk walk","Romanian deadlift":"Glute bridge","Farmer carry":"Bird dog","Rowing machine":"Cycling","Overhead press":"Band or dumbbell row","Push-up":"Wall push-up","Dumbbell bench press":"Wall push-up","Lat pulldown":"Band or dumbbell row"};
const LIMITS={knee:"Knees",back:"Lower back",shoulder:"Shoulders"};
const STAGES={none:"None of these",preg2:"Pregnant, 2nd trimester",preg3:"Pregnant, 3rd trimester",bf:"Breastfeeding"};
const STAGE_KCAL={none:0,preg2:340,preg3:450,bf:400};

const LS="steady.v1";
const VERSION="5.21"; // shown on the welcome page and in Settings, so it is easy to tell which build a device has
function newDay(){return{foods:[],water:0,steps:0,sleep:0,sit:0,breaks:0,work:[],hab:{},done:false,check:null,sleepQ:null,lesson:false,easy:false,feel:[],pd:[],tags:[],skip:false}}
// Brings any saved state up to the current shape, so older saves keep working.
function norm(s){
  const P=s.profile,t=TODAY();delete s.sample;if(P.setup==null)P.setup=true;
  if(!P.dob){P.dob=(new Date().getFullYear()-(P.age||35))+"-01-01";P.dobGuess=true}
  P.stage=P.stage||"none";P.limits=P.limits||[];P.adj=P.adj||0;P.focus=P.focus||[];
  P.diet=P.diet||"any";P.habits=P.habits||[];P.habOff=P.habOff||[];P.extras=P.extras||[];P.theme=P.theme||"auto";
  P.nudge=Object.assign({live:true,weigh:true,review:true,report:true},P.nudge);
  P.push=Object.assign({morning:true,mh:7,move:true,from:9,to:17,wind:true,wh:21,tz:""},P.push);
  P.labU=P.labU||(P.units==="us"?"mg":"mmol");P.start=P.start||t;P.reviewed=P.reviewed||P.start;
  s.weights=s.weights||[];s.meas=s.meas||[];s.labs=s.labs||[];s.myFoods=s.myFoods||[];s.meals=s.meals||[];s.routines=s.routines||[];
  s.sug=s.sug||{off:{},log:[]};s.rep=s.rep||{};if(s.intro==null)s.intro=P.setup||Object.keys(s.days||{}).length>0;s.mealNo=s.mealNo||[];s.planTab=s.planTab||"plan";s.sub=s.sub||{};s.stPer=s.stPer||"week";s.lib=s.lib||"All";
  if(!s.meas.length){s.weights.forEach(w=>{if(w.waist)s.meas.push({d:w.d,waist:w.waist})});if(!s.meas.length&&P.waist&&!P.waistGuess)s.meas.push({d:P.start,waist:P.waist})}
  // The starting point is recorded once and never changes; the profile itself follows the latest logs.
  if(!P.base){const w0=s.weights[0],m0=s.meas[0];P.base={d:w0?w0.d:P.start,kg:w0?w0.kg:P.kg,meas:m0?Object.assign({},m0):{}}}
  for(const k in s.days)s.days[k]=Object.assign(newDay(),s.days[k]);
  return s}
let S,VD=null;
const CUR=()=>VD&&VD<TODAY()?VD:TODAY(); // the day being viewed; past days can be filled in
// A first visit starts on Today with typical adult numbers and no logs. The profile is marked "not set up",
// which shows a card on Today asking for the person's own details (Settings > Profile and the rows below it).
function defaultState(){const t=TODAY();
  return norm({v:1,profile:{habOff:["3","4","5"],name:"",sex:"x",dob:(new Date().getFullYear()-35)+"-01-01",dobGuess:true,cm:170,kg:75,goalKg:75,job:"desk",sitH:8,standH:1,level:1,equip:"none",daysWk:3,goal:"feel",units:"us",sleepGoal:7.5,stage:"none",limits:[],diet:"any",focus:[],adj:0,start:t,reviewed:t,setup:false},days:{},weights:[],meas:[],tab:"today",lib:"All"})}
// Returns the saved state, or null on a first visit.
function load(){try{const j=JSON.parse(localStorage.getItem(LS));if(j&&j.v===1&&j.profile&&!j.sample)return norm(j)}catch(e){}return null}
/* Saving. Every save goes to this device. For sync (cloud.js) each day carries the time it last changed (d.at),
   and everything that isn't a day shares one stamp (S.pat). Two devices can then be combined day by day,
   so a phone that was only looked at never overwrites what another one logged. */
const UI_KEYS=["days","at","pat","tab","planTab","sub","stPer","lib","uid"]; // not compared: the days, the stamps, and which screen you're on
let snap=null;
const dayJson=d=>{const a=d.at;delete d.at;const j=JSON.stringify(d);if(a)d.at=a;return j};
function stamp(quiet){
  const first=!snap||quiet,now=Date.now(),EMPTY=JSON.stringify(newDay());let changed=false;
  const nx={days:{},rest:""};
  for(const k in S.days){const j=dayJson(S.days[k]);nx.days[k]=j;
    if(!first&&snap.days[k]!==j&&!(snap.days[k]===undefined&&j===EMPTY)){S.days[k].at=now;changed=true}}
  nx.rest=JSON.stringify(Object.keys(S).filter(k=>!UI_KEYS.includes(k)).sort().map(k=>[k,S[k]]));
  if(!first&&snap.rest!==nx.rest){S.pat=now;changed=true}
  snap=nx;if(changed)S.at=now;return changed;
}
function save(){const ch=stamp(false);try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}if(ch&&typeof Cloud!=="undefined")Cloud.changed()}
// Saves a copy that came from the account, keeping its own time stamps.
function saveQuiet(){stamp(true);try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
function day(k=CUR()){return S.days[k]||(S.days[k]=newDay())}

/* ---------- units ---------- */
const US=()=>S.profile.units==="us";
const wt=kg=>US()?r1(kg/0.45359237):r1(kg);const wU=()=>US()?"lb":"kg";
const len=cm=>US()?r1(cm/2.54):r0(cm);const lU=()=>US()?"in":"cm";
const ht=cm=>{if(!US())return r0(cm)+" cm";const i=Math.round(cm/2.54);return`${Math.floor(i/12)}′${i%12}″`};

/* ---------- the numbers ---------- */
function food(x){return x.custom||FOODS.find(f=>f.id===x.id)}
function totals(d){const t={k:0,p:0,c:0,f:0,fb:0,wk:0};d.foods.forEach(x=>{const f=food(x);if(!f)return;for(const k of["k","p","c","f","fb"])t[k]+=(f[k]||0)*x.q;if(f.w)t.wk+=f.k*x.q});return t}
function actMin(d){return d.work.reduce((s,w)=>s+w.min*(w.int==="vig"?2:w.int==="light"?.5:1),0)}
function age(){const b=fromKey(S.profile.dob),n=new Date();let a=n.getFullYear()-b.getFullYear();if(n<new Date(n.getFullYear(),b.getMonth(),b.getDate()))a--;return clamp(a,5,110)}
const MEAS={waist:"Waist",hips:"Hips",chest:"Chest",thigh:"Thigh",arm:"Upper arm"};
// Latest known value of each measurement (they are often logged on different days)
function curMeas(){const m={};S.meas.forEach(x=>{for(const k in MEAS)if(x[k])m[k]=x[k]});return m}
function latestKg(){const w=S.weights;return w.length?w[w.length-1].kg:S.profile.kg}
// MacroFactor-style: real expenditure from what you ate and how your weight moved
function adaptive(){
  const t=TODAY(),logged=[];
  for(let i=1;i<=28;i++){const k=addDays(t,-i),d=S.days[k];if(d){const kc=totals(d).k;if(kc>=800)logged.push(kc)}}
  const from=addDays(t,-28),ws=S.weights.filter(w=>w.d>=from);
  if(logged.length<10||ws.length<2)return null;
  const span=(fromKey(ws[ws.length-1].d)-fromKey(ws[0].d))/864e5;if(span<10)return null;
  const avg=logged.reduce((a,b)=>a+b,0)/logged.length;
  // Weight trend by least squares over every weigh-in in the window, so one odd reading can't swing the target
  const xs=ws.map(w=>(fromKey(w.d)-fromKey(ws[0].d))/864e5),mx=avgOf(xs),my=avgOf(ws.map(w=>w.kg));
  const slope=xs.reduce((t,x,i)=>t+(x-mx)*(ws[i].kg-my),0)/xs.reduce((t,x)=>t+(x-mx)**2,0);
  return{est:Math.round(avg-slope*7700),n:logged.length,avg:Math.round(avg)};
}
function calc(){
  const P=S.profile,kg=latestKg(),cm=P.cm,a=age(),waist=curMeas().waist||0;
  const sexAdj=P.sex==="m"?5:P.sex==="f"?-161:-78;
  const bmr=10*kg+6.25*cm-5*a+sexAdj;
  const job=JOBS[P.job]||JOBS.desk;
  const pal=job[1]+Math.min(.3,P.daysWk*35/150*.1);
  const formula=bmr*pal,A=adaptive();
  const tdee=A?clamp(A.est,formula*.75,formula*1.25):formula;
  const floor=P.sex==="m"?1500:1200,stageAdd=STAGE_KCAL[P.stage]||0;
  let kcal=tdee,deficit=0;
  if(P.goal==="lose"&&!stageAdd&&a>=18&&kg>P.goalKg){deficit=Math.min(500,tdee*.2,kg*.01*7700/7);kcal=Math.max(floor,tdee-deficit);deficit=tdee-kcal}
  if(P.goal==="strong")kcal=tdee*1.05;
  kcal=Math.round((kcal+stageAdd)/10)*10;
  const bmi=kg/((cm/100)**2);
  const refKg=bmi>30?(25*(cm/100)**2+0.4*(kg-25*(cm/100)**2)):kg;
  const pLo=r0(refKg*1.2),pHi=r0(refKg*1.6);
  const protein=P.goal==="strong"||a>=60||stageAdd?pHi:r0((pLo+pHi)/2);
  const fiber=r0(kcal/1000*14);
  const waterL=stageAdd===400?3.8:stageAdd?3.0:P.sex==="m"?3.7:P.sex==="f"?2.7:3.2;
  const glasses=Math.round(waterL*.8/0.237);
  return{bmr:r0(bmr),formula:r0(formula),tdee:r0(tdee),A,kcal,protein,pLo,pHi,fiber,carbs:r0(kcal*.45/4),fat:r0(kcal*.3/9),waterL,glasses,steps:a>=60?7000:8000,strengthDays:P.daysWk>=4?3:2,sleep:P.sleepGoal||7.5,bmi:r1(bmi),waist,whr:waist?Math.round(waist/cm*100)/100:0,waistRisk:P.sex==="f"?waist>88:waist>102,age:a,sitGoal:Math.max(4,P.sitH-1.5),loseRate:r1(wt(deficit*7/7700)),stageAdd,kg};
}
function habitKey(t){let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))>>>0;return"c_"+h.toString(36)}
// Daily habits: the defaults you kept, one per focus area, and any you added yourself or accepted from a report
function habits(){const P=S.profile;return HABITS0.map((h,i)=>[String(i),h]).filter(([i])=>!P.habOff.includes(i)).concat(AREAS.filter(a=>a.habit&&P.focus.includes(a.id)).map(a=>["f_"+a.id,a.habit]),P.habits.map(h=>[habitKey(h),h]))}
function weekKeys(){const t=TODAY(),dw=(fromKey(t).getDay()+6)%7;return Array.from({length:7},(_,i)=>addDays(t,i-dw))}

function rings(){return ringsFor(day(),CUR()===TODAY()?clamp((new Date().getHours()-6)/15,.25,1):1,calc())}
function ringsFor(d,dp,T){
  const tt=totals(d);
  const move=clamp(d.steps/(T.steps*dp),0,1)*.5+clamp(actMin(d)/30,0,1)*.5;
  const whole=tt.k?tt.wk/tt.k:0;
  const nour=(clamp(tt.p/(T.protein*dp),0,1)+clamp(d.water/(T.glasses*dp),0,1)+(tt.k?whole:0))/3;
  const sleep=d.sleep?clamp(1-Math.max(0,7-d.sleep)/3-Math.max(0,d.sleep-9.5)/3,0,1):0;
  const rest=(sleep+clamp(d.breaks/Math.max(1,Math.round(8*dp)),0,1))/2;
  const R=[["Activity",move,"var(--r)"],["Nutrition",nour,"var(--g)"],["Recovery",rest,"var(--b)"]];
  return{R,score:Math.round((move+nour+rest)/3*100),whole};
}
const skipped=k=>!!(S.days[k]&&S.days[k].skip); // a day you marked as skipped: sick, travelling and the like
function dayScore(k,T){const d=S.days[k];return d&&showedUp(k)?ringsFor(d,1,T).score:0}
// Steady status is earned over a month, not a day. The rings are for today; the status counts steady days.
// A ring "counts" on a day when it reaches three-quarters of its target, and a steady day is one where all three count.
// Status is the number of steady days in the last 30 (today included once it qualifies). Skipped days (sick,
// travelling) lower the bar instead of counting against you. Nothing resets: an off day simply isn't a steady day.
const RING_HIT=.75,MONTH=30;
function dayHits(k,T){const d=S.days[k];if(!d||!showedUp(k))return[false,false,false];return ringsFor(d,1,T||calc()).R.map(x=>x[1]>=RING_HIT)}
const isSteadyDay=(k,T)=>dayHits(k,T).every(Boolean);
function status(){
  const T=calc(),t=TODAY(),start=S.profile.start||t;
  const days=Array.from({length:MONTH},(_,i)=>addDays(t,i-MONTH+1)).map(k=>{const h=dayHits(k,T);return{k,h,n:h.filter(Boolean).length,steady:h.every(Boolean),skip:skipped(k),pre:k<start,today:k===t}});
  const steady=days.filter(d=>d.steady).length,skip=days.filter(d=>d.skip&&!d.steady).length;
  const need=j=>Math.round(TIERS[j][1]*(MONTH-skip)/MONTH);
  let i=0;TIERS.forEach((x,j)=>{if(steady>=need(j))i=j});
  const rings=[0,1,2].map(r=>days.filter(d=>d.h[r]).length);
  return{steady,skip,i,need,days,rings,next:i<4?{name:TIERS[i+1][0],left:need(i+1)-steady}:null,week:days.slice(-7).filter(d=>d.steady).length};
}
function readiness(d=day()){
  const c=d.check;if(!c)return null;
  const sl=d.sleep?(d.sleep>=7?2:d.sleep>=6?1:0):1;
  const v=(c.energy+(2-c.sore)+(2-c.stress)+sl)/8;
  return v>=.7?{l:"Ready to go",s:"Good day for your full session.",k:2}:v>=.4?{l:"Steady pace",s:"Do your session at a comfortable effort.",k:1}:{l:"Take it easy",s:"Your body is asking for recovery. Today's plan switched to an easy day.",k:0};
}
function showedUp(k){const d=S.days[k];return !!d&&(d.foods.length>0||d.work.length>0||d.steps>0||!!d.check)}
function consistency(){const t=TODAY();const a=Array.from({length:14},(_,i)=>showedUp(addDays(t,i-13)));return{a,n:a.filter(Boolean).length}}

/* ---------- plan generator ---------- */
function setsFor(lv){return["","2 sets of 10 to 12","3 sets of 8 to 12","3 to 4 sets of 6 to 10","4 sets of 6 to 10, a little heavier"][clamp(lv,1,4)]}
function swapEx(list){
  const av=new Set(S.profile.limits.flatMap(l=>AVOID[l]||[]));
  const out=[],seen=new Set(),spare=["Bird dog","Dead bug","Calf raise","Glute bridge","Plank"];
  list.forEach(([n,dose])=>{let m=av.has(n)?SWAP[n]||n:n;if(m!==n)dose=dose.replace(" each leg","");if(seen.has(m))m=spare.find(x=>!seen.has(x)&&!av.has(x))||m;seen.add(m);out.push([m,dose])});
  return out;
}
function buildPlan(){
  const P=S.profile,T=calc(),lv=P.level,eq=P.equip,low=T.bmi>=30||T.age>=60||!!T.stageAdd;
  const sets=setsFor(lv+P.adj);
  const sq=lv===1&&(T.age>=60||T.bmi>=35)?"Sit-to-stand":eq==="none"?"Squat":"Goblet squat";
  const push=lv===1?"Wall push-up":eq!=="none"?"Dumbbell bench press":"Push-up";
  const pull=eq==="gym"?"Lat pulldown":"Band or dumbbell row";
  const hinge=eq==="none"?"Glute bridge":"Romanian deadlift";
  const core=lv===1?"3 holds of 20 seconds":"3 holds of 30 to 45 seconds";
  let A=[[sq,sets],[push,sets],[pull,sets],[hinge,sets],["Plank",core]];
  let B=[[lv===1?"Step-up":"Reverse lunge",sets+" each leg"],[eq==="none"?"Push-up":"Overhead press",sets],[pull,sets],[eq==="none"?"Glute bridge":"Farmer carry",eq==="none"?sets:"3 walks of 30 to 40 steps"],["Dead bug",lv===1?"2 sets of 6 each side":"3 sets of 8 each side"]];
  if(T.age>=60){A.push(["Single-leg stand","3 holds of 20 to 30 seconds each side"]);B.push(["Heel-to-toe walk","3 passes of 15 steps"])}
  A=swapEx(A);B=swapEx(B);
  let cardio=low?(eq==="gym"?"Cycling":"Brisk walk"):lv>=2?"Walk intervals":"Brisk walk";
  cardio=swapEx([[cardio,""]])[0][0];
  const nStr=T.strengthDays,nDays=clamp(P.daysWk,2,6),nCar=Math.max(1,nDays-nStr);
  const carMin=Math.max(20,Math.min(45,Math.ceil((150-nStr*10)/nCar/5)*5));
  const slots={2:[1,4],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,4,5],6:[0,1,2,3,4,5]}[nDays];
  const easy=()=>({t:"Easy day",min:15,items:[["Brisk walk","10 to 20 minutes, after a meal if you can"],["Hip flexor stretch","30 seconds each side"],["Cat-cow","1 minute"]],kind:"rest"});
  const week=Array.from({length:7},easy);
  const strIdx=nStr>=3?slots.filter((_,j)=>j%2===0).slice(0,nStr):[slots[0],slots[slots.length-1]];
  while(strIdx.length<nStr){const f=slots.find(x=>!strIdx.includes(x));strIdx.push(f)}
  let s=0;
  slots.forEach(i=>{
    if(strIdx.includes(i)){week[i]={t:s%2?"Strength B":"Strength A",min:lv===1?25:40,items:[["Brisk walk","5-minute warm-up"],...(s%2?B:A)],kind:"str"};s++}
    else week[i]={t:"Cardio",min:carMin,items:[[cardio,carMin+" minutes, talk-test pace"],["Hamstring stretch","30 seconds each side"],["Chest doorway stretch","30 seconds each side"]],kind:"car"};
  });
  if(P.job==="desk"||P.sitH>=6)week.forEach(w=>w.items.push(["Desk break","every 30 to 60 minutes of sitting"]));
  const fa=AREAS.filter(a=>a.add&&P.focus.includes(a.id)).map(a=>a.add);
  week.forEach(w=>{const have=new Set(w.items.map(x=>x[0]));fa.forEach(([n,dz])=>{if(!have.has(n))w.items.push([n,dz+" (focus)"])})});
  P.extras.forEach(([n,dz])=>week.forEach(w=>{if(!w.items.some(x=>x[0]===n))w.items.push([n,dz])}));
  if(P.job==="manual"||P.job==="stand")week.forEach(w=>{if(w.kind==="rest")w.items.push(["Calf raise","2 sets of 15 for tired legs"])});
  return week;
}
function todaySession(){const d=day(),w=buildPlan()[(fromKey(CUR()).getDay()+6)%7],r=readiness(d);
  // What you said about today in the morning can lighten the session a little.
  const tg=d.tags||[];
  if(w.kind!=="rest"&&!d.full&&tg.includes("Feeling sick"))return{t:"Rest day",min:10,items:[["Brisk walk","5 to 10 easy minutes, only if you feel up to it"],["Cat-cow","1 minute"]],kind:"rest",swapped:w.t,why:"you're feeling sick"};
  if(w.kind!=="rest"&&!d.full&&(tg.includes("Busy day")||tg.includes("Travelling")))return{t:"Short day",min:10,items:[["Brisk walk","10 minutes, whenever it fits"],["Desk break","every 30 to 60 minutes of sitting"]],kind:"rest",swapped:w.t,why:tg.includes("Travelling")?"you're travelling":"it's a busy day"};
  if(r&&r.k===0&&w.kind!=="rest"&&!d.full){const e={t:"Recovery day",min:20,items:[["Brisk walk","15 to 20 easy minutes"],["Cat-cow","1 minute"],["Hip flexor stretch","30 seconds each side"],["Thoracic opener","5 each side"]],kind:"rest",swapped:w.t};return e}
  return w}
function weekNo(){return Math.max(1,Math.floor((fromKey(TODAY())-fromKey(S.profile.start))/864e5/7)+1)}
const PHASES=[["Start","Weeks 1 to 2","Walk daily, try 2 short strength sessions, log what you eat without changing it."],["Build","Weeks 3 to 6","Reach 150 active minutes a week, add protein and vegetables to each meal, stand up every hour."],["Grow","Weeks 7 to 12","Add a set or a little weight when sessions feel easy, aim for your step goal most days, keep steady sleep times."],["For life","Week 13 on","Keep the routine you enjoy. Change one thing each month to keep it interesting."]];

function milestones(){
  const ds=Object.entries(S.days),wk=ds.reduce((n,[,d])=>n+d.work.length,0),fd=ds.filter(([,d])=>d.foods.length).length;
  const ck=ds.filter(([,d])=>d.check).length,ls=ds.filter(([,d])=>d.lesson).length;
  const best=Math.max(0,...Object.values(ds.reduce((m,[k,d])=>{const f=fromKey(k),mon=addDays(k,-((f.getDay()+6)%7));m[mon]=(m[mon]||0)+actMin(d);return m},{})));
  const w=S.weights,lost=w.length>1?w[0].kg-w[w.length-1].kg:0,wa=S.meas.filter(x=>x.waist),waist=wa.length>1?wa[0].waist-wa[wa.length-1].waist:0;
  return[["1","First workout",wk>=1],["10","10 workouts",wk>=10],["25","25 workouts",wk>=25],["150","A 150-minute week",best>=150],["7","7 days of meals logged",fd>=7],["30","30 days of meals logged",fd>=30],["✓","7 morning check-ins",ck>=7],["5","5 lessons read",ls>=5],[US()?"1″":"2cm","Waist down "+(US()?"1 inch":"2 cm"),waist>=2.5]].concat(S.profile.goal==="lose"?[["2%","Down 2% of body weight",w.length&&lost>=w[0].kg*.02]]:[]);
}

function tips(){
  const P=S.profile,T=calc(),L=[],A=T.age;
  const add=(t,b,tag)=>L.push({t,b,tag});
  if(T.stageAdd)add(P.stage==="bf"?"Fuel for breastfeeding":"Eating for pregnancy","Your target includes about "+T.stageAdd+" extra calories a day and no calorie cut. Keep moving if your doctor agrees, avoid lying flat on your back after the first trimester, and skip contact sports.","Health");
  if(P.limits.length)add("Your plan works around your "+P.limits.map(l=>LIMITS[l].toLowerCase()).join(" and "),"Moves that tend to aggravate them are swapped for gentler ones. Mild discomfort is fine; stop if you feel sharp pain, and see a physical therapist if it lasts.","Body");
  if(P.sitH>=6)add("Break up your sitting","You sit about "+P.sitH+" hours a day. Stand and move for 2 to 3 minutes every 30 to 60 minutes. The WHO says more movement helps offset long sitting.","Work");
  if(P.job==="desk")add("Set up your desk","Screen at eye level, feet flat, elbows at 90 degrees. If you have a standing desk, switch about every 30 to 60 minutes rather than standing all day.","Work");
  if(P.job==="stand"||P.job==="manual")add("Recover your legs and back","You're on your feet a lot, so easy days stay light. Supportive shoes, calf raises and back stretches help; lift with your legs.","Work");
  if(T.bmi>=30)add("Start low-impact","Walking, cycling and swimming are easier on your joints than running. Strength work makes daily movement easier as you go.","Body");
  if(T.waistRisk)add("Watch your waist","Your waist is above the usual health threshold ("+(P.sex==="f"?"35 in, 88 cm":"40 in, 102 cm")+"). Waist often drops before weight does, so measure it monthly.","Body");
  if(P.goal==="lose"&&!T.stageAdd)add("Lose slowly, keep it off","Your plan aims for about "+T.loseRate+" "+wU()+" a week, never more than 1% of your weight, and never below "+(P.sex==="m"?"1,500":"1,200")+" calories without a doctor's help.","Goal");
  if(P.goal==="strong")add("Add a little each week","When a session feels too easy, rate it that way and Steady adds a set or weight next time.","Goal");
  add("Protein at each meal","Your range is "+T.pLo+" to "+T.pHi+" g a day (1.2 to 1.6 g per kg, from the 2025 to 2030 Dietary Guidelines).","Food");
  add("Mostly whole foods","Aim for "+T.fiber+" g of fiber from beans, vegetables, fruit and whole grains, and keep highly processed foods and added sugar low.","Food");
  if(P.sex==="f")add("Strength protects your bones","Women lose bone faster with age, especially after menopause. Strength work plus enough calcium, vitamin D and iron matter.","Health");
  if(P.sex==="m")add("Know your numbers","Men tend to carry more belly fat and develop heart disease earlier. Get blood pressure and cholesterol checked at your yearly physical.","Health");
  if(A>=50)add("Protect your muscle","Muscle declines with age, so lean toward the top of your protein range and keep 2 or more strength days.","Age");
  if(A>=60)add("Train your balance","Do balance work 3 days a week to prevent falls. Your plan includes single-leg stands and heel-to-toe walks.","Age");
  if(A<18)add("Teens need more","Ages 5 to 17 need about 60 minutes of activity every day. Check any diet changes with a parent or doctor.","Age");
  add("Sleep "+T.sleep+" hours","Adults need 7 to 9 hours. Keep the same wake time each day, weekends included.","Rest");
  add("Drink about "+T.glasses+" glasses","About "+T.waterL+" L of water a day in total, most of it from drinks. More when it's hot or you sweat.","Food");
  return L;
}

