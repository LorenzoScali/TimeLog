const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
process.env.TZ = 'Europe/Rome';
const root = path.resolve(__dirname, '..', process.env.TIMELOG_UI || 'src');
const source = ['i18n.js','storage.js','app.js'].map(file => fs.readFileSync(path.join(root,file),'utf8'));
const bundled = process.env.TIMELOG_HTML;
if(bundled){
  const html=fs.readFileSync(bundled,'utf8');
  const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length,1);
  const inline=scripts[0][1];
  const hash=require('node:crypto').createHash('sha256').update(inline).digest('base64');
  assert(html.includes("script-src 'sha256-"+hash+"'"));
  assert(html.includes('<style>'+fs.readFileSync(path.join(root,'style.css'),'utf8')+'</style>'));
  assert(!html.includes('<script src=') && !html.includes('<script defer') && !html.includes('src="tempo.svg"'));
  assert(html.includes('data:image/svg+xml;base64,'));
  source.splice(0,source.length,inline);
}

// Minimal DOM doubles exercise the same entry points that receive actions from AppKit.
async function launch({native, browser=new Map(), clock={now:Date.parse('2026-03-28T23:45:00.345+01:00')}}={}) {
  const elements = new Map(), events = {};
  function element(selector) {
    if(selector==='#elapsed' && !element('#main').innerHTML.includes('id="elapsed"'))return null;
    if(selector==='.dropTarget')return null;
    if(!elements.has(selector))elements.set(selector,{
      innerHTML:'',textContent:'',open:false,focus(){},classList:{toggle(){}},querySelector:element,addEventListener(){},
      showModal(){this.open=true},close(){this.open=false}
    });
    return elements.get(selector);
  }
  const document = {documentElement:{classList:{toggle(){}},hasAttribute:()=>!!native},
    addEventListener:(k,fn)=>events[k]=fn,querySelector:element,querySelectorAll:()=>[]};
  const window = {scrollTo(){},addEventListener(){},webkit:native?{messageHandlers:{timeLog:native}}:undefined};
  const context = vm.createContext({window,document,console,location:{protocol:"content:"},setInterval(){},setTimeout(){},clearTimeout(){},
    FormData:class {constructor(map){return map}},
    Date:class extends Date {static now(){return clock.now}},
    localStorage:{getItem:key=>browser.get(key),setItem:(key,v)=>browser.set(key,v)}});
  const run = script=>vm.runInContext(script,context);
  for(const script of source)await run(script);
  await new Promise(resolve=>setImmediate(resolve));
  await window.timeLogFlush();
  const submit=values=>element('form').onsubmit({preventDefault(){},target:new Map(Object.entries(values))});
  return {run,window,element,events,clock,submit,action:window.timeLogCommand,flush:window.timeLogFlush};
}
function bridge(){
  return {revision:0,json:'',async postMessage(m){
    if(m.action==='load')return {revision:this.revision,json:this.json};
    if(m.action==='save'){
      if(this.fail)throw new Error('test write error');
      assert.equal(m.revision,this.revision);
      this.json=m.json;
      return ++this.revision;
    }
    this[m.action]=m.text;
    return true;
  }};
}

test('clean first launch, fast timer switches, restart and midnight rollover',async()=>{
  const native=bridge();
  const app=await launch({native});
  assert.equal(app.run('db.sessions.length'),0);
  assert.equal(app.element('#total').textContent,'00:00:00');
  assert.equal(app.run('visibleSubjects().length'),6);
  app.action('toggle:1');
  app.clock.now+=600000;
  app.action('toggle:2');
  app.clock.now+=600000;
  assert.equal(await app.flush(),true);
  assert.equal(native.revision,3);
  const reopened=await launch({native,clock:app.clock});
  assert.equal(reopened.run('running().subject'),2);
  assert.equal(reopened.element('#total').textContent,'00:05:00');
  reopened.action('toggle:2');
  reopened.action('prev');
  // At 23:45:00.345 the day has 899655 ms left. Display only complete seconds.
  assert.equal(reopened.element('#total').textContent,'00:14:59');
  assert.equal(reopened.run('totals(selected,add(selected,1),Date.now()).sum'),899655);
  assert.equal(reopened.run('totals(selected,add(selected,2),Date.now()).sum'),1200000);
  reopened.action('session:2');
  reopened.submit({subject:'3',start:'2026-03-28T23:55:00',end:'2026-03-29T00:05:00'});
  assert.equal(reopened.run('db.sessions[1].subject'),3);
  assert.equal(reopened.run('db.sessions[1].start===db.sessions[0].end'),true);
  await reopened.flush();
  assert.equal(JSON.parse(native.json).sessions.length,2);
});
test('editing, dragging, hiding and archiving keep the same session history',async()=>{
  const browser=new Map(), app=await launch({browser});
  app.action('toggle:0');app.clock.now+=60000;app.action('toggle:0');
  app.action('edit:0');app.submit({name:'Reti & sistemi',symbol:'network',color:'#326ff4'});
  const drag=id=>({target:{closest:()=>({dataset:{subject:id},classList:{add(){},contains(){return true},toggle(){}}})},
     dataTransfer:{setData(){}},preventDefault(){}});
  app.events.dragstart(drag(0));app.events.dragover(drag(3));app.events.drop(drag(3));
  assert.equal(app.run('db.subjects[3].id'),0);
  app.action('visibility:0');
  assert(!app.element('#sidebar').innerHTML.includes('Reti &amp; sistemi'));
  app.action('theme');
  const reload=await launch({browser,clock:app.clock});
  assert(reload.run('db.dark && subject(0).hidden'));
  reload.action('archive:0');reload.submit({});
  reload.action('page:stats');
  for(const period of ['day','week','month','year']){
    reload.action('period:'+period);
    assert(reload.element('#main').innerHTML.includes('Reti &amp; sistemi'));
    assert.equal(reload.run('totals(...range(),Date.now()).sum'),60000);
  }
});
test('CSV details, portable backup, restore confirmation and invalid backups',async()=>{
  const native=bridge(),app=await launch({native});
  app.action('toggle:0');app.clock.now+=123000;app.action('toggle:0');
  app.run('db.sessions[0].demo=true');
  app.action('toggle:4');app.clock.now+=12000;
  app.action('export');app.action('backup');
  assert.equal(native.csv.trim().split('\r\n').length,3);
  assert(native.csv.includes('"00:00:12";"In corso"'));
  const backup=JSON.parse(native.backup);
  assert.equal(backup.log.sessions.length,1);
  const target=await launch();
  const restore=()=>target.run('confirmRestore('+JSON.stringify(native.backup)+')');
  restore();assert.equal(target.run('db.sessions.length'),0);
  target.submit({});assert.equal(target.run('running().subject'),4);
  backup.log.sessions[0].subject=100;
  native.backup=JSON.stringify(backup);
  assert.throws(restore);
  assert.equal(target.run('running().subject'),4);
});
test('failed save warns on exit and retries without losing edits',async()=>{
  const native=bridge(),app=await launch({native});
  native.fail=true;
  app.action('toggle:0');
  assert.equal(await app.flush(),false);
  assert.equal(app.element('#storageWarning').hidden,false);
  native.fail=false;
  app.action('theme');
  assert(await app.flush());
  assert.equal(JSON.parse(native.json).sessions.length,1);
});
test('a malformed database never triggers a reset',async()=>{
  const native=bridge();
  native.json='{"subjects":[]}';
  const app=await launch({native});
  assert.match(app.element('#main').textContent,/Impossibile caricare/);
  assert.equal(native.revision,0);
});

function chooseLanguage(app,value){
  app.events.change({target:{id:'language',value}});
}
function click(app,action){
  app.events.click({target:{closest:()=>({dataset:{action}})}});
}

test('English updates screens, dialogs, dates and CSV while preserving user names and timing',async()=>{
  const native=bridge(),app=await launch({native});
  app.action('edit:1');
  app.submit({name:'Giorno',symbol:'book',color:'#326ff4'});
  app.action('toggle:1');
  app.clock.now+=180000;
  app.action('page:settings');
  chooseLanguage(app,'en');
  assert.match(app.element('#main').innerHTML,/Language/);
  assert.match(app.element('#sidebar').innerHTML,/Edit Giorno/);
  assert.equal(app.run('document.documentElement.lang'),'en');
  app.action('page:today');
  assert.match(app.element('#main').innerHTML,/Study time/);
  assert.match(app.element('#main').innerHTML,/Saturday,? 28 March 2026/);
  assert.equal(app.element('#total').textContent,'00:03:00');
  app.action('edit:1');
  assert.match(app.element('#dialog').innerHTML,/Edit subject/);
  click(app,'close');
  app.action('page:stats');
  for(const period of ['day','week','month','year']){
    app.action('period:'+period);
    assert.match(app.element('#main').innerHTML,/Daily average/);
    assert.match(app.element('#main').innerHTML,/Breakdown by subject/);
  }
  app.action('export');
  assert(native.csv.includes('"Date";"Day";"Subject";"Start";"End date";"End";"Duration";"Status"'));
  assert(native.csv.includes('"Saturday";"Giorno"'));
  assert(native.csv.includes('"In progress"'));
  app.action('backup');
  assert.equal(JSON.parse(native.backup).log.language,'en');
  await app.flush();
  const next=await launch({native,clock:app.clock});
  assert.equal(next.run('language()'),'en');
  assert.equal(next.run('subject(1).name'),'Giorno');
  assert.equal(next.run('running().subject'),1);
  chooseLanguage(next,'it');
  assert.match(next.element('#main').innerHTML,/Tempo di studio/);
  assert.equal(next.run('subject(1).name'),'Giorno');
});

test('legacy saves and automatic language selection',async()=>{
  const browser=new Map(), first=await launch({browser});
  const old=JSON.parse(first.run('JSON.stringify(db)'));
  delete old.language;
  browser.set('tempo-studio-v1',JSON.stringify(old));
  const app=await launch({browser});
  app.run("systemLanguage='en'");
  assert.equal(app.run('language()'),'it');
  chooseLanguage(app,'auto');
  assert.equal(app.run('language()'),'en');
  assert.equal(app.run('subject(0).name'),old.subjects[0].name);
  assert.throws(()=>app.run("checkLog({...db,language:'invalid'})"));
});

test('subject deletion previews exact impact, cancels cleanly, then removes only the chosen history',async()=>{
  const native=bridge(),app=await launch({native});
  app.action('edit:0');
  app.submit({name:'A & <B>',symbol:'book',color:'#326ff4'});
  app.action('toggle:0');app.clock.now+=120000;
  app.action('toggle:1');app.clock.now+=60000;
  app.action('toggle:0');app.clock.now+=30000;
  const before=app.run('JSON.stringify(db)');
  app.action('edit:0');
  assert.match(app.element('#dialog').innerHTML,/data-action="deleteSubject:0"/);
  click(app,'deleteSubject:0');
  const prompt=app.element('#dialog').innerHTML;
  assert.match(prompt,/A &amp; &lt;B&gt;/);
  assert.match(prompt,/2 sessioni/);
  assert.match(prompt,/00:02:30/);
  assert.match(prompt,/timer in corso/);
  click(app,'close');
  assert.equal(app.run('JSON.stringify(db)'),before);
  app.action('deleteSubject:0');
  app.submit({});
  assert.equal(app.run('running()'),undefined);
  assert.equal(app.run('subject(0)'),undefined);
  assert.equal(app.run('db.sessions.length'),1);
  assert.equal(app.run('db.sessions[0].subject'),1);
  assert.equal(app.element('#total').textContent,'00:01:00');
  await app.flush();
  const next=await launch({native,clock:app.clock});
  assert.equal(next.run('subject(0)'),undefined);
  assert.equal(next.run('db.sessions.length'),1);
  next.action('export');
  assert(!native.csv.includes('A & <B>'));
});

test('archived, hidden and last subjects can be deleted without disturbing another timer',async()=>{
  const browser=new Map(),app=await launch({browser});
  chooseLanguage(app,'en');
  app.action('toggle:1');app.clock.now+=12000;
  app.action('toggle:2');
  app.action('archive:1');app.submit({});
  app.action('page:settings');
  assert.match(app.element('#main').innerHTML,/data-action="deleteSubject:1"/);
  app.action('deleteSubject:1');
  assert.match(app.element('#dialog').innerHTML,/delete 1 session totaling 00:00:12/);
  app.submit({});
  assert.equal(app.run('running().subject'),2);
  app.action('visibility:0');app.action('edit:0');click(app,'deleteSubject:0');
  assert.match(app.element('#dialog').innerHTML,/no recorded sessions/);
  app.submit({});
  for(const id of [3,4,5,2]){app.action('deleteSubject:'+id);app.submit({})}
  const next=await launch({browser});
  assert.equal(next.run('db.subjects.length'),0);
  assert.equal(next.run('db.sessions.length'),0);
  assert.match(next.element('#main').innerHTML,/No visible subjects/);
  next.action('new');next.submit({name:'Test',symbol:'book',color:'#326ff4'});
  assert.equal(next.run('db.subjects.length'),1);
});

test('denied Android file storage still permits temporary use and never overwrites existing data',async()=>{
  let writes=0;
  const browser={
    get(){throw Object.assign(new Error('opaque origin'),{name:'SecurityError'})},
    set(){writes++}
  };
  const app=await launch({browser});
  assert.match(app.element('#storageWarning').textContent,/Modalità temporanea/);
  assert.match(app.element('#main').innerHTML,/Tempo di studio/);
  app.action('toggle:0');
  app.clock.now+=12000;
  app.action('toggle:0');
  assert.equal(app.element('#total').textContent,'00:00:12');
  chooseLanguage(app,'en');
  assert.match(app.element('#storageWarning').textContent,/Temporary mode/);
  assert.equal(writes,0);
  assert.equal(await app.flush(),false);
});

test('daily goals are independent, editable and removable, including future dates',async()=>{
  const browser=new Map(),app=await launch({browser});
  assert.match(app.element('#main').innerHTML,/Imposta obiettivo/);
  app.action('goal');
  for(const [hours,minutes] of [['',''],['0','60'],['1','-1'],['1.5','0'],['24','1']]){
    app.submit({hours,minutes});
    assert.match(app.element('#error').textContent,/1 minuto/);
    assert(app.element('#dialog').open);
    assert.equal(app.run('Object.keys(db.goals).length'),0);
  }
  app.submit({hours:'1',minutes:'30'});
  app.action('next');
  assert.match(app.element('#main').innerHTML,/Pianifica/);
  assert.doesNotMatch(app.element('#main').innerHTML,/data-action="(toggle:|session")|goalBar/);
  app.action('goal');
  app.submit({hours:'',minutes:'25'});
  app.action('prev');
  assert.match(app.element('#main').innerHTML,/Obiettivo · 1 h 30 min/);
  app.action('goal');
  assert.match(app.element('#dialog').innerHTML,/name="minutes"[^>]*value="30"/);
  app.submit({hours:'2',minutes:''});
  const next=await launch({browser});
  assert.equal(next.element('#goalStatus').textContent,'0% · 02:00:00 rimanenti');
  next.events.change({target:{id:'date',value:'2026-03-29',validity:{valid:true}}});
  assert.equal(next.element('#goalStatus').textContent,'0% · 00:25:00 rimanenti');
  next.action('goal');
  assert.match(next.element('#dialog').innerHTML,/removeGoal:2026-03-29/);
  click(next,'removeGoal:2026-03-29');
  assert.doesNotMatch(next.element('#main').innerHTML,/goalBar/);
  const final=await launch({browser});
  assert.deepEqual(JSON.parse(final.run('JSON.stringify(db.goals)')),{'2026-03-28':120});
});

test('a live goal caps at 100%, follows local midnight and uses only the selected day’s time',async()=>{
  const app=await launch();
  app.action('next');
  app.action('goal');app.submit({hours:'',minutes:'20'});
  app.action('now');
  app.action('goal');app.submit({hours:'0',minutes:'10'});
  app.action('toggle:0');
  app.clock.now+=300000;app.run('tick()');
  assert.equal(app.element('#goalStatus').textContent,'50% · 00:05:00 rimanenti');
  app.clock.now+=299999;app.run('tick()');
  assert.equal(app.element('#goalStatus').textContent,'99% · 00:00:01 rimanenti');
  app.clock.now+=1;app.run('tick()');
  assert.equal(app.element('#goalStatus').textContent,'100% · Obiettivo raggiunto');
  assert.equal(app.run('running().subject'),0);
  app.action('goal');
  app.clock.now+=600000;app.run('tick()');
  app.submit({hours:'0',minutes:'12'});
  assert.equal(app.run('db.goals["2026-03-28"]'),12);
  assert.equal(app.element('#goalBar').value,300345);
  assert.equal(app.element('#goalStatus').textContent,'25% · 00:15:00 rimanenti');
  app.action('toggle:0');
  app.action('prev');
  assert.equal(app.element('#goalBar').value,720000);
  assert.equal(app.element('#total').textContent,'00:14:59');
  assert.equal(app.element('#goalStatus').textContent,'100% · Obiettivo raggiunto');
  app.action('delete:1');app.submit({});
  assert.equal(app.element('#goalBar').value,0);
});

test('multiline notes on active and manual sessions survive saving, export and restore',async()=>{
  const native=bridge(),app=await launch({native});
  chooseLanguage(app,'en');
  app.action('goal');app.submit({hours:'2',minutes:'15'});
  app.action('session');
  const manual={subject:'1',start:'2026-03-28T19:00',end:'2026-03-28T20:00'};
  app.submit({...manual,notes:'=SUM(1;2)'});
  app.action('toggle:0');
  app.clock.now+=1200000;app.run('tick()');
  const notes='Cap. 3; "Reti" 📝\n</textarea><b>Ripasso & test</b>';
  app.action('session:2');
  assert.match(app.element('#dialog').innerHTML,/Notes<textarea/);
  app.submit({subject:'0',start:'2026-03-28T23:45',end:'',notes});
  assert.equal(app.run('running().notes'),notes);
  assert.equal(app.run('running().start'),app.clock.now-1200000);
  assert.equal(app.run('iso(selected)'),'2026-03-29');
  assert.match(app.element('#main').innerHTML,/&lt;b&gt;Ripasso &amp; test&lt;\/b&gt;/);
  app.action('toggle:0');
  await app.flush();
  const next=await launch({native,clock:app.clock});
  next.action('session:2');
  assert.match(next.element('#dialog').innerHTML,/&lt;\/textarea&gt;&lt;b&gt;/);
  click(next,'close');
  next.action('export');
  assert.match(native.csv,/"Status";"Notes"/);
  assert(native.csv.includes(`"'=SUM(1;2)"`));
  assert(native.csv.includes('"Cap. 3; ""Reti"" 📝\n</textarea><b>Ripasso & test</b>"'));
  next.action('backup');
  const target=await launch({clock:app.clock});
  target.run('confirmRestore('+JSON.stringify(native.backup)+')');
  target.submit({});
  assert.equal(target.run('db.sessions[1].notes'),notes);
  target.action('prev');
  assert.match(target.element('#main').innerHTML,/Goal · 2 h 15 min/);
  assert.equal(target.run('db.sessions[0].notes'),'=SUM(1;2)');
  target.action('session:1');target.submit({...manual,notes:''});
  assert.equal(target.run('db.sessions[0].notes'),'');
  assert.equal(target.run('db.sessions[1].notes'),notes);
});

test('adding notes preserves an existing instant timer without allowing new zero-length entries',async()=>{
  const app=await launch();
  app.action('toggle:0');app.action('toggle:0');
  const fields={subject:'0',start:'2026-03-28T23:45',end:'2026-03-28T23:45',notes:'Prova'};
  app.action('session:1');app.submit(fields);
  assert.equal(app.run('db.sessions[0].notes'),'Prova');
  assert.equal(app.run('db.sessions[0].end'),app.clock.now);
  app.action('session');app.submit(fields);
  assert.match(app.element('#error').textContent,/successiva/);
  assert.equal(app.run('db.sessions.length'),1);
});

test('legacy logs load without goals or notes, malformed new fields are rejected',async()=>{
  const app=await launch();
  app.action('toggle:1');
  const log=JSON.parse(app.run('JSON.stringify(db)'));
  delete log.goals;
  const browser=new Map([['tempo-studio-v1',JSON.stringify(log)]]);
  const legacy=await launch({browser});
  assert.equal(legacy.run('running().subject'),1);
  assert.equal(legacy.run('Object.keys(db.goals).length'),0);
  const restore=log=>legacy.run('confirmRestore('+JSON.stringify(JSON.stringify({format:'TimeLog',version:1,log}))+')');
  for(const goals of [[],null,{'2026-02-29':10},{bad:10},...['30',0,-1,1.5,1441].map(n=>({'2026-03-28':n}))]){
    assert.throws(()=>restore({...log,goals}));
  }
  assert.throws(()=>restore({...log,sessions:[{...log.sessions[0],notes:42}]}));
  assert.equal(legacy.run('running().subject'),1);
  restore(log);legacy.submit({});
  legacy.action('goal');legacy.submit({hours:'24',minutes:'0'});
  assert.equal(legacy.run('db.goals["2026-03-28"]'),1440);
});
