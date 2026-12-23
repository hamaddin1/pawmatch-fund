// PawMatch Fund QA suite — extracts the app script and tests pure logic.
const fs = require("fs");
const html = fs.readFileSync(__dirname + "/../app/index.html", "utf8");
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];

let store = {};
global.localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; },
  key: i => Object.keys(store)[i] ?? null,
  get length(){ return Object.keys(store).length; }
};
const els = {};
function el(id){ return els[id] || (els[id] = {value:"1", innerHTML:"", textContent:"", dataset:{}, addEventListener(){}, setAttribute(){}}); }
els.home={value:"0"}; els.act={value:"1"}; els.kids={value:"0"}; els.exp={value:"1"};
els.hrs={value:"3"}; els.bud={value:"150"};
global.document = { getElementById: el, querySelectorAll: () => [], documentElement: {} };

(0,eval)(script + "\n;globalThis.__x={PETS,T,MODEL,rankPets,scorePet,clampUser,esc,claimMeal,hasClaimed,claimStatus,render,setLang,buildShareHash,parseShareHash,shareLink,saveState,restoreState,clearSavedData,copyShareLink,validateInputs,checkStale,SAVE_KEY};");
const {PETS,T,MODEL,rankPets,scorePet,clampUser,esc,claimMeal,hasClaimed,claimStatus,render,setLang,buildShareHash,parseShareHash,shareLink,saveState,restoreState,clearSavedData,copyShareLink,validateInputs,checkStale,SAVE_KEY} = globalThis.__x;

let pass = 0, fail = 0; const fails = [];
function check(name, cond){ if(cond){pass++;} else {fail++; fails.push(name);} }

const calm = {home:0,act:0,kids:0,exp:0,hrs:2,bud:100};
const active = {home:2,act:2,kids:2,exp:2,hrs:6,bud:300};

check("6 pets in catalogue", PETS.length === 6);
check("rank returns 6", rankPets(calm).length === 6);
check("scores in (0,1)", rankPets(calm).every(r => r.p > 0 && r.p < 1));
check("sorted descending", (()=>{const r=rankPets(active);return r.every((x,i)=>i===0||r[i-1].p>=x.p);})());
check("calm apartment top is a cat", rankPets(calm)[0].pet.kind === "Cat");
check("active yard top is a dog", rankPets(active)[0].pet.kind === "Dog");
check("strong profile reaches 60% eligibility", rankPets(active)[0].eligible === true);
check("eligibility flag matches 0.6 threshold", rankPets(calm).every(r => r.eligible === (r.p >= 0.6)));
check("every pet has explanation or warning", rankPets(active).every(r => r.why.length + r.warn.length > 0));
check("budget warning when underfunded", scorePet(PETS[1], {home:2,act:2,kids:0,exp:2,hrs:6,bud:10}, T.en).warn.length > 0);
check("kid warning for unproven pet", scorePet(PETS[0], {home:0,act:0,kids:2,exp:0,hrs:2,bud:200}, T.en).warn.some(w=>/kids/.test(w)));
check("clampUser fixes NaN/negative/huge", (()=>{const u=clampUser({home:99,act:-5,kids:"x",exp:2,hrs:-1,bud:1e9});
  return u.home===2&&u.act===0&&u.kids===0&&u.hrs===0&&u.bud===2000;})());
check("empty budget does not crash", rankPets({home:0,act:0,kids:0,exp:0,hrs:0,bud:0}).length === 6);
check("deterministic ranking", JSON.stringify(rankPets(active).map(r=>r.pet.id)) ===
                              JSON.stringify(rankPets(active).map(r=>r.pet.id)));
check("Urdu strings present", typeof T.ur.find === "string" && T.ur.find.length > 3);
check("Urdu explanations render", scorePet(PETS[2], calm, T.ur).why.length > 0);
check("esc() neutralises HTML", esc('<img src=x onerror=1>') === "&lt;img src=x onerror=1&gt;");
check("first claim succeeds", claimMeal("milo") === true);
check("duplicate claim blocked", claimMeal("milo") === false);
check("claim recorded", hasClaimed("milo") === true);
check("other pet still claimable", claimMeal("kopi") === true);
check("simulated sponsor labelled in EN", /simulated/i.test(T.en.fund));
check("simulated sponsor labelled in UR", /simulated/i.test(T.ur.fund));
check("not-a-probability honesty EN", /not a probability/i.test(T.en.honesty));
check("CSP meta present", /Content-Security-Policy/.test(html));
check("no external resources", !/(src|href)\s*=\s*"https?:/i.test(html));
check("no API keys in app", !/(api[_-]?key|secret|token)\s*[:=]/i.test(script));
check("render produces top-3 + table", (()=>{render();return /Milo|Kopi|Siti|Bella|Raja|Ah Boy/.test(els.out.innerHTML) && /<table>/.test(els.allPets.innerHTML);})());


// --- Phase 16 tests ---
check("CSP script hash matches inline script (no unsafe-inline script)", (()=>{const c=require("crypto");const h=c.createHash("sha256").update(script).digest("base64");return html.includes("script-src 'sha256-"+h+"'") && !/script-src 'unsafe-inline'/.test(html);})());
check("no inline onclick handlers", !/onclick\s*=/.test(html));
check("Urdu script strings present", /[\u0600-\u06FF]/.test(T.urd.find) && /simulated/.test(T.urd.fund));
check("Urdu script explanations render", scorePet(PETS[2], calm, T.urd).why.length > 0);
check("setLang urd sets RTL", (()=>{setLang("urd"); const ok=document.documentElement.dir==="rtl"&&document.documentElement.lang==="ur"; setLang("en"); return ok&&document.documentElement.dir==="ltr";})());
check("all pets have ur+urd kind/trait", PETS.every(p=>p.kindUr&&p.traitUr&&p.kindUrd&&p.traitUrd));
check("invalid pet claim rejected", claimMeal("no-such-pet", active) === false);
check("ineligible claim rejected", claimMeal("raja", calm) === false && !hasClaimed("raja"));
check("claim status recorded simulated", (()=>{const st=claimStatus("milo"); return st&&st.status==="simulated-claimed"&&st.mealRM===2;})());
check("each top-3 eligibility independent", rankPets(active).slice(0,3).every(r=>r.eligible===(r.p>=0.6)));
check("render shows per-pet sponsor or not-eligible", (()=>{render(); return /data-claim=|already claimed|Below 60%/.test(els.out.innerHTML);})());
check("displayed % floor never overstates eligibility", (()=>{render(); const m=[...els.out.innerHTML.matchAll(/(\d+)%/g)].map(x=>+x[1]); return m.every(v=>v<=100);})());
check("boundary budget=0/hrs=16 no crash", rankPets({home:2,act:2,kids:2,exp:2,hrs:16,bud:0}).length===6);
check("missing fields clamped", rankPets({}).length===6);
check("table wrapped for mobile overflow", /tablewrap/.test(html));

// --- Phase 17 tests ---
check("meta description + favicon present", /name="description"/.test(html) && /rel="icon"/.test(html));
check("mobile inputmode on numeric fields", /id="hrs"[^>]*inputmode="decimal"/.test(html) && /id="bud"[^>]*inputmode="numeric"/.test(html));
check("table headers scoped", /scope="col"/.test(html));
check("Roman Urdu lang tag ur-Latn", (()=>{setLang("ur"); const ok=document.documentElement.lang==="ur-Latn"&&document.documentElement.dir==="ltr"; setLang("en"); return ok;})());
check("no dead strong strings", !/strong:\(n,rm\)/.test(script));
check("claim fails honestly when storage unavailable", (()=>{const orig=global.localStorage.setItem;
  global.localStorage.setItem=()=>{throw new Error("denied");};
  const r=claimMeal("bella", active); global.localStorage.setItem=orig;
  return r===false && !hasClaimed("bella");})());
check("root index.html in sync with app", fs.readFileSync(__dirname+"/../index.html","utf8")===html);
check("all 3 languages have every key", (()=>{const k=Object.keys(T.en);
  return ["ur","urd"].every(l=>k.every(key=>key in T[l]));})());
check("warnings in all languages", ["en","ur","urd"].every(l=>scorePet(PETS[3],calm,T[l]).warn.length>0));
check("sponsor simulated labelled URD + claim demo labelled", /simulated/.test(T.urd.fund) && /demo|ڈیمو/i.test(T.en.claim+T.ur.claim+T.urd.claim));

// --- Kami audit 23 Dec 2026: data-save + multi-device share ---
check("kami audit: inputs+language saved to localStorage", /setItem\(SAVE_KEY/.test(script));
check("kami audit: saved state restored on load", /setLang\(restoreState\(\)\)/.test(script));
check("kami audit: clear saved data", /removeItem\(SAVE_KEY\)/.test(script) && !/localStorage\.clear\(\)/.test(script));
check("kami audit: share link hash carries inputs", /#m=/.test(script) && /parseShareHash\(location\.hash\)/.test(script));
check("kami audit: root and app index identical", fs.readFileSync(__dirname+"/../index.html","utf8")===html);

// --- Phase 19 safe improvements ---
const p19user = {home:2,act:2,kids:1,exp:2,hrs:5,bud:250};
check("p19 share hash create carries inputs+language", buildShareHash(p19user,"urd") === "#m=2,2,1,2,5,250&l=urd");
check("p19 share hash parse round-trip", (()=>{const p=parseShareHash(buildShareHash(p19user,"ur"));
  return p && p.lang==="ur" && p.user.home===2 && p.user.bud===250 && p.user.hrs===5;})());
check("p19 old share link without language still parses", (()=>{const p=parseShareHash("#m=0,1,0,1,3,150");
  return p && p.lang===null && p.user.act===1;})());
check("p19 invalid share hash rejected", parseShareHash("#m=1,2")===null && parseShareHash("")===null && parseShareHash("#x=1")===null);
check("p19 share link full URL with language", shareLink("https://example.test/app/",p19user,"ur") === "https://example.test/app/#m=2,2,1,2,5,250&l=ur");
check("p19 share/clear/note translated Roman Urdu", /Share link copy karen/.test(T.ur.shareBtn) && /Save data clear karen/.test(T.ur.clearBtn) && /is device par save/.test(T.ur.savedNote));
check("p19 share/clear/note translated Urdu script RTL text", /[\u0600-\u06FF]/.test(T.urd.shareBtn) && /[\u0600-\u06FF]/.test(T.urd.clearBtn) && /[\u0600-\u06FF]/.test(T.urd.savedNote) && /[\u0600-\u06FF]/.test(T.urd.clearConfirm));
check("p19 device-only duplicate claim explained all languages", /device only/i.test(T.en.savedNote) && /sirf is device par/.test(T.ur.savedNote) && /صرف اس ڈیوائس پر/.test(T.urd.savedNote));
check("p19 sponsor simulated in saved note all languages", ["en","ur","urd"].every(l=>/simulated/i.test(T[l].savedNote)));
check("p19 setLang updates share/clear buttons + note (ur-Latn)", (()=>{setLang("ur");
  const ok=els.shareBtn.textContent===T.ur.shareBtn && els.clearBtn.textContent===T.ur.clearBtn &&
           els.savedNote.textContent===T.ur.savedNote && document.documentElement.lang==="ur-Latn"; setLang("en"); return ok;})());
check("p19 setLang updates buttons + RTL (urd)", (()=>{setLang("urd");
  const ok=els.shareBtn.textContent===T.urd.shareBtn && els.clearBtn.textContent===T.urd.clearBtn &&
           document.documentElement.dir==="rtl" && document.documentElement.lang==="ur"; setLang("en"); return ok;})());
check("p19 restore from shared link preserves language+inputs", (()=>{global.location={hash:"#m=2,2,1,2,5,250&l=urd",origin:"https://example.test",pathname:"/app/"};
  const l=restoreState(); return l==="urd" && +els.home.value===2 && +els.bud.value===250;})());
check("p19 restore/reload from saved state", (()=>{global.location={hash:"",origin:"https://example.test",pathname:"/app/"};
  els.home.value="1"; els.act.value="0"; els.kids.value="2"; els.exp.value="1"; els.hrs.value="4"; els.bud.value="200";
  setLang("ur"); const saved=saveState(); els.home.value="0"; els.bud.value="150";
  const l=restoreState(); setLang("en");
  return saved===true && l==="ur" && +els.home.value===1 && +els.bud.value===200 && +els.kids.value===2;})());
check("p19 clear confirmation cancel keeps data", (()=>{store[SAVE_KEY]="x"; store["pawmatch_claim_milo"]="y"; store["other_site_key"]="keep";
  const r=clearSavedData(global.localStorage, ()=>false);
  return r===false && store[SAVE_KEY]==="x" && store["pawmatch_claim_milo"]==="y";})());
check("p19 clear removes only PawMatch data, unrelated kept", (()=>{let asked="";
  const r=clearSavedData(global.localStorage, msg=>{asked=msg; return true;});
  return r===true && !(SAVE_KEY in store) && !("pawmatch_claim_milo" in store) && store["other_site_key"]==="keep" && asked.length>10;})());
check("p19 storage failure handled honestly", (()=>{const bad={setItem(){throw new Error("denied");},getItem(){throw new Error("denied");},removeItem(){throw new Error("denied");},length:0,key:()=>null};
  return saveState(bad)===false && restoreState(bad)==="en";})());
check("p19 model weights unchanged", JSON.stringify(MODEL.w)==="[2.281,1.9214,1.4891,1.3798,0.4738,0.5324]" && MODEL.b===-6.247);
check("p19 metrics file unchanged (synthetic ROC-AUC/Precision@3)", (()=>{const m=JSON.parse(fs.readFileSync(__dirname+"/../ml/evaluation_results.json","utf8"));
  const l=m.find(x=>x.model==="logistic_learned"); return Math.abs(l.roc_auc-0.8892462666594464)<1e-12 && l.precision_at_3===0.9;})());
check("p19 no localStorage.clear anywhere", !/localStorage\.clear/.test(script));

// --- Phase 21: validation, explanations, stale protection, demo label, mobile ---
els.home.value="0"; els.act.value="1"; els.kids.value="0"; els.exp.value="1"; els.hrs.value="3"; els.bud.value="150";
setLang("en");
const vBase={home:0,act:1,kids:0,exp:1,hrs:3,bud:150};
check("p21 validation accepts valid incl decimal hours", validateInputs({...vBase,hrs:"3.5",bud:"0"}).ok===true);
check("p21 validation rejects negative hours", validateInputs({...vBase,hrs:"-1"}).ok===false);
check("p21 validation rejects negative budget", validateInputs({...vBase,bud:"-50"}).ok===false);
check("p21 validation rejects empty hours/budget", validateInputs({...vBase,hrs:""}).ok===false && validateInputs({...vBase,bud:"  "}).ok===false);
check("p21 validation rejects non-numeric", validateInputs({...vBase,hrs:"abc"}).ok===false && validateInputs({...vBase,bud:"12x"}).ok===false);
check("p21 validation rejects excessive hours/budget", validateInputs({...vBase,hrs:"17"}).ok===false && validateInputs({...vBase,bud:"2001"}).ok===false && validateInputs({...vBase,bud:"999999"}).ok===false);
check("p21 validation rejects scientific/hex notation", validateInputs({...vBase,hrs:"1e1"}).ok===false && validateInputs({...vBase,bud:"0x10"}).ok===false);
check("p21 validation rejects bad dropdown value", validateInputs({...vBase,home:3}).ok===false && validateInputs({...vBase,kids:""}).ok===false);
check("p21 validation boundary 0/16 and RM0/RM2000 ok", validateInputs({home:2,act:2,kids:2,exp:2,hrs:16,bud:2000}).ok===true && validateInputs({home:0,act:0,kids:0,exp:0,hrs:0,bud:0}).ok===true);
check("p21 error messages translated all languages", /0 to 16/.test(T.en.errHours) && /0 se 16/.test(T.ur.errHours) && /[\u0600-\u06FF]/.test(T.urd.errHours) && /RM0 se RM2,000/.test(T.ur.errBudget) && /[\u0600-\u06FF]/.test(T.urd.errBudget));
check("p21 invalid render keeps old results + error + share disabled", (()=>{const before=els.out.innerHTML;
  els.hrs.value="-2"; const r=render();
  const ok=r===false && els.out.innerHTML===before && /0 to 16/.test(els.inputError.textContent) &&
           els.inputError.hidden===false && els.shareBtn.disabled===true && els.staleNote.hidden===false;
  els.hrs.value="3"; return ok && render()===true && els.shareBtn.disabled===false && els.inputError.hidden===true;})());
check("p21 invalid error shown in Roman Urdu and Urdu", (()=>{els.bud.value="";
  setLang("ur"); const urOk=/Budget mahana/.test(els.inputError.textContent);
  setLang("urd"); const urdOk=/[\u0600-\u06FF]/.test(els.inputError.textContent);
  els.bud.value="150"; setLang("en"); return urOk&&urdOk&&els.inputError.hidden===true;})());
check("p21 stale detection marks outdated + disables share", (()=>{els.bud.value="200"; checkStale();
  const ok=els.staleNote.hidden===false && /outdated/.test(els.staleNote.textContent) && els.shareBtn.disabled===true;
  return ok;})());
check("p21 stale share refused, clipboard untouched", (()=>{let called=false;
  const p=copyShareLink({writeText:async()=>{called=true;}});
  return called===false && p instanceof Promise;})());
check("p21 stale meal claim refused", claimMeal("siti")===false && !hasClaimed("siti"));
check("p21 stale inputs not persisted over last validated", (()=>{saveState();
  const s=JSON.parse(store[SAVE_KEY]); return s.user.bud===150;})());
check("p21 Find recalculates, clears stale, claim works once", (()=>{const r=render();
  return r===true && els.staleNote.hidden===true && els.shareBtn.disabled===false &&
         claimMeal("siti")===true && claimMeal("siti")===false;})());
check("p21 tampered share hash out-of-range rejected", parseShareHash("#m=0,1,0,1,99,150&l=en")===null && parseShareHash("#m=0,1,0,1,3,-5&l=en")===null && parseShareHash("#m=9,1,0,1,3,150")===null);
check("p21 every pet: all six factors explained, all languages", ["en","ur","urd"].every(l=>
  rankPets({home:1,act:1,kids:2,exp:0,hrs:2,bud:100},T[l]).every(r=>r.why.length+r.warn.length===6)));
check("p21 partial home/energy explained (not silent)", (()=>{const r=scorePet(PETS[1],{home:1,act:1,kids:0,exp:2,hrs:6,bud:300},T.en);
  return r.warn.some(w=>/partly suits/.test(w)) && r.warn.some(w=>/differs somewhat/.test(w));})());
check("p21 partial budget/time explain coverage %", (()=>{const r=scorePet(PETS[3],{home:2,act:2,kids:0,exp:2,hrs:2,bud:100},T.en);
  return r.warn.some(w=>/covers about 50%/.test(w)) && r.warn.filter(w=>/covers about/.test(w)).length===2;})());
check("p21 no-kids factor explained positively", scorePet(PETS[0],calm,T.en).why.some(w=>/no kids at home/.test(w)));
check("p21 score ceiling honest: perfect fit floors to 86%, never 100", (()=>{const r=scorePet(PETS[0],{home:0,act:0,kids:0,exp:0,hrs:2,bud:100},T.en);
  return Math.floor(r.p*100)===86 && r.p<0.87;})());
check("p21 score range/ceiling note all languages", ["en","ur","urd"].every(l=>/86%/.test(T[l].scoreNote) && /60%/.test(T[l].scoreNote)));
check("p21 lower-score reason rendered", (()=>{render(); return /pull this score down/.test(els.out.innerHTML);})());
check("p21 DEMO ONLY banner prominent all languages", ["en","ur","urd"].every(l=>{setLang(l);
  return els.demoBanner.textContent.indexOf("DEMO ONLY — NO REAL DONATION")===0;}) && (setLang("en"),true));
check("p21 DEMO ONLY label inside sponsor claim area", (()=>{render(); return /DEMO ONLY — NO REAL DONATION/.test(els.out.innerHTML);})());
check("p21 mobile viewport meta", /name="viewport" content="width=device-width,initial-scale=1"/.test(html));
check("p21 mobile grid cannot overflow narrow screens", /minmax\(min\(160px,100%\),1fr\)/.test(html));
check("p21 mobile table scrolls inside wrapper", /\.tablewrap\{overflow-x:auto\}/.test(html));
check("p21 touch targets at least 44px (secondary buttons)", /button\.secondary\{[^}]*min-height:44px/.test(html));
check("p21 share/clear actions wrap on narrow screens", /\.actions\{display:flex;flex-wrap:wrap/.test(html));
check("p21 small-screen breakpoint present", /@media\(max-width:520px\)/.test(html));
check("p21 inputs 16px font (no mobile auto-zoom)", /select,input\{[^}]*font-size:16px/.test(html));
check("p21 RTL rules + long share URL wraps", /\[dir=rtl\] th/.test(html) && /#savedNote\{overflow-wrap:anywhere\}/.test(html));
check("p21 no fixed pixel width wider than a phone", ![...html.matchAll(/(?<!max-)(?<!min-)width:(\d+)px/g)].some(m=>+m[1]>360));
check("p21 model weights file hash unchanged", (()=>{const c=require("crypto");
  const h=c.createHash("sha256").update(fs.readFileSync(__dirname+"/../ml/model_weights.json")).digest("hex");
  return h==="b9ed46dcd37f9b0fd0cb63b08b1469322ffcfb77eaa79892ecbd664eb37936d2";})());
check("p21 metrics file hash unchanged", (()=>{const c=require("crypto");
  const h=c.createHash("sha256").update(fs.readFileSync(__dirname+"/../ml/evaluation_results.json")).digest("hex");
  return h==="0e577981b1053d1d79762f8bebd39b7ef80101ec2ba398d1033bff2f8430c3f0";})());
check("p21 refresh persistence: saved validated state restores", (()=>{global.location={hash:"",origin:"https://example.test",pathname:"/app/"};
  els.home.value="2"; els.act.value="2"; els.kids.value="1"; els.exp.value="2"; els.hrs.value="5"; els.bud.value="250";
  setLang("ur"); saveState(); els.bud.value="150"; els.home.value="0";
  const l=restoreState(); const ok=l==="ur"&&+els.home.value===2&&+els.bud.value===250;
  setLang("en"); return ok;})());
async function p21asyncTests(){
  global.location={hash:"",origin:"https://example.test",pathname:"/app/"};
  els.home.value="0"; els.act.value="1"; els.kids.value="0"; els.exp.value="1"; els.hrs.value="3"; els.bud.value="200";
  setLang("en"); render();
  let copied=""; const ok1=await copyShareLink({writeText:async t=>{copied=t;}});
  check("p21 share link carries latest validated inputs + language", ok1===true && copied==="https://example.test/app/#m=0,1,0,1,3,200&l=en");
  els.bud.value="250"; checkStale(); let called=false;
  const ok2=await copyShareLink({writeText:async()=>{called=true;}});
  check("p21 stale share async refused, clipboard untouched", ok2===false && called===false && /outdated/.test(els.savedNote.textContent));
  render(); copied="";
  const ok3=await copyShareLink({writeText:async t=>{copied=t;}});
  check("p21 after Find, share carries updated inputs", ok3===true && /#m=0,1,0,1,3,250&l=en/.test(copied));
  const parsed=parseShareHash(copied.slice(copied.indexOf("#")));
  check("p21 shared link reproduces same ranking on another phone", parsed!==null &&
    JSON.stringify(rankPets(parsed.user).map(r=>r.pet.id))===JSON.stringify(rankPets({home:0,act:1,kids:0,exp:1,hrs:3,bud:250}).map(r=>r.pet.id)));
}

const p19async = [(async()=>{
    global.location={hash:"",origin:"https://example.test",pathname:"/app/"}; setLang("ur");
    let copied=""; const ok1=await copyShareLink({writeText:async t=>{copied=t;}});
    check("p19 clipboard success shows translated copied note", ok1===true && /&l=ur/.test(copied) && /copy ho gaya/.test(els.savedNote.textContent));
    setLang("en");
    const ok2=await copyShareLink({writeText:async ()=>{throw new Error("denied");}});
    check("p19 clipboard failure falls back to showing link", ok2===false && els.savedNote.textContent.indexOf("Share link: https://")===0);
    const ok3=await copyShareLink(null);
    check("p19 no clipboard API falls back to showing link", ok3===false && /Share link:/.test(els.savedNote.textContent));
  })()];
Promise.all(p19async).then(()=>p21asyncTests()).then(()=>{
  console.log(`QA: ${pass+fail} tests, ${pass} passed, ${fail} failed`);
  if (fails.length) console.log("FAILED:", fails.join(" | "));
  process.exit(fail ? 1 : 0);
});
