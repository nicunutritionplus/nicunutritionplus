// NICU Nutrition Plus newsletter: emails your website update from Gmail to everyone on the
// "Contacts" tab who said Yes to "Research summary emails", one message per person, in their language.
//
// SETUP (once): in the Google Sheet open Extensions > Apps Script. Next to "Files" click + > Script,
// name it Newsletter, delete what is there, paste this whole file and Save. Reload the sheet: a
// "Newsletter" menu appears next to Help. The first time you use it, Google asks you to allow access
// (click Continue, then Advanced > Go to (project name) > Allow), then choose the menu item again.
// The contact form keeps working as it is; you do not need to redeploy it.
//
// EACH UPDATE:
// 1. In Gmail, prepare one draft in English and, if you like, one in Spanish (start from your saved
//    Gmail template). Keep the footer: the script finds the drafts by its unsubscribe sentence.
//    {{Name}} is replaced by each subscriber's name, or removed when there is no name.
// 2. Newsletter > Send a test to myself, and check the emails in your inbox.
// 3. Newsletter > Send update to subscribers. Check the counts and subjects, then click OK.
//
// LIMITS: a free Gmail account can send to 100 recipients a day from a script. With more subscribers,
// choose "Send update to subscribers" again the next day: people who already got this update (same
// subject) are skipped. The "Last update subject" and "Last update sent" columns record who got what.
// UNSUBSCRIBES: when someone replies "unsubscribe" (or "baja"), change their "Research summary emails"
// cell to No.

var NL_SHEET_NAME = 'Contacts';
var NL_SENDER_NAME = 'NICU Nutrition Plus';
var NL_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var NL_MARKERS = { en: 'signed up for research summary emails', es: 'porque se suscribi' };
var NL_LANG_LABEL = { en: 'English', es: 'Spanish' };
var NL_COL = {
  name: 'Name',
  email: 'Email',
  updates: 'Research summary emails',
  language: 'Language',
  subject: 'Last update subject',
  date: 'Last update sent'
};
var NL_TEST_NAME = 'Alex';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Newsletter')
    .addItem('Send a test to myself', 'newsletterSendTest')
    .addItem('Send update to subscribers...', 'newsletterSendToSubscribers')
    .addToUi();
}

// Sends each update draft to you, with "[Test]" in front of the subject and a sample name.
function newsletterSendTest() {
  var ui = SpreadsheetApp.getUi();
  var drafts = nlFindDrafts_();
  if (!drafts.en && !drafts.es) { ui.alert(nlNoDraftMessage_()); return; }
  var me = Session.getEffectiveUser().getEmail();
  var lines = [];
  ['en', 'es'].forEach(function (lang) {
    if (!drafts[lang]) return;
    nlSend_(drafts[lang], me, NL_TEST_NAME, '[Test] ');
    lines.push(NL_LANG_LABEL[lang] + ': "' + drafts[lang].subject + '"');
  });
  var note = drafts.es ? '' : '\n\nNo Spanish draft was found, so Spanish subscribers would get the English email.';
  if (!drafts.en) note = '\n\nNo English draft was found. You need one before sending to subscribers.';
  ui.alert('Test sent to ' + me + '\n\n' + lines.join('\n') + note);
}

// Shows who will get which email, asks for confirmation, then sends one email per subscriber.
function newsletterSendToSubscribers() {
  var ui = SpreadsheetApp.getUi();
  var drafts = nlFindDrafts_();
  if (!drafts.en) { ui.alert(nlNoDraftMessage_()); return; }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NL_SHEET_NAME);
  if (!sheet) { ui.alert('There is no "' + NL_SHEET_NAME + '" tab in this spreadsheet.'); return; }
  var cols = nlColumns_(sheet);
  if (cols.error) { ui.alert(cols.error); return; }

  var plan = nlPlan_(sheet.getDataRange().getValues(), cols, drafts);
  if (!plan.send.length) {
    ui.alert('Nobody is waiting for this update.\n\n' + nlSkippedText_(plan));
    return;
  }
  var quota = MailApp.getRemainingDailyQuota();
  if (quota < 1) { ui.alert('Gmail\'s daily sending limit is used up. Try again tomorrow.'); return; }

  var batch = plan.send.slice(0, quota);
  var summary = ['en', 'es'].filter(function (lang) { return plan.count[lang]; }).map(function (lang) {
    return NL_LANG_LABEL[lang] + ': "' + drafts[lang].subject + '" to ' + nlPeople_(plan.count[lang]);
  });
  var message = 'Ready to send:\n\n' + summary.join('\n');
  if (plan.esFallback) message += '\n\nNo Spanish draft was found: ' + nlPeople_(plan.esFallback) + ' who chose Spanish will get the English email.';
  var skipped = nlSkippedText_(plan);
  if (skipped) message += '\n\n' + skipped;
  if (batch.length < plan.send.length) {
    message += '\n\nGmail lets you send to ' + nlPeople_(quota) + ' more today. The other ' +
      (plan.send.length - batch.length) + ' can be sent tomorrow by choosing this menu item again.';
  }
  if (ui.alert('Send update', message + '\n\nSend now?', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;

  var sent = 0, failed = [];
  batch.forEach(function (p) {
    var draft = drafts[p.lang];
    try {
      nlSend_(draft, p.email, p.name, '');
      sheet.getRange(p.row, cols.subject + 1).setValue(draft.subject);
      sheet.getRange(p.row, cols.date + 1).setValue(new Date());
      sent++;
    } catch (err) {
      failed.push(p.email + ': ' + err.message);
    }
  });

  var result = 'Sent ' + nlPeople_(sent).replace(' people', ' emails').replace(' person', ' email') + '.';
  var left = plan.send.length - batch.length;
  if (left) result += '\n\n' + left + ' still to send. Choose "Send update to subscribers" again tomorrow.';
  if (failed.length) result += '\n\nCould not send ' + failed.length + ':\n' + failed.slice(0, 10).join('\n');
  ui.alert(result);
}

// Finds the newest English and Spanish update drafts in Gmail by their footer sentence.
function nlFindDrafts_() {
  var newest = {};
  GmailApp.getDrafts().forEach(function (d) {
    var message = d.getMessage();
    var text = nlFlatText_(message.getPlainBody() + ' ' + message.getBody().replace(/<[^>]*>/g, ' '));
    ['en', 'es'].forEach(function (lang) {
      if (text.indexOf(NL_MARKERS[lang]) === -1) return;
      if (newest[lang] && newest[lang].getDate() >= message.getDate()) return;
      newest[lang] = message;
    });
  });
  var drafts = {};
  ['en', 'es'].forEach(function (lang) {
    if (newest[lang]) drafts[lang] = nlTemplate_(newest[lang]);
  });
  return drafts;
}

// Lowercase text with single spaces, so a sentence that Gmail split across lines is still found.
function nlFlatText_(s) {
  return s.replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').toLowerCase();
}

// Gmail can store links as https://www.google.com/url?q=REAL_LINK&...; once that wrapper expires,
// readers see a redirect warning page. This puts the real link back.
function nlUnwrapLinks_(s) {
  return s.replace(/https?:\/\/www\.google\.com\/url\?q=([^&"'\s<>]+)(?:(?:&amp;|&)(?:source|ust|usg|sa)=[\w-]*)*/gi,
    function (m, target) {
      try { return decodeURIComponent(target); } catch (err) { return target; }
    });
}

// Turns a draft into what sendEmail needs, keeping its pictures (such as the logo) in place.
function nlTemplate_(message) {
  var html = nlUnwrapLinks_(message.getBody());
  var images = message.getAttachments({ includeInlineImages: true, includeAttachments: false });
  var keys = {}, inlineImages = {}, n = 0;
  html = html.replace(/(<img\b[^>]*?\bsrc=["'])cid:([^"']+)(["'][^>]*>)/gi, function (tag, before, cid, after) {
    if (!keys[cid]) {
      var alt = (tag.match(/\balt=["']([^"']*)["']/i) || [])[1];
      var blob = images.filter(function (i) { return alt && i.getName() === alt; })[0] || images[n] || images[0];
      if (!blob) return tag;
      keys[cid] = 'img' + n;
      inlineImages[keys[cid]] = blob;
      n++;
    }
    return before + 'cid:' + keys[cid] + after;
  });
  return {
    subject: message.getSubject(),
    html: html,
    text: nlUnwrapLinks_(message.getPlainBody()),
    inlineImages: inlineImages,
    attachments: message.getAttachments({ includeInlineImages: false, includeAttachments: true })
  };
}

function nlSend_(draft, to, name, subjectPrefix) {
  var options = { htmlBody: nlFillName_(draft.html, name, true), name: NL_SENDER_NAME };
  if (Object.keys(draft.inlineImages).length) options.inlineImages = draft.inlineImages;
  if (draft.attachments.length) options.attachments = draft.attachments;
  GmailApp.sendEmail(to, subjectPrefix + draft.subject, nlFillName_(draft.text, name, false), options);
}

// Replaces {{Name}} with the subscriber's name. With no name, also drops the comma or space before it,
// so "Hello {{Name}}," becomes "Hello," and "Hola, {{Name}}:" becomes "Hola:".
function nlFillName_(s, name, isHtml) {
  name = String(name || '').trim();
  if (!name) return s.replace(/(?:,|[ \t]|&nbsp;|\u00a0)*\{\{\s*name\s*\}\}/gi, '');
  var value = isHtml ? nlEscape_(name) : name;
  return s.replace(/\{\{\s*name\s*\}\}/gi, function () { return value; });
}

function nlEscape_(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Finds the columns by their headings and adds the two "Last update" columns if they are missing.
function nlColumns_(sheet) {
  var lastCol = Math.max(sheet.getLastColumn(), 1);
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h).trim(); });
  var cols = {};
  ['name', 'email', 'updates', 'language'].forEach(function (k) { cols[k] = headers.indexOf(NL_COL[k]); });
  var missing = ['name', 'email', 'updates', 'language'].filter(function (k) { return cols[k] < 0; });
  if (missing.length) {
    return { error: 'The "' + NL_SHEET_NAME + '" tab needs these column headings in row 1: ' +
      missing.map(function (k) { return NL_COL[k]; }).join(', ') + '.' };
  }
  ['subject', 'date'].forEach(function (k) {
    cols[k] = headers.indexOf(NL_COL[k]);
    if (cols[k] < 0) {
      headers.push(NL_COL[k]);
      cols[k] = headers.length - 1;
      sheet.getRange(1, cols[k] + 1).setValue(NL_COL[k]).setFontWeight('bold');
    }
  });
  return cols;
}

// Decides who gets which email. Rows: the sheet's values, with headings in row 1.
function nlPlan_(rows, cols, drafts) {
  var plan = { send: [], count: { en: 0, es: 0 }, already: 0, invalid: 0, duplicate: 0, esFallback: 0 };
  var subjects = ['en', 'es'].filter(function (l) { return drafts[l]; }).map(function (l) { return drafts[l].subject; });
  var done = {};
  // First pass: everyone who already got one of these updates, so a repeated address is skipped too.
  for (var r = 1; r < rows.length; r++) {
    if (subjects.indexOf(String(rows[r][cols.subject])) !== -1) done[String(rows[r][cols.email]).trim().toLowerCase()] = true;
  }
  var queued = {};
  for (r = 1; r < rows.length; r++) {
    var row = rows[r];
    if (String(row[cols.updates]).trim().toLowerCase() !== 'yes') continue;
    var email = String(row[cols.email]).trim();
    var key = email.toLowerCase();
    if (!NL_EMAIL_RE.test(email)) { plan.invalid++; continue; }
    if (subjects.indexOf(String(row[cols.subject])) !== -1) { plan.already++; continue; }
    if (done[key] || queued[key]) { plan.duplicate++; continue; }
    var wantsEs = String(row[cols.language]).trim().toUpperCase() === 'ES';
    var lang = wantsEs && drafts.es ? 'es' : 'en';
    if (wantsEs && !drafts.es) plan.esFallback++;
    queued[key] = true;
    plan.send.push({ row: r + 1, email: email, name: String(row[cols.name]).trim(), lang: lang });
    plan.count[lang]++;
  }
  return plan;
}

function nlSkippedText_(plan) {
  var parts = [];
  if (plan.already) parts.push(nlPeople_(plan.already) + ' already got this update');
  if (plan.duplicate) parts.push(plan.duplicate + ' repeated email address' + (plan.duplicate === 1 ? '' : 'es'));
  if (plan.invalid) parts.push(plan.invalid + ' invalid email address' + (plan.invalid === 1 ? '' : 'es'));
  return parts.length ? 'Skipped: ' + parts.join('; ') + '.' : '';
}

function nlPeople_(n) { return n + (n === 1 ? ' person' : ' people'); }

function nlNoDraftMessage_() {
  return 'No English update draft was found in Gmail.\n\nCreate a draft from your template and keep its footer ' +
    '(the sentence "...you signed up for research summary emails..."), then try again. A draft that was sent ' +
    '(even to yourself) is no longer a draft: to preview, use "Send a test to myself" instead.';
}
