# 📊 Connect Your Contact Form to Google Sheets
### (Beginner-friendly, step-by-step — takes about 5 minutes)

Right now, when someone fills your contact form, the data has nowhere to go because
we haven't told it *where* to send it yet. We'll fix that by creating a free
"Apps Script" — think of it as a tiny robot inside Google Sheets that listens for
your website and writes each enquiry into a row automatically.

---

## STEP 1 — Create the Google Sheet

1. Open **[sheets.google.com](https://sheets.google.com)** in your browser (use the same Google account you'll manage your business with)
2. Click the **blank (+) spreadsheet**
3. Rename it at the top-left to: **M&R Enquiries**
4. In **Row 1**, type these column headers exactly, one per cell (A1 to H1):

   | A1 | B1 | C1 | D1 | E1 | F1 | G1 | H1 |
   |----|----|----|----|----|----|----|-----|
   | Timestamp | Name | Phone | Email | Service | Budget | Message | Source |

---

## STEP 2 — Create the "Robot" (Apps Script)

1. While inside your sheet, click **Extensions** (top menu) → **Apps Script**
   - A new tab opens — this is a code editor, but don't worry, you just need to paste, not write
2. You'll see some default text like `function myFunction() {}` — **select all of it and delete it**
3. **Copy the entire code block below** and paste it into that empty editor:

```javascript
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data  = JSON.parse(e.postData.contents);

    sheet.appendRow([
      data.timestamp || new Date().toLocaleString(),
      data.name      || '',
      data.phone     || '',
      data.email     || '',
      data.service   || '',
      data.budget    || '',
      data.message   || '',
      'mrbissolution.com'
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

4. Press **Ctrl+S** (or **Cmd+S** on Mac) to save. It'll ask for a project name — type `M&R Form Handler` and click OK.

---

## STEP 3 — Publish It as a Web App (this is the key step)

1. Top-right corner → click the blue **Deploy** button → **New deployment**
2. Click the **⚙️ gear icon** next to "Select type" → choose **Web app**
3. Fill in:
   - **Description:** `M&R Contact Form`
   - **Execute as:** `Me (your-email@gmail.com)`
   - **Who has access:** `Anyone` ⚠️ *(this must be "Anyone", not "Anyone with Google account" — otherwise the form will fail silently)*
4. Click **Deploy**
5. Google will ask you to **Authorize access**:
   - Click **Authorize access**
   - Choose your Google account
   - You'll see a warning screen "Google hasn't verified this app" — this is normal for your own scripts. Click **Advanced** → **Go to M&R Form Handler (unsafe)** → **Allow**
6. You'll now see a box with a **Web app URL** — it looks like:
   ```
   https://script.google.com/macros/s/AKfycby.....................xyz/exec
   ```
7. Click the **Copy** icon next to it. **This is the URL you need.**

---

## STEP 4 — Paste the URL into Your Website Code

1. Open the file **`script.js`** (use Notepad, VS Code, or any text editor)
2. Find this line near the very top (line 9):
   ```js
   const SHEET_URL = "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE";
   ```
3. Replace the placeholder text with your copied URL, keeping the quotes:
   ```js
   const SHEET_URL = "https://script.google.com/macros/s/AKfycby...xyz/exec";
   ```
4. Save the file, re-upload it to your hosting (replacing the old `script.js`)

---

## STEP 5 — Test It

1. Open your live website
2. Fill out the contact form with test info and click **Send Enquiry**
3. Go back to your **M&R Enquiries** Google Sheet
4. A new row should appear within a few seconds ✅

If nothing appears:
- Double check the URL was pasted with no extra spaces and ends in `/exec`
- Make sure "Who has access" was set to **Anyone** (not restricted)
- Make sure you clicked **Authorize access** and allowed permissions
- Try redeploying: Deploy → Manage deployments → ✏️ edit → change version to "New version" → Deploy again (this refreshes permissions)

---

## How the WhatsApp Checkbox Works
| Checkbox | Google Sheet | WhatsApp |
|----------|:---:|:---:|
| ✅ Ticked | ✅ Saves | ✅ Opens with pre-filled message |
| ☐ Unticked | ✅ Saves | ❌ Not sent |

