/* Mood graph (My month): her mood over the last 4 weeks as one line, gaps on days she didn't check in,
   dots coloured by mood, period days marked underneath, and a gentle this-week vs last-week line. */
function moodGraphCard(){
 const card = mk('div','card moodgraph');
 card.append(mk('h2',null,'Your mood over 4 weeks'));
 const keys = lastDays(28);
 const pts = keys.map((k,i)=>{ const d = S.days[k]; return {k, i, m: d && d.checkin && d.mood ? Number(d.mood) : null, per: !!(d && d.period)}; });
 const have = pts.filter(p=>p.m);
 if(have.length<2){ card.append(mk('p','hint','After a few check-ins, your mood line shows up here.')); return card; }

 // layout: one axis, mood 1 (low) to 5 (good)
 const W = 340, H = 180, L = 30, R = 8, T = 10, B = 34;
 const x = i => L + i*(W-L-R)/27, y = m => T + (5-m)*(H-T-B)/4;
 const NS = 'http://www.w3.org/2000/svg', el = (tag, attrs) => { const n = document.createElementNS(NS, tag); for(const a in attrs) n.setAttribute(a, attrs[a]); return n; };
 const svg = el('svg',{viewBox:`0 0 ${W} ${H}`, class:'mgsvg', role:'img'});
 const avg = have.reduce((s,p)=>s+p.m,0)/have.length;
 svg.setAttribute('aria-label', `Mood over the last 4 weeks: ${have.length} check-ins, mostly ${moodName(Math.round(avg)).toLowerCase()}.`);

 // recessive grid + mood labels on the left
 [1,2,3,4,5].forEach(m=>{
  svg.append(el('line',{x1:L, x2:W-R, y1:y(m), y2:y(m), class:'mggrid'}));
  const t = el('text',{x:L-8, y:y(m)+5, 'text-anchor':'end', class:'mgemo'}); t.textContent = MOODS[m]; svg.append(t);
 });
 // week labels along the bottom
 [0,7,14,21].forEach(i=>{ const t = el('text',{x:x(i), y:H-6, class:'mgaxis'}); t.textContent = fromKey(keys[i]).toLocaleDateString(LOC(),{day:'numeric',month:'short'}); svg.append(t); });
 const tToday = el('text',{x:x(27), y:H-6, 'text-anchor':'end', class:'mgaxis'}); tToday.textContent = 'Today'; svg.append(tToday);

 // the line, broken where she skipped a day
 let seg = [];
 const flush = () => { if(seg.length>1) svg.append(el('polyline',{points:seg.map(p=>`${x(p.i)},${y(p.m)}`).join(' '), class:'mgline'})); seg = []; };
 pts.forEach(p=>{ if(p.m) seg.push(p); else flush(); }); flush();

 // period days: a small mark under the plot
 if(typeof cycleOn!=='function' || cycleOn()) pts.filter(p=>p.per).forEach(p=>svg.append(el('circle',{cx:x(p.i), cy:H-B+9, r:3, class:'mgper'})));

 // dots, with a bigger invisible tap area
 const detail = mk('p','mgdetail','Tap a dot to see the day.');
 have.forEach(p=>{
  const dot = el('circle',{cx:x(p.i), cy:y(p.m), r:4.5, fill:MOOD_COLORS[p.m-1], class:'mgdot'});
  const hit = el('circle',{cx:x(p.i), cy:y(p.m), r:11, class:'mghit', tabindex:0});
  const info = `${fromKey(p.k).toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short'})} · ${MOODS[p.m]} ${moodName(p.m)}${p.per ? ' · period day' : ''}`;
  const t = el('title',{}); t.textContent = info; hit.append(t);
  const show = () => { svg.querySelectorAll('.mgdot.sel').forEach(d=>d.classList.remove('sel')); dot.classList.add('sel'); detail.textContent = info; };
  hit.addEventListener('click', show); hit.addEventListener('focus', show); hit.addEventListener('mouseenter', show);
  svg.append(dot, hit);
 });
 card.append(svg, detail);
 if(svg.querySelector('.mgper')){ const k = mk('p','mgkey'); k.append(mk('i'), document.createTextNode('Period days')); card.append(k); }

 // this week vs last week
 const week = arr => { const ms = arr.filter(p=>p.m).map(p=>p.m); return ms.length>=2 ? ms.reduce((a,b)=>a+b,0)/ms.length : null; };
 const now = week(pts.slice(21)), before = week(pts.slice(14,21));
 if(now!=null){
  const line = mk('div','mgweeks');
  const box = (label, v) => { const b = mk('div','mgweek'); b.append(mk('small',null,label), mk('b',null, v==null ? '–' : `${MOODS[Math.round(v)]} ${moodName(Math.round(v))}`)); return b; };
  line.append(box('Last week', before), box('This week', now));
  card.append(line);
  if(before!=null){
   const diff = now-before;
   card.append(mk('p','mgtrend', diff>=0.5 ? 'This week has felt a little lighter than last week 🌱'
    : diff<=-0.5 ? 'This week has felt heavier than last week. Be extra gentle with yourself 💗'
    : 'About the same as last week.'));
  }
 }
 return card;
}
const monthBaseGraph = renderProgress;
renderProgress = function(){
 monthBaseGraph();
 const sec = document.getElementById('progress'), cal = sec.querySelector('.month');
 const g = moodGraphCard(); cal ? cal.before(g) : sec.prepend(g);
};
