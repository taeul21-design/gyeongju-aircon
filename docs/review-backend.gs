/**
 * 경주 삼성 시스템에어컨 홈페이지 — 고객 후기 저장소 (Google Apps Script)
 *
 * 사용법
 *  1) script.google.com 에서 새 프로젝트를 만들고 이 코드 전체를 붙여넣습니다.
 *  2) 배포 > 새 배포 > 유형: 웹 앱 / 실행 계정: 나 / 액세스 권한: 모든 사용자
 *  3) 배포 후 나오는 웹 앱 주소(.../exec)를 홈페이지 js/config.js 의 reviewApiUrl 에 넣습니다.
 *
 * 첫 후기가 등록될 때 '경주삼성 시스템에어컨 고객 후기' 스프레드시트가 내 드라이브에
 * 자동으로 만들어집니다. 시트의 '숨김 여부' 칸에 '숨김'이라고 적으면 사이트에서 사라집니다.
 */

const PROP_KEY = 'REVIEW_SHEET_ID';
const SHEET_NAME = '후기';
const HIDE_WORDS = ['숨김', '숨기기', '비공개'];

function getSheet_() {
  const props = PropertiesService.getScriptProperties();
  let ss = null;
  const id = props.getProperty(PROP_KEY);
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create('경주삼성 시스템에어컨 고객 후기');
    const sh = ss.getSheets()[0];
    sh.setName(SHEET_NAME);
    sh.appendRow(['접수시각', '이름', '지역·분야', '별점', '후기', '숨김 여부']);
    sh.setFrozenRows(1);
    props.setProperty(PROP_KEY, ss.getId());
  }
  return ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
}

function hide_(cell) {
  const v = String(cell || '').trim();
  if (!v) return false;
  for (let i = 0; i < HIDE_WORDS.length; i++) {
    if (v.indexOf(HIDE_WORDS[i]) >= 0) return true;
  }
  return false;
}

function list_() {
  const sh = getSheet_();
  const rows = sh.getDataRange().getValues();
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (hide_(r[5])) continue;
    const text = String(r[4] || '').trim();
    if (!text) continue;
    out.push({
      t: r[0] instanceof Date ? r[0].toISOString() : String(r[0] || ''),
      name: String(r[1] || '').trim(),
      area: String(r[2] || '').trim(),
      stars: Number(r[3]) || 5,
      text: text
    });
  }
  return out.reverse();
}

function md5hex_(s) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, s);
  let h = '';
  for (let i = 0; i < bytes.length; i++) {
    let v = bytes[i];
    if (v < 0) v += 256;
    h += (v < 16 ? '0' : '') + v.toString(16);
  }
  return h;
}

function json_(data, e) {
  const json = JSON.stringify(data);
  const cb = e && e.parameter && e.parameter.callback;
  if (cb) {
    return ContentService.createTextOutput(cb + '(' + json + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try { return json_(list_(), e); } catch (err) { return json_([], e); }
}

function doPost(e) {
  let p = {};
  try {
    p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) { p = {}; }
  const name = String(p.name || '').trim().slice(0, 20);
  const area = String(p.area || '').trim().slice(0, 30);
  const stars = Math.max(1, Math.min(5, Number(p.stars) || 5));
  const text = String(p.text || '').trim().slice(0, 400);
  try {
    if (p._hp) return json_({ ok: true }, e);                 // 봇으로 보이면 버림
    if (!name || text.length < 5) return json_({ ok: false }, e);
    if (/(https?:\/\/|www\.|\.com|\.net|\.kr)/i.test(text)) {
      return json_({ ok: false }, e);                         // 주소 포함 차단
    }
    const cache = CacheService.getScriptCache();
    const key = 'dup_' + md5hex_(name + '|' + text);
    if (cache.get(key)) return json_({ ok: true }, e);        // 같은 글 중복 전송
    getSheet_().appendRow([new Date(), name, area, stars, text, '']);
    cache.put(key, '1', 21600);
    return json_({ ok: true }, e);
  } catch (err) {
    return json_({ ok: false }, e);
  }
}
