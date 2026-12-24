/**
 * beeyyo launch-list endpoint for Google Sheets.
 * Configure SPREADSHEET_ID and deploy this project as a web app.
 */
const SPREADSHEET_ID = '';
const SHEET_NAME = 'Launch signups';

function doPost(event) {
  const fields = (event && event.parameter) || {};
  const phone = String(fields.phone || '').replace(/[^0-9]/g, '');
  const source = String(fields.source || 'website').slice(0, 40);
  const consentText = String(fields.consentText || '').slice(0, 300);
  const consent = fields.consent === 'yes';

  if (fields.website || !consent || phone.length < 8 || phone.length > 15) {
    return response_(false);
  }

  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = spreadsheet.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(SHEET_NAME);
      sheet.appendRow(['Submitted at (UTC)', 'Mobile number', 'Consent', 'Consent wording', 'Source']);
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([new Date(), '+' + phone, 'yes', consentText, source]);
    return response_(true);
  } catch (error) {
    console.error('Unable to save launch-list signup: ' + error.message);
    return response_(false);
  }
}

function response_(success) {
  const safeSuccess = success ? 'true' : 'false';
  const html = '<!doctype html><html><body><script>' +
    'window.top.postMessage({type:"beeyyo-waitlist",success:' + safeSuccess + '},"*");' +
    '</script></body></html>';
  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}