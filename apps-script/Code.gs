/**
 * Trifolium GO / NO-GO - decision store.
 * Bind this script to a Google Sheet (Extensions > Apps Script), then
 * Deploy > New deployment > Web app: Execute as "Me", Who has access "Anyone".
 * Put the /exec URL in config.js (window.GNG_ENDPOINT).
 *
 * GET  ?round=r1          -> {ok, decisions:{<id>:{status,note,name,at}}}  (latest row per id wins)
 * POST {round,id,status,note,name} as text/plain JSON -> {ok, at}
 */
const SHEET_NAME = 'decisions';
const HEADER = ['timestamp', 'round', 'id', 'status', 'note', 'name'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADER);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Stop spreadsheet formula injection from user text.
function cell_(v, max) {
  let s = String(v == null ? '' : v).slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function doGet(e) {
  const round = String((e && e.parameter && e.parameter.round) || 'r1');
  const rows = sheet_().getDataRange().getValues().slice(1);
  const decisions = {};
  rows.forEach(function (r) {
    if (String(r[1]) !== round) return;
    decisions[String(r[2])] = {
      at: new Date(r[0]).getTime(),
      status: String(r[3]),
      note: String(r[4]),
      name: String(r[5])
    };
  });
  return json_({ ok: true, decisions: decisions });
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad json' });
  }
  const round = String(body.round || '');
  const id = String(body.id || '');
  const status = String(body.status || '');
  if (!/^[a-z0-9-]{1,20}$/.test(round) || !/^[a-z0-9-]{1,40}$/.test(id)) return json_({ ok: false, error: 'bad id' });
  if (['go', 'nogo', ''].indexOf(status) < 0) return json_({ ok: false, error: 'bad status' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const now = new Date();
    sheet_().appendRow([now, round, id, status, cell_(body.note, 2000), cell_(body.name, 60)]);
    return json_({ ok: true, at: now.getTime() });
  } finally {
    lock.releaseLock();
  }
}

function setup() {
  sheet_();
}
