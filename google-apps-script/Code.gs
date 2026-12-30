// Runs inside the Google Sheet (Extensions > Apps Script).
// Receives data from the landing page and adds one row to the matching tab.

const CAMPAIGN_COLUMNS = ['utm_source', 'utm_campaign', 'utm_content', 'fbclid'];

const TABS = {
  visit: {
    name: 'Visits',
    columns: ['visit_id', 'page', 'referrer', 'user_agent', 'screen_size']
      .concat(CAMPAIGN_COLUMNS, 'visitor_type'),
  },
  enquiry: {
    name: 'Enquiries',
    columns: ['visit_id', 'name', 'phone', 'budget'].concat(CAMPAIGN_COLUMNS),
  },
};

function doPost(e) {
  const data = e.parameter;

  // Check again here, because anyone can send data to this URL without using the page.
  if (!isValid(data)) return reply({ ok: false });

  if (data.event === 'visit') data.visitor_type = getVisitorType(data.user_agent);

  // Two rows can arrive together. The lock makes them wait for each other.
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    addRow(TABS[data.event], data);
  } finally {
    lock.releaseLock();
  }
  return reply({ ok: true, visitor_type: data.visitor_type });
}

function isValid(data) {
  if (data.event === 'visit') return Boolean(data.visit_id);
  if (data.event === 'enquiry') {
    return Boolean(data.name && data.name.trim() && data.budget) && /^[6-9]\d{9}$/.test(data.phone);
  }
  return false;
}

// Reads the user-agent text. The order matters: "Googlebot" also contains the word "bot".
function getVisitorType(userAgent) {
  if (!userAgent) return 'Other bot'; // real browsers always send a user-agent
  if (/googlebot/i.test(userAgent)) return 'Googlebot';
  if (/facebookexternalhit|meta-externalagent/i.test(userAgent)) return 'Meta crawler';

  // (?<!cu) skips CUBOT, a phone brand whose name ends in "bot".
  if (/(?<!cu)bot|crawl|spider|headless|lighthouse|inspectiontool|externalfetcher|curl|python/i.test(userAgent)) {
    return 'Other bot';
  }
  return 'Human';
}

function addRow(tab, data) {
  const header = ['time'].concat(tab.columns);
  const file = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = file.getSheetByName(tab.name);
  if (!sheet) sheet = file.insertSheet(tab.name);
  if (sheet.getLastColumn() < header.length) {
    sheet.getRange(1, 1, 1, header.length).setValues([header]); // new tab, or a column was added
  }
  sheet.appendRow([new Date()].concat(tab.columns.map((column) => asText(data[column]))));
}

// The apostrophe tells Sheets to keep the value as text, so "=1+1" never runs as a formula.
function asText(value) {
  return value ? "'" + String(value).slice(0, 500) : '';
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
