// NICU Nutrition Plus contact form: adds each website submission as a row on the "Contacts" tab.
//
// SETUP (once): in your Google Sheet open Extensions > Apps Script, delete everything there,
// paste this whole file, and Save. Then Deploy > New deployment > gear icon > Web app,
// Execute as: Me, Who has access: Anyone > Deploy > Authorize access. If Google says it
// "hasn't verified this app", click Advanced > Go to (project name) > Allow.
// Copy the Web app URL (ends in /exec) into data-endpoint="" on <form id="contact-form"> in index.html.
//
// LATER CHANGES: Save, then Deploy > Manage deployments > pencil icon > Version: New version > Deploy
// (this keeps the same URL).

var SHEET_NAME = 'Contacts';
var HEADERS = ['Submitted', 'Name', 'Email', 'Institution', 'Role', 'Message', 'Research summary emails', 'Language'];
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function doPost(e) {
  var p = (e && e.parameter) || {};
  // Hidden field that only spam bots fill in: ignore quietly.
  if (p.website) return json({ ok: true });

  var name = clean(p.name, 200);
  var email = clean(p.email, 254);
  if (!name || !EMAIL_RE.test(email)) return json({ ok: false, error: 'invalid' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    getSheet().appendRow([
      new Date(),
      name,
      email,
      clean(p.institution, 200),
      clean(p.role, 100),
      clean(p.message, 2000),
      p.updates === 'yes' ? 'Yes' : 'No',
      p.lang === 'es' ? 'ES' : 'EN'
    ]);
  } finally {
    lock.releaseLock();
  }
  return json({ ok: true });
}

// Opening the web app URL in a browser shows this, which confirms the deployment works.
function doGet() {
  return json({ ok: true, service: 'NICU Nutrition Plus contact form' });
}

function getSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

// Trims and shortens a value, and stops text starting with = + - @ from becoming a formula.
function clean(value, maxLength) {
  var s = String(value == null ? '' : value).trim().slice(0, maxLength);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
