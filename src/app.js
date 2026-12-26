const paths = {
  today:'<circle cx="12" cy="12" r="9"/><path d="M12 6.7V12l3.6 2.2"/>',
  goal:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  stats:'<path d="M4.5 20V12M12 20V4m7.5 16V9" stroke-width="2.8"/>',
  settings:'<circle cx="12" cy="12" r="3.1"/><path d="M10 2.3h4l.7 2.3 2 .9 2.2-1.1 2.8 3-1.2 2.1.7 2.1 1.1.7-.7 3.5-2.4.4-1.5 1.8.2 2.3-3.5 1.6-1.6-1.8h-2.1l-1.8 1.8-3.4-1.8.3-2.4-1.4-1.8-2.4-.5-.5-3.7 2-1.2.6-1.6L3 6.8l3.1-2.7 2 .9 1.3-.6z"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
  grip:'<path stroke-width="3" d="M9 5h.1M15 5h.1M9 12h.1M15 12h.1M9 19h.1M15 19h.1"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  hidden:'<path d="m3 3 18 18M6 6.8A16 16 0 0 0 2 12s3.5 7 10 7q2 0 4-.8M10 5.2Q11 5 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 4M10 10a3 3 0 0 0 4 4"/>',
  organize:'<path d="M4 5h16M4 12h16M4 19h16M8 3v4m8 3v4m-6 3v4"/>',
  moon:'<path d="M20.7 14.1A9 9 0 0 1 9.9 3.3a9 9 0 1 0 10.8 10.8Z"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18"/>',
  prev:'<path d="m15 6-6 6 6 6"/>',next:'<path d="m9 6 6 6-6 6"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',
  network:'<rect x="9" y="2.5" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 8v4m-7 4v-4h14v4"/>',
  cpu:'<rect x="5" y="5" width="14" height="14" rx="2.5"/><rect x="9" y="9" width="6" height="6" rx=".8"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
  math:'<path d="M18 7V4H6l7 8-7 8h12v-3" stroke-width="2.2"/>',
  db:'<ellipse cx="12" cy="5.5" rx="8" ry="3.2"/><path d="M4 5.5v13c0 4 16 4 16 0v-13M4 12c0 4 16 4 16 0"/>',
  code:'<path d="m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>',
  book:'<path d="M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/>',
  cap:'<path d="m2 9 10-5 10 5-10 5zM6 11v6q6 4 12 0v-6m4-2v7"/>',
  play:'<path fill="currentColor" stroke="none" d="M7 5.8Q7 3 9.6 4.5l10 6q2.5 1.5 0 3l-10 6Q7 21 7 18.2z"/>',
  pause:'<path stroke-width="4" d="M8.5 6v12m7-12v12"/>',
  more:'<path stroke-width="3" d="M5 12h.1m6.9 0h.1m6.9 0h.1"/>',
  edit:'<path d="m4 16 13-13 4 4-13 13-5 1zM14 6l4 4"/>',
  check:'<path d="m5 12 5 5L20 6"/>',
  history:'<path d="M3 5v5h5m-5 0a9 9 0 1 1 1 7m8-10v5l3 2"/>'
};
const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
const colors=['#326ff4','#8851e6','#0c9d76','#ea821e','#e4507d','#079ac1','#dc4943','#69738e'];
const symbols=['network','cpu','math','db','code','globe','book','cap'];
const $=q=>document.querySelector(q);
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=n=>String(n).padStart(2,'0');
const time=ms=>{const s=Math.floor(ms/1000);return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(pad).join(':')};
const short=ms=>`${Math.floor(ms/3600000)} h ${pad(Math.floor(ms/60000)%60)} min`;
const day=t=>new Date(t).setHours(0,0,0,0);
function add(t,n){const d=new Date(t);return d.setDate(d.getDate()+n)}
const dateText=(t,options)=>new Date(t).toLocaleDateString(locale(),options);
const capital=t=>t[0].toUpperCase()+t.slice(1);
const iso=t=>{const d=new Date(t);return [String(d.getFullYear()).padStart(4,'0'),pad(d.getMonth()+1),pad(d.getDate())].join('-')};
const fullDate=t=>capital(dateText(t,{weekday:'long',day:'numeric',month:'long',year:'numeric'}));
const hm=t=>new Date(t).toTimeString().slice(0,5);
const button=(action,label,content,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="${action}" aria-label="${esc(label)}" title="${esc(label)}" ${attrs}>${content}</button>`;
function initialState(){
  const subjects=messages.defaults[systemLanguage==='en'?1:0].map((name,id)=>({id,name,color:colors[id],symbol:symbols[id]}));
  return {subjects,sessions:[],goals:{},dark:false,language:'auto'};
}
let db;
let page='today',selected=day(Date.now()),period='week',cursor=selected,lastDay=selected;
const subject=id=>db.subjects.find(x=>x.id===id);
const running=()=>db.sessions.find(s=>s.end===null);
const available=()=>db.subjects.filter(s=>!s.archived);
const visibleSubjects=()=>available().filter(s=>!s.hidden);
let organizing=false;
const nextId=list=>list.reduce((v,s)=>Math.max(v,s.id),0)+1;
const portion=(s,start,end,now)=>Math.max(0,Math.min(end,s.end??now)-Math.max(start,s.start));
function totals(start,end,now){
  const values=new Map(db.subjects.map(s=>[s.id,0]));
  let sum=0,count=0;
  for(const s of db.sessions){
    const duration=portion(s,start,end,now);
    if(!duration)continue;
    sum+=duration; count++;
    values.set(s.subject,values.get(s.subject)+duration);
  }
  return {values,sum,count};
}
const badge=s=>`<span class="badge" style="--c:${s.color}">${icon(s.symbol,23)}</span>`;
const dot=s=>`<span class="dot" style="--c:${s.color}"></span>`;
function sidebar(){
  const scrollTop=$('.sideList')?.scrollTop??0;
  $('#sidebar').innerHTML=`<div class="brand"><img src="tempo.svg" width="37" height="37" alt="">TimeLog</div>
  <nav>${[['today',tr('today')],['stats',tr('stats')],['settings',tr('settings')]].map(([key,title])=>button('page:'+key,title,icon(key)+title,page===key?'current':'')).join('')}</nav>
  <div class="sideList"><div class="sideTitle">${tr('subjects')}${button('new',tr('addSubject'),icon('plus',18),'mini')}</div>
  ${visibleSubjects().map(s=>`<div class="sideSubject" draggable="true" data-subject="${s.id}">
    ${dot(s)}${icon('grip',16)}
    <span class="truncate" data-action="edit:${s.id}" title="${esc(s.name)} · ${tr('drag')}">${esc(s.name)}</span>
    ${button('edit:'+s.id,tr('edit',{name:s.name}),icon('edit',15),'mini sideEdit','aria-haspopup="dialog"')}
  </div>`).join('')}</div>
  ${button('theme',tr('dark'),icon('moon')+tr('dark')+'<span class="switch"></span>','theme','role="switch" aria-checked="'+db.dark+'"')}`;
  $('.sideList').scrollTop=scrollTop;
}
function dateNav(label,disabled,calendar=false){
  return `<div class="dates">${calendar?`<label class="picker">${icon('calendar',17)}${esc(label)}<input aria-label="${tr('selectDay')}" id="date" type="date" max="9999-12-31" value="${iso(selected)}"></label>`:`<span>${label}</span>`}
    ${button('prev',tr('previous'),icon('prev',17),'mini',calendar&&iso(selected)==='0001-01-01'?'disabled':'')}${button('next',tr('next'),icon('next',17),'mini',disabled?'disabled':'')}</div>`;
}
function subjectList(){
  const list=available();
  return `<div class="organizer"><p>${tr('organizeHelp')}</p>
    ${list.map((s,i)=>`<div class="setting ${s.hidden?'concealed':''}" draggable="true" data-subject="${s.id}">
      <span class="grip">${icon('grip',17)}</span>${dot(s)}
      ${button('edit:'+s.id,tr('edit',{name:s.name}),'<span class="truncate">'+esc(s.name)+'</span>'+icon('edit',14),'subjectName')}
      ${button('up:'+s.id,tr('moveUp',{name:s.name}),icon('up',17),'mini',i===0?'disabled':'')}
      ${button('down:'+s.id,tr('moveDown',{name:s.name}),icon('down',17),'mini',i===list.length-1?'disabled':'')}
      ${button('visibility:'+s.id,tr(s.hidden?'showInToday':'hideInToday',{name:s.name}),icon(s.hidden?'hidden':'eye',18)+'<span>'+(s.hidden?tr('show'):tr('hide'))+'</span>','visibility')}
    </div>`).join('')||`<p>${tr('noSubjects')}</p>`}</div>`;
}
function subjectTools(){
  const manage=organizing?tr('done'):tr('organize');
  return `<div class="tools">${button('organize',manage,icon(organizing?'check':'organize',17)+manage,'link')}${button('new',tr('addSubject'),icon('plus',17)+tr('addSubject'),'link')}</div>`;
}
function goalSummary(minutes){
  const attrs='aria-haspopup="dialog"';
  if(!minutes)return button('goal',tr('setGoal'),icon('goal',17)+tr('setGoal'),'link goalButton',attrs);
  const duration=' · '+short(minutes*60000);
  const action=button('goal',tr('editGoal')+duration,icon('goal',17)+tr('goal')+duration+icon('edit',14),'link goalButton',attrs);
  return action+`<div class="goalProgress"><progress id="goalBar" aria-label="${tr('dailyGoal')}" max="${minutes*60000}" value="0"></progress><span id="goalStatus"></span></div>`;
}
function updateGoal(total,minutes){
  const target=minutes*60000;
  const reached=total>=target;
  $('#goalBar').value=Math.min(total,target);
  $('.goalProgress').classList.toggle('reached',reached);
  $('#goalStatus').textContent=reached?'100% · '+tr('goalReached'):
    Math.floor(100*total/target)+'% · '+tr('goalRemaining',{time:time(Math.ceil((target-total)/1000)*1000)});
}
function todayPage(now){
  const today=day(now),live=selected===today,future=selected>today,active=running(),end=add(selected,1);
  const sessions=db.sessions.filter(s=>s.start<end&&(s.end??now+1)>selected).sort((a,b)=>b.start-a.start);
  const title=live?'today':future?'plan':selected===add(today,-1)?'yesterday':'summary';
  const summary=live&&active?`<div class="live"><i></i><span class="truncate">${esc(subject(active.subject).name)}</span><b>·</b><span id="elapsed"></span>${button('toggle:'+active.subject,tr('pauseSession'),icon('pause',15),'mini')}</div>`:`<div class="summary">${sessions.length===1?tr('studySession'):tr('studySessions',{n:sessions.length})}</div>`;
  const subjects=live?visibleSubjects():db.subjects.filter(s=>(!s.archived&&!s.hidden)||sessions.some(x=>x.subject===s.id));
  const cards=subjects.map(s=>{
    const on=live&&active?.subject===s.id;
    return `<article style="--c:${s.color}" class="card ${on?'on':''}" ${live?'draggable="true" data-subject="'+s.id+'"':''}>
      ${badge(s)}
      <h3 class="truncate" title="${esc(s.name)}">${esc(s.name)}</h3>
      ${button('edit:'+s.id,tr('edit',{name:s.name}),icon('more',19),'mini more')}
      <div class="counter" data-time="${s.id}"></div>
      ${live&&!s.archived?button('toggle:'+s.id,tr(on?'pause':'start',{name:s.name}),icon(on?'pause':'play',19),'start'):''}
    </article>`;
  }).join('');
  return `<header><h1>${tr(title)}</h1>${dateNav(fullDate(selected),iso(selected)==='9999-12-31',true)}</header>
  <section class="daySummary"><div>${icon('today',18)}${tr('studyTime')} <strong id="total"></strong></div>${summary}${goalSummary(db.goals[iso(selected)])}</section>
  <div class="heading"><h2>${tr('subjects')}</h2>${live?subjectTools():button('now',tr('backToday'),tr('backToday'),'link')}</div>
  ${live&&organizing?'<section class="panel">'+subjectList()+'</section>':`<section class="grid">${cards||`<p class="noSubjects">${tr('noneVisible')}</p>`}</section>`}
  <div class="heading"><h2>${live?tr('todaySessions'):tr('daySessions')}</h2>${future?'':button('session',tr('addSession'),icon('plus',17)+tr('addSession'),'link')}</div>
  <section class="log">${sessions.map(s=>{
    const sub=subject(s.subject);
    const interval=(s.start<selected?'00:00':hm(s.start))+' – '+(!s.end&&live?`<em>${tr('inProgress')}</em>`:(s.end??now)>=end?'24:00':hm(s.end));
    const notes=s.notes?`<span id="notes-${s.id}" class="sessionNotes truncate">${esc(s.notes)}</span>`:'';
    return button('session:'+s.id,tr('editFor',{name:sub.name}),`<span class="sessionName">${dot(sub)}<span class="sessionText"><span class="truncate">${esc(sub.name)}</span>${notes}</span></span><span class="interval">${interval}</span><strong data-session="${s.id}"></strong>${icon('edit',16)}`,'record',notes?`aria-describedby="notes-${s.id}"`:'');
  }).join('')||`<p class="empty">${tr(future?'futureSessions':'noSessions')}</p>`}</section>`;
}
function tick(){
  const now=Date.now(),today=day(now);
  const demo=running();
  if(demo?.demo&&now-demo.start>=3600000){
    demo.end=demo.start+3600000;
    commit();return;
  }
  if(today!==lastDay){
    if(selected===lastDay)selected=today;
    if(cursor===lastDay)cursor=today;
    lastDay=today;render();return;
  }
  if(page!=='today')return;
  const end=add(selected,1),t=totals(selected,end,now);
  $('#total').textContent=time(t.sum);
  const goal=db.goals[iso(selected)];
  if(goal)updateGoal(t.sum,goal);
  if($('#elapsed'))$('#elapsed').textContent=time(now-running().start);
  document.querySelectorAll('[data-time]').forEach(el=>el.textContent=time(t.values.get(+el.dataset.time)));
  document.querySelectorAll('[data-session]').forEach(el=>el.textContent=time(portion(db.sessions.find(s=>s.id===+el.dataset.session),selected,end,now)));
}
function range(){
  const d=new Date(cursor),y=d.getFullYear(),m=d.getMonth();
  const monday=add(cursor,-((d.getDay()+6)%7));
  switch(period){
    case 'day':return [cursor,add(cursor,1)];
    case 'week':return [monday,add(monday,7)];
    case 'month':return [+new Date(y,m,1),+new Date(y,m+1,1)];
    case 'year':return [+new Date(y,0,1),+new Date(y+1,0,1)];
  }
}
function statsPage(now){
  const [start,end]=range(),t=totals(start,end,now);
  let title=capital(dateText(start,{month:'long',year:'numeric'}));
  if(period==='week')title=dateText(start,{day:'numeric',month:'short'})+' – '+dateText(add(end,-1),{day:'numeric',month:'short',year:'numeric'});
  if(period==='year')title=new Date(start).getFullYear();
  if(period==='day')title=dateText(start,{day:'numeric',month:'long',year:'numeric'});
  const data=db.subjects.filter(s=>t.values.get(s.id)>0).sort((a,b)=>t.values.get(b.id)-t.values.get(a.id));
  const bins=[];
  let days=0;
  for(let date=start;date<end;date=add(date,1)){
    if(date<=now)days++;
    const d=new Date(date);
    if(period==='year'&&d.getDate()!==1)continue;
    const until=period==='year'?+new Date(d.getFullYear(),d.getMonth()+1,1):add(date,1);
    const label=period==='month'?d.getDate():dateText(date,period==='year'?{month:'short'}:{weekday:'short'});
    bins.push({...totals(date,until,now),label});
  }
  const max=Math.max(1,...bins.map(b=>b.sum));
  let p=0;
  const gradient=data.map(s=>{
    const from=p;p+=100*t.values.get(s.id)/t.sum;
    return s.color+' '+from+'% '+p+'%';
  }).join(',');
  return `<header><h1>${tr('stats')}</h1>${dateNav(title,end>now)}</header>
  <div class="tabs">${[['day',tr('day')],['week',tr('week')],['month',tr('month')],['year',tr('year')]].map(([key,title])=>button('period:'+key,title,title,period===key?'chosen':'')).join('')}</div>
  <section class="grid metrics">${[[tr('studyTime'),short(t.sum)],[tr('average'),short(t.sum/days)],[tr('sessions'),t.count]].map(([k,v])=>`<div class="panel">${k}<strong>${v}</strong></div>`).join('')}</section>
  <section class="panel"><h2>${period==='year'?tr('hoursMonth'):period==='day'?tr('timeSubject'):tr('hoursDay')}</h2>
  ${period==='day'?data.map(s=>`<div class="barLabel">${esc(s.name)}<span>${short(t.values.get(s.id))}</span></div><div class="track"><div style="background:${s.color};width:${100*t.values.get(s.id)/t.sum}%"></div></div>`).join('')||`<p>${tr('noData')}</p>`:`<div class="chart ${period}">${bins.map((b,i)=>`<div class="bar"><small>${b.sum&&period!=='month'?time(b.sum).slice(0,5):''}</small><div class="stack" title="${b.label} · ${short(b.sum)}" style="height:${b.sum/max*78}%">${data.map(s=>`<div style="background:${s.color};height:${b.values.get(s.id)/(b.sum||1)*100}%" title="${esc(s.name)} · ${short(b.values.get(s.id))}"></div>`).join('')}</div><span>${period!=='month'||i%2===0?b.label:''}</span></div>`).join('')}</div>`}</section>
  <section class="panel"><h2>${tr('distribution')}</h2><div class="distribution">
  <div class="donut" style="background:${gradient?'conic-gradient('+gradient+')':'var(--soft)'}"><span>${short(t.sum)}</span></div>
  <div class="breakdown">${data.map(s=>`<div>${dot(s)}<span class="truncate">${esc(s.name)}</span><strong>${short(t.values.get(s.id))}</strong><span>${(t.values.get(s.id)*100/t.sum).toLocaleString(locale(),{maximumFractionDigits:1})}%</span></div>`).join('')||tr('noPeriod')}</div></div></section>`;
}
function settingsPage(){
  return `<header><h1>${tr('settings')}</h1></header>
  <section class="panel"><h2>${tr('appearance')}</h2>
  <label class="language">${tr('language')}<select id="language">
    ${[['auto',tr('automatic')],['it','Italiano'],['en','English']].map(([value,label])=>
      `<option value="${value}" ${(db.language??'it')===value?'selected':''}>${label}</option>`).join('')}
  </select></label>${button('theme',tr('dark'),icon('moon')+tr('dark')+'<span class="switch"></span>','theme','role="switch" aria-checked="'+db.dark+'"')}</section>
  <section class="panel"><div class="row"><h2>${tr('subjects')}</h2>${button('new',tr('addSubject'),icon('plus',17)+tr('addSubject'),'link')}</div>
  ${subjectList()}
  ${db.subjects.some(s=>s.archived)?`<h3 class="archivedTitle">${tr('archived')}</h3>`:''}
  ${db.subjects.filter(s=>s.archived).map(s=>`<div class="setting">${dot(s)}<span class="truncate">${esc(s.name)}</span>${button('restore:'+s.id,tr('restore'),tr('restore'),'link')}${deleteSubjectButton(s)}</div>`).join('')}</section>
  <section class="panel"><h2>${tr('csv')}</h2>
  <p>${tr('csvInfo')}</p>
  ${button('export',tr('exportCsv'),tr('export'),'primary')}</section>
  <section class="panel"><h2>${tr('data')}</h2>
  <p>${bridge?tr('macData'):tr('browserData')} ${tr('backupInfo')}</p>
  <div class="tools">${button('backup',tr('backupJson'),tr('backup'),'secondary')}${button('import',tr('restoreJson'),tr('import'),'secondary')}</div>
  ${db.sessions.some(s=>s.demo)?`<p>${tr('demoInfo')}</p>${button('clear',tr('removeSamples'),tr('removeDemo'),'danger')}`:''}</section>`;
}
function render(){
  document.documentElement.lang=language();
  document.title=tr('title');
  document.documentElement.classList.toggle('dark',db.dark);
  sidebar();
  $('#main').innerHTML=({today:todayPage,stats:statsPage,settings:settingsPage})[page](Date.now());
  tick();
}
function commit(message){
  save();render();
  if(message)notify(message);
}
function notify(message){
  const toast=$('#toast');toast.textContent=message;toast.hidden=false;
  clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.hidden=true,3800);
}
function toggle(id){
  if(!subject(id))return;
  const now=Date.now(),s=running();
  if((s&&s.start>now)||db.sessions.some(x=>x.end>now)){
    notify(tr('clockError'));
    return;
  }
  if(s)s.end=now;
  if(s?.subject!==id)db.sessions.push({id:nextId(db.sessions),subject:id,start:now,end:null});
  commit();
}
const dialog=$('#dialog');
function form(title,html,submit,handle,other='',destructive=false){
  dialog.innerHTML=`<form><div class="row"><h2>${title}</h2>${button('close',tr('close'),icon('close'),'mini')}</div>${html}
    <div id="error" role="alert"></div><footer>${other}${button('close',tr('cancel'),tr('cancel'),'secondary')}<button class="primary${destructive?' destructive':''}">${submit}</button></footer></form>`;
  dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const problem=handle(new FormData(e.target));
    if(problem){$('#error').textContent=problem;return}
    dialog.close();commit();
  };
  if(!dialog.open)dialog.showModal();
  if(destructive)dialog.querySelector('footer .secondary').focus();
}
function deleteSubjectButton(s){
  return button('deleteSubject:'+s.id,tr('deleteNamed',{name:s.name}),tr('delete'),'deleteSubject');
}
function confirmSubjectDeletion(id){
  const s=subject(id);
  if(!s)return;
  const now=Date.now(),sessions=db.sessions.filter(x=>x.subject===id);
  const duration=sessions.reduce((total,x)=>total+Math.max(0,(x.end??now)-x.start),0);
  const summary=sessions.length
    ?tr(sessions.length===1?'deleteOne':'deleteMany',{n:sessions.length,time:time(duration)})
    :tr('noHistory');
  form(tr('deleteQuestion',{name:esc(s.name)}),`<p>${summary}</p>
    ${sessions.some(x=>x.end===null)?`<p>${tr('deleteActive')}</p>`:''}
    <p><strong>${tr('irreversible')}</strong></p>`,tr('permanent'),()=>{
      db.sessions=db.sessions.filter(x=>x.subject!==id);
      db.subjects=db.subjects.filter(x=>x.id!==id);
    },'',true);
}
function editSubject(id){
  const old=subject(id),s=old||{name:'',symbol:'book',color:colors[db.subjects.length%colors.length]};
  form(old?tr('editSubject'):tr('newSubject'),`
    <label>${tr('name')}<input name="name" required maxlength="54" placeholder="${tr('placeholder')}" value="${esc(s.name)}" autofocus></label>
    <fieldset><legend>${tr('color')}</legend><div class="choices">${colors.map((c,i)=>`<label class="color" style="--c:${c}"><input type="radio" name="color" aria-label="${tr('colorNames')[i]}" value="${c}" ${c===s.color?'checked':''}>${icon('check',16)}</label>`).join('')}</div></fieldset>
    <fieldset><legend>${tr('icon')}</legend><div class="choices">${symbols.map((v,i)=>`<label class="symbol"><input type="radio" name="symbol" aria-label="${tr('symbolNames')[i]}" value="${v}" ${v===s.symbol?'checked':''}>${icon(v)}</label>`).join('')}</div></fieldset>`,
    old?tr('save'):tr('createSubject'),data=>{
      const name=data.get('name').trim();
      if(!name)return tr('missingName');
      if(db.subjects.some(x=>x!==old&&x.name.toLowerCase()===name.toLowerCase()))return tr('duplicate');
      const values={name,color:data.get('color'),symbol:data.get('symbol')};
      if(old)Object.assign(old,values);else db.subjects.push({...values,id:nextId(db.subjects)});
    },old?`<div class="subjectActions">
      ${old.archived?'':button('archive:'+id,tr('archiveSubject'),tr('archive'),'archiveSubject')}
      ${deleteSubjectButton(old)}</div>`:'');
}
function editGoal(){
  // Keep the dialog tied to its date even if the clock passes midnight.
  const date=iso(selected),goal=db.goals[date];
  form(tr('dailyGoal'),`
    <p class="goalDate">${icon('calendar',17)}${fullDate(selected)}</p>
    <div class="goalFields">
      <label>${tr('hours')}<input type="number" inputmode="numeric" name="hours" min="0" max="24" placeholder="0" value="${goal?Math.floor(goal/60):''}" autofocus></label>
      <label>${tr('minutes')}<input type="number" inputmode="numeric" name="minutes" min="0" max="59" placeholder="0" value="${goal?goal%60:''}"></label>
    </div>`,tr('save'),data=>{
      const hours=Number(data.get('hours')),minutes=Number(data.get('minutes'));
      const total=hours*60+minutes;
      if(!Number.isInteger(hours)||!Number.isInteger(minutes)||minutes<0||minutes>59||!validGoal(total))return tr('invalidGoal');
      db.goals[date]=total;
    },goal?button('removeGoal:'+date,tr('removeGoal'),tr('remove'),'danger'):'');
}
function editSession(id){
  const old=db.sessions.find(s=>s.id===id),now=Date.now(),end=old?.end??Math.min(now,add(selected,1)-60000);
  const local=t=>iso(t)+'T'+new Date(t).toTimeString().slice(0,8);
  const active=old?.end===null;
  const options=db.subjects.filter(s=>!s.archived||s.id===old?.subject);
  if(!options.length){editSubject();return}
  form(old?tr('editSession'):tr('newSession'),`
  <label>${tr('subject')}<select name="subject">${options.map(s=>`<option value="${s.id}" ${old?.subject===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label>
  <label>${tr('startTime')}<input type="datetime-local" step="1" name="start" required value="${local(old?.start??Math.max(selected,end-1800000))}"></label>
  <label>${tr('endTime')}${active?' '+tr('leaveBlank'):''}<input type="datetime-local" step="1" name="end" ${active?'':'required'} value="${active?'':local(end)}"></label>
  <label>${tr('notes')}<textarea name="notes" rows="3" placeholder="${tr('notesPlaceholder')}">
${esc(old?.notes??'')}</textarea></label>`,
  tr('save'),data=>{
    // Editing notes or subjects must preserve sub-second boundaries between timers.
    const readTime=key=>{
      const value=data.get(key);
      if(!value)return null;
      const parsed=+new Date(value);
      return old?.[key]!=null&&local(old[key])===local(parsed)?old[key]:parsed;
    };
    const start=readTime('start'),end=readTime('end');
    if(!Number.isFinite(start)||(end!==null&&!Number.isFinite(end)))return tr('invalidTime');
    if(start>Date.now()||end>Date.now())return tr('past');
    const sameTimes=old&&start===old.start&&end===old.end;
    if(!sameTimes&&end!==null&&end<=start)return tr('endBeforeStart');
    if(db.sessions.some(s=>s!==old&&start<(s.end??Infinity)&&(end??Infinity)>s.start))return tr('overlap');
    const notes=data.get('notes')??'';
    const values={subject:+data.get('subject'),start,end,notes:notes.trim()?notes:'',demo:false};
    if(old)Object.assign(old,values);else db.sessions.push({id:nextId(db.sessions),...values});
    if(!old||start>=add(selected,1)||(end!==null&&end<=selected))selected=day(start);
  },old?button('delete:'+id,tr('deleteSession'),tr('delete'),'danger'):'');
}
const localDate=t=>iso(t).split('-').reverse().join('/');
const localTime=t=>new Date(t).toTimeString().slice(0,8);

function sessionRows(now){
  const rows=[[tr('date'),tr('day'),tr('subject'),tr('startTime'),tr('endDate'),tr('endTime'),tr('duration'),tr('status'),tr('notes')]];
  for(const s of [...db.sessions].sort((a,b)=>a.start-b.start)){
    const active=s.end===null;
    rows.push([localDate(s.start),capital(dateText(s.start,{weekday:'long'})),subject(s.subject).name,
      localTime(s.start),active?'':localDate(s.end),active?'':localTime(s.end),
      time((s.end??now)-s.start),active?tr('inProgress'):tr('completed'),s.notes??'']);
  }
  return rows;
}
function csvText(rows){
  const cell=value=>'"'+value.replace(/^(?=\s*[=+@-])/,"'").replaceAll('"','""')+'"';
  return '\uFEFF'+rows.map(row=>row.map(cell).join(';')).join('\r\n')+'\r\n';
}
function moveSubject(id,target){
  const from=db.subjects.findIndex(s=>s.id===id);
  const to=db.subjects.findIndex(s=>s.id===target);
  if(from<0||to<0||from===to)return;
  const [item]=db.subjects.splice(from,1);
  db.subjects.splice(to,0,item);
  commit();
}
let dragged=null;
function finishDrag(){
  dragged=null;
  document.querySelectorAll('.dragging,.dropTarget').forEach(el=>el.classList.remove('dragging','dropTarget','insertAfter'));
}
document.addEventListener('dragstart',e=>{
  const item=e.target.closest('[data-subject]');
  if(!item)return;
  dragged=Number(item.dataset.subject);
  e.dataTransfer.effectAllowed='move';
  e.dataTransfer.setData('text/plain',item.dataset.subject);
  item.classList.add('dragging');
});
document.addEventListener('dragover',e=>{
  if(dragged===null)return;
  const item=e.target.closest('[data-subject]');
  const previous=$('.dropTarget');
  if(item!==previous)previous?.classList.remove('dropTarget','insertAfter');
  if(!item||Number(item.dataset.subject)===dragged)return;
  e.preventDefault();
  e.dataTransfer.dropEffect='move';
  if(item===previous)return;
  item.classList.add('dropTarget');
  if(item.classList.contains('sideSubject')){
    const target=subject(Number(item.dataset.subject));
    item.classList.toggle('insertAfter',db.subjects.indexOf(subject(dragged))<db.subjects.indexOf(target));
  }
});
document.addEventListener('dragend',finishDrag);
document.addEventListener('drop',e=>{
  if(dragged===null)return;
  e.preventDefault();
  const id=dragged,item=e.target.closest('[data-subject]');
  finishDrag();
  if(item)moveSubject(id,Number(item.dataset.subject));
});
document.addEventListener('click',e=>{
  const action=e.target.closest('[data-action]')?.dataset.action;
  if(!action){
    e.target.closest('.card')?.querySelector('.start')?.click();
    return;
  }
  performAction(action);
});
function performAction(action){
  const [key,arg]=action.split(':'),id=Number(arg),today=day(Date.now());
  switch(key){
    case 'page': organizing=false;page=arg;selected=cursor=today;window.scrollTo(0,0);break;
    case 'now':selected=today;break;
    case 'toggle':return toggle(id);
    case 'theme':db.dark=!db.dark;return commit();
    case 'period':period=arg;cursor=today;break;
    case 'prev':case 'next':{
      const n=key==='prev'?-1:1;
      if(page==='today'){
        const next=add(selected,n);
        if(validDateKey(iso(next)))selected=next;
      }
      else {const [from,to]=range();cursor=Math.min(today,n===1?to:add(from,-1))}
      break;
    }
    case 'new':case 'edit':return editSubject(id);
    case 'goal':return editGoal();
    case 'removeGoal':
      delete db.goals[arg];
      dialog.close();return commit();
    case 'session':return editSession(id);
    case 'close':return dialog.close();
    case 'organize':organizing=!organizing;break;
    case 'visibility':{
      const s=subject(id);
      s.hidden=!s.hidden;
      commit(s.hidden?tr('hidden'):tr('shown'));
      document.querySelector('[data-action="visibility:'+id+'"]')?.focus();
      return;
    }
    case 'up':case 'down':{
      const list=available(),index=list.findIndex(s=>s.id===id);
      const target=list[index+(key==='up'?-1:1)];
      if(target)moveSubject(id,target.id);
      const reverse=key==='up'?'down':'up';
      const next=document.querySelector('[data-action="'+key+':'+id+'"]:enabled')||
        document.querySelector('[data-action="'+reverse+':'+id+'"]');
      next?.focus();
      return;
    }
    case 'restore':subject(id).hidden=false;subject(id).archived=false;return commit(tr('restored'));
    case 'deleteSubject':return confirmSubjectDeletion(id);
    case 'archive':return form(tr('archiveSubject'),`<p>${tr('archiveInfo')}</p>`,tr('archive'),()=>{
      if(running()?.subject===id)running().end=Math.max(Date.now(),running().start);
      subject(id).archived=true;
    });
    case 'delete':return form(tr('deleteSession'),`<p>${tr('deleteSessionInfo')}</p>`,tr('delete'),()=>{db.sessions=db.sessions.filter(s=>s.id!==id)});
    case 'clear':return form(tr('clearTitle'),`<p>${tr('clearInfo')}</p>`,tr('remove'),()=>{db.sessions=db.sessions.filter(s=>!s.demo)});
    case 'export':return exportFile('csv',csvText(sessionRows(Date.now())));
    case 'backup':return createBackup();
    case 'import':return bridge?importBackup():$('#backupFile').click();
  }
  render();
}
document.addEventListener('change',e=>{
  if(e.target.id==='language'&&['it','en','auto'].includes(e.target.value)){
    db.language=e.target.value;
    commit();
    $('#language').focus();
    return;
  }
  if(e.target.id==='date'&&e.target.validity.valid&&validDateKey(e.target.value)){selected=+new Date(e.target.value+'T00:00:00');render()}
});
$('#backupFile').addEventListener('change',e=>{
  const file=e.target.files[0];
  e.target.value='';
  if(file)importBackup(file);
});
window.timeLogCommand=action=>{
  if(!db||dialog.open)return false;
  performAction(action);
  return true;
};
async function start(){
  try{
    const existing=await readLog();
    db=existing??initialState();
    if(!existing)save();
    render();
  }catch(error){
    $('#main').textContent=tr('loadError')+' '+error.message;
    return;
  }
  if(!bridge)window.addEventListener('storage',e=>{
    if(e.key!==storageKey||!e.newValue)return;
    try{
      db=checkLog(JSON.parse(e.newValue));
      dialog.close();render();
    }catch{reportStorageError(tr('invalidUpdate'))}
  });
  setInterval(tick,1000);
  setInterval(()=>{if(page==='stats'&&running()&&!dialog.open)$('#main').innerHTML=statsPage(Date.now())},30000);
}
start();
