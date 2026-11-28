/* "Find your direction": a few questions about what she enjoys, what matters to her and what is realistic
   (time, money, how she likes to work), then the 2-3 directions that fit best, each with why and a realistic
   first month. Ideas that don't fit well get a kind note and better-fitting alternatives. All on her phone. */

const D_INTERESTS = [['fashion','👗 Fashion & clothes'],['beauty','💄 Beauty & skincare'],['accessories','💍 Accessories & jewellery'],['perfume','🌸 Perfume & oud'],
 ['media','📸 Photos & videos'],['people','💬 Talking to people / selling'],['decor','🎨 Decorating & gift boxes'],['teach','🧑‍🏫 Teaching / helping'],
 ['online','💻 Computers & online things'],['organise','🗂️ Organising & planning'],['writing','✍️ Writing'],['trading','📈 Trading & markets (like Forex)']];
const D_VALUES = [['own','🏠 Something of my own'],['safe','🛟 Feeling safe with money'],['express','🎨 Expressing myself'],['family','👨‍👩‍👧 Helping my family'],['grow','🌱 Learning & growing']];
const D_TIME = [['Under 2 hours',1.5],['2–5 hours',4.5],['5–10 hours',9],['More than 10',12]];
const D_MONEY = ['Nothing for now','Under 500 AED','500–2,000 AED','More than 2,000 AED'];
const D_QS = [
 {k:'love', q:'Which of these interest you?', hint:'Choose as many as you like.', multi:true, opts:D_INTERESTS},
 {k:'asked', q:'What do people compliment you on, or ask your help with?', hint:'Choose any. It is okay if you are not sure.', multi:true, opts:[...D_INTERESTS,['none','🤍 Not sure yet']]},
 {k:'value', q:'What matters most to you right now?', opts:D_VALUES},
 {k:'time', q:'Realistically, around your shifts, how much free time do you have in a week?', opts:D_TIME.map(t=>[t[0],t[0]])},
 {k:'money', q:'How much money could you put in to start?', opts:D_MONEY.map(m=>[m,m])},
 {k:'where', q:'Where would you rather work on it?', opts:[['online','📱 Online, from my phone'],['inperson','🤝 In person, with people around me'],['both','✨ Both are fine']]},
 {k:'with', q:'Do you prefer working…', opts:[['alone','🌙 Mostly on my own'],['people','👯 With people'],['both','✨ Either']]},
 {k:'slow', q:'When results come slowly, what usually happens?', opts:[['quit','😮‍💨 I lose motivation quickly'],['wins','🌱 I need small wins to keep going'],['patient','🧘 I can be patient']]},
 {k:'proud', q:'In a year, what would make you really proud of yourself?', text:true}
];
/* realistic directions that fit around long shifts. time = hours a week to start, money 0 none to 3 more */
const DIRS = [
 {id:'preloved', icon:'👗', name:'Sell preloved clothes online', tags:['fashion','people','media'], values:['own','safe'], time:3, money:0, where:'online', with:'alone', type:'business',
  month:['Pick 10 pieces you no longer wear','Photograph them nicely in daylight','Post them on Instagram, TikTok or a selling app','Sell your first 3 pieces']},
 {id:'shop', icon:'🛍️', name:'Small online clothing shop (e.g. abayas or dresses)', tags:['fashion','people','media'], values:['own','express'], time:5, money:2, where:'online', with:'both', type:'business',
  smaller:'Start with preloved or 5–10 pieces before buying stock', month:['Choose one style you love (e.g. abayas)','Find one supplier and compare 3 prices','Buy a small first batch of 5–10 pieces','Open a shop page and post 3 times a week']},
 {id:'accessories', icon:'💍', name:'Accessories & jewellery shop', tags:['accessories','fashion','media'], values:['own','express'], time:3, money:1, where:'online', with:'alone', type:'business',
  month:['Choose a style (minimal, gold, statement…)','Order a small first batch of 15–20 pieces','Photograph them styled with outfits','Sell to friends first, then online']},
 {id:'perfume', icon:'🌸', name:'Perfume & oud samples', tags:['perfume','people'], values:['own'], time:3, money:2, where:'both', with:'people', type:'business',
  smaller:'Start with 2 scents and small sample bottles', month:['Pick 3 popular scents','Make small sample bottles','Offer them to friends and colleagues','Ask for feedback and note what sells']},
 {id:'skincare', icon:'🧴', name:'Beauty & skincare products', tags:['beauty','people'], values:['own'], time:4, money:2, where:'both', with:'people', type:'business',
  smaller:'Start by sharing honest reviews of products you already use', month:['Choose 3 products you truly trust','Find a reliable supplier','Share before/after or routine posts','Make your first 5 sales']},
 {id:'styling', icon:'🪞', name:'Outfit styling help for others', tags:['fashion','people','teach'], values:['express','own'], time:2, money:0, where:'both', with:'people', type:'business',
  month:['Style 3 friends for free','Take before/after photos (with permission)','Share them on a page','Offer your first paid styling session']},
 {id:'fashioncontent', icon:'📸', name:'Fashion & outfit content creator', tags:['fashion','media','beauty'], values:['express','grow'], time:3, money:0, where:'online', with:'alone', type:'social',
  month:['Choose your platform','Decide your style or theme','Post 3 outfit videos a week','Notice which posts people love']},
 {id:'beautycontent', icon:'💄', name:'Beauty & makeup content creator', tags:['beauty','media'], values:['express','grow'], time:3, money:0, where:'online', with:'alone', type:'social',
  month:['Choose your platform','Film one simple everyday look','Post 3 times a week','Reply to every comment']},
 {id:'makeup', icon:'💅', name:'Makeup or nails for friends & events', tags:['beauty','people'], values:['own','express'], time:4, money:1, where:'inperson', with:'people', type:'business',
  smaller:'Practise on friends and build photos first', month:['Practise on 3 friends','Take good photos of each look','Offer it for weekends and occasions','Check what permits are needed where you live']},
 {id:'giftbox', icon:'🎁', name:'Gift boxes & occasion decorations', tags:['decor','media'], values:['own','express'], time:4, money:1, where:'both', with:'both', type:'business',
  month:['Make 2 sample boxes','Photograph them beautifully','Offer them for birthdays and Eid','Take your first 3 orders']},
 {id:'smm', icon:'📱', name:'Social media helper for small shops', tags:['media','online','people'], values:['grow','own'], time:4, money:0, where:'online', with:'both', type:'business',
  month:['Learn the basics with free videos','Help one small shop for a month','Ask them for a short review','Find your first paying client']},
 {id:'assistant', icon:'💻', name:'Online assistant or simple freelance work', tags:['online','organise','writing'], values:['grow','safe'], time:4, money:0, where:'online', with:'alone', type:'business',
  month:['Make a simple profile on a freelance site','List 3 things you can do well','Apply for 5 small tasks','Finish your first task']},
 {id:'tutor', icon:'🧑‍🏫', name:'Teaching or tutoring a skill or language', tags:['teach','people'], values:['family','grow'], time:3, money:0, where:'both', with:'people', type:'business',
  month:['Choose what you will teach','Offer one free trial lesson','Ask friends to share','Get your first regular student']},
 {id:'pod', icon:'👕', name:'Your own designs on t-shirts & bags (printed on order)', tags:['fashion','decor','online'], values:['express','own'], time:3, money:0, where:'online', with:'alone', type:'business',
  month:['Make 5 simple designs on your phone','Upload them to a print-on-order site','Share them with friends','Make your first sale']},
 {id:'writing', icon:'✍️', name:'Writing captions & posts for brands', tags:['writing','online','media'], values:['grow','express'], time:3, money:0, where:'online', with:'alone', type:'business',
  month:['Write 5 sample captions for a brand you like','Make a simple page to show them','Offer help to 3 small shops','Get your first client']},
 {id:'trading', icon:'📈', name:'Learn Forex trading (practice first)', only:'trading', tags:['trading'], values:['grow','own'], time:3, money:0, where:'online', with:'alone', type:'other',
  note:'Good to know: trading takes months of learning, and most beginners lose money at first. Practise with a free demo account (pretend money) first. Later, only use money you are fine to lose.',
  month:['Learn the basics with free lessons (pairs, pips, risk)','Open a free demo account with pretend money','Practise and write down every trade and why','After 4 weeks, look back at what worked']},
 {id:'cushion', icon:'🛟', name:'Build a savings cushion', tags:[], values:['safe','family'], time:0.5, money:0, where:'both', with:'alone', type:'saving',
  month:['Decide the amount you want to reach','Choose a fixed amount to save after each salary','Keep it in a separate place','Watch it grow every month']}
];

const discoverCard = mk('div','card discover');
function dAnswers(){ return (discovery()||{}).answers||null; }
function scoreDirs(a){
 const hours = (D_TIME.find(t=>t[0]===a.time)||[0,3.5])[1], money = Math.max(0, D_MONEY.indexOf(a.money));
 const picked = [...(a.love||[]), ...(a.asked||[])];
 return DIRS.filter(d=>!d.only || picked.includes(d.only)).map(d=>{
  let s = 0; const why = [], block = [];
  const loves = (a.love||[]).filter(x=>d.tags.includes(x)), asked = (a.asked||[]).filter(x=>d.tags.includes(x));
  s += loves.length*3 + asked.length*2;
  const listOf = arr => arr.length>1 ? arr.slice(0,-1).join(', ')+' and '+arr[arr.length-1] : arr[0];
  if(loves.length) why.push(`you enjoy ${listOf(loves.map(x=>D_INTERESTS.find(i=>i[0]===x)[1].replace(/^\S+\s/,'').replace(' & ',' and ').toLowerCase()))}`);
  if(asked.length && !loves.length) why.push('people already come to you for this');
  if(d.values.includes(a.value)){ s += 2; why.push(`it gives you ${({own:'something of your own',safe:'more security',express:'a way to express yourself',family:'a way to help your family',grow:'room to learn and grow'})[a.value]}`); }
  if(d.time > hours){ s -= 3; block.push(`it needs about ${d.time} hours a week`); } else why.push(`it fits your ${a.time ? a.time.toLowerCase() : 'free time'}`);
  if(d.money > money){ s -= 3; block.push('it needs more money to start'); } else if(d.money===0) why.push('it needs no money to start');
  if(a.where==='online' && d.where==='inperson') s -= 2; if(a.where==='inperson' && d.where==='online') s -= 1;
  if(a.with==='alone' && d.with==='people') s -= 1;
  if(a.slow==='quit' && d.time<=3) s += 1;
  if(d.id==='cushion' && a.value==='safe') s += 3;
  return {d, s, why, block, interest: loves.length+asked.length};
 }).sort((x,y)=>y.s-x.s);
}
function perWeekFor(a){ return ({'Under 2 hours':2,'2–5 hours':3,'5–10 hours':4,'More than 10':5})[a.time] || 3; }
function startFrom(d, a, reasons){
 const steps = a.slow==='quit' || a.slow==='wins' ? d.month.flatMap(m=>[m]).slice(0,4) : d.month;
 return {name:d.name, why:reasons, preset:{type:d.type, steps, perWeek:perWeekFor(a)}};
}
function renderDiscover(){
 discoverCard.replaceChildren(mk('h2',null,'🧭 Find your direction'));
 const a = dAnswers();
 if(!a){
  discoverCard.append(mk('p','hint','Not sure what you want yet? Answer a few questions about what you enjoy and what is realistic for you, and get directions that fit you.'));
  const go = mk('button','btn','Start · about 3 minutes'); go.type = 'button'; go.onclick = () => askDiscover(); discoverCard.append(go);
  return;
 }
 const ranked = scoreDirs(a), fits = ranked.filter(r=>r.s>0 && !r.block.length).slice(0,3);
 // every interest she picked gets at least one direction (up to 4 shown)
 (a.love||[]).forEach(t=>{ if(fits.length>=4 || fits.some(f=>f.d.tags.includes(t))) return;
  const extra = ranked.find(r=>r.d.tags.includes(t) && !r.block.length && !fits.includes(r)); if(extra) fits.push(extra); });
 discoverCard.append(mk('p','hint', fits.length ? 'Based on your answers, these could fit you best. They are ideas, not rules. You choose.' : 'Your answers did not point to one clear direction yet, and that is completely okay. Here are some to explore.'));
 (fits.length ? fits : ranked.slice(0,3)).forEach((r,i)=>{
  const box = mk('div','dir'+(i===0?' top':''));
  box.append(mk('b',null,`${r.d.icon} ${r.d.name}`));
  if(r.d.note) box.append(mk('p','dirlater',r.d.note));
  if(r.d.id==='trading') box.append(mk('p','dirwhy', D_MONEY.indexOf(a.money)<=0
   ? '💡 You need no money for this. A free demo account lets you learn and practise with pretend money.'
   : '💡 Even if you have money ready, keep it aside for now. Practise with the demo for a few months first, then start small.'));
  if(r.why.length) box.append(mk('p','dirwhy',`Why it fits: ${r.why.slice(0,3).join('; ')}.`));
  const m = mk('details','dirmonth'); const sum = mk('summary',null,'A realistic first month'); m.append(sum);
  const ol = mk('ol'); r.d.month.forEach(x=>ol.append(mk('li',null,x))); m.append(ol); box.append(m);
  const btns = mk('div','ideabtns');
  const add = mk('button','link','Add to my ideas'); add.type = 'button';
  add.onclick = async () => { const idea = {id:pid(), kind:'idea', name:r.d.name, why:`It fits me: ${r.why.slice(0,2).join(', ')}.`, answers:{}, preset:startFrom(r.d,a).preset}; if(await pPut(idea)){ toast('Added to your ideas 💡'); renderTasksX(); } };
  const start = mk('button','link','Start this →'); start.type = 'button'; start.onclick = () => editProject(null, startFrom(r.d, a, `It fits me: ${r.why.slice(0,2).join(', ')}.`));
  btns.append(add, start); box.append(btns); discoverCard.append(box);
 });
 // things she'd enjoy but that are not realistic yet: kindly, with a smaller start
 const later = ranked.filter(r=>r.block.length && r.interest>0).slice(0,2);
 if(later.length){
  discoverCard.append(mk('div','sub','You would enjoy these, maybe a little later'));
  later.forEach(r=>discoverCard.append(mk('p','dirlater',`${r.d.icon} ${r.d.name}: ${r.block.join(' and ')}. ${r.d.smaller ? 'A smaller start: '+r.d.smaller.toLowerCase()+'.' : ''}`)));
 }
 if(a.proud) discoverCard.append(mk('p','dirproud',`You said a year from now you would be proud of: "${a.proud}"`));
 const row = mk('div','ideabtns');
 const redo = mk('button','link','Answer again'); redo.type = 'button'; redo.onclick = () => askDiscover();
 const copy = mk('button','link','Copy my answers'); copy.type = 'button';
 copy.onclick = async () => { try{ await navigator.clipboard.writeText(answersText(a)); toast('Copied. You can share them with someone you trust'); }catch(e){ toast("Couldn't copy on this phone"); } };
 row.append(redo, copy); discoverCard.append(row);
}
function answersText(a){
 const name = (q,v) => { const o = (q.opts||[]).find(x=>x[0]===v); return o ? o[1].replace(/^\S+\s/,'') : v; };
 return D_QS.map(q=>{ const v = a[q.k]; if(v==null || v==='' || (Array.isArray(v)&&!v.length)) return null;
  return `${q.q}\n- ${Array.isArray(v) ? v.map(x=>name(q,x)).join(', ') : q.text ? v : name(q,v)}`; }).filter(Boolean).join('\n\n');
}
function askDiscover(){
 const ans = {...(dAnswers()||{})}; let i = 0;
 const show = () => openSheet(box=>{
  const q = D_QS[i];
  box.append(mk('small','arprog',`${i+1} of ${D_QS.length}`), mk('h2',null,q.q));
  if(q.hint) box.append(mk('p','hint',q.hint));
  const next = async () => { if(i<D_QS.length-1){ i++; show(); } else { const rec = {...(discovery()||{id:'discover', kind:'discover'}), answers:ans, at:TODAY}; if(await pPut(rec)){ closeSheet(); petals(); renderTasksX(); toast('Here are the directions that fit you 🧭'); } } };
  if(q.text){
   const t = mk('textarea'); t.maxLength = 300; t.placeholder = 'Write anything… (optional)'; t.value = ans[q.k]||''; t.setAttribute('aria-label',q.q);
   const b = mk('button','btn','See my directions'); b.type = 'button'; b.onclick = () => { ans[q.k] = t.value.trim(); next(); };
   box.append(t, b);
  } else {
   const opts = mk('div','qopts'+(q.multi?' multi':''));
   let chosen = q.multi ? [...(ans[q.k]||[])] : null;
   const go = mk('button','btn','Next'); go.type = 'button';
   q.opts.forEach(([v,label])=>{ const b = mk('button', (q.multi ? chosen.includes(v) : ans[q.k]===v) ? 'on' : '', label); b.type = 'button';
    b.onclick = () => { if(q.multi){ chosen = chosen.includes(v) ? chosen.filter(x=>x!==v) : [...chosen, v]; b.classList.toggle('on'); go.disabled = !chosen.length; } else { ans[q.k] = v; next(); } };
    opts.append(b); });
   box.append(opts);
   if(q.multi){ go.disabled = !chosen.length; go.onclick = () => { ans[q.k] = chosen; next(); }; box.append(go); }
  }
  if(i>0){ const back = mk('button','link','Back'); back.type = 'button'; back.onclick = () => { i--; show(); }; box.append(back); }
 });
 show();
}

/* ideas she adds herself: if the honest answers show it does not fit well right now, say so kindly and point to better fits */
const decideBase = renderDecide;
renderDecide = function(){
 decideBase();
 const a = dAnswers();
 decideCard.querySelectorAll('.idea').forEach((row, idx)=>{
  const list = ideas().map(i=>({i, s:scoreOf(i)})).sort((x,y)=>(y.s||0)-(x.s||0));
  const it = list[idx] && list[idx].i; if(!it || !it.answers) return;
  const ans = it.answers, hard = [];
  if(ans.fit!=null && ans.fit<=1) hard.push('it may be hard to fit around your shifts');
  if(ans.money!=null && ans.money<=1) hard.push('it needs quite a lot of money to start');
  if(ans.excite!=null && ans.excite<=1) hard.push('it does not seem to excite you much');
  if(!hard.length) return;
  const note = mk('p','dirlater',`This one might be hard right now: ${hard.join(', ')}. That is okay, it can wait.`);
  if(a){ const alt = scoreDirs(a).filter(r=>r.s>0 && !r.block.length && r.d.name!==it.name).slice(0,2);
   if(alt.length) note.textContent += ` Directions that may fit you better: ${alt.map(r=>r.d.icon+' '+r.d.name).join(' · ')}.`; }
  row.querySelector('.ideabtns').before(note);
 });
};
renderTasksX = function(){ return loadProjects().then(()=>{ renderDiscover(); renderDecide(); renderProjects(); renderProjToday(); }); };
document.getElementById('tasks').prepend(discoverCard);
