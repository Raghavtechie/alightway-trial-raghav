// Runs inside the Google Sheet (Extensions > Apps Script).
// Receives the enquiry form and adds one row to the "Enquiries" tab.

const SHEET_NAME = 'Enquiries';
const COLUMNS = ['name', 'phone', 'budget', 'utm_source', 'utm_campaign', 'utm_content', 'fbclid'];

function doPost(e) {
  const data = e.parameter;

  // Check again here, because anyone can send data to this URL without using the page.
  if (!data.name || !data.name.trim() || !/^[6-9]\d{9}$/.test(data.phone) || !data.budget) {
    return reply({ ok: false });
  }

  // Two enquiries can arrive together. The lock makes them wait for each other.
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const row = [new Date()].concat(COLUMNS.map((column) => asText(data[column])));
    getSheet().appendRow(row);
  } finally {
    lock.releaseLock();
  }
  return reply({ ok: true });
}

function getSheet() {
  const file = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = file.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = file.insertSheet(SHEET_NAME);
    sheet.appendRow(['time'].concat(COLUMNS));
  }
  return sheet;
}

// The apostrophe tells Sheets to keep the value as text, so "=1+1" never runs as a formula.
function asText(value) {
  return value ? "'" + String(value).slice(0, 500) : '';
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
