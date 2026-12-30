# Alightway Trial

A mobile-first landing page for a placeholder plot project in Aliganj, Lucknow, with a visit logger that writes to a Google Sheet. Built with plain HTML, CSS and JavaScript.

**Live page:** https://alightway-trial-raghav.vercel.app

To see the campaign values being saved, open it with some in the address:
https://alightway-trial-raghav.vercel.app/?utm_source=facebook&utm_campaign=demo&utm_content=video1&fbclid=test

## Files

| File | What it does |
|---|---|
| `index.html`, `style.css` | The page and its phone, tablet and desktop layouts |
| `visit-logger.js` | Reads the campaign values, creates a visit ID and logs the visit |
| `script.js` | Checks the enquiry form and sends it |
| `google-apps-script/Code.gs` | Runs inside the Google Sheet and adds the rows |

## How the logger works

1. When the page opens, `visit-logger.js` creates a random visit ID.
2. It sends the page, referrer, user-agent, screen size, UTM values and fbclid to an Apps Script web app.
3. The script adds the time, tags the visitor from the user-agent and adds a row to the **Visits** tab.
4. If the visitor sends the form, a separate event adds a row to the **Enquiries** tab with the same visit ID. This shows which visit and which ad an enquiry came from.

### Visitor tags

The first matching rule wins.

| Tag | Rule |
|---|---|
| Googlebot | User-agent contains `Googlebot` |
| Meta crawler | Contains `facebookexternalhit` or `meta-externalagent` |
| Other bot | Contains words such as `bot`, `crawl`, `spider`, `headless` or `curl`, or is empty |
| Human | Everything else |

### Form checks

Name, mobile number and budget are required. The mobile number must have 10 digits and start with 6, 7, 8 or 9. Spaces and hyphens are removed first. The browser checks this to help the visitor, and the script checks it again because anyone can send data to its URL.

## Limits

- **Bots that do not run JavaScript are not logged.** This matters most for Meta's crawler, which usually reads only the HTML. Logging every bot would need code on the server, such as a Vercel function that runs before the page is sent.
- **A user-agent can be faked.** A bot can call itself Chrome and be tagged Human. Google recommends a reverse DNS check to confirm Googlebot, and this project does not do that.
- **A visit is a page load, not a person.** Refreshing the page creates a new visit ID.
- **Some visits are missed**, for example when an ad blocker or a poor connection stops the request.
- **The Apps Script URL is public**, so someone could send fake rows. A real project would need rate limiting or a CAPTCHA.
- **Apps Script has daily limits and is slow under heavy traffic.** A busy site should use a database.
- **The Sheet holds names and phone numbers.** It must stay private, and a real project needs a privacy notice.

## Set it up

1. Create a Google Sheet and open **Extensions > Apps Script**.
2. Paste in `google-apps-script/Code.gs` and save.
3. Choose **Deploy > New deployment > Web app**. Set *Execute as* to **Me** and *Who has access* to **Anyone**.
4. Put the web app URL in `SHEET_URL` in `visit-logger.js`.
5. Open `index.html` in a browser, or deploy the folder to Vercel.

After changing `Code.gs`, go to **Deploy > Manage deployments**, edit the deployment and choose **New version**. The URL stays the same.
