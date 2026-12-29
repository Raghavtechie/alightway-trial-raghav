// Runs inside the Google Sheet (Extensions > Apps Script).
// Receives data from the landing page and adds one row to the matching tab.

const CAMPAIGN_COLUMNS = ['utm_source', 'utm_campaign', 'utm_content', 'fbclid'];

const TABS = {
  visit: {
    name: 'Visits',
    columns: ['visit_id', 'page', 'referrer', 'user_agent', 'screen_size'].concat(CAMPAIGN_COLUMNS),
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

  // Two rows can arrive together. The lock makes them wait for each other.
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    addRow(TABS[data.event], data);
  } finally {
    lock.releaseLock();
  }
  return reply({ ok: true });
}

function isValid(data) {
  if (data.event === 'visit') return Boolean(data.visit_id);
  if (data.event === 'enquiry') {
    return Boolean(data.name && data.name.trim() && data.budget) && /^[6-9]\d{9}$/.test(data.phone);
  }
  return false;
}

function addRow(tab, data) {
  const file = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = file.getSheetByName(tab.name);
  if (!sheet) {
    sheet = file.insertSheet(tab.name);
    sheet.appendRow(['time'].concat(tab.columns));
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
