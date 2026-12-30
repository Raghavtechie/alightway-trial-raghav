// Logs one row in the Google Sheet each time the page is opened.
// script.js also uses SHEET_URL, campaign and sendToSheet, so this file must load first.

// Web app URL from google-apps-script/Code.gs
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbxNAmZ8XS6tc_GgNx7EBS0oV9ulYjEx8jI9E-sDc3O8CPRSdJzs3JXKhOYtmReNWV7qQg/exec';

// Values that ads add to the page address, for example ?utm_source=facebook
const urlParams = new URLSearchParams(window.location.search);
const campaign = {
  utm_source: urlParams.get('utm_source') || '',
  utm_campaign: urlParams.get('utm_campaign') || '',
  utm_content: urlParams.get('utm_content') || '',
  fbclid: urlParams.get('fbclid') || '',
};

// A new random ID for every page load
const visitId = crypto.randomUUID();

async function sendToSheet(data) {
  const response = await fetch(SHEET_URL, {
    method: 'POST',
    body: new URLSearchParams({ visit_id: visitId, ...campaign, ...data }),
    keepalive: true, // lets the request finish even if the visitor leaves quickly
  });
  const result = await response.json();
  if (!result.ok) throw new Error('The sheet did not accept the data');
}

sendToSheet({
  event: 'visit',
  page: window.location.origin + window.location.pathname,
  referrer: document.referrer, // empty when the visitor typed the address
  user_agent: navigator.userAgent,
  screen_size: `${screen.width}x${screen.height}`,
}).catch((error) => console.error('Visit was not logged:', error)); // the page still works
