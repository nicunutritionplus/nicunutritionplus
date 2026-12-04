/**
 * NICU Nutrition Plus: "Stay in touch" form → Google Sheet
 *
 * The form on the homepage (index.html, section id="newsletter") sends each submission here,
 * and this script adds it as a row to the "Contacts" tab of the Google Sheet it belongs to.
 *
 * ONE-TIME SETUP (about 10 minutes)
 *  1. Open Google Sheets while signed in to the account that should own the contacts, and create
 *     a blank spreadsheet (for example "NICU Nutrition Plus contacts").
 *  2. In that sheet: Extensions → Apps Script. Delete the sample code, paste this whole file,
 *     and click Save.
 *  3. Click Deploy → New deployment. Next to "Select type" click the gear icon and choose Web app.
 *       Description:      Contact form
 *       Execute as:       Me
 *       Who has access:   Anyone        (needed so website visitors can submit the form)
 *     Click Deploy, then Authorize access and choose your account. Google warns that it
 *     "hasn't verified this app" because you wrote it yourself: click Advanced, then
 *     "Go to … (unsafe)", then Allow. The script can only reach this one spreadsheet.
 *  4. Copy the Web app URL (it ends in /exec). Open it in a browser tab: you should see
 *     {"ok":true,"service":"NICU Nutrition Plus contact form"}.
 *  5. Put that URL in index.html, in data-endpoint="" on the <form id="contact-form"> line.
 *
 * GET AN EMAIL FOR EACH NEW CONTACT (optional)
 *  In the sheet: Tools → Notification settings → Edit notifications →
 *  "Any changes are made" + "Email – right away".
 *
 * CHANGING THIS SCRIPT LATER
 *  Save, then Deploy → Manage deployments → pencil icon → Version: New version → Deploy.
 *  This keeps the same URL. ("New deployment" would create a new URL that the website doesn't know.)
 */

const SHEET_NAME = 'Contacts';
const HEADERS = ['Submitted', 'Name', 'Email', 'Institution', 'Role', 'Message', 'Research summary emails', 'Language'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return json({ ok: true });  // hidden field that only spam bots fill in: ignore quietly

  const name = clean(p.name, 200);
  const email = clean(p.email, 254);
  if (!name || !EMAIL_RE.test(email)) return json({ ok: false, error: 'invalid' });

  const lock = LockService.getScriptLock();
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
      p.lang === 'es' ? 'ES' : 'EN',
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

// Trims and shortens a value, and stops text that starts with = + - @ from being run as a formula.
function clean(value, maxLength) {
  let s = String(value == null ? '' : value).trim().slice(0, maxLength);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
