/* ---------- sheets ---------- */
let timers=[];
function sheet(title,html,mount,opt={}){timers.forEach(clearInterval);timers=[];$("#toast").classList.remove("on","act"); // a new page clears the last Undo so it never sits over a button
$("#sclose").onclick=closeSheet;$("#stitle").textContent=tc(title);$("#sbody").innerHTML=html;$("#sbody").scrollTop=0;$("#scrim").classList.add("on");$("#sheet").classList.add("on");$("#sheet").classList.toggle("full",!!opt.full);
  const bk=$("#sback");bk.hidden=!opt.back;bk.onclick=opt.back||null;$("#sclose").hidden=!!opt.lock||!!opt.back; // one way out per sheet: a back arrow on the left, or an X on the rightsheet.lock=!!opt.lock;
  $("#sbody").onclick=null;if(mount)mount($("#sbody"));titles($("#sbody"));setTimeout(()=>{const f=$("#sbody").querySelector("[autofocus]");if(f)f.focus()},50)}
function closeSheet(){KBNAV=false;if(typeof SETG!=="undefined")SETG=null;timers.forEach(clearInterval);timers=[];sheet.lock=false;$("#scrim").classList.remove("on");$("#sheet").classList.remove("on")}
// A short message at the bottom. Pass an undo function to add an Undo button for a few seconds.
function toast(t,undo){const e=$("#toast");e.textContent=t;e.classList.toggle("act",!!undo);
  if(undo){const b=document.createElement("button");b.textContent="Undo";b.onclick=()=>{e.classList.remove("on","act");undo()};e.appendChild(b)}
  e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("on","act"),undo?4500:2000)}
// Every record you log gets a quick Undo. Take an undo point before the change, then hand it to toast().
// Undo puts back only what changed since the point, so nothing else is touched.
function undoPoint(){const skip=["at","pat","tab","planTab","sub","stPer","lib","uid"],snap=JSON.stringify(Object.keys(S).filter(k=>!skip.includes(k)).map(k=>[k,S[k]]));
  return()=>{JSON.parse(snap).forEach(([k,v])=>{if(JSON.stringify(S[k])!==JSON.stringify(v))S[k]=v});save();render();toast("Undone")}}
// Every sheet that changes something ends with the same Save bar, pinned to the bottom.
const foot=(label,form)=>`<div class="sfoot"><button class="btn pri" ${form?`form="${form}"`:'type="button" data-x="save"'}>${label}</button></div>`;
// Every delete asks first, in a small box in the middle of the screen: Cancel on the left, Delete on the right.
function confirmDel(what,yes,title="Delete this?"){
  let d=$("#dlg");if(!d){d=document.createElement("div");d.id="dlg";document.body.appendChild(d)}
  d.innerHTML=`<div class="dbox" role="alertdialog" aria-modal="true" aria-labelledby="dlt"><div class="ico p">${svgI.trash}</div><h3 id="dlt">${tc(title)}</h3><p>Please confirm you want to delete ${what}. This can't be undone.</p><div class="dbtn"><button class="btn" data-d="no">Cancel</button><button class="btn del" data-d="yes">Delete</button></div></div>`;
  d.classList.add("on");
  d.onclick=e=>{const b=e.target.closest("[data-d]");if(!b&&e.target!==d)return;d.classList.remove("on");if(b&&b.dataset.d==="yes")yes()};
}
// Amounts. Foods served as a count (2 large eggs, 2 slices) change one at a time; everything else by half a serving.
const foodCount=f=>{const m=/^(\d+) (?!oz\b|cups?\b|tbsp\b|g\b)(.+)$/.exec(f.s||"");return m&&+m[1]>1?[+m[1],m[2]]:null};
const halves=q=>{const w=Math.floor(q+1e-9),h=q-w;return(w||(h>.01?"":"0"))+(Math.abs(h-.5)<.01?"½":h>.01?String(r1(h)).slice(1):"")};
const amtTxt=(q,f)=>{const c=foodCount(f);return c?r1(q*c[0])+" "+c[1]:(q!==1?halves(q)+" × ":"")+f.s};
// Tap a logged food: a small box with − and + to change how much you had.
function amountDlg(i){
  const x=day().foods[i];if(!x)return;const f=food(x),c=foodCount(f),st=c?1/c[0]:.5;let q=x.q;
  let d=$("#dlg");if(!d){d=document.createElement("div");d.id="dlg";document.body.appendChild(d)}
  d.innerHTML=`<div class="dbox" role="dialog" aria-modal="true" aria-labelledby="dlt"><h3 id="dlt">${esc(f.n)}</h3><p>${esc(x.m)}</p><div class="stepper"><button class="btn" type="button" data-s="-1" aria-label="Less">−</button><output id="amtv" aria-live="polite"></output><button class="btn" type="button" data-s="1" aria-label="More">+</button></div><p id="amtk"></p><div class="dbtn"><button class="btn" data-d="no">Cancel</button><button class="btn pri" data-d="yes">Save</button></div></div>`;
  const upd=()=>{d.querySelector("#amtv").textContent=amtTxt(q,f);d.querySelector("#amtk").textContent=r0(f.k*q)+" cal · "+r0(f.p*q)+" g protein";d.querySelector("[data-s='-1']").disabled=q<=st+1e-9};
  upd();d.classList.add("on");
  d.onclick=e=>{const s=e.target.closest("[data-s]");if(s){q=Math.min(20,Math.max(st,Math.round((q+st*Number(s.dataset.s))/st)*st));q=Math.round(q*1e4)/1e4;return upd()}
    const b=e.target.closest("[data-d]");if(!b&&e.target!==d)return;d.classList.remove("on");
    if(b&&b.dataset.d==="yes"&&q!==x.q){const u=undoPoint();x.q=q;render();toast("Updated to "+amtTxt(q,f),u)}};
}
const seg=(id,opts,val)=>`<div class="seg" id="${id}" role="group">${opts.map(([v,l])=>`<button type="button" data-seg="${v}" aria-pressed="${String(v)===String(val)}">${l}</button>`).join("")}</div>`;
// Dates are typed into one plain box as MM/DD/YYYY; the slashes fill in as you type.
// (The phone's own date picker is avoided: on iPhones it misbehaved on the first question page.)
const mdy=k=>k?k.slice(5,7)+"/"+k.slice(8,10)+"/"+k.slice(0,4):"";
function dobField(id,val,label="Date of birth"){return`<input class="in" id="${id}" data-date inputmode="numeric" autocomplete="off" maxlength="10" placeholder="MM/DD/YYYY" aria-label="${label}, month, day, year" value="${mdy(val)}"><p class="note" style="margin-top:4px">MM/DD/YYYY</p>`}
document.addEventListener("input",e=>{const t=e.target;if(!t.matches||!t.matches("[data-date]"))return;const d=t.value.replace(/\D/g,"").slice(0,8);
  t.value=d.slice(0,2)+(d.length>2?"/":"")+d.slice(2,4)+(d.length>4?"/":"")+d.slice(4)});
// Returns "YYYY-MM-DD", "" when the box is empty, or null when it isn't a full, real date.
function dobVal(root,id){const v=root.querySelector("#"+id).value.trim();if(!v)return"";const x=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);if(!x)return null;
  const m=+x[1],d=+x[2],y=+x[3],t=new Date(y,m-1,d);if(m<1||m>12||t.getMonth()!==m-1||t.getDate()!==d)return null;return x[3]+"-"+x[1]+"-"+x[2]}
const pastDate=(root,id)=>{const v=dobVal(root,id);return v&&v<=TODAY()?v:TODAY()}; // a date box that falls back to today
const segVal=(root,id)=>root.querySelector(`#${id} [aria-pressed=true]`)?.dataset.seg;
const segClick=e=>{const s=e.target.closest("[data-seg]");if(s)s.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===s));return s};

function numSheet(f,l){
  const d=day(),step=f==="steps"?1:.5;
  sheet(l,`<form id="numf"><label class="f" for="numv">${esc(l)}</label><input class="in" id="numv" type="number" inputmode="decimal" min="0" step="${step}" value="${d[f]||""}" autofocus></form>${f==="sit"?'<p class="note">Include driving, desk time and screen time.</p>':""}${foot("Save","numf")}`,b=>{
    b.querySelector("#numf").onsubmit=e=>{e.preventDefault();const u=undoPoint();d[f]=Math.max(0,Number(b.querySelector("#numv").value)||0);closeSheet();render();toast("Saved",u)}});
}
function dateSheet(){
  sheet("Go to a day",`<form id="df"><label class="f">Pick a day to view or fill in</label>${dobField("dd",CUR(),"Day to view")}<button class="btn pri full" style="margin-top:14px">Go</button></form><p class="note">You can log or fix food, activity, sleep and more for any earlier day.</p>`,b=>{
    b.querySelector("#df").onsubmit=e=>{e.preventDefault();const v=dobVal(b,"dd");VD=v&&v<TODAY()?v:null;closeSheet();render();$("#main").scrollTop=0}});
}
function recents(){const seen=new Set(),out=[];for(let i=0;i<10&&out.length<6;i++){const d=S.days[addDays(TODAY(),-i)];if(!d)continue;[...d.foods].reverse().forEach(x=>{if(x.id&&!seen.has(x.id)&&out.length<6){seen.add(x.id);out.push(FOODS.find(f=>f.id===x.id))}})}return out.filter(Boolean)}
// Open Food Facts: a free, open food database. Only used when you tap "Search online".
async function searchOnline(q){
  const r=await fetch("https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=12&fields=product_name,brands,serving_size,nutriments&search_terms="+encodeURIComponent(q));
  if(!r.ok)throw new Error("search failed");
  const j=await r.json();
  return(j.products||[]).map(p=>{const n=p.nutriments||{},sv=n["energy-kcal_serving"]>0,g=k=>Number(n[k+(sv?"_serving":"_100g")])||0;
    return{n:[p.product_name,p.brands&&p.brands.split(",")[0]].filter(Boolean).join(", ").slice(0,70),s:sv&&p.serving_size?String(p.serving_size).slice(0,30):"100 g",k:r0(g("energy-kcal")),p:r1(g("proteins")),c:r1(g("carbohydrates")),f:r1(g("fat")),fb:r1(g("fiber")),w:false}}).filter(f=>f.n&&f.k>0);
}
const FOOD_ALIAS={toast:"bread",oj:"orange juice",yoghurt:"yogurt",fries:"french fries",pop:"soda",coke:"soda",cola:"soda",burger:"cheeseburger",steak:"sirloin"};
// The food picker opens full screen so the search box and the best matches stay at the top, above the keyboard.
// Normally it logs to a meal slot. With `pick` it hands the chosen food back instead (used when building a saved meal).
const SLOTS=["Breakfast","Lunch","Dinner","Snacks"];
function foodSheet(meal,q0="",pick,back){
  if(!pick&&!SLOTS.includes(meal))meal=mealNow();
  let online=[];
  const sub=f=>`${esc(f.s)} · ${f.k} cal · ${f.p} g protein${f.w?" · whole food":""}`;
  const row=f=>`<button class="rowb" data-pick="${f.id}"><div class="grow">${esc(f.n)}<small class="mut" style="display:block;font-size:14px">${sub(f)}</small></div><span class="pill">Add</span></button>`;
  const mine=(f,i)=>`<div class="rowb" style="cursor:pointer" data-mine="${i}"><div class="grow">${esc(f.n)}<small class="mut" style="display:block;font-size:14px">${sub(f)}</small></div><button class="x del" data-rmmine="${i}" aria-label="Delete ${esc(f.n)} from my foods">${svgI.trash}</button><span class="pill">Add</span></div>`;
  const mrow=(m,i)=>`<button class="rowb" data-meal="${i}"><div class="ico">${svgI.plate}</div><div class="grow">${esc(m.n)}<small class="mut" style="display:block;font-size:14px">${mealSub(m)}</small></div><span class="pill">Add all</span></button>`;
  const hd=t=>`<h4 class="mut" style="margin:14px 0 0;font-size:13px">${tc(t)}</h4>`;
  // Best matches first: names that start with what you typed, then words that start with it, then anything containing it.
  const rank=(n,q)=>{n=n.toLowerCase();return n.startsWith(q)?0:n.split(/[\s,()-]+/).some(w=>w.startsWith(q))?1:n.includes(q)?2:3};
  const rows=qs=>{const q=qs.trim().toLowerCase();
    const ms=pick?[]:S.meals.map((m,i)=>[m,i]).filter(([m])=>!q||m.n.toLowerCase().includes(q)||m.items.some(x=>food(x).n.toLowerCase().includes(q)));
    const my=S.myFoods.map((f,i)=>[f,i]).filter(([f])=>!q||f.n.toLowerCase().includes(q));
    const top=(ms.length?hd("My meals")+ms.map(([m,i])=>mrow(m,i)).join(""):"")+(my.length?hd("My foods")+my.map(([f,i])=>mine(f,i)).join(""):"");
    if(!q){const r=recents();return top+(r.length?hd("Recent")+r.map(row).join(""):"")+hd("All foods")+FOODS.map(row).join("")}
    const q2=FOOD_ALIAS[q]||q; // everyday words for foods the list names differently
    const l=FOODS.filter(f=>f.n.toLowerCase().includes(q)||f.n.toLowerCase().includes(q2)||f.g.toLowerCase().startsWith(q)).sort((a,b)=>Math.min(rank(a.n,q),rank(a.n,q2))-Math.min(rank(b.n,q),rank(b.n,q2)));
    return(l.length?hd("Best matches")+l.map(row).join(""):"")+top+(l.length||my.length||ms.length?"":'<p class="empty">Not in the built-in list.</p>')+
      (online.length?hd("Online results")+online.map((f,i)=>`<button class="rowb" data-on="${i}"><div class="grow">${esc(f.n)}<small class="mut" style="display:block;font-size:14px">${sub(f)}</small></div><span class="pill">Add</span></button>`).join("")+`<p class="note">From Open Food Facts, a free community database. Check the numbers against the label.</p>`
      :q.length>=3?`<button class="btn full" style="margin-top:10px" data-x="online">Search online for “${esc(qs.trim())}”</button>`:"")};
  // Logging to the day: a meal switch at the top, so any meal can be added at any time.
  const pickMeal=pick?"":seg("fmeal",SLOTS.map(m=>[m,m]),meal).replace('role="group"','role="group" aria-label="Add to which meal" style="margin-top:0"');
  sheet(pick?"Add to "+meal.toLowerCase():"Add food",`${pickMeal}<input class="in" id="fq" type="search" placeholder="Search foods${pick?"":" and saved meals"}" value="${esc(q0)}" aria-label="Search foods" style="margin-top:${pick?0:12}px"><div class="srv"><span class="mut">Servings</span>${seg("fqty",[[.5,"½"],[1,"1"],[1.5,"1½"],[2,"2"],[3,"3"]],1)}</div><div id="fl">${rows(q0)}</div>
  <details class="how" style="margin-top:14px"><summary>Add your own food</summary><form id="cf"><label class="f" for="cn">Name</label><input class="in" id="cn" required><div class="two"><div><label class="f" for="ck">Calories</label><input class="in" id="ck" type="number" inputmode="numeric" required></div><div><label class="f" for="cp">Protein (g)</label><input class="in" id="cp" type="number" inputmode="decimal"></div><div><label class="f" for="cc">Carbs (g)</label><input class="in" id="cc" type="number" inputmode="decimal"></div><div><label class="f" for="cfat">Fat (g)</label><input class="in" id="cfat" type="number" inputmode="decimal"></div><div><label class="f" for="cfb">Fiber (g)</label><input class="in" id="cfb" type="number" inputmode="decimal"></div></div><label class="chk" style="border:0"><input type="checkbox" id="cw"><span style="text-decoration:none;color:var(--ink)">It's a whole or minimally processed food</span></label><button class="btn pri full" style="margin-top:8px">Save to my foods and add</button></form></details>${pick?"":`<div class="sfoot"><button class="btn pri" type="button" data-x="done">Done</button></div>`}`,b=>{
    const fl=b.querySelector("#fl"),qty=()=>Number(segVal(b,"fqty")||1),fq=b.querySelector("#fq");
    let added=0;const more=n=>{added+=n;render();const dn=b.querySelector("[data-x=done]");if(dn)dn.textContent="Done · "+added+" added";fq.value="";online=[];fl.innerHTML=rows("");const cf=b.querySelector("#cf");if(cf){cf.reset();cf.closest("details").open=false}b.scrollTop=0;b.querySelectorAll("#fqty button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.seg==="1"))};
    // The list stays open so a whole meal can be added in one visit; Done closes it.
    const put=x=>{if(pick)return pick(x);const it=Object.assign(x,{m:meal});day().foods.push(it);more(1);toast("Added to "+meal.toLowerCase(),()=>{const d=day();d.foods=d.foods.filter(y=>y!==it);more(-1)})};
    const addCustom=(f,keep)=>{if(keep&&!S.myFoods.some(x=>x.n===f.n))S.myFoods.unshift(f);put({q:qty(),custom:f})};
    fq.oninput=e=>{online=[];fl.innerHTML=rows(e.target.value);b.scrollTop=0};
    b.onclick=async e=>{const sg=segClick(e);if(sg){if(sg.closest("#fmeal"))meal=sg.dataset.seg;return}
      if(e.target.closest("[data-x=done]"))return closeSheet();
      const rm=e.target.closest("[data-rmmine]");if(rm){const f=S.myFoods[Number(rm.dataset.rmmine)];return confirmDel("“"+esc(f.n)+"” from your saved foods",()=>{S.myFoods=S.myFoods.filter(x=>x!==f);save();fl.innerHTML=rows(fq.value)})}
      const ml=e.target.closest("[data-meal]");if(ml){const m=S.meals[Number(ml.dataset.meal)],u=undoPoint();logMeal(m,meal);more(m.items.length);return toast("Added "+m.n+" to "+meal.toLowerCase(),()=>{u();more(-m.items.length)})}
      const p=e.target.closest("[data-pick]");if(p)return put({id:p.dataset.pick,q:qty()});
      const m=e.target.closest("[data-mine]");if(m)return addCustom(S.myFoods[Number(m.dataset.mine)]);
      const o=e.target.closest("[data-on]");if(o)return addCustom(online[Number(o.dataset.on)],true);
      const x=e.target.closest("[data-x=online]");if(x){x.disabled=true;x.textContent="Searching…";
        try{online=await searchOnline(fq.value.trim());if(online.length)return fl.innerHTML=rows(fq.value);x.textContent="Nothing found online. Add it as your own food below."}
        catch(err){x.disabled=false;x.textContent="Couldn't reach the online database. Tap to try again, or add your own food below."}}};
    b.querySelector("#cf").onsubmit=e=>{e.preventDefault();const g=id=>Number(b.querySelector(id).value)||0;addCustom({n:b.querySelector("#cn").value.trim()||"My food",s:"1 serving",k:g("#ck"),p:g("#cp"),c:g("#cc"),f:g("#cfat"),fb:g("#cfb"),w:b.querySelector("#cw").checked},true)};
  },{full:true,back});
}
function actSheet(pre){
  const names=["Strength session",...EX.filter(e=>e.cat!=="Strength").map(e=>e.n),"Sports","Yard or house work","Other"];
  sheet("Log activity",`<form id="af"><label class="f" for="an">Activity</label><select class="in" id="an">${names.map(n=>`<option ${n===pre?"selected":""}>${esc(n)}</option>`).join("")}</select><label class="f" for="am">Minutes</label><input class="in" id="am" type="number" inputmode="numeric" min="1" value="30"><label class="f">Effort</label>${seg("ai",[["light","Light"],["mod","Moderate"],["vig","Vigorous"]],"mod")}<p class="note">Moderate: you can talk but not sing. Vigorous: you can only say a few words.</p></form>${foot("Save","af")}`,b=>{
    b.onclick=segClick;
    b.querySelector("#af").onsubmit=e=>{e.preventDefault();const u=undoPoint(),n=b.querySelector("#an").value,ex=EX.find(x=>x.n===n);day().work.push({n,min:Math.max(1,Number(b.querySelector("#am").value)||0),int:segVal(b,"ai")||"mod",cat:n==="Strength session"?"Strength":ex?ex.cat:"Cardio"});closeSheet();render();toast("Activity logged",u)};
  });
}
function exSheet(id,back){
  const e=EX.find(x=>x.id===id);if(!e)return;const av=S.profile.limits.filter(l=>(AVOID[l]||[]).includes(e.n));
  sheet(e.n,`<p><span class="pill">${e.cat}</span> <span class="pill g">${["","Beginner","Intermediate","Advanced"][e.lv]}</span> <span class="pill g">${e.imp==="low"?"Low impact":"Higher impact"}</span></p>${av.length?`<p class="banner" style="margin:12px 0 0">Can bother ${av.map(l=>LIMITS[l].toLowerCase()).join(" and ")}. Try ${esc(SWAP[e.n]||e.ez)} instead.</p>`:""}<h3 style="margin-top:14px">How to do it</h3><p style="margin-top:4px">${esc(e.how)}</p><div class="kv" style="margin-top:14px"><div><span>Easier</span><p style="font-weight:600">${esc(e.ez)}</p></div><div><span>Harder</span><p style="font-weight:600">${esc(e.hd)}</p></div></div><p class="note">Works: ${esc(e.mus)}. Equipment: ${e.eq==="none"?"none":e.eq==="db"?"dumbbells or bands":"gym or pool"}. Stop if you feel sharp pain.</p><button class="btn pri full" style="margin-top:14px" data-x="log">Log it</button>`,b=>{
    b.querySelector("[data-x=log]").onclick=()=>actSheet(e.cat==="Strength"?"Strength session":e.n)},back?{back}:{});
}
// Hevy/Strong-style guided session with set ticks and a rest timer, then Fitbod-style feedback
function goSheet(rt){
  const ses=rt&&rt.items?routineSession(rt):todaySession(),t0=Date.now(),past=CUR()!==TODAY();
  const nSets=dose=>{const m=/^(\d)/.exec(dose);return /sets|holds|walks|passes/.test(dose)&&m?Number(m[1]):1};
  sheet(ses.t,`<div class="timer"><b id="tm">1:00</b><button class="btn sm" data-r="60">Rest 60s</button><button class="btn sm" data-r="90">90s</button><span class="mut" style="font-size:13px;margin-left:auto" id="el">0 min</span></div>
  ${ses.items.map(([n,dose],i)=>{const e=EX.find(x=>x.n===n);return`<div class="wx"><div style="display:flex;gap:8px;align-items:baseline"><b class="grow">${esc(n)}</b>${e?`<button class="btn sm" data-ex="${e.id}" aria-expanded="false">How</button>`:""}</div><p class="mut" style="font-size:14px">${esc(dose)}</p>${e?`<p class="howx" hidden>${esc(e.how)} <span class="mut">Easier: ${esc(e.ez)}.</span></p>`:""}<div class="sets">${Array.from({length:nSets(dose)},(_,j)=>`<button data-set aria-pressed="false" aria-label="${esc(n)} set ${j+1}">${j+1}</button>`).join("")}</div></div>`}).join("")}
  <h3 style="margin-top:16px">How did it feel?</h3>${seg("feel",[["easy","Too easy"],["right","Just right"],["hard","Too hard"]],"right")}
  <div class="sfoot"><button class="btn pri" data-x="finish">Finish and save</button></div>`,b=>{
    let left=0;const tm=b.querySelector("#tm"),el=b.querySelector("#el");
    timers.push(setInterval(()=>{el.textContent=Math.floor((Date.now()-t0)/60000)+" min";if(left>0){left--;tm.textContent=`${Math.floor(left/60)}:${pad(left%60)}`;if(!left)toast("Rest done. Next set.")}},1000));
    b.onclick=e=>{if(segClick(e))return;const r=e.target.closest("[data-r]");if(r){left=Number(r.dataset.r);tm.textContent=`${Math.floor(left/60)}:${pad(left%60)}`;return}
      const st=e.target.closest("[data-set]");if(st){const on=st.getAttribute("aria-pressed")!=="true";st.setAttribute("aria-pressed",on);if(on)left=60;return}
      const x=e.target.closest("[data-ex]");if(x){const h=x.closest(".wx").querySelector(".howx");h.hidden=!h.hidden;x.setAttribute("aria-expanded",!h.hidden);return}
      if(e.target.closest("[data-x=finish]")){const u=undoPoint(),f=segVal(b,"feel"),mins=past?ses.min:Math.max(ses.min,Math.round((Date.now()-t0)/60000)),d=day(),P=S.profile;
        if(!ses.custom)d.done=true;d.work.push({n:ses.t,min:Math.min(mins,ses.min*2),int:"mod",cat:ses.kind==="str"?"Strength":"Cardio",feel:{easy:"too easy",right:"just right",hard:"too hard"}[f]});
        if(ses.kind==="str"&&!ses.custom){if(f==="easy")P.adj=Math.min(P.adj+1,4-P.level);if(f==="hard")P.adj=Math.max(P.adj-1,1-P.level)}
        closeSheet();render();toast(ses.custom?"Nice work. Logged.":f==="easy"&&ses.kind==="str"?"Logged. Next strength session steps up a little.":f==="hard"&&ses.kind==="str"?"Logged. Next session eases off a little.":"Nice work. Logged.",u)}};
  });
}
function breatheSheet(){
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  sheet("One-minute calm",`<div class="breath" id="br"></div><p style="text-align:center;font-size:22px;font-weight:700" id="bt">Get comfortable</p><p class="mut" style="text-align:center" id="bc">6 slow breaths</p>`,b=>{
    const br=b.querySelector("#br"),bt=b.querySelector("#bt"),bc=b.querySelector("#bc");let n=0,ph=0,tk=0;
    const step=()=>{if(n>=6){bt.textContent="Done. Notice how you feel.";bc.textContent="";br.className="breath";day().hab[5]=day().hab[5];return}
      if(ph===0){br.className="breath in";bt.textContent="Breathe in";ph=1;tk=4}else{br.className="breath out";bt.textContent="Breathe out";ph=0;tk=6;n++;bc.textContent=(6-n)+" to go"}};
    let s=1;timers.push(setInterval(()=>{if(--s<=0){step();s=tk}},1000));if(reduce)br.style.transition="none";
  });
}
function lessonSheet(i){const L=LESSONS[i];sheet("Today's lesson",`<h2 style="margin-top:0">${esc(L[0])}</h2><p style="font-size:17px">${esc(L[1])}</p><button class="btn pri full" style="margin-top:18px" data-x="ok">Got it</button>`,b=>{b.querySelector("[data-x=ok]").onclick=()=>{day().lesson=true;closeSheet();render()}})}
function areaSheet(id){
  const a=AREAS.find(x=>x.id===id);if(!a)return;const on=S.profile.focus.includes(a.id);
  const ex=(a.try||[]).map(n=>EX.find(e=>e.n===n)).filter(Boolean);
  sheet(a.n,`<div class="art"><p class="tag" style="font-size:22px">${esc(a.sum)}</p>${areaYou(a.id)?`<div class="you" style="margin:0 0 4px"><b>For you</b><p>${esc(areaYou(a.id))}</p></div>`:""}<h3>Why it matters</h3><p>${esc(a.why)}</p>
  ${ex.length?`<h3>Try these</h3><div class="card" style="padding:0 14px;margin-top:8px">${ex.map(e=>`<button class="rowb" data-ex="${e.id}"><div class="grow">${tc(esc(e.n))}<small class="mut" style="display:block;font-size:14px">${esc(e.how)}</small></div>${svgI.chev}</button>`).join("")}</div>`:""}
  ${a.tips?`<h3>What helps</h3><ul>${a.tips.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}
  <div class="myth">${esc(a.myth)}</div>
  ${a.add||a.habit?`<button class="btn ${on?"":"pri"} full" style="margin-top:18px" data-x="focus">${on?"Remove from my plan":"Add to my plan"}</button><p class="note">${a.add?"Adds "+esc(a.add[0].toLowerCase())+", "+esc(a.add[1])+", to each day. About 2 minutes.":""}${a.habit?" Adds a daily habit: "+esc(a.habit.toLowerCase())+".":""}</p>`:`<p class="note">Already covered by your plan and daily numbers.</p>`}</div>`,b=>{
    b.onclick=e=>{const x=e.target.closest("[data-ex]");if(x)return exSheet(x.dataset.ex);
      if(e.target.closest("[data-x=focus]")){const P=S.profile;P.focus=on?P.focus.filter(f=>f!==a.id):[...P.focus,a.id];render();areaSheet(a.id);toast(on?"Removed from your plan":"Added to your plan")}}});
}
function aboutSheet(){
  sheet("About Steady",`<div class="art"><div style="width:72px;height:72px;border-radius:18px;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,.12);margin-bottom:12px"><svg style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150"><rect width="150" height="150" fill="#fff"/><path d="M31.699 50.000 A50 50 0 1 1 58.557 122.219" fill="none" stroke="#E5484D" stroke-width="10" stroke-linecap="round"/><path d="M92.500 44.689 A35 35 0 1 1 41.947 63.490" fill="none" stroke="#1E9E62" stroke-width="10" stroke-linecap="round"/><path d="M92.321 85.000 A20 20 0 1 1 81.577 56.112" fill="none" stroke="#3E63DD" stroke-width="10" stroke-linecap="round"/></svg></div><p class="tag">${TAGLINE}</p>
  <p>Most fitness apps ask how fast you want to lose weight or build muscle. Steady asks a different question: what can you keep doing for the rest of your life?</p>
  <p style="margin-top:10px">Another app might get you there faster. Steady is built so you stay there. It helps you build habits that last, at a level that challenges you but fits your life.</p>
  <h3>Life has seasons</h3><p>You'll have seasons when everything clicks and seasons when work, family or health get in the way. That's normal, not failure. What matters is coming back, and the long run of steady days in between. That's why Steady rewards consistency, not perfection, and why nothing ever resets to zero.</p>
  <h3>For every body</h3><p>Any age, size, gender or starting point. Do as little or as much as you want: the basics are enough, and the head-to-toe guide is there when you're curious about more.</p>
  <h3>Our promises</h3><ul class="ticks"><li>Free, with no ads and no premium tier.</li><li>No shame. No food is bad, and a missed day is just a missed day.</li><li>Targets from public health guidance, never crash diets.</li><li>Your data is yours. It stays on your device unless you choose to make an account.</li><li>Works fully with or without a watch.</li></ul></div>`,null,{back:settingsSheet});
}
function devicesSheet(){
  sheet("Watches and devices",`<p>Optional. Steady works fully without a watch. Connecting one will fill in your steps, sleep, heart rate and workouts for you.</p><div class="card" style="padding:0 14px;margin-top:12px">${["Fitbit and Google","Apple Health and Apple Watch","Garmin","Oura","Whoop","Withings scales"].map(n=>`<div class="row"><div class="ico b">${svgI.heart}</div><div class="grow">${n}</div><span class="pill g">Coming later</span></div>`).join("")}</div><p class="note">Connections need more work on our side and are planned for a later version. Until then, type in the numbers from your watch; it takes a few seconds.</p>`,null,{back:settingsSheet});
}
function remindersSheet(){
  const N=S.profile.nudge,U=S.profile.push,rows=[["live","Pointers on Today","Small, timely notes about water, sitting, protein and sleep"],["report","Weekly report","A card on Today each Monday"],["review","Monthly check-in","A card about every 30 days to refresh your weight, measurements and plan"],["weigh","Weigh-in reminder","A note when it's been 10 days"]];
  const cloud=typeof Cloud!=="undefined"&&Cloud.on,hr=h=>(h%12||12)+(h<12?" AM":" PM");
  const pick=(id,v,from,to)=>`<select class="in hsel" id="${id}" aria-label="Time">${Array.from({length:to-from+1},(_,i)=>from+i).map(h=>`<option value="${h}" ${h===+v?"selected":""}>${hr(h)}</option>`).join("")}</select>`;
  const prow=(k,n,t,sel)=>`<div class="row prow"><div class="grow">${tc(n)}<small>${t}</small><div class="hsels">${sel}</div></div><input type="checkbox" class="sw" data-p="${k}" ${U[k]?"checked":""} aria-label="${n}"></div>`;
  const phone=!cloud?"":`<h3 style="margin-top:20px">On your phone</h3><div id="pbox"><p class="mut" style="font-size:15px">Checking…</p></div>`;
  sheet("Reminders",`<p>Gentle, few and fully in your control. Steady never nags.</p><h3 style="margin-top:16px">Inside the app</h3><div class="card" style="padding:0 14px;margin-top:8px">${rows.map(([k,n,t])=>`<label class="row" style="cursor:pointer"><div class="grow">${tc(n)}<small>${t}</small></div><input type="checkbox" class="sw" data-n="${k}" ${N[k]?"checked":""} aria-label="${n}"></label>`).join("")}</div>${phone}${foot("Save")}`,b=>{
    const box=b.querySelector("#pbox");let st="off";
    const draw=async()=>{
      if(!box)return;
      if(!Cloud.user){box.innerHTML=`<p class="note" style="margin-top:8px">Phone notifications need an account, so Steady knows where to send them. Sign in under Settings, Account.</p>`;return}
      st=await Cloud.pushState();if(!box.isConnected)return;
      if(st==="unsupported"){box.innerHTML=`<p class="note" style="margin-top:8px">${/iPhone|iPad|iPod/.test(navigator.userAgent)&&!navigator.standalone?"On an iPhone, notifications only work when Steady is opened from its Home Screen icon. In Safari, tap Share, then Add to Home Screen, then open Steady from the new icon and come back here.":"This browser can't show notifications from Steady."}</p>`;return}
      box.innerHTML=`<div class="card" style="padding:0 14px;margin-top:8px"><div class="row"><div class="grow">${tc("Notifications on this device")}<small id="pst">${st==="on"?"On":st==="blocked"?"Blocked in this device's settings":"Off"}</small></div>${st==="blocked"?"":`<button class="btn sm ${st==="on"?"":"pri"}" type="button" data-x="ptog">${st==="on"?"Turn off":"Turn on"}</button>`}</div>
      ${prow("morning","Morning check-in","Skipped on days you've already opened Steady",pick("p_mh",U.mh,4,11))}
      ${prow("move","Stand-up nudges","About every two hours on weekdays, between",pick("p_from",U.from,5,14)+`<span class="mut">and</span>`+pick("p_to",U.to,12,22))}
      ${prow("wind","Wind-down","A nudge to start slowing down for sleep",pick("p_wh",U.wh,18,23))}</div>
      ${st==="blocked"?`<p class="note">To allow them, open your device's Settings, find Steady under Notifications, and turn on Allow Notifications.</p>`:st==="on"?`<button class="btn full" type="button" style="margin-top:12px" data-x="ptest">Send me a test</button>`:`<p class="note">Turn notifications on for this device, then choose which ones you want. Each device is switched on separately.</p>`}`;
      titles(box);
    };
    const keep=()=>{if(!box||!box.querySelector("[data-p]"))return;box.querySelectorAll("[data-p]").forEach(c=>U[c.dataset.p]=c.checked);U.mh=+box.querySelector("#p_mh").value;U.from=+box.querySelector("#p_from").value;U.to=Math.max(+box.querySelector("#p_to").value,U.from+2);U.wh=+box.querySelector("#p_wh").value;try{U.tz=Intl.DateTimeFormat().resolvedOptions().timeZone||U.tz}catch(e){}};
    draw();
    b.onclick=async e=>{
      const x=e.target.closest("[data-x]");if(!x)return;const a=x.dataset.x;
      if(a==="save"){b.querySelectorAll("[data-n]").forEach(c=>N[c.dataset.n]=c.checked);keep();save();render();settingsSheet();toast("Saved")}
      else if(a==="ptog"){x.disabled=true;keep();try{if(st==="on"){await Cloud.pushOff();toast("Notifications are off on this device")}else{await Cloud.pushOn();save();Cloud.push(true);toast("Notifications are on")}}catch(err){toast(Cloud.msg(err))}draw()}
      else if(a==="ptest"){x.disabled=true;keep();save();try{await Cloud.push(true);const r=await Cloud.pushTest();toast(r.sent?"Sent. It should arrive in a few seconds.":"Nothing was sent. Turn notifications off and on again, then retry.")}catch(err){toast("The test couldn't be sent. "+Cloud.msg(err))}x.disabled=false}
    }},{back:settingsSheet});
}

function habitsSheet(bk,off){if(typeof bk!=="function")bk=null;
  const P=S.profile;off=Array.isArray(off)?off:P.habOff.slice(); // switches are a draft until Save
  sheet("Daily habits",`<p class="mut" style="font-size:15px">Keep the list short. Three or four habits you actually do beat ten you don't.</p>
  <div class="card" style="padding:0 14px;margin-top:10px">${HABITS0.map((h,i)=>`<label class="row" style="cursor:pointer"><div class="grow">${esc(h)}</div><input type="checkbox" class="sw" data-h="${i}" ${off.includes(String(i))?"":"checked"} aria-label="${esc(h)}"></label>`).join("")}
  ${P.habits.map((h,i)=>`<div class="row"><div class="grow">${esc(h)}<small>Added by you</small></div><button class="x del" data-rm="${i}" aria-label="Delete ${esc(h)}">${svgI.trash}</button></div>`).join("")}</div>
  <form id="hf" style="display:flex;gap:8px;margin-top:12px"><input class="in" id="hn" style="margin:0" placeholder="Add your own habit" maxlength="60" aria-label="New habit"><button class="btn">Add</button></form>
  <p class="note">Habits from focus areas are managed under Focus areas.</p>${foot("Save")}`,b=>{
    b.onchange=e=>{const i=e.target.dataset.h;if(i==null)return;off=off.filter(x=>x!==i);if(!e.target.checked)off.push(i)};
    b.onclick=e=>{const r=e.target.closest("[data-rm]");
      if(r){const h=P.habits[Number(r.dataset.rm)];return confirmDel("the habit “"+esc(h)+"”",()=>{P.habits=P.habits.filter(x=>x!==h);render();habitsSheet(bk,off)})}
      if(e.target.closest("[data-x=save]")){P.habOff=off;render();toast("Saved");bk?bk():closeSheet()}};
    b.querySelector("#hf").onsubmit=e=>{e.preventDefault();const v=b.querySelector("#hn").value.trim();if(!v||P.habits.includes(v))return;P.habits.push(v);render();habitsSheet(bk,off)}},{back:bk});
}
function focusSheet(){
  sheet("Focus areas",`<p class="mut" style="font-size:15px">Pick the areas you want in your plan. Each adds about 2 minutes or one habit a day.</p><div class="card toe" style="margin-top:10px">${AREAS.map(a=>`<button class="rowb" data-ar="${a.id}"><span class="dot"><i class="${S.profile.focus.includes(a.id)?"on":""}"></i></span><div class="grow">${tc(esc(a.n))}<small class="mut" style="display:block;font-size:14px">${esc(a.sum)}</small></div>${svgI.chev}</button>`).join("")}</div>`,b=>{b.onclick=e=>{const x=e.target.closest("[data-ar]");if(x)areaSheet(x.dataset.ar)}},{back:backSet});
}
function tipSheet(t){sheet(t.t,`<p>${esc(t.b)}</p>`)}
function whySheet(){
  sheet("How Steady is different",`<div class="why"><p>We looked at what people complain about in the biggest fitness, diet and health apps, and what those apps do best. Steady is built from both lists.</p>
  <h3>Free, with no catch</h3><p class="mut" style="font-size:15px">No ads, no trial, no card, no premium tier. Your data stays on your device unless you choose to make an account.</p>
  <h3>What people complain about, and what Steady does instead</h3><div class="card" style="margin-top:8px">${WHY_FIX.map(([c,f,s])=>`<div class="row"><div class="ico p">${svgI.x}</div><div class="grow"><b>${esc(c)}</b><p class="from">${esc(f)}</p><p style="margin-top:4px">${esc(s)}</p></div></div>`).join("")}</div>
  <h3>The 10 best ideas from other apps, built in</h3><div class="card" style="margin-top:8px">${WHY_TOP.map(([t,f,s])=>`<div class="row"><div class="ico">${svgI.star}</div><div class="grow"><b>${esc(t)}</b><p class="from">Best known from ${esc(f)}</p><p style="margin-top:4px">${esc(s)}</p></div></div>`).join("")}</div>
  <p class="note">Sources: UCL study of 58,881 posts about fitness apps (2025); MyNetDiary diet app review scorecards (2026); reviews from Zapier, App Store and Reddit.</p></div>`,null,{back:settingsSheet});
}

// Remembers which Settings group a page was opened from, so its back arrow returns there.
let SETG=null;const backSet=()=>SETG?settingsGroup(SETG):settingsSheet();
// Articles opened from Settings step back through the knowledge base; opened from anywhere else they close with an X.
let KBNAV=false;const learnNav=f=>KBNAV?{back:f}:{};
function settingsSheet(){KBNAV=false;SETG=null;
  const P=S.profile,T=calc(),[LEARN,APPR,DATAR,NOTE]=settingsRest(),MOUNT=b=>{b.onclick=e=>{const r=e.target.closest("[data-set]");if(r)openSetting(r.dataset.set)}};
  const grp=(t,rows)=>`<p class="mut grp" style="font-size:14px;margin:18px 0 6px">${t}</p><div class="card" style="padding:0 14px">${rows.map(([k,i,n,sub,c])=>rowBtn(`data-set="${k}"`,i,n,esc(sub),c||"")).join("")}</div>`;
  sheet("Settings",`<div class="art" style="margin-bottom:-8px"><p class="mut" style="font-size:14px">${TAGLINE}</p></div>`+
  grp("You",[["g_profile",svgI.user,"Profile",`${P.name?P.name+" · ":""}${T.age} · ${ht(P.cm)} · work, eating style and limits`],["g_plan",svgI.flag,"Plan",GOALS[P.goal]+" · exercise, focus areas and habits"],["g_health",svgI.scale,"Health",`${wt(latestKg())} ${wU()} · weight, measurements and health numbers`]])+
  (typeof Cloud!=="undefined"&&Cloud.on?grp("Account",[["account",svgI.lock,Cloud.user?"Account":"Sign in or create an account",Cloud.user?(Cloud.user.email||"")+" · "+Cloud.label():"Optional. Back up your data and use it on your other devices"]]):"")+
  grp("Learn",LEARN)+grp("App",APPR)+grp("Data",DATAR)+NOTE,MOUNT);
}
// The rows behind Profile, Plan and Health. Each opens from Settings and has a back arrow to it.
function settingsGroup(g){SETG=g;
  const P=S.profile,T=calc(),m=curMeas();
  const R={g_profile:["Profile",[["profile",svgI.user,"Profile",`${P.name?P.name+" · ":""}${T.age} · ${{m:"Male",f:"Female",x:"Prefer not to say"}[P.sex]} · ${ht(P.cm)}`],
    ["work",svgI.brief,"Work and your day",`${JOBS[P.job][0]} · sits ${P.sitH} h`],
    ["diet",svgI.leaf,"Eating style",DIETS[P.diet]],
    ["limits",svgI.band,"Injuries or limits",P.limits.length?P.limits.map(l=>LIMITS[l]).join(", "):"None"]]
    .concat(P.sex!=="m"?[["stage",svgI.baby,"Pregnancy or breastfeeding",STAGES[P.stage]]]:[])],
   g_plan:["Plan",[["goal",svgI.flag,"Goal",GOALS[P.goal]+(P.goal==="lose"?" · target "+wt(P.goalKg)+" "+wU():"")],
    ["exercise",svgI.dumb,"Exercise",`${["","Beginner","Some experience","Experienced"][P.level]} · ${P.daysWk} days a week · ${{none:"No equipment",db:"Dumbbells or bands",gym:"Gym"}[P.equip]}`],
    ["focus",svgI.target,"Focus areas",P.focus.length?AREAS.filter(a=>P.focus.includes(a.id)).map(a=>a.n).join(", "):"None yet"],["habits",svgI.check,"Daily habits",habits().length+" habits"]]],
   g_health:["Health",[["body",svgI.scale,"Weight and measurements",`${wt(latestKg())} ${wU()}${m.waist?" · waist "+len(m.waist)+" "+lU():""} · always your latest`],
    ["numbers",svgI.heart,"Health numbers","Blood pressure, cholesterol, blood sugar and resting heart rate"]]]}[g];
  sheet(R[0],`<div class="card" style="padding:0 14px">${R[1].map(([k,i,n,sub])=>rowBtn(`data-set="${k}"`,i,n,esc(sub))).join("")}</div>`,b=>{b.onclick=e=>{const r=e.target.closest("[data-set]");if(r)openSetting(r.dataset.set)}},{back:settingsSheet});
}
function settingsRest(){const P=S.profile,T=calc();return[
  [["kb",svgI.book,"Knowledge base","Food, movement, sleep, your body and your numbers, in plain words","b"],["help",svgI.help,"Help center","How to use every part of Steady","b"],["about",svgI.heart,"About Steady",TAGLINE,"b"],["why",svgI.star,"How Steady is different","Free, no ads, and the best of other apps","b"]],
  [["reminders",svgI.bell,"Reminders","Gentle and optional"],["theme",svgI.sun,"Appearance",{auto:"Match my device",light:"Light",dark:"Dark"}[P.theme]],["units",svgI.ruler,"Units",US()?"Pounds and inches":"Kilograms and centimeters"],["devices",svgI.pulse,"Watches and devices","Optional. Coming later"]],
  [["versions",svgI.down,"App versions","Version "+VERSION+". Update the app and see what changed","p"],["setup",svgI.reset,"Guided setup","Walk through your details and rebuild your plan","p"],["backup",svgI.copy,"Back up or restore",typeof Cloud!=="undefined"&&Cloud.user?"Copy your data out, or paste a backup in":"Saved on this device only","p"],["fresh",svgI.trash,"Delete everything","Erases your logs and profile from this device","p"]],
  `<p class="note">Steady sets ${T.kcal.toLocaleString()} calories and ${T.protein} g protein a day for you. General guidance, not medical advice. Version ${VERSION}.</p>`]}
// One entry point for every settings row, also used by search and the Plan tab
function openSetting(k){
  if(/^g_/.test(k))return settingsGroup(k);
  const M={account:()=>accountSheet(),numbers:()=>{closeSheet();go("plan","progress")},versions:versionsSheet,setup:startSetup,backup:backupSheet,update:()=>{closeSheet();checkUpdate()},
    fresh:()=>{const inAcc=typeof Cloud!=="undefined"&&Cloud.user;confirmDel("all your logs, weigh-ins and profile from this device"+(inAcc?" and from your account":""),()=>{closeSheet();try{localStorage.removeItem(LS)}catch(e){}S=defaultState();S.epoch=Date.now();if(inAcc)S.uid=Cloud.user.id;VD=null;go("today");if(inAcc)Cloud.push(true);toast("Everything is deleted")},"Delete everything?")},why:whySheet,about:aboutSheet,devices:devicesSheet,reminders:remindersSheet,focus:focusSheet,habits:()=>habitsSheet(backSet),body:bodySheet,kb:()=>{KBNAV=true;kbHome()},help:()=>{KBNAV=true;helpHome()},};
  (M[k]||(()=>profileSheet(k)))();
}
// Guided setup: the same profile screens, shown one after another, then a summary of the plan.
// It deliberately reuses the ordinary sheets, because those are known to work on iPhones.
const wizSteps=()=>["units","profile","work","exercise","limits","diet"].concat(S.profile.sex!=="m"?["stage"]:[],["goal"]);
// Short lines under each step's title in the questionnaire
const WIZ_LEAD={units:"How should Steady show your weight and height?",profile:"The basics. Steady uses them to set your calories, protein, water and sleep.",work:"How much of your day you sit shapes your movement and break goals.",exercise:"Your plan starts where you are today and builds from there.",limits:"Pick anything that bothers you. Steady swaps out moves that tend to aggravate it.",diet:"Steady uses this for food ideas. It never bans a food.",stage:"Adds the extra calories, protein and water you need, and turns off any calorie cut.",goal:"Steady builds your targets around this. You can change it any time."};
function startSetup(){
  sheet("Let's build your plan",`<div class="wizintro"><div class="ico">${svgI.flag}</div><h2>A few quick questions</h2><p>About two minutes. Your answers set your daily targets and your week, and nothing is extreme.</p></div>
  <div class="card wizlist">${[[svgI.user,"Your basics","Height, weight and date of birth"],[svgI.brief,"Your day","Work, sitting and how much you exercise"],[svgI.flag,"Your goal","What matters most and how you like to eat"]].map(([i,t,d])=>`<div class="row"><div class="ico">${i}</div><div class="grow"><b>${t}</b><small>${d}</small></div></div>`).join("")}</div>
  <p class="note" style="text-align:center">You can change any answer later in Settings.</p>
  <div class="sfoot"><button class="btn pri" type="button" data-x="go">Start</button></div>`,b=>{b.querySelector("[data-x=go]").onclick=()=>profileSheet(wizSteps()[0],true)},{full:true});
}
function setupDone(){
  const P=S.profile;P.setup=true;P.reviewed=TODAY();render();
  const T=calc(),plan=buildPlan(),hb=habits().slice(0,3),kind={str:"Strength",car:"Cardio"};
  sheet("Your steady plan",`<p>${P.name?esc(P.name.trim().split(/\s+/)[0])+", here":"Here"} is where you start. Nothing extreme, and all of it adjusts as you log.</p>
  <div class="kv" style="margin-top:12px">${[[T.kcal.toLocaleString(),"calories a day"],[T.pLo+"–"+T.pHi+" g","protein a day"],[T.steps.toLocaleString(),"steps a day"],[T.sleep+" h","sleep a night"],[T.strengthDays+" days","strength a week"],[T.glasses+" glasses","water a day"]].map(([x,y])=>`<div><b>${x}</b><span>${y}</span></div>`).join("")}</div>
  <h3 style="margin-top:18px">Your week</h3><div class="card" style="margin-top:8px">${plan.map((w,i)=>`<div class="row"><div class="grow"><b>${DOW[(i+1)%7]}</b></div><span class="mut">${kind[w.kind]||"Easy"} · ${w.min} min</span></div>`).join("")}</div>
  <h3 style="margin-top:18px">Three habits to start with</h3><ul class="ticks">${hb.map(([,h])=>`<li>${esc(h)}</li>`).join("")}</ul>
  ${P.goal==="lose"&&T.loseRate>0?`<p class="note">Includes a gentle calorie cut, about ${T.loseRate} ${wU()} a week. Steady never goes faster than 1% of your weight a week or below a safe minimum.</p>`:""}
  ${T.age<18?`<p class="note">You're under 18, so Steady doesn't cut calories. Talk with a parent or doctor before changing how you eat.</p>`:""}
  <p class="note">General guidance, not medical advice. If you have a health condition, are pregnant, or have a history of disordered eating, check with your doctor first.</p>
  <div class="sfoot"><button class="btn pri" type="button" data-x="go">Start my first day</button></div>`,b=>{b.querySelector("[data-x=go]").onclick=()=>{closeSheet();go("today");toast("Your plan is ready. Welcome to Steady.");setTimeout(maybeMorning,600)}},{full:true});
}
function profileSheet(sec,wiz){
  const P=S.profile,us=US(),inch=Math.round(P.cm/2.54),W=wiz?wizSteps():[],wi=W.indexOf(sec);
  const F={
   profile:["Profile",`<label class="f" for="pn">Name</label><input class="in" id="pn" value="${esc(P.name)}"><label class="f">Sex</label>${seg("psex",[["f","Female"],["m","Male"],["x","Prefer not to say"]],P.setup?P.sex:"").replace('class="seg"','class="seg rows"')}<label class="f">Date of birth</label>${dobField("pdob",P.dobGuess?"":P.dob)}${S.weights.length?"":`<label class="f" for="pw">Weight (${wU()})</label><input class="in" id="pw" type="number" step="0.1" inputmode="decimal">`}${P.dobGuess&&P.setup?`<p class="note">Steady only has your age (${age()}). Add your date of birth so it stays right every year.</p>`:""}<div class="two">${us?`<div><label class="f" for="pft">Height (ft)</label><input class="in" id="pft" type="number" inputmode="numeric" value="${Math.floor(inch/12)}"></div><div><label class="f" for="pin">Height (in)</label><input class="in" id="pin" type="number" inputmode="numeric" value="${inch%12}"></div>`:`<div><label class="f" for="pcm">Height (cm)</label><input class="in" id="pcm" type="number" inputmode="numeric" value="${r0(P.cm)}"></div>`}<div><label class="f" for="psl">Sleep goal (h)</label><input class="in" id="psl" type="number" step="0.5" inputmode="decimal" value="${P.sleepGoal||7.5}"></div></div>${S.weights.length?`<p class="note">Your weight and measurements aren't typed here. They follow your latest weigh-in, under Weight and measurements.</p>`:""}`],
   work:["Work and your day",`<label class="f" for="pj">What you do for work</label><select class="in" id="pj">${Object.entries(JOBS).map(([k,v])=>`<option value="${k}" ${k===P.job?"selected":""}>${v[0]}</option>`).join("")}</select><div class="two"><div><label class="f" for="psit">Hours sitting a day</label><input class="in" id="psit" type="number" step="0.5" inputmode="decimal" value="${P.sitH}"></div><div><label class="f" for="pstand">Hours standing a day</label><input class="in" id="pstand" type="number" step="0.5" inputmode="decimal" value="${P.standH}"></div></div><p class="note">Count work, driving and screen time.</p>`],
   goal:["Goal",`<label class="f">What matters most right now</label><div class="seg" id="pg" role="group" style="flex-direction:column">${Object.entries(GOALS).map(([k,v])=>`<button type="button" data-seg="${k}" aria-pressed="${k===P.goal}" style="text-align:left;padding:0 14px">${v}</button>`).join("")}</div><label class="f" for="pgw">Goal weight (${wU()}), only used if your goal is to lose some fat</label><input class="in" id="pgw" type="number" step="0.1" inputmode="decimal" value="${wt(P.goalKg)}"><p class="note">Whatever you pick, the real goal stays the same: habits you can keep for life. Steady never cuts calories fast.</p>`],
   exercise:["Exercise",`<label class="f">Experience</label>${seg("plv",[[1,"Beginner"],[2,"Some"],[3,"Experienced"]],P.level)}<label class="f">Equipment</label>${seg("peq",[["none","None"],["db","Dumbbells or bands"],["gym","Gym"]],P.equip)}<label class="f">Workout days a week you can keep up</label>${seg("pdw",[[2,"2"],[3,"3"],[4,"4"],[5,"5"],[6,"6"]],P.daysWk)}<p class="note">Every plan includes at least 2 strength days and 150 active minutes, as the WHO recommends.</p>`],
   diet:["Eating style",`<p class="mut" style="font-size:15px">Steady uses this for food ideas. It never bans a food.</p><div class="seg" id="pdi" role="group" style="flex-direction:column;margin-top:8px">${Object.entries(DIETS).map(([k,v])=>`<button type="button" data-seg="${k}" aria-pressed="${k===P.diet}" style="text-align:left;padding:0 14px">${v}</button>`).join("")}</div>`],
   limits:["Injuries or limits",`<p class="mut" style="font-size:15px">Pick anything that bothers you. Steady swaps moves that tend to aggravate it.</p>${Object.entries(LIMITS).map(([k,v])=>`<label class="chk"><input type="checkbox" id="lim_${k}" ${P.limits.includes(k)?"checked":""}><span style="text-decoration:none;color:var(--ink)">${v}</span></label>`).join("")}`],
   stage:["Pregnancy or breastfeeding",`<p class="mut" style="font-size:15px">Adds the extra calories, protein and water you need, and turns off any calorie cut.</p><div class="seg" id="pst" role="group" style="flex-direction:column">${Object.entries(STAGES).map(([k,v])=>`<button type="button" data-seg="${k}" aria-pressed="${k===P.stage}" style="text-align:left;padding:0 14px">${v}</button>`).join("")}</div>`],
   theme:["Appearance",`${seg("pth",[["auto","Match my device"],["light","Light"],["dark","Dark"]],P.theme)}`],
   units:["Units",`${seg("pu",[["us","Pounds and inches"],["metric","Kilograms and centimeters"]],P.units)}`]
  }[sec];
  if(!F)return;
  const body=wiz?F[1].replace(/^<p class="mut"[^>]*>.*?<\/p>/,""):F[1];
  sheet(F[0],`${wiz?`<div class="wizhd"><div class="wizbar" role="progressbar" aria-valuemin="1" aria-valuemax="${W.length}" aria-valuenow="${wi+1}">${W.map((_,j)=>`<i class="${j<=wi?"on":""}"></i>`).join("")}</div><p class="wizstep">Step ${wi+1} of ${W.length}</p><p class="wizlead">${WIZ_LEAD[sec]||""}</p></div>`:""}<form id="pf" class="${wiz?"wizcard":""}">${body}<p class="note" id="perr" role="alert" style="color:var(--warn)"></p></form>${foot(wiz?(wi===W.length-1?"See my plan":"Continue"):"Save","pf")}`,b=>{
    b.onclick=segClick;
    b.querySelector("#pf").onsubmit=e=>{e.preventDefault();const v=id=>b.querySelector(id)?.value,n=id=>Number(v(id));
      if(wiz&&sec==="profile"){const d0=dobVal(b,"pdob"),h0=us?(n("#pft")||0)*12+(n("#pin")||0):n("#pcm")/2.54,er=!segVal(b,"psex")?"Pick an option for sex. Prefer not to say works too.":!d0||d0>=TODAY()?(P.dobGuess||d0!==""?"Enter your date of birth as MM/DD/YYYY, like 04/12/1985.":""):b.querySelector("#pw")&&!(n("#pw")>0)?"Add your weight.":!(h0>=47&&h0<=91)?"Check your height.":"";
        if(er){b.querySelector("#perr").textContent=er;return}}
      if(sec==="profile"){if(!wiz)P.setup=true;P.name=(v("#pn")||"").trim();P.sex=segVal(b,"psex")||P.sex;if(P.sex==="m")P.stage="none";const dob=dobVal(b,"pdob");if(dob&&dob<TODAY()){P.dob=dob;delete P.dobGuess}
        P.cm=us?((n("#pft")||0)*12+(n("#pin")||0))*2.54||P.cm:n("#pcm")||P.cm;P.sleepGoal=clamp(n("#psl")||7.5,5,10);const w0=b.querySelector("#pw")?n("#pw"):0;if(w0>0){logBody(TODAY(),w0,{});P.base={d:TODAY(),kg:latestKg(),meas:{}};if(P.goal!=="lose")P.goalKg=latestKg()}}
      if(sec==="work"){P.job=v("#pj");P.sitH=clamp(n("#psit"),0,18);P.standH=clamp(n("#pstand"),0,18)}
      if(sec==="goal"){P.goal=segVal(b,"pg")||P.goal;const g=n("#pgw");if(g)P.goalKg=us?g*0.45359237:g}
      if(sec==="exercise"){P.level=Number(segVal(b,"plv"));P.equip=segVal(b,"peq");P.daysWk=Number(segVal(b,"pdw"));P.adj=0}
      if(sec==="diet")P.diet=segVal(b,"pdi")||"any";
      if(sec==="limits")P.limits=Object.keys(LIMITS).filter(k=>b.querySelector("#lim_"+k).checked);
      if(sec==="stage")P.stage=segVal(b,"pst")||"none";
      if(sec==="theme")P.theme=segVal(b,"pth")||"auto";
      if(sec==="units"){P.units=segVal(b,"pu");P.labU=P.units==="us"?"mg":"mmol"}
      render();
      if(wiz){const nx=wizSteps(),j=nx.indexOf(sec);return j>=0&&j<nx.length-1?profileSheet(nx[j+1],true):setupDone()}
      backSet();toast("Saved")};
  },wiz?{back:wi>0?()=>profileSheet(W[wi-1],true):startSetup,full:true}:{back:backSet});
}
function backupSheet(){sheet("Back up or restore",`<p class="mut">Your data is saved on this device. Copy it to keep a backup, or paste a backup to restore it.</p><button class="btn pri full" style="margin-top:12px" data-x="copy">Copy backup</button><label class="f" for="bk" style="margin-top:16px">Paste a backup</label><textarea class="in" id="bk"></textarea><button class="btn full" style="margin-top:8px" data-x="rest">Restore</button>`,b=>{
  b.querySelector("[data-x=copy]").onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));toast("Backup copied")}catch(e){b.querySelector("#bk").value=JSON.stringify(S);toast("Select the text below and copy it")}};
  b.querySelector("[data-x=rest]").onclick=()=>{try{const j=JSON.parse(b.querySelector("#bk").value);if(j.v!==1||!j.profile||j.sample)throw 0;S=norm(j);S.epoch=Date.now();S.uid=typeof Cloud!=="undefined"&&Cloud.user?Cloud.user.id:null;closeSheet();render();if(S.uid)Cloud.push(true);toast("Restored")}catch(e){toast("That backup didn't read correctly")}}},{back:settingsSheet})}
