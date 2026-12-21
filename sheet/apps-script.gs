/**
 * ClientX briefs -> Google Sheet.
 *
 * Install: in the Google Sheet, Extensions > Apps Script, paste this file, set SECRET below,
 * then Deploy > New deployment > type "Web app" > Execute as: Me > Who has access: Anyone > Deploy.
 * Copy the web app URL (https://script.google.com/macros/s/.../exec).
 * Send it a POST with a JSON body (same payload as the CRM webhook) and ?key=SECRET.
 *
 * Dynamic behaviour:
 *  - one row per contact and site: a new brief from the same contact updates that row instead of adding a duplicate;
 *  - any new key in the payload becomes a new column automatically, so adding a question never breaks the sheet;
 *  - lists (channels, tools, tags) are stored as "a, b, c".
 */
const SECRET = 'CHANGE-ME';          // long random string, also put it in the sender's URL as ?key=...
const SHEET_NAME = 'Briefs';         // tab name (created if missing)
const KNOWN = ['city', 'website', 'social', 'sector', 'revenue', 'team', 'role', 'basket', 'margin', 'frequency', 'competitor1', 'competitor2', 'competitor3', 'adbudget', 'channels', 'leads', 'rdvs', 'showrate', 'conversion', 'speed', 'tools', 'cacknown', 'cacvalue', 'goal', 'revenue2027', 'blocker', 'tried', 'bestclients', 'budget2027', 'horizon', 'leadScore', 'company', 'fill_score'];
function doPost(e) {
  try {
    if ((e.parameter || {}).key !== SECRET) return out({ ok: false, error: 'unauthorized' });
    const body = JSON.parse(e.postData.contents);
    const row = flatten(body);
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { upsert(row); } finally { lock.releaseLock(); }
    return out({ ok: true });
  } catch (err) { return out({ ok: false, error: String(err) }); }
}

function doGet() { return out({ ok: true, hint: 'POST JSON here' }); }

function flatten(b) {
  const lead = b.lead || {}, utm = b.utm || {};
  const r = {};
  r.received_at = new Date();
  r.site = b.source || '';
  r.contact_id = b.contact_id || b.cid || lead.ref || '';
  r.opportunity_id = b.oid || lead.oid || '';
  // CRM workflow webhook (opportunity updated): values arrive flat or under customData, with the contact's standard fields at top level
  const flat = Object.assign({}, b.customData || {});
  KNOWN.concat(['email', 'first_name', 'last_name', 'phone']).forEach(k => { if (b[k] !== undefined && flat[k] === undefined) flat[k] = b[k]; });
  if (b.company_name && flat.company === undefined) flat.company = b.company_name;
  Object.keys(flat).forEach(k => { if (lead[k] === undefined) lead[k] = flat[k]; });
  Object.keys(lead).forEach(k => { if (k === 'contact') return; r[k] = lead[k]; });
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_adset', 'utm_id'].forEach(k => { r[k] = utm[k] || ''; });
  r.page = b.page || ''; r.referrer = b.referrer || '';
  Object.keys(r).forEach(k => { if (Array.isArray(r[k])) r[k] = r[k].join(', '); });
  return r;
}

function upsert(r) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) sh.appendRow(['received_at', 'site', 'contact_id', 'opportunity_id', 'email']);
  let headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  Object.keys(r).forEach(k => { if (!headers.includes(k)) { headers.push(k); sh.getRange(1, headers.length).setValue(k); } });
  const values = headers.map(h => r[h] === undefined ? '' : r[h]);
  // find an existing row for the same contact (id, else email) on the same site
  const iSite = headers.indexOf('site'), iId = headers.indexOf('contact_id'), iMail = headers.indexOf('email');
  const data = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, headers.length).getValues() : [];
  let hit = -1;
  for (let i = 0; i < data.length; i++) {
    const sameSite = !r.site || String(data[i][iSite]) === String(r.site); // updates from the CRM carry no site: match any site
    const sameId = r.contact_id && String(data[i][iId]) === String(r.contact_id);
    const sameMail = r.email && String(data[i][iMail]).toLowerCase() === String(r.email).toLowerCase();
    if (sameSite && (sameId || sameMail)) { hit = i + 2; break; }
  }
  if (hit > 0) {
    // keep existing values for keys the new payload does not carry
    const old = sh.getRange(hit, 1, 1, headers.length).getValues()[0];
    // fill_score: the landing page sets it first; the team's later update comes from the opportunity "Score" field (same column)
    sh.getRange(hit, 1, 1, headers.length).setValues([values.map((v, i) => (v === '' && old[i] !== '') ? old[i] : v)]);
  } else sh.appendRow(values);
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
