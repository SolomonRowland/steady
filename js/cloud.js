/* ---------- accounts and sync ----------
   Optional. Steady works fully without an account; signing in keeps a copy of your data in your own account
   and brings it to your other devices. The whole state is one small document, so sync is simple:
   the newer copy wins. If this file or the Supabase library fails to load, the app carries on as before. */
const Cloud=(()=>{
  const cfg=window.STEADY_CLOUD||{};
  const C={on:!!(cfg.url&&cfg.key&&window.supabase),sb:null,user:null,state:"off",last:0,err:""};
  const ok=r=>{if(r.error)throw r.error;return r.data};
  const appUrl=()=>location.origin+location.pathname;
  const hasData=s=>!!s&&(s.profile.setup||Object.keys(s.days||{}).some(k=>{const d=s.days[k];return d.foods.length||d.work.length||d.steps||d.check||d.sleep})||(s.weights||[]).length>0);
  let timer=null,busy=false,again=false;
  const set=(st,err="")=>{C.state=st;C.err=err;document.dispatchEvent(new CustomEvent("steady-cloud"))};

  C.init=async()=>{
    if(!C.on)return;
    try{
      C.sb=window.supabase.createClient(cfg.url,cfg.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      C.sb.auth.onAuthStateChange((ev,s)=>{
        const was=C.user&&C.user.id;C.user=s?s.user:null;
        // Never call Supabase from inside this callback; do the work on the next tick.
        if(ev==="PASSWORD_RECOVERY")return setTimeout(()=>authView("newpass"),0);
        if(C.user&&C.user.id!==was)setTimeout(()=>C.arrive(),0);
        if(!C.user&&was)set("out");
      });
      const r=await C.sb.auth.getSession();C.user=r.data.session?r.data.session.user:null;
      C.checked=true;if(C.user)C.arrive();else{set("out");if(!localOnly()&&!$("#auth").innerHTML)authView(hasDataLocal()||S.uid?"in":"up")}
    }catch(e){C.checked=true;set("out")}
    addEventListener("online",()=>C.push());
    document.addEventListener("visibilitychange",()=>{if(!C.user)return;if(document.visibilityState==="hidden")C.push(true);else C.pull()});
  };

  C.signIn=(email,pw)=>C.sb.auth.signInWithPassword({email,password:pw}).then(ok);
  C.signUp=(email,pw,name)=>C.sb.auth.signUp({email,password:pw,options:{emailRedirectTo:appUrl(),data:name?{name}:{}}}).then(ok);
  C.reset=email=>C.sb.auth.resetPasswordForEmail(email,{redirectTo:appUrl()}).then(ok);
  C.newPassword=pw=>C.sb.auth.updateUser({password:pw}).then(ok);
  C.signOut=async()=>{clearTimeout(timer);try{await C.push(true)}catch(e){}try{await C.pushOff()}catch(e){}await C.sb.auth.signOut();C.user=null;set("out")};
  C.deleteAccount=async()=>{try{await C.pushOff()}catch(e){}ok(await C.sb.rpc("delete_account"));try{await C.sb.auth.signOut()}catch(e){}C.user=null;S.uid=null;save();set("out")};

  const remote=async()=>{const rows=ok(await C.sb.from("steady_state").select("data,updated_at").eq("user_id",C.user.id).limit(1));return rows[0]?rows[0].data:null};
  const take=data=>{const keep={tab:S.tab,planTab:S.planTab,sub:S.sub,stPer:S.stPer,lib:S.lib};S=norm(data);Object.assign(S,keep);S.uid=C.user.id;saveQuiet();C.last=Date.now();try{render()}catch(e){}};
  const dayHas=d=>!!d&&!!(d.foods.length||d.work.length||d.steps||d.check||d.sleep||d.water||d.breaks||d.sit||Object.keys(d.hab||{}).length);
  // Combines this device (L) with the account (R). Returns the result and whether each side needs updating.
  // A wipe or restore (epoch) replaces everything. Otherwise each day goes to whichever copy changed it last,
  // and the profile, weights, meals and settings travel together from whichever side changed them last.
  C.merge=(L,R)=>{
    const le=L.epoch||0,re=R.epoch||0;
    if(le!==re)return le>re?{out:L,pull:false,push:true}:{out:R,pull:true,push:false};
    let pull=false,push=false;const restR=(R.pat||0)>(L.pat||0),out=JSON.parse(JSON.stringify(restR?R:L));
    if(restR)pull=true;else if((L.pat||0)>(R.pat||0))push=true;
    out.days={};
    new Set(Object.keys(L.days||{}).concat(Object.keys(R.days||{}))).forEach(k=>{
      const l=(L.days||{})[k],r=(R.days||{})[k],la=l&&l.at||0,ra=r&&r.at||0;
      let useR;if(!l)useR=true;else if(!r)useR=false;else if(la!==ra)useR=ra>la;else useR=!dayHas(l)&&dayHas(r);
      out.days[k]=useR?r:l;
      if(useR){if(!l||JSON.stringify(l)!==JSON.stringify(r))pull=true}else if(!r?dayHas(l):JSON.stringify(l)!==JSON.stringify(r))push=true;
    });
    out.at=Math.max(L.at||0,R.at||0);return{out,pull,push};
  };
  const sync=async r=>{const m=C.merge(S,r);if(m.pull)take(m.out);if(m.push)return C.push(true);C.last=Date.now();set("ok")};

  // Called once a session exists: on sign-in, and each time the app opens while signed in.
  C.arrive=()=>(C.arriving=arrive());
  const arrive=async()=>{
    if(!C.user||!S)return;set("sync");
    try{
      const r=await remote(),mine=S.uid===C.user.id;
      if(!r){S.uid=C.user.id;saveQuiet();await C.push(true);return}
      if(mine)return await sync(r);
      // First time this device meets this account. Never overwrite either side without asking when both hold real data.
      if(!hasData(S)){take(r);return set("ok")}
      if(!hasData(r)){S.uid=C.user.id;S.epoch=Date.now();saveQuiet();await C.push(true);return}
      set("ask");chooseSheet(r);
    }catch(e){set("err",msg(e))}
  };
  C.choose=async(useAccount,r)=>{try{if(useAccount){take(r);set("ok")}else{S.uid=C.user.id;S.epoch=Date.now();S.at=Date.now();saveQuiet();await C.push(true)}}catch(e){set("err",msg(e))}};

  C.pull=async()=>{
    if(!C.user||busy||S.uid!==C.user.id||C.state==="ask")return;
    try{const r=await remote();if(r)await sync(r);else await C.push(true)}catch(e){set("err",msg(e))}
  };
  // Called by save() whenever something changed. Waits a moment so a burst of taps becomes one upload.
  C.changed=()=>{if(!C.user||!S||S.uid!==C.user.id)return;clearTimeout(timer);timer=setTimeout(()=>C.push(),1500)};
  C.push=async now=>{
    if(!C.user||!S||S.uid!==C.user.id)return;
    if(!navigator.onLine)return set("offline");
    if(busy){again=true;return}
    clearTimeout(timer);busy=true;set("sync");
    try{ok(await C.sb.from("steady_state").upsert({user_id:C.user.id,data:S,updated_at:new Date().toISOString()}));C.last=Date.now();set("ok")}
    catch(e){set(/fetch|network|load failed/i.test(e.message||"")?"offline":"err",msg(e))}
    busy=false;if(again){again=false;C.push()}
  };
  /* ----- phone notifications ----- */
  const SW="push-sw.js",keyBytes=k=>{const b=atob((k+"=".repeat((4-k.length%4)%4)).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(b,c=>c.charCodeAt(0))};
  const reg=()=>navigator.serviceWorker.getRegistration(SW);
  C.canPush=()=>C.on&&!!cfg.push&&"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
  // "on" | "off" | "blocked" (turned off in the phone's own settings) | "unsupported"
  C.pushState=async()=>{
    if(!C.canPush())return"unsupported";
    if(Notification.permission==="denied")return"blocked";
    try{const r=await reg(),s=r&&await r.pushManager.getSubscription();return s&&Notification.permission==="granted"?"on":"off"}catch(e){return"off"}
  };
  // Must run straight from a tap: phones only show the permission question in answer to one.
  C.pushOn=async()=>{
    if(!C.user)throw new Error("Sign in first.");
    if(!C.canPush())throw new Error("This device can't get notifications from Steady here.");
    if(await Notification.requestPermission()!=="granted")throw new Error("Notifications are turned off for Steady in this device's settings.");
    const r=await navigator.serviceWorker.register(SW);await navigator.serviceWorker.ready;
    const s=await r.pushManager.getSubscription()||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes(cfg.push)}),j=s.toJSON();
    ok(await C.sb.from("steady_push").upsert({endpoint:j.endpoint,user_id:C.user.id,p256dh:j.keys.p256dh,auth:j.keys.auth}));
  };
  C.pushOff=async()=>{
    if(!("serviceWorker" in navigator))return;
    const r=await reg();if(!r)return;
    const s=await r.pushManager.getSubscription();
    if(s){const ep=s.endpoint;await s.unsubscribe();if(C.user)try{await C.sb.from("steady_push").delete().eq("endpoint",ep)}catch(e){}}
    await r.unregister();
  };
  C.pushTest=async()=>{const r=await C.sb.functions.invoke("notify",{body:{test:true}});if(r.error)throw r.error;return r.data||{}};

  const msg=e=>{const m=(e&&e.message)||"";return /fetch|network|load failed/i.test(m)?"You're offline. Steady will sync when you're back online.":/Invalid login/i.test(m)?"That email and password don't match.":/already registered/i.test(m)?"That email already has an account. Try signing in.":/Email not confirmed/i.test(m)?"Confirm your email first. Open the link Steady emailed you.":/rate limit/i.test(m)?"Too many tries. Wait a few minutes and try again.":/at least 6|should be at least|weak/i.test(m)?"Choose a longer password.":m||"Something went wrong. Try again."};
  C.msg=msg;
  C.label=()=>!C.on?"":!C.user?"Not signed in":C.state==="sync"?"Syncing…":C.state==="offline"?"Offline. Will sync when you're back online":C.state==="err"?"Couldn't sync. Will try again":C.state==="ask"?"Waiting for your choice":C.last?"Synced "+new Date(C.last).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}):"Signed in";
  return C;
})();

/* ----- account screens ----- */
// The sign-in page is its own full screen, not a sheet. It covers the app until you sign in, or choose to use Steady
// on this phone only. index.html adds the "gate" class before anything draws when this device has no saved sign-in,
// so the app never flashes up first. Sheets still open above it (the "which data" question, the questionnaire).
const LOCAL_ONLY="steady.local";
const localOnly=()=>{try{return localStorage.getItem(LOCAL_ONLY)==="1"}catch(e){return false}};
const AUTH={
  in:{t:"",lead:"Welcome back. Sign in to pick up where you left off.",btn:"Sign In"},
  up:{t:"Create Your Account",lead:"Free, with no ads. Your plan, your logs and your progress, kept safe and on every device you use.",btn:"Create Account"},
  forgot:{t:"Reset Your Password",lead:"Enter the email you signed up with. Steady will send you a link to choose a new password.",btn:"Send Reset Link"},
  newpass:{t:"Choose a New Password",lead:"Pick a new password for your account.",btn:"Save Password"}};
const RINGS=()=>{const w=$("#wm svg");return w?w.outerHTML:""};
function ungate(){const a=$("#auth");if(a){a.hidden=true;a.innerHTML="";a.onclick=null}document.documentElement.classList.remove("gate")}
function authView(mode="in",keep={}){
  if(!Cloud.on)return ungate();
  const A=AUTH[mode],up=mode==="up",pick=mode==="in"||up,el=$("#auth");
  closeSheet();document.documentElement.classList.add("gate");el.hidden=false;
  const field=(label,input)=>`<label class="field"><span>${label}</span>${input}</label>`;
  const pass=(label,auto)=>field(label,`<span class="passbox"><input class="in" id="acp" name="password" type="password" autocomplete="${auto}" minlength="8" required${auto==="new-password"?' placeholder="At least 8 characters"':""}><button type="button" class="peek" data-x="peek" aria-pressed="false" aria-label="Show password">Show</button></span>`);
  el.innerHTML=`<div class="authwm" aria-hidden="true">${RINGS()}</div><div class="login">
    <div class="login-logo"><span class="ring" aria-hidden="true">${RINGS()}</span><span class="wordmark">Steady</span><span class="tagline">${esc(TAGLINE)}</span></div>
    ${A.t?`<h1>${A.t}</h1>`:""}<p class="lead">${A.lead}</p>
    <p class="msg" id="acm" role="alert" hidden></p>
    <form class="login-form" id="acf" novalidate>
      ${up?field("Your Name",`<input class="in" id="acn" name="name" autocomplete="name" autocapitalize="words" maxlength="60" placeholder="What Steady calls you" value="${esc(keep.name!==undefined?keep.name:S.profile.name||"")}" required>`):""}
      ${mode==="newpass"?"":field("Email",`<input class="in" id="ace" name="email" type="email" inputmode="email" autocapitalize="off" autocomplete="username" placeholder="name@example.com" value="${esc(keep.email||"")}" required>`)}
      ${mode==="forgot"?"":pass(mode==="newpass"?"New Password":"Password",mode==="in"?"current-password":"new-password")}
      ${pick?`<div class="authseg" role="group" aria-label="What would you like to do?"><button type="button" data-mode="up" aria-pressed="${up}">Create Account</button><button type="button" data-mode="in" aria-pressed="${!up}">Sign In</button></div>`:""}
      <button class="btn pri big" type="submit">${A.btn}</button>
    </form>
    ${mode==="in"?`<button type="button" class="center-link" data-mode="forgot">Forgot Your Password?</button>`:""}
    ${mode==="forgot"?`<button type="button" class="center-link" data-mode="in">Back to Sign In</button>`:""}
    ${mode==="newpass"?"":`<button type="button" class="center-link quiet" data-x="local">Use on This Phone Only, Without an Account</button>`}
  </div>`;
  el.scrollTop=0;
  const q=s=>el.querySelector(s),val=s=>{const e=q(s);return e?e.value.trim():undefined},btn=q("button[type=submit]");
  const say=(t,info)=>{const m=q("#acm");m.textContent=t;m.className="msg "+(info?"info":"err");m.hidden=!t};
  el.onclick=e=>{
    const m=e.target.closest("[data-mode]");if(m){if(m.dataset.mode!==mode)authView(m.dataset.mode,{email:val("#ace")??keep.email,name:val("#acn")??keep.name});return}
    const x=e.target.closest("[data-x]");if(!x)return;
    if(x.dataset.x==="peek"){const i=q("#acp"),show=i.type==="password";i.type=show?"text":"password";x.textContent=show?"Hide":"Show";x.setAttribute("aria-pressed",show);x.setAttribute("aria-label",show?"Hide password":"Show password")}
    if(x.dataset.x==="local"){try{localStorage.setItem(LOCAL_ONLY,"1")}catch(e){}ungate();firstRun()}
  };
  q("#acf").onsubmit=async e=>{
    e.preventDefault();const em=val("#ace"),nm=val("#acn"),pw=q("#acp")?q("#acp").value:"";
    const problem=up&&!nm?"Add your name.":mode!=="newpass"&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em||"")?"Enter your email address.":mode==="in"&&!pw?"Enter your password.":(up||mode==="newpass")&&pw.length<8?"Use a password with at least 8 characters.":"";
    if(problem)return say(problem);
    btn.disabled=true;btn.textContent="One moment…";say("");
    const done=()=>{btn.disabled=false;btn.textContent=A.btn};
    try{
      if(mode==="forgot"){await Cloud.reset(em);done();return say("If that email has an account, a reset link is on its way. Open it on this device.",true)}
      if(mode==="newpass"){await Cloud.newPassword(pw);ungate();toast("Password saved");return firstRun()}
      if(up){if(nm&&nm!==S.profile.name){S.profile.name=nm;save()}const r=await Cloud.signUp(em,pw,nm);if(!r.session){done();return say("Almost there. Open the email Steady just sent to "+em+" and tap the link, then sign in here.",true)}}
      else await Cloud.signIn(em,pw);
      try{localStorage.removeItem(LOCAL_ONLY)}catch(_){}
      await new Promise(r=>setTimeout(r,0));await Cloud.arriving;
      ungate();try{render()}catch(_){}
      toast(up?"Account created":"Signed in");
      if(Cloud.state!=="ask")firstRun();
    }catch(err){done();say(Cloud.msg(err))}
  };
}
// What comes after signing in: the questionnaire if this profile hasn't been set up, otherwise the usual morning flow.
function firstRun(){setTimeout(()=>{if(!S.profile.setup)startSetup(true);else maybeMorning()},250)}
const hasDataLocal=()=>!!S&&(S.profile.setup||Object.keys(S.days).some(k=>{const d=S.days[k];return d.foods.length||d.work.length||d.steps||d.sleep}));
// Settings > Account: the account page when signed in, otherwise the sign-in page.
function accountSheet(mode){
  if(!Cloud.on)return sheet("Account",`<p>Accounts aren't available right now. Your data is saved on this device.</p>`,null,{back:settingsSheet});
  if(Cloud.user)return signedInSheet();
  authView(mode||(S.uid||hasDataLocal()?"in":"up"));
}
function signedInSheet(){
  sheet("Account",`<div class="card"><div class="ready"><div class="ico">${svgI.user}</div><div class="grow"><h3 style="word-break:break-all;text-transform:none">${esc(Cloud.user.email||"")}</h3><small class="mut" style="font-size:14px" id="acst">${esc(Cloud.label())}</small></div></div></div>
  <p class="note">Your data is saved on this device and in your account. Changes sync by themselves. If you use two devices at once, the most recent change wins.</p>
  <button class="btn full" style="margin-top:12px" data-x="sync">Sync now</button>
  <button class="btn full" style="margin-top:8px" data-x="out">Sign out</button>
  <button class="btn delo full" style="margin-top:8px" data-x="del">Delete my account</button>`,b=>{
    const upd=()=>{const e=b.querySelector("#acst");if(e&&e.isConnected)e.textContent=Cloud.label();else document.removeEventListener("steady-cloud",upd)};document.addEventListener("steady-cloud",upd);
    b.querySelector("[data-x=sync]").onclick=async()=>{await Cloud.push(true);await Cloud.pull();toast(Cloud.state==="ok"?"Synced":Cloud.label())};
    b.querySelector("[data-x=out]").onclick=async()=>{await Cloud.signOut();authView("in");toast("Signed out. Your data is still on this device.")};
    b.querySelector("[data-x=del]").onclick=()=>confirmDel("your account and the copy of your data stored in it. What's on this device stays",async()=>{try{await Cloud.deleteAccount();authView("up");toast("Account deleted")}catch(e){toast(Cloud.msg(e))}},"Delete your account?");
  },{back:settingsSheet});
}
// This device and the account both hold real data. The person picks which to keep; nothing is merged or lost silently.
function chooseSheet(r){
  const sum=s=>{const n=Object.keys(s.days||{}).filter(k=>{const d=s.days[k];return d.foods.length||d.work.length||d.steps||d.check||d.sleep}).length;return n+" day"+(n===1?"":"s")+" of logs"+(s.profile&&s.profile.name?" · "+esc(s.profile.name):"")};
  sheet("Which data do you want to keep?",`<p>This device and your account each have Steady data. Pick the one to keep. The other is replaced.</p>
  <div class="card" style="margin-top:12px"><h3>This device</h3><p class="mut" style="font-size:15px">${sum(S)}</p><button class="btn full" style="margin-top:10px" data-x="dev">Keep this device's data</button></div>
  <div class="card"><h3>My account</h3><p class="mut" style="font-size:15px">${sum(r)}</p><button class="btn full" style="margin-top:10px" data-x="acc">Use my account's data</button></div>
  <p class="note">Not sure? Close this and nothing changes. You'll be asked again next time, and you can copy a backup first under Settings, Back Up or Restore.</p>`,b=>{
    b.querySelector("[data-x=dev]").onclick=()=>{closeSheet();Cloud.choose(false,r).then(()=>{toast("Kept this device's data");firstRun()})};
    b.querySelector("[data-x=acc]").onclick=()=>{closeSheet();Cloud.choose(true,r).then(()=>{toast("Using your account's data");firstRun()})};
  });
}
// Show the sign-in page straight away when index.html marked this device as signed out.
if(document.documentElement.classList.contains("gate")){if(Cloud.on)authView(hasDataLocal()||S.uid?"in":"up");else ungate()}
if(Cloud.on)setTimeout(()=>Cloud.init(),0);
