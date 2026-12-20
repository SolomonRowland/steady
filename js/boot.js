/* ---------- events ---------- */
if(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1))document.documentElement.classList.add("ios"); // see ".ios" in app.css
// If anything ever breaks, say so on screen instead of leaving a dead button.
addEventListener("error",e=>{trace("ERR "+(e.message||"")+" "+String(e.filename||"").split("/").pop()+":"+(e.lineno||""));if(/ResizeObserver|Script error/.test(e.message||""))return;try{toast("Something went wrong: "+(e.message||"unknown error"))}catch(_){}});
// iPhones can leave the page shifted after the keyboard closes, which moves buttons away from where they are drawn. Snap it back.
document.addEventListener("focusout",()=>setTimeout(()=>{const a=document.activeElement;if(!a||!/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))scrollTo(0,0)},80));
document.querySelector("nav").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.t===S.tab&&S.tab==="plan")S.planTab="plan";go(b.dataset.t)};
$("#gear").onclick=settingsSheet;$("#sclose").onclick=closeSheet;
$("#scrim").onclick=()=>{if(!sheet.lock)closeSheet()};
addEventListener("keydown",e=>{if(e.key==="Escape"){const g=$("#dlg");if(g&&g.classList.contains("on"))return g.classList.remove("on");closeSheet();$("#res").classList.remove("on")}});
$("#q").oninput=e=>doSearch(e.target.value);
$("#q").onfocus=e=>doSearch(e.target.value);
document.addEventListener("click",e=>{if(!e.target.closest("#res")&&!e.target.closest(".srch"))$("#res").classList.remove("on")});
$("#res").onclick=e=>{
  e.stopPropagation(); // results re-render on tap, so the outside-click handler must not see a detached target
  if(e.target.closest("[data-rx]")){$("#res").classList.remove("on");$("#q").value="";return $("#q").blur()}
  const t=e.target.closest("[data-try]");if(t){$("#q").value=t.dataset.try;return doSearch(t.dataset.try)}
  const b=e.target.closest("[data-hit]");if(!b)return;const it=searchHits[Number(b.dataset.hit)];
  $("#res").classList.remove("on");$("#q").value="";$("#q").blur();if(it)it.run()};
pane.addEventListener("click",e=>{
  if(sugClick(e))return;
  if(segClick(e))return;
  const fc=e.target.closest("[data-feel]");if(fc)return fc.setAttribute("aria-pressed",fc.getAttribute("aria-pressed")!=="true"); // part of the check-in; saved with its button
  const b=e.target.closest("[data-a]");if(!b||b.tagName==="INPUT")return;const a=b.dataset.a,v=b.dataset.v,d=day();
  const acts={
    tab:()=>go(v),ptab:()=>{S.planTab=v;render()},sub:()=>{S.sub=S.sub||{};S.sub[S.tab]=v;render();$("#main").scrollTop=0},
    dprev:()=>{VD=addDays(CUR(),-1);render()},dnext:()=>{const n=addDays(CUR(),1);VD=n<TODAY()?n:null;render()},dtoday:()=>{VD=null;render()},dpick:dateSheet,
    inc:()=>{const f=b.dataset.f,t=CUR()===TODAY()||b.closest(".tile,.ag,.mealr")?d:day(TODAY());const was=t[f]||0;t[f]=Math.max(0,was+Number(v));render();if(Number(v)>0)toast({steps:"+1,000 steps",water:"+1 glass",breaks:"+1 break",sit:"+1 hour sitting"}[f]||"Added",()=>{t[f]=was;render()})},
    num:()=>numSheet(b.dataset.f,b.dataset.l),body:bodySheet,go:()=>goSheet(),full:()=>{const u=undoPoint();d.full=true;render();toast("Full session is back",u)},
    checkin:morningSheet,
    skip:()=>{const u=undoPoint();d.skip=!d.skip;if(!d.skip)d.tags=(d.tags||[]).filter(x=>x!=="Feeling sick");render();toast(d.skip?"Skipped. This day won't count against your status.":"This day counts again",u)},
    mealno:()=>{S.mealNo.push(v);render()},
    addfood:()=>foodSheet(v),
    copyy:()=>{const u=undoPoint(),y=S.days[addDays(CUR(),-1)];y.foods.filter(x=>x.m===v).forEach(x=>d.foods.push(JSON.parse(JSON.stringify(x))));render();toast("Copied "+v.toLowerCase(),u)},
    amt:()=>amountDlg(Number(v)),
    rmfood:()=>{const x=d.foods[Number(v)];confirmDel("“"+esc(food(x).n)+"” from "+x.m.toLowerCase(),()=>{d.foods=d.foods.filter(y=>y!==x);render()})},
    quick:()=>{const u=undoPoint();d.foods.push({id:v,q:1,m:mealNow()});render();toast("Added to "+mealNow().toLowerCase(),u)},
    sleep:sleepSheet,jump:()=>{const el=document.getElementById(v),m=$("#main");if(el)m.scrollTop+=el.getBoundingClientRect().top-m.getBoundingClientRect().top-12},
    meal:()=>mealSheet(Number(v)),logmeal:()=>{const m=S.meals[Number(v)],u=undoPoint();logMeal(m,mealNow());render();toast("Added "+m.n+" to "+mealNow().toLowerCase(),u)},
    savemeal:()=>mealSheet(-1,{n:"",items:d.foods.filter(x=>x.m===v).map(x=>{const c=JSON.parse(JSON.stringify(x));delete c.m;return c})}),
    routine:()=>routineSheet(Number(v)),startrt:()=>goSheet(S.routines[Number(v)]),
    logact:()=>actSheet(),rmwork:()=>{const w=d.work[Number(v)];confirmDel("“"+esc(w.n)+"” from this day",()=>{d.work=d.work.filter(y=>y!==w);if(w.feel)d.done=false;render()})},
    library:libSheet,tips:tipsSheet,status:statusSheet,gop:()=>go("plan",v),
    walk:()=>{const w={n:"Brisk walk",min:Number(v),int:"mod",cat:"Cardio"};d.work.push(w);render();toast(v+"-minute walk added",()=>{d.work=d.work.filter(x=>x!==w);render()})},
    lesson:()=>lessonSheet(Number(v)),breathe:breatheSheet,recap:()=>copyRecap(),area:()=>areaSheet(v),stper:()=>{S.stPer=v;render()},
    edithab:habitsSheet,set:()=>openSetting(v),kb:()=>kbSheet(v),kbcat:()=>kbCat(v),kbsrc:kbLinks,help:()=>helpSheet(v),
    lab:()=>labSheet(v),review:reviewSheet,report:()=>reportSheet(v),undosug:()=>undoSug(v),
    pdis:()=>{day(TODAY()).pd.push(v);render()}
  };
  if(acts[a])acts[a]();
});
pane.addEventListener("change",e=>{const t=e.target;if(t.dataset.a==="hab"){day().hab[t.dataset.v]=t.checked;render()}});

/* ---------- bounce at the top and bottom of the scroll ---------- */
{
  const m=$("#main"),reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let y0=null,pull=0,wt0=null;const ptr=$("#ptr"),NEED=40; // pull this far at the top of a page, then let go, to check for a new version
  const set=px=>{pane.style.transform=px?`translateY(${px}px)`:""};
  const atTop=()=>m.scrollTop<=0,atBot=()=>m.scrollTop+m.clientHeight>=m.scrollHeight-1;
  m.addEventListener("touchstart",e=>{y0=e.touches[0].clientY;pull=0},{passive:true});
  m.addEventListener("touchmove",e=>{if(y0==null||reduce)return;const dy=e.touches[0].clientY-y0;
    if((dy>0&&atTop())||(dy<0&&atBot())){pull=Math.sign(dy)*Math.min(90,Math.abs(dy)*.35);pane.classList.add("pull");set(pull);
      if(dy>0){ptr.textContent=pull>=NEED?"Release to check for updates":"Pull down to check for updates";ptr.style.opacity=Math.min(1,pull/NEED)}}},{passive:true});
  m.addEventListener("touchend",()=>{y0=null;ptr.style.opacity=0;if(pull){const chk=pull>=NEED;pane.classList.remove("pull");set(0);pull=0;if(chk)checkUpdate()}});
  m.addEventListener("wheel",e=>{if(reduce)return;if((e.deltaY<0&&atTop())||(e.deltaY>0&&atBot())){
    if(wt0)return;pane.classList.add("pull");set(e.deltaY<0?28:-28);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{pane.classList.remove("pull");set(0)}));wt0=setTimeout(()=>wt0=null,500)}},{passive:true});
}

// iPhones ignore the "no zoom" page setting in the browser, so pinch gestures are also cancelled here.
["gesturestart","gesturechange","gestureend"].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener("touchmove",e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});

/* ---------- updates ----------
   Reads the newest page from the site and compares its version with this one. Nothing is sent anywhere. */
let checking=false;
async function checkUpdate(){
  if(checking)return;checking=true;toast("Checking for updates…");
  try{const r=await fetch("index.html?u="+Date.now(),{cache:"no-store"}),m=/app\.css\?v=([\d.]+)/.exec(await r.text());
    if(!r.ok||!m)throw 0;
    if(m[1]===VERSION)toast("You're up to date. Version "+VERSION+".");
    else{save();toast("Updating to version "+m[1]+"…");setTimeout(()=>location.replace(location.pathname+"?u="+Date.now()),900)}}
  catch(e){toast("Couldn't check for updates. Try again when you're online.")}
  checking=false;
}

/* ---------- boot ---------- */
// A first visit opens straight on Today with typical numbers; nothing is logged for you.
function start(data){
  S=data&&data.v===1&&data.profile&&!data.sample?norm(data):load()||defaultState();
  try{sessionStorage.removeItem("steady.ob")}catch(e){}
  render();
  setTimeout(maybeMorning,350);
  // If accounts failed to load, never leave the app covered.
  setTimeout(()=>{if(document.documentElement.classList.contains("gate")&&(typeof Cloud==="undefined"||!Cloud.on)){document.documentElement.classList.remove("gate");maybeMorning()}},2500);
}
// The app can stay open in the background overnight. When it comes back on a new day, refresh and offer the morning page.
let seenDay=TODAY();
document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible"||!S)return;if(TODAY()!==seenDay){seenDay=TODAY();VD=null;render();maybeMorning()}});
window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??null);

trace("booted "+VERSION+(S?" has-profile":" first-visit"));
