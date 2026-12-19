/**
 * ============================================================================
 * 《和平鴿》Peace Pigeon — Google Apps Script Backend (Google Sheets Sync)
 * ----------------------------------------------------------------------------
 * Setup Instructions:
 * 1. Open Google Sheets and create a new blank spreadsheet (e.g. 和平鴿_遊玩紀錄).
 * 2. Click Extensions -> Apps Script.
 * 3. Delete any code inside Code.gs and paste this entire file.
 * 4. Click Deploy -> New deployment -> Select type: Web app.
 * 5. Set "Execute as": Me, and "Who has access": Anyone.
 * 6. Click Deploy, authorize permissions, and copy the Web App URL.
 * 7. Paste the URL into the game's Settings modal (or js/config.js DEFAULT_GAS_URL).
 * ============================================================================
 */

const SHEET_ACCOUNTS = 'Accounts';
const SHEET_PROGRESS = 'Progress';
const SHEET_ACHIEVEMENTS = 'Achievements';
const SHEET_LOGS = 'EventLogs';

function doGet(e) {
  return jsonOutput({
    ok: true,
    service: 'Peace Pigeon Game Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const body = JSON.parse((e.postData && e.postData.contents) || '{}');
    const action = body.action || '';
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    ensureSheets_(ss);

    switch (action) {
      case 'ping':
        return jsonOutput({
          ok: true,
          sheetName: ss.getName(),
          timestamp: new Date().toISOString()
        });

      case 'registerOrLogin':
        return jsonOutput(handleRegisterOrLogin_(ss, body));

      case 'saveProgress':
        return jsonOutput(handleSaveProgress_(ss, body));

      case 'unlockAchievement':
        return jsonOutput(handleUnlockAchievement_(ss, body));

      case 'getLeaderboard':
        return jsonOutput(handleGetLeaderboard_(ss));

      default:
        return jsonOutput({ ok: false, error: '未知的 action: ' + action });
    }
  } catch (err) {
    return jsonOutput({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {}
  }
}

function jsonOutput(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function ensureSheets_(ss) {
  initSheet_(ss, SHEET_ACCOUNTS, [
    'agentId', 'displayName', 'pinHash', 'createdAt', 'lastLoginAt'
  ]);
  initSheet_(ss, SHEET_PROGRESS, [
    'agentId', 'displayName', 'chapterId', 'nodeId', 'playSeconds',
    'achievementCount', 'clueCount', 'endingsSeen', 'updatedAt', 'progressJson'
  ]);
  initSheet_(ss, SHEET_ACHIEVEMENTS, [
    'agentId', 'displayName', 'achievementId', 'achievementTitle', 'unlockedAt'
  ]);
  initSheet_(ss, SHEET_LOGS, [
    'timestamp', 'agentId', 'eventType', 'detail'
  ]);
}

function initSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#0f172a')
      .setFontColor('#f8fafc');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function findRowByFirstCol_(sheet, key) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const values = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]) === String(key)) {
      return i + 2;
    }
  }
  return -1;
}

function logEvent_(ss, agentId, eventType, detail) {
  const sheet = ss.getSheetByName(SHEET_LOGS);
  sheet.appendRow([new Date().toISOString(), agentId || '', eventType, detail || '']);
}

function handleRegisterOrLogin_(ss, body) {
  const agentId = String(body.agentId || '').trim();
  const displayName = String(body.displayName || '').trim();
  const pinHash = String(body.pinHash || '').trim();
  if (!agentId || !displayName || !pinHash) {
    return { ok: false, error: '缺少必要欄位 (agentId / displayName / pinHash)' };
  }

  const accSheet = ss.getSheetByName(SHEET_ACCOUNTS);
  const progSheet = ss.getSheetByName(SHEET_PROGRESS);
  const row = findRowByFirstCol_(accSheet, agentId);
  const now = new Date().toISOString();

  if (row === -1) {
    accSheet.appendRow([agentId, displayName, pinHash, now, now]);
    logEvent_(ss, agentId, 'REGISTER', displayName);
    return {
      ok: true,
      isNew: true,
      account: { agentId: agentId, displayName: displayName },
      progress: null
    };
  }

  const existing = accSheet.getRange(row, 1, 1, 5).getValues()[0];
  if (String(existing[2]) !== pinHash) {
    return { ok: false, error: 'PIN 碼錯誤，請確認您的探員識別碼與 PIN 碼。' };
  }

  accSheet.getRange(row, 2).setValue(displayName);
  accSheet.getRange(row, 5).setValue(now);

  let progress = null;
  const pRow = findRowByFirstCol_(progSheet, agentId);
  if (pRow !== -1) {
    const rawJson = progSheet.getRange(pRow, 10).getValue();
    if (rawJson) {
      try {
        progress = JSON.parse(rawJson);
      } catch (_) {}
    }
  }

  logEvent_(ss, agentId, 'LOGIN', displayName);
  return {
    ok: true,
    isNew: false,
    account: { agentId: agentId, displayName: displayName },
    progress: progress
  };
}

function verifyAgent_(ss, agentId, pinHash) {
  const accSheet = ss.getSheetByName(SHEET_ACCOUNTS);
  const row = findRowByFirstCol_(accSheet, agentId);
  if (row === -1) return false;
  const storedHash = String(accSheet.getRange(row, 3).getValue());
  return storedHash === String(pinHash);
}

function handleSaveProgress_(ss, body) {
  const agentId = String(body.agentId || '').trim();
  const pinHash = String(body.pinHash || '').trim();
  const displayName = String(body.displayName || '').trim();
  const progress = body.progress || {};

  if (!verifyAgent_(ss, agentId, pinHash)) {
    return { ok: false, error: '帳號驗證失敗，請重新登入。' };
  }

  const progSheet = ss.getSheetByName(SHEET_PROGRESS);
  const now = new Date().toISOString();
  const achCount = progress.unlockedAchievements ? Object.keys(progress.unlockedAchievements).length : 0;
  const clueCount = Array.isArray(progress.clues) ? progress.clues.length : 0;
  const endingsStr = Array.isArray(progress.endingsSeen) ? progress.endingsSeen.join(', ') : '';

  const rowValues = [
    agentId,
    displayName,
    progress.chapterId || 'ch1',
    progress.nodeId || 'ch1_start',
    Math.round(Number(progress.playSeconds || 0)),
    achCount,
    clueCount,
    endingsStr,
    now,
    JSON.stringify(progress)
  ];

  const row = findRowByFirstCol_(progSheet, agentId);
  if (row === -1) {
    progSheet.appendRow(rowValues);
  } else {
    progSheet.getRange(row, 1, 1, rowValues.length).setValues([rowValues]);
  }

  return { ok: true, updatedAt: now };
}

function handleUnlockAchievement_(ss, body) {
  const agentId = String(body.agentId || '').trim();
  const pinHash = String(body.pinHash || '').trim();
  const displayName = String(body.displayName || '').trim();
  const achievementId = String(body.achievementId || '').trim();
  const achievementTitle = String(body.achievementTitle || achievementId).trim();
  const unlockedAt = body.unlockedAt || new Date().toISOString();

  if (!verifyAgent_(ss, agentId, pinHash)) {
    return { ok: false, error: '帳號驗證失敗，無法記錄成就。' };
  }

  const achSheet = ss.getSheetByName(SHEET_ACHIEVEMENTS);
  const lastRow = achSheet.getLastRow();
  if (lastRow >= 2) {
    const rows = achSheet.getRange(2, 1, lastRow - 1, 3).getValues();
    for (let i = 0; i < rows.length; i++) {
      if (String(rows[i][0]) === agentId && String(rows[i][2]) === achievementId) {
        return { ok: true, duplicate: true };
      }
    }
  }

  achSheet.appendRow([agentId, displayName, achievementId, achievementTitle, unlockedAt]);
  logEvent_(ss, agentId, 'ACHIEVEMENT', achievementId + ' - ' + achievementTitle);
  return { ok: true, duplicate: false };
}

function handleGetLeaderboard_(ss) {
  const progSheet = ss.getSheetByName(SHEET_PROGRESS);
  const lastRow = progSheet.getLastRow();
  if (lastRow < 2) return { ok: true, rows: [] };

  const data = progSheet.getRange(2, 1, lastRow - 1, 9).getValues();
  const list = data.map(r => ({
    agentId: r[0],
    displayName: r[1],
    chapterId: r[2],
    playSeconds: r[4],
    achievementCount: Number(r[5] || 0),
    clueCount: Number(r[6] || 0),
    endingsSeen: r[7],
    updatedAt: r[8]
  }));

  list.sort((a, b) => b.achievementCount - a.achievementCount || b.clueCount - a.clueCount);
  return { ok: true, rows: list.slice(0, 20) };
}
