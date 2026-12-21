/**
 * ClientX briefs -> ONE Google Sheet, several tabs.
 *   - "Briefs"   : default tab (plan / reservation landing pages, CRM updates)
 *   - "Brief LP" : site brief (site.clientx.ai)
 *
 * Which tab a request goes to (first match wins):
 *   1. query string  ?tab=Brief LP     (or ?gid=1271684338)
 *   2. JSON body     "tab" / "sheet" / "sheet_name" / "sheet_gid"
 *   3. DEFAULT_TAB below
 * Tab names are matched ignoring case, spaces and accents ("brief lp" = "Brief LP"). A tab that does not exist is created.
 *
 * Install: Extensions > Apps Script, paste this whole file, set SECRET, Save,
 * then Deploy > Manage deployments > pencil > Version: New version > Deploy (same deployment ID, same URL).
 * Call: POST <web app URL>?key=SECRET with a JSON body.
 *
 * Behaviour:
 *   - one row per contact per tab: the same contact coming back UPDATES its row (match contact_id, else email);
 *   - first column values (received_at) are kept, updated_at is refreshed on every write;
 *   - a new key in the payload becomes a new column automatically; the header row is created if the tab is empty;
 *   - a value that is empty in the new payload never erases a value already in the row;
 *   - lists / file URL lists are stored as "a, b, c".
 * The JSON reply says exactly what happened: {ok, version, tab, action:'inserted'|'updated', row}.
 */
const SECRET = 'CHANGE-ME';          // must equal the shared key stored on the sender's server
const DEFAULT_TAB = 'Briefs';
const VERSION = 'multi-tab-v5';
const FIRST_COLS = ['received_at', 'updated_at', 'site', 'contact_id', 'opportunity_id', 'email'];

function doGet() { return out({ ok: true, version: VERSION, hint: 'POST JSON here' }); }

function doPost(e) {
  try {
    if ((e.parameter || {}).key !== SECRET) return out({ ok: false, version: VERSION, error: 'unauthorized' });
    const body = JSON.parse(e.postData.contents);
    const sh = pickSheet(e.parameter || {}, body);
    const row = flatten(body);
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    let res;
    try { res = upsert(sh, row); } finally { lock.releaseLock(); }
    return out({ ok: true, version: VERSION, tab: sh.getName(), action: res.action, row: res.row });
  } catch (err) { return out({ ok: false, version: VERSION, error: String(err) }); }
}

function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, ''); }

function pickSheet(q, b) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const gid = q.gid || b.sheet_gid || b.gid;
  if (gid) {
    const byId = ss.getSheets().find(s => String(s.getSheetId()) === String(gid));
    if (byId) return byId;
  }
  const want = q.tab || b.tab || b.sheet || b.sheet_name || DEFAULT_TAB;
  const hit = ss.getSheets().find(s => norm(s.getName()) === norm(want));
  return hit || ss.insertSheet(String(want));
}

function flatten(b) {
  const lead = Object.assign({}, b.lead || {}), utm = b.utm || {};
  const r = {};
  r.site = b.source || b.site || '';
  r.contact_id = b.contact_id || b.contactId || b.cid || lead.ref || '';
  r.opportunity_id = b.oid || lead.oid || '';
  // flat payloads (site brief, CRM workflow webhook): every top-level scalar becomes a column
  const skip = { key: 1, tab: 1, sheet: 1, sheet_name: 1, sheet_gid: 1, gid: 1, lead: 1, utm: 1, customData: 1, source: 1, site: 1, contactId: 1, contact_id: 1, oid: 1, name: 1 };
  Object.keys(b).forEach(k => { if (!skip[k] && typeof b[k] !== 'object') lead[k] = b[k]; else if (!skip[k] && Array.isArray(b[k])) lead[k] = b[k]; });
  Object.keys(b.customData || {}).forEach(k => { if (lead[k] === undefined) lead[k] = b.customData[k]; });
  Object.keys(lead).forEach(k => { if (k !== 'contact') r[k] = lead[k]; });
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_adset', 'utm_id'].forEach(k => { r[k] = utm[k] || r[k] || ''; });
  r.page = b.page || r.page || ''; r.referrer = b.referrer || r.referrer || '';
  Object.keys(r).forEach(k => {
    if (Array.isArray(r[k])) r[k] = r[k].join(', ');
    else if (r[k] && typeof r[k] === 'object') r[k] = JSON.stringify(r[k]);
  });
  return r;
}

function upsert(sh, r) {
  const now = new Date();
  r.updated_at = now;
  if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, FIRST_COLS.length).setValues([FIRST_COLS]);
  let headers = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0].map(String);
  Object.keys(r).forEach(k => { if (!headers.includes(k)) { headers.push(k); sh.getRange(1, headers.length).setValue(k); } });
  const iSite = headers.indexOf('site'), iId = headers.indexOf('contact_id'), iMail = headers.indexOf('email');
  const data = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, headers.length).getValues() : [];
  let hit = -1;
  for (let i = 0; i < data.length; i++) {
    const sameSite = !r.site || iSite < 0 || String(data[i][iSite]) === String(r.site);
    const sameId = r.contact_id && iId >= 0 && String(data[i][iId]) === String(r.contact_id);
    const sameMail = r.email && iMail >= 0 && String(data[i][iMail]).toLowerCase() === String(r.email).toLowerCase();
    if (sameSite && (sameId || sameMail)) { hit = i + 2; break; }
  }
  if (hit > 0) {
    const old = sh.getRange(hit, 1, 1, headers.length).getValues()[0];
    const merged = headers.map((h, i) => {
      if (h === 'received_at') return old[i] !== '' ? old[i] : now;      // keep first-seen date
      const v = r[h] === undefined ? '' : r[h];
      return (v === '' && old[i] !== '') ? old[i] : v;                    // never erase an existing value
    });
    sh.getRange(hit, 1, 1, headers.length).setValues([merged]);
    return { action: 'updated', row: hit };
  }
  r.received_at = now;
  sh.appendRow(headers.map(h => r[h] === undefined ? '' : r[h]));
  return { action: 'inserted', row: sh.getLastRow() };
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
