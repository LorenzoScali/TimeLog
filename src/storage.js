// The same UI can run as a bundled WebKit document or in a normal browser.
const bridge = window.webkit?.messageHandlers?.timeLog;
const storageKey = 'tempo-studio-v1';
let revision = 0;
let pendingWrite = Promise.resolve();
let storageError = false;
let temporarySession = false;

// Calendar dates stay the same when a backup moves between time zones.
function validDateKey(key) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || key.startsWith('0000')) return false;
  const date = new Date(key + 'T00:00:00Z');
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === key;
}
const validGoal = minutes => Number.isInteger(minutes) && minutes > 0 && minutes <= 24 * 60;

function checkLog(log) {
  function requireValid(condition) {
    if (!condition) throw new Error(tr('invalidData'));
  }
  requireValid(log && Array.isArray(log.subjects) && Array.isArray(log.sessions) && typeof log.dark === 'boolean');
  requireValid(log.language === undefined || ['auto','it','en'].includes(log.language));
  if (log.goals === undefined) log.goals = {};
  requireValid(log.goals && typeof log.goals === 'object' && !Array.isArray(log.goals));
  for (const [date, minutes] of Object.entries(log.goals)) {
    requireValid(validDateKey(date) && validGoal(minutes));
  }
  const ids = new Set();
  for (const s of log.subjects) {
    requireValid(s && Number.isSafeInteger(s.id) && s.id >= 0 && !ids.has(s.id));
    requireValid(typeof s.name === 'string' && s.name.trim() && s.name.length <= 54);
    requireValid(colors.includes(s.color) && symbols.includes(s.symbol));
    for (const key of ['archived', 'hidden']) requireValid(s[key] === undefined || typeof s[key] === 'boolean');
    ids.add(s.id);
  }
  const sessionIds = new Set();
  const validTime = n => Number.isSafeInteger(n) && n >= 0 && n < 8640000000000000;
  let previousEnd = 0;
  for (const s of [...log.sessions].sort((a,b) => a.start-b.start || (a.end??Infinity)-(b.end??Infinity))) {
    requireValid(s && Number.isSafeInteger(s.id) && s.id >= 0 && !sessionIds.has(s.id) && ids.has(s.subject));
    requireValid(validTime(s.start) && s.start >= previousEnd);
    requireValid(s.end === null || (validTime(s.end) && s.end >= s.start));
    requireValid(s.notes === undefined || typeof s.notes === 'string');
    sessionIds.add(s.id);
    previousEnd = s.end ?? Infinity;
  }
  return log;
}

function reportStorageError(message) {
  storageError = Boolean(message);
  const warning = $('#storageWarning');
  warning.hidden = !storageError;
  warning.textContent = message || '';
}

function save() {
  const json = JSON.stringify(db);
  if (!bridge) {
    if (temporarySession) {
      reportStorageError(tr('temporaryStorage'));
      return;
    }
    try {
      localStorage.setItem(storageKey, json);
      reportStorageError('');
    } catch {
      reportStorageError(tr('browserError'));
    }
    return;
  }
  // Serialize writes so each change uses the revision returned by the previous transaction.
  pendingWrite = pendingWrite.then(async () => {
    try {
      revision = await bridge.postMessage({action:'save', json, revision});
      reportStorageError('');
    } catch (error) {
      reportStorageError(tr('saveError')+' '+error.message);
    }
  });
}

window.timeLogFlush = async () => {
  await pendingWrite;
  return !storageError;
};

async function readLog() {
  if (document.documentElement.hasAttribute('data-desktop') && !bridge) {
    throw new Error(tr('noDatabase'));
  }
  if (bridge) {
    const result = await bridge.postMessage({action:'load'});
    if (result.systemLanguage) systemLanguage = result.systemLanguage;
    revision = result.revision;
    return result.json ? checkLog(JSON.parse(result.json)) : null;
  }
  let raw;
  try {
    raw = localStorage.getItem(storageKey);
  } catch (error) {
    // A mobile file provider may allow the document but deny storage for its origin.
    // Never attempt a later write if the existing state could not be read.
    if (error.name !== 'SecurityError') throw error;
    temporarySession = true;
    return null;
  }
  return raw ? checkLog(JSON.parse(raw)) : null;
}

async function exportFile(action, text) {
  try {
    if (bridge) {
      if (await bridge.postMessage({action, text})) notify(tr('saved'));
      return;
    }
    const csv = action === 'csv';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], {type:csv?'text/csv;charset=utf-8':'application/json'}));
    a.download = 'TimeLog-' + (csv?tr('sessions').toLowerCase()+'-':'backup-') + iso(Date.now()) + (csv?'.csv':'.json');
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } catch (error) {
    notify(tr('exportError')+' '+error.message);
  }
}

function createBackup() {
  const log = {...db, sessions:db.sessions.filter(s => !s.demo)};
  return exportFile('backup', JSON.stringify({format:'TimeLog', version:1, log}, null, 2));
}

function confirmRestore(text) {
  const backup = JSON.parse(text);
  if (backup.format !== 'TimeLog' || backup.version !== 1) throw new Error(tr('unknown'));
  const log = checkLog(backup.log);
  const active = log.sessions.some(s => s.end === null);
  form(tr('restoreTitle'),
    `<p>${tr('subjects')} · ${log.subjects.length}<br>${tr('sessions')} · ${log.sessions.length}<br>${tr('dailyGoals')} · ${Object.keys(log.goals).length}</p>
     ${active?`<p>${tr('activeBackup')}</p>`:''}<p>${tr('restoreInfo')}</p>`,
    tr('restore'), () => {
      db = log;
      page = 'today';
      selected = cursor = day(Date.now());
      organizing = false;
    });
}

async function importBackup(file) {
  try {
    const text = bridge ? await bridge.postMessage({action:'import'}) : await file.text();
    if (text != null) confirmRestore(text);
  } catch {
    notify(tr('readError'));
  }
}
