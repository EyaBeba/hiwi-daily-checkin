/* Projects: her journey toward something she wants (saving, social media, a business, anything).
   - "Help me decide": thoughtful questions per idea, then a gentle comparison.
   - Each project: why, a goal, a target date, how many days a week she hopes to work on it.
   - Daily: one tap on Today. ✓ (optional note / amount) or ✗ with one tap for what got in the way.
   - Journey: dots per day, progress, pace, and the reasons she misses, always framed kindly. */

const P_TYPES = {
 saving:{icon:'💰', name:'Saving', unit:'AED', count:'saved', steps:['Decide what I am saving for','Pick an amount to save each week','Open a separate place for this money']},
 social:{icon:'📱', name:'Social media', unit:'posts', count:'posts', steps:['Choose my platform','Decide what my page is about','Write 5 post ideas','Post my first video or photo']},
 business:{icon:'🛍️', name:'Business', unit:'', count:'', steps:['Write what I will sell and to whom','Find out what it costs to start','Ask 3 people if they would buy it','Make my first sale']},
 other:{icon:'✨', name:'Something else', unit:'', count:'', steps:['Write the very first small step']}
};
const MISS = [
 ['tired','😴','Too tired','On tired days, a 5-minute step still counts. Resting without guilt is fine too.'],
 ['shift','⏰','Long shift / no time','On long-shift days, try a tiny step, like writing down one idea.'],
 ['stuck','🤷','Not sure what to do next','Add a very small next step, so you always know where to start.'],
 ['mood','💭',"Didn't feel like it","That's okay. Starting for just 2 minutes often brings the feeling back."],
 ['forgot','🙈','Forgot','Try doing it right after your evening check-in, so one reminds you of the other.'],
 ['other','✏️','Something else','Whatever it was, it is information, not failure.']
];
/* Questions that help her find out what she really wants, not just what sounds good. */
const DECIDE = [
 {k:'excite', q:'When you imagine doing this every week, how do you feel?', a:['😩 Drained','😐 Unsure','🙂 Interested','😊 Excited','🤩 Can\'t wait']},
 {k:'self', q:'Would you still do it if nobody noticed or praised it for a while?', a:['No','Probably not','Maybe','Probably yes','Yes, it\'s for me']},
 {k:'proud', q:'Imagine six months from now, having done it. How do you feel?', a:['Nothing changed','A little better','Good','Proud','So proud of myself']},
 {k:'fit', q:'With your shifts, does it fit your life right now?', a:['Hardly','A stretch','With some effort','Mostly','Easily']},
 {k:'money', q:'What does it need to get started?', a:['A lot of money','Quite a bit','Some money','A little','Almost nothing']},
 {k:'learn', q:'Do you have the skills, or are you excited to learn them?', a:['Neither yet','Not really','Some of them','Mostly','Yes, or I\'m excited to learn']}
];
const WHY = {excite:'it excites you', self:'you would do it even without anyone noticing', proud:'future you would be proud', fit:'it fits your life now', money:'it is easy to start', learn:'you can do it, or want to learn'};

S.projects = null;
let pLoading = null;
function loadProjects(){ if(S.projects!==null || !db) return Promise.resolve(); return pLoading || (pLoading = getAll('projects').then(r=>{ S.projects = r; }).catch(()=>{ S.projects = []; })); }
async function pPut(rec){ if(await put('projects', rec)){ S.projects = (S.projects||[]).filter(x=>x.id!==rec.id).concat(rec); return true; } return false; }
const ideas = () => (S.projects||[]).filter(x=>x.kind==='idea');
const discovery = () => (S.projects||[]).find(x=>x.kind==='discover');
const projs = () => (S.projects||[]).filter(x=>x.kind==='project');
const active = () => projs().filter(x=>!x.paused && !x.done);
const pid = () => Date.now()+'-'+Math.random().toString(36).slice(2,6);
const yesterday = () => addDays(TODAY,-1);
const fmtD = (k,o={day:'numeric',month:'short'}) => fromKey(k).toLocaleDateString(LOC(),o);
const nf = n => Number(n||0).toLocaleString();

/* ---------- numbers for a project ---------- */
function stats(p){
 const logs = p.logs||{}, keys = Object.keys(logs);
 const worked = keys.filter(k=>logs[k].did);
 const total = worked.reduce((s,k)=>s+(Number(logs[k].amount)||0),0) + (Number(p.startAt)||0);
 const steps = p.steps||[], stepsDone = steps.filter(s=>s.done).length;
 const numeric = Number(p.target)>0;
 const pct = numeric ? Math.min(100, Math.round(total/Number(p.target)*100)) : (steps.length ? Math.round(stepsDone/steps.length*100) : null);
 const week = lastDays(7).filter(k=>logs[k] && logs[k].did).length;
 // pace: compare progress with how far through the time she planned we are
 let pace = null;
 if(p.by && pct!=null){
  const span = Math.max(1, daysBetween(p.start, p.by)), gone = Math.min(span, Math.max(0, daysBetween(p.start, TODAY)));
  const expected = gone/span*100;
  if(gone>=3) pace = pct >= expected+10 ? 'ahead' : pct >= expected-15 ? 'ontrack' : 'slower';
  if(pct>=100) pace = 'reached';
 }
 const missCount = {}; keys.filter(k=>!logs[k].did && logs[k].why).forEach(k=>missCount[logs[k].why]=(missCount[logs[k].why]||0)+1);
 const topMiss = Object.entries(missCount).sort((a,b)=>b[1]-a[1])[0];
 return {worked:worked.length, total, numeric, pct, steps:steps.length, stepsDone, week, pace, topMiss, missed:Object.values(missCount).reduce((a,b)=>a+b,0)};
}
const PACE = {
 ahead:'Ahead of your plan ✨',
 ontrack:'On track 🌱',
 slower:'A little slower than planned, and that is okay. Every step still counts.',
 reached:'You reached your goal! 🎉'
};
function weekLine(p, st){
 const hope = p.perWeek||4;
 if(st.week>=hope) return `You worked on it ${st.week} days this week, just as you hoped 🌱`;
 if(st.week>0) return `${st.week} of your ${hope} hoped-for days this week. Every step counts.`;
 return `A new week is a fresh start. Even one small step counts.`;
}

/* ---------- Today: one line per active project ---------- */
const todayBox = mk('div','projtoday');
(document.querySelector('.lookrow') || document.querySelector('.quick-card')).before(todayBox);
async function renderProjToday(){
 await loadProjects();
 todayBox.replaceChildren();
 const list = active(); if(!list.length || VIEW!==TODAY){ todayBox.hidden = true; return; }
 todayBox.hidden = false;
 list.forEach(p=>{
  const t = P_TYPES[p.type]||P_TYPES.other, logs = p.logs||{};
  // gently catch up on yesterday, once, if it was left blank
  const y = yesterday();
  if(!logs[y] && p.start<=y && !(p.skipAsk||{})[y]){
   const row = mk('div','ptrow ask');
   row.append(mk('span','ptq',`Yesterday, did you get to work on ${t.icon} ${p.name}?`));
   const b = mk('div','ptbtns');
   const yes = mk('button','ptyes','✓ Yes'), no = mk('button','ptno','Not that day'), skip = mk('button','link','Skip');
   [yes,no,skip].forEach(x=>x.type='button');
   yes.onclick = () => logDay(p, y, true); no.onclick = () => logDay(p, y, false);
   skip.onclick = async () => { await pPut({...p, skipAsk:{...(p.skipAsk||{}), [y]:true}}); renderProjToday(); };
   b.append(yes, no, skip); row.append(b); todayBox.append(row);
  }
  const row = mk('div','ptrow');
  const log = logs[TODAY];
  const name = mk('button','ptname',`${t.icon} ${p.name}`); name.type = 'button'; name.onclick = () => openProject(p.id);
  if(log){
   row.append(name, mk('span','ptdone', log.did ? `✓ Done for today 🌱${log.amount?` · +${nf(log.amount)} ${t.unit||''}`:''}` : `${(MISS.find(m=>m[0]===log.why)||MISS[5])[1]} Not today, that's okay`));
   const undo = mk('button','link','Change'); undo.type = 'button'; undo.onclick = () => logDay(p, TODAY, null); row.append(undo);
  } else {
   row.append(name, mk('span','ptq','A small step today?'));
   const b = mk('div','ptbtns'); const yes = mk('button','ptyes','✓'), no = mk('button','ptno','✗');
   yes.type = no.type = 'button'; yes.setAttribute('aria-label','Yes, I worked on it'); no.setAttribute('aria-label','Not today');
   yes.onclick = () => logDay(p, TODAY, true); no.onclick = () => logDay(p, TODAY, false);
   b.append(yes, no); row.append(b);
  }
  todayBox.append(row);
 });
}
/* ✓ asks for an optional note (and amount, if the goal is a number); ✗ asks for one tap on the reason */
function logDay(p, k, did){
 const t = P_TYPES[p.type]||P_TYPES.other;
 if(did===null){ const logs = {...(p.logs||{})}; delete logs[k]; pPut({...p, logs}).then(()=>{ renderProjToday(); }); return; }
 openSheet(box=>{
  const when = k===TODAY ? 'today' : 'yesterday';
  if(did){
   box.append(mk('h2',null,`${t.icon} Nice, a step for ${p.name} 🌱`));
   const note = mk('input'); note.maxLength = 120; note.placeholder = `What did you do ${when}? (optional)`; note.setAttribute('aria-label','What did you do?');
   let amt = null;
   if(Number(p.target)>0){ amt = mk('input'); amt.type = 'number'; amt.inputMode = 'decimal'; amt.min = '0'; amt.placeholder = p.type==='saving' ? `How much did you add? (${p.unit||t.unit})` : `How many ${p.unit||t.unit||'units'}? (optional)`; amt.setAttribute('aria-label','Amount'); }
   const save = mk('button','btn','Save'); save.type = 'button';
   save.onclick = async () => {
    const before = stats(p).pct;
    const entry = {did:true, note:note.value.trim()}; const a = amt && Number(amt.value); if(a>0) entry.amount = a;
    const next = {...p, logs:{...(p.logs||{}), [k]:entry}};
    if(await pPut(next)){ closeSheet(); toast(); petals(); milestone(before, stats(next).pct, next); renderProjToday(); }
   };
   box.append(note); if(amt) box.append(amt); box.append(save);
  } else {
   box.append(mk('h2',null,'That is okay 💗'), mk('p','hint',`What got in the way ${when}? This only helps you notice patterns.`));
   const grid = mk('div','missgrid');
   MISS.forEach(([id,ic,label])=>{ const b = mk('button',null,`${ic} ${label}`); b.type = 'button';
    b.onclick = async () => { if(await pPut({...p, logs:{...(p.logs||{}), [k]:{did:false, why:id}}})){ closeSheet(); toast(); renderProjToday(); } };
    grid.append(b); });
   box.append(grid);
  }
  const cancel = mk('button','link','Cancel'); cancel.type = 'button'; cancel.onclick = () => closeSheet(); box.append(cancel);
 });
}
function milestone(before, after, p){
 if(before==null || after==null) return;
 const hit = [25,50,75,100].find(m=>before<m && after>=m);
 if(hit) setTimeout(()=>toast(hit===100 ? `You reached your goal for ${p.name}! 🎉` : `${hit}% of the way to your ${p.name} goal ✨`), 900);
}

/* ---------- Tasks tab: decide + projects ---------- */
const decideCard = mk('div','card decide'), projCard = mk('div','card projects');
document.getElementById('tasks').prepend(decideCard, projCard);
function scoreOf(idea){ const a = idea.answers||{}; const ks = DECIDE.map(d=>d.k).filter(k=>a[k]!=null); return ks.length ? ks.reduce((s,k)=>s+(a[k]+1),0)/ks.length : null; }
function renderDecide(){
 decideCard.replaceChildren(mk('h2',null,'💡 Help me decide'), mk('p','hint','Not sure which project to start? Add your ideas and answer a few honest questions about each one.'));
 const list = ideas().map(i=>({i, s:scoreOf(i)})).sort((a,b)=>(b.s||0)-(a.s||0));
 list.forEach(({i,s},rank)=>{
  const row = mk('div','idea');
  const top = mk('div','ideatop'); top.append(mk('b',null,i.name));
  if(s!=null){ const bar = mk('div','bar'); const f = mk('i'); f.style.width = Math.round(s/5*100)+'%'; f.style.background = 'var(--rose)'; bar.append(f); top.append(bar); }
  row.append(top);
  if(s!=null && rank===0 && list.filter(x=>x.s!=null).length>1){
   const a = i.answers, best = Object.keys(WHY).filter(k=>a[k]!=null).sort((x,y)=>a[y]-a[x]).slice(0,2).map(k=>WHY[k]);
   row.append(mk('p','ideawhy',`This one stands out: ${best.join(' and ')}.`));
  }
  if(i.why) row.append(mk('p','ideanote',`"${i.why}"`));
  const btns = mk('div','ideabtns');
  const redo = mk('button','link', s==null ? 'Answer the questions' : 'Answer again'); redo.type = 'button'; redo.onclick = () => askIdea(i);
  const go = mk('button','link','Start this project →'); go.type = 'button'; go.onclick = () => editProject(null, i);
  const del = mk('button','link','Remove'); del.type = 'button';
  del.onclick = async () => { if(!del.classList.contains('armed')){ del.classList.add('armed'); del.textContent='Remove?'; setTimeout(()=>{ del.classList.remove('armed'); del.textContent='Remove'; },3000); return; }
   if(await delP(i.id)) renderTasksX(); };
  btns.append(redo, go, del); row.append(btns); decideCard.append(row);
 });
 if(list.length>1) decideCard.append(mk('p','hint small','There is no wrong choice. You can start more than one, or switch later.'));
 const add = mk('button','lookadd','+ Add an idea'); add.type = 'button'; add.onclick = () => askIdea(null); decideCard.append(add);
}
const delP = async id => { if(await del('projects', id)){ S.projects = S.projects.filter(x=>x.id!==id); return true; } return false; };
function askIdea(existing){
 const idea = existing ? {...existing, answers:{...(existing.answers||{})}} : {id:pid(), kind:'idea', name:'', why:'', answers:{}};
 let step = existing ? 1 : 0;
 const show = () => openSheet(box=>{
  if(step===0){
   box.append(mk('h2',null,'💡 What is the idea?'));
   const n = mk('input'); n.maxLength = 60; n.placeholder = 'e.g. Start a small cake business'; n.value = idea.name; n.setAttribute('aria-label','Idea');
   const w = mk('textarea'); w.maxLength = 300; w.placeholder = 'Why does this matter to you? (optional)'; w.value = idea.why; w.setAttribute('aria-label','Why it matters');
   const next = mk('button','btn','Next'); next.type = 'button';
   next.onclick = () => { if(!n.value.trim()){ n.focus(); return; } idea.name = n.value.trim(); idea.why = w.value.trim(); step = 1; show(); };
   box.append(n, w, next); setTimeout(()=>n.focus(),0);
  } else {
   const d = DECIDE[step-1];
   box.append(mk('small','arprog',`${idea.name} · ${step} of ${DECIDE.length}`), mk('h2',null,d.q));
   const opts = mk('div','qopts');
   d.a.forEach((label,j)=>{ const b = mk('button', idea.answers[d.k]===j?'on':'', label); b.type = 'button';
    b.onclick = async () => { idea.answers[d.k] = j; if(step<DECIDE.length){ step++; show(); } else { if(await pPut(idea)){ closeSheet(); renderTasksX(); toast('Saved. Have a look at how your ideas compare 💡'); } } };
    opts.append(b); });
   box.append(opts);
   if(step>1){ const back = mk('button','link','Back'); back.type = 'button'; back.onclick = () => { step--; show(); }; box.append(back); }
  }
 });
 show();
}
function renderProjects(){
 projCard.replaceChildren(mk('h2',null,'🚀 My projects'));
 const list = projs().sort((a,b)=>(a.done-b.done)||(a.paused-b.paused)||(b.created-a.created));
 if(!list.length) projCard.append(mk('p','hint','When you know what you want to work toward, start it here. You will log one small step a day, and see how far you have come.'));
 list.forEach(p=>{
  const t = P_TYPES[p.type]||P_TYPES.other, st = stats(p);
  const row = mk('button','projrow'); row.type = 'button'; row.onclick = () => openProject(p.id);
  const top = mk('div','ideatop'); top.append(mk('b',null,`${t.icon} ${p.name}`), mk('small',null, p.done ? 'Done 🎉' : p.paused ? 'Paused' : st.pace ? PACE[st.pace].split('.')[0] : `${st.worked} ${st.worked===1?'day':'days'} so far`));
  row.append(top);
  if(st.pct!=null){ const bar = mk('div','bar'); const f = mk('i'); f.style.width = st.pct+'%'; f.style.background = 'var(--rose)'; bar.append(f); row.append(bar); }
  projCard.append(row);
 });
 const add = mk('button','lookadd','+ Start a project'); add.type = 'button'; add.onclick = () => editProject(null, null); projCard.append(add);
}
function renderTasksX(){ loadProjects().then(()=>{ renderDecide(); renderProjects(); renderProjToday(); }); }

/* ---------- create / edit a project ---------- */
function editProject(existing, fromIdea, preset){
 const pre = preset || (fromIdea && fromIdea.preset) || {};
 const p = existing ? {...existing} : {id:pid(), kind:'project', name:fromIdea?fromIdea.name:'', why:fromIdea?fromIdea.why:'', type:pre.type||'other', target:'', unit:'', by:'', perWeek:pre.perWeek||4, start:TODAY, created:Date.now(), logs:{}, steps:[]};
 openSheet(box=>{
  box.append(mk('h2',null, existing ? 'Edit project' : '🚀 Start a project'));
  const types = mk('div','chips'); let type = p.type;
  Object.entries(P_TYPES).forEach(([k,t])=>{ const b = mk('button', k===type?'on':'', `${t.icon} ${t.name}`); b.type = 'button';
   b.onclick = () => { type = k; types.querySelectorAll('button').forEach(x=>x.classList.toggle('on', x===b)); goalRow(); }; types.append(b); });
  const name = mk('input'); name.maxLength = 50; name.placeholder = 'Name, e.g. My cake page'; name.value = p.name; name.setAttribute('aria-label','Project name');
  const why = mk('textarea'); why.maxLength = 300; why.placeholder = 'Why am I doing this? (I will see this every time)'; why.value = p.why||''; why.setAttribute('aria-label','Why');
  const goal = mk('div','goalrow');
  const target = mk('input'); target.type = 'number'; target.inputMode = 'decimal'; target.min = '0'; target.value = p.target||''; target.setAttribute('aria-label','Goal number');
  const unit = mk('input'); unit.maxLength = 20; unit.value = p.unit||''; unit.setAttribute('aria-label','Unit');
  const goalRow = () => {
   goal.replaceChildren();
   const t = P_TYPES[type];
   if(type==='business' || type==='other'){ goal.append(mk('small','fq','Your progress will follow the steps you tick off. You can also add a number goal if you like.')); }
   target.placeholder = type==='saving' ? 'Goal amount, e.g. 5000' : type==='social' ? 'Goal, e.g. 50 posts or 1000 followers' : 'Number goal (optional)';
   if(!unit.value) unit.placeholder = t.unit || 'unit, e.g. orders';
   const r = mk('div','pair'); r.append(target, unit); goal.append(r);
  };
  goalRow();
  const by = mk('input'); by.type = 'date'; by.value = p.by||''; by.min = TODAY; by.setAttribute('aria-label','Target date');
  const byLab = mk('small','fq','I would like to get there by (optional)');
  const days = mk('div','chips daychips'); let perWeek = p.perWeek||4;
  [1,2,3,4,5,6,7].forEach(n=>{ const b = mk('button', n===perWeek?'on':'', String(n)); b.type = 'button'; b.onclick = () => { perWeek = n; days.querySelectorAll('button').forEach(x=>x.classList.toggle('on', x===b)); }; days.append(b); });
  const save = mk('button','btn', existing ? 'Save' : 'Start 🚀'); save.type = 'button';
  save.onclick = async () => {
   if(!name.value.trim()){ name.focus(); return; }
   const t = P_TYPES[type];
   const next = {...p, name:name.value.trim(), why:why.value.trim(), type, target:Number(target.value)>0 ? Number(target.value) : '', unit:unit.value.trim() || t.unit, by:by.value||'', perWeek};
   if(!existing && !next.steps.length) next.steps = (pre.steps||t.steps).map(s=>({id:pid(), text:s, done:false}));
   if(await pPut(next)){ if(fromIdea) await delP(fromIdea.id); closeSheet(); renderTasksX(); if(!existing){ petals(); toast(`${next.name} has started 🚀 You'll see it on Today.`); } }
  };
  box.append(types, name, why, mk('small','fq','My goal'), goal, byLab, by, mk('small','fq','How many days a week would I like to work on it?'), days, save);
  const cancel = mk('button','link','Cancel'); cancel.type = 'button'; cancel.onclick = () => closeSheet(); box.append(cancel);
  if(!existing) setTimeout(()=>name.focus(),0);
 });
}

/* ---------- a project's journey ---------- */
function openProject(id){
 const p = projs().find(x=>x.id===id); if(!p) return;
 const t = P_TYPES[p.type]||P_TYPES.other, st = stats(p), logs = p.logs||{};
 openSheet(box=>{
  box.classList.add('projsheet');
  box.append(mk('h2',null,`${t.icon} ${p.name}`));
  if(p.why) box.append(mk('p','pwhy',`"${p.why}"`));
  // how far
  if(st.pct!=null){
   const bar = mk('div','bar big'); const f = mk('i'); f.style.width = st.pct+'%'; f.style.background = 'var(--rose)'; bar.append(f);
   box.append(mk('p','pfar', st.numeric ? `${nf(st.total)} of ${nf(p.target)} ${p.unit||''} · ${st.pct}%` : `${st.stepsDone} of ${st.steps} steps · ${st.pct}%`), bar);
  }
  if(st.pace) box.append(mk('p','ppace',PACE[st.pace]));
  if(p.by && st.pace!=='reached') box.append(mk('small','fq',`Your date: ${fmtD(p.by,{day:'numeric',month:'long',year:'numeric'})}`));
  box.append(mk('p','pweek',weekLine(p, st)));
  // journey: last 4 weeks
  const j = mk('div','journey'); const days = lastDays(28);
  days.forEach(k=>{ const l = logs[k]; const d = mk('span', l ? (l.did?'jd yes':'jd no') : (k<p.start?'jd pre':'jd'));
   d.title = `${fmtD(k)} · ${l ? (l.did ? (l.note||'Worked on it')+(l.amount?` (+${nf(l.amount)})`:'') : 'Missed: '+((MISS.find(m=>m[0]===l.why)||MISS[5])[2])) : 'Not logged'}`;
   d.onclick = () => { info.textContent = d.title; }; j.append(d); });
  const info = mk('p','jinfo','Each dot is a day. Tap one to see it.');
  const key = mk('p','jkey'); key.innerHTML = '<i class="jd yes"></i> worked on it <i class="jd no"></i> missed <i class="jd"></i> not logged';
  box.append(mk('div','sub','Your last 4 weeks'), j, info, key);
  // why she misses, kindly
  if(st.topMiss){ const m = MISS.find(x=>x[0]===st.topMiss[0]);
   box.append(mk('div','sub','What gets in the way'), mk('p','pmiss',`${m[1]} ${m[2]}: ${st.topMiss[1]} ${st.topMiss[1]===1?'time':'times'}`), mk('p','hint',m[3])); }
  // next steps
  box.append(mk('div','sub','Next small steps'));
  (p.steps||[]).forEach(s=>{ const lab = mk('label','check'); const cb = mk('input'); cb.type = 'checkbox'; cb.checked = s.done;
   cb.onchange = async () => { const before = stats(p).pct; const steps = p.steps.map(x=>x.id===s.id?{...x, done:cb.checked}:x); const next = {...p, steps};
    if(await pPut(next)){ Object.assign(p,next); milestone(before, stats(next).pct, next); toast(); openProject(p.id); } };
   lab.append(cb, mk('span',null,s.text)); box.append(lab); });
  const addStep = mk('form','addrow'); const si = mk('input'); si.maxLength = 80; si.placeholder = 'Add a small step…'; si.setAttribute('aria-label','New step');
  const sb = mk('button',null,'+'); addStep.append(si, sb);
  addStep.onsubmit = async e => { e.preventDefault(); const v = si.value.trim(); if(!v) return; const next = {...p, steps:[...(p.steps||[]), {id:pid(), text:v, done:false}]}; if(await pPut(next)) openProject(p.id); };
  box.append(addStep);
  // type extras
  if(p.type==='business'){
   box.append(mk('div','sub','My starter plan'));
   const plan = p.plan||{};
   [['what','What will I sell?'],['who','Who is it for?'],['cost','What does it cost to start?'],['first','My very first step']].forEach(([k,label])=>{
    const inp = mk('input'); inp.maxLength = 120; inp.placeholder = label; inp.value = plan[k]||''; inp.setAttribute('aria-label',label);
    inp.onchange = async () => { const next = {...p, plan:{...(p.plan||{}), [k]:inp.value.trim()}}; if(await pPut(next)){ Object.assign(p,next); toast(); } };
    box.append(inp); });
  }
  if(p.type==='social'){
   box.append(mk('div','sub','Post ideas'));
   (p.ideasList||[]).forEach((txt,i)=>{ const r = mk('div','pidea'); r.append(mk('span',null,'💭 '+txt)); const x = mk('button','link','✕'); x.type = 'button'; x.setAttribute('aria-label','Remove idea');
    x.onclick = async () => { const next = {...p, ideasList:p.ideasList.filter((_,j)=>j!==i)}; if(await pPut(next)) openProject(p.id); }; r.append(x); box.append(r); });
   const f = mk('form','addrow'); const ii = mk('input'); ii.maxLength = 100; ii.placeholder = 'An idea for a post…'; ii.setAttribute('aria-label','Post idea'); f.append(ii, mk('button',null,'+'));
   f.onsubmit = async e => { e.preventDefault(); const v = ii.value.trim(); if(!v) return; const next = {...p, ideasList:[...(p.ideasList||[]), v]}; if(await pPut(next)) openProject(p.id); };
   box.append(f);
  }
  // recent notes
  const notes = Object.entries(logs).filter(([,l])=>l.did && (l.note||l.amount)).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,5);
  if(notes.length){ box.append(mk('div','sub','Recent steps')); notes.forEach(([k,l])=>box.append(mk('p','pnote',`${fmtD(k)} · ${l.note||''}${l.amount?` (+${nf(l.amount)} ${p.unit||''})`:''}`))); }
  // actions
  const act = mk('div','lbtns');
  const edit = mk('button','calm','Edit goal or plan'); edit.type = 'button'; edit.onclick = () => editProject(p, null);
  const close = mk('button','btn','Close'); close.type = 'button'; close.onclick = () => { closeSheet(); renderTasksX(); };
  act.append(edit, close); box.append(act);
  const more = mk('div','pmore');
  const pause = mk('button','link', p.paused ? 'Continue project' : 'Pause for now'); pause.type = 'button';
  pause.onclick = async () => { if(await pPut({...p, paused:!p.paused})){ closeSheet(); renderTasksX(); } };
  const done = mk('button','link', p.done ? 'Not finished yet' : 'Mark as done 🎉'); done.type = 'button';
  done.onclick = async () => { if(await pPut({...p, done:!p.done})){ if(!p.done) petals(); closeSheet(); renderTasksX(); } };
  const rm = mk('button','link danger','Delete'); rm.type = 'button';
  rm.onclick = async () => { if(!rm.classList.contains('armed')){ rm.classList.add('armed'); rm.textContent='Delete project?'; setTimeout(()=>{ rm.classList.remove('armed'); rm.textContent='Delete'; },3000); return; }
   if(await delP(p.id)){ closeSheet(); renderTasksX(); } };
  more.append(pause, done, rm); box.append(more);
 });
}

/* ---------- My month ---------- */
function projMonthCard(){
 const list = projs().filter(p=>!p.done || Object.keys(p.logs||{}).some(k=>k>=lastDays(28)[0]));
 if(!list.length) return null;
 const card = mk('div','card projmonth'); card.append(mk('h2',null,'🚀 Your projects this month'));
 list.forEach(p=>{
  const t = P_TYPES[p.type]||P_TYPES.other, st = stats(p), logs = p.logs||{};
  const worked = lastDays(28).filter(k=>logs[k] && logs[k].did).length;
  const row = mk('button','projrow'); row.type = 'button'; row.onclick = () => openProject(p.id);
  const top = mk('div','ideatop'); top.append(mk('b',null,`${t.icon} ${p.name}`), mk('small',null,`${worked} ${worked===1?'day':'days'} this month`)); row.append(top);
  if(st.pct!=null){ const bar = mk('div','bar'); const f = mk('i'); f.style.width = st.pct+'%'; f.style.background = 'var(--rose)'; bar.append(f); row.append(bar); }
  if(st.topMiss){ const m = MISS.find(x=>x[0]===st.topMiss[0]); row.append(mk('small','pmissm',`Most often in the way: ${m[1]} ${m[2].toLowerCase()}`)); }
  card.append(row);
 });
 return card;
}
const monthBaseProj = renderProgress;
renderProgress = function(){ monthBaseProj(); loadProjects().then(()=>{ const sec = document.getElementById('progress'); sec.querySelector('.projmonth')?.remove(); const c = projMonthCard(); if(c){ const g = sec.querySelector('.moodgraph'); g ? g.after(c) : sec.append(c); } }); };
const tasksBaseProj = renderTasks;
renderTasks = function(){ tasksBaseProj(); renderTasksX(); };
const viewBaseProj = renderView;
renderView = function(){ viewBaseProj(); renderProjToday(); };
// keep the Today line fresh when she comes back to Today from another tab
document.querySelector('[data-tab="today"]').addEventListener('click', () => renderProjToday());
