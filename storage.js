/* ============================================================================
 * 《和平鴿》Peace Pigeon — Dual-Mode Storage & Google Apps Script Sync
 * Works 100% locally via localStorage out of the box, and seamlessly syncs
 * accounts, play records, clues, choices, and achievements to Google Sheets
 * when a GAS Web App URL is configured.
 * ============================================================================ */
(function (global) {
  'use strict';

  const PP = (global.PeacePigeon = global.PeacePigeon || {});
  const PREFIX = PP.CONFIG.STORAGE_PREFIX;

  const DEFAULT_STATE = () => ({
    account: null, // { agentId, displayName, pinHash }
    progress: {
      chapterId: 'ch1',
      nodeId: 'ch1_start',
      completedChapters: [],
      unlockedAchievements: {}, // { [id]: ISOString }
      clues: [], // [{ id, title, desc, chapter }]
      flags: {},
      trust: { hayakawa: 0, shiina: 0, okamoto: 0 },
      choices: [], // [{ nodeId, choiceId, text, at }]
      playSeconds: 0,
      endingsSeen: [],
      updatedAt: null
    },
    settings: {
      bgmVolume: 65,
      sfxVolume: 85,
      muted: false,
      textSpeed: 3,
      haptics: true,
      gasUrl: PP.CONFIG.DEFAULT_GAS_URL || ''
    }
  });

  function simpleHash(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'pp_' + (h >>> 0).toString(16);
  }

  function genAgentId() {
    const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    return 'AG-' + rand;
  }

  class StorageManager {
    constructor() {
      this.state = this.loadLocal();
      this.syncStatus = this.getGasUrl() ? 'ready' : 'local'; // local | ready | syncing | synced | error
      this.onSyncStatusChange = null;
      this.saveTimer = null;
    }

    loadLocal() {
      try {
        const raw = global.localStorage.getItem(PREFIX + 'state');
        if (!raw) return DEFAULT_STATE();
        const parsed = JSON.parse(raw);
        const base = DEFAULT_STATE();
        return {
          account: parsed.account || null,
          progress: Object.assign(base.progress, parsed.progress || {}),
          settings: Object.assign(base.settings, parsed.settings || {})
        };
      } catch (e) {
        return DEFAULT_STATE();
      }
    }

    saveLocal() {
      try {
        this.state.progress.updatedAt = new Date().toISOString();
        global.localStorage.setItem(PREFIX + 'state', JSON.stringify(this.state));
      } catch (e) {}
    }

    getGasUrl() {
      return (this.state.settings.gasUrl || PP.CONFIG.DEFAULT_GAS_URL || '').trim();
    }

    setSyncStatus(status, message = '') {
      this.syncStatus = status;
      if (typeof this.onSyncStatusChange === 'function') {
        this.onSyncStatusChange(status, message);
      }
    }

    async callGas(action, payload = {}) {
      const url = this.getGasUrl();
      if (!url) return { ok: false, localOnly: true, error: '尚未設定 GAS 網址' };

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), PP.CONFIG.REQUEST_TIMEOUT_MS);

      try {
        // Use text/plain to bypass CORS preflight on Google Apps Script Web Apps
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(Object.assign({ action, appVersion: PP.CONFIG.APP_VERSION }, payload)),
          signal: controller.signal
        });
        clearTimeout(timeout);
        const text = await res.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch (err) {
          throw new Error('GAS 回應格式錯誤，請確認已部署為 Web App 並允許所有人存取。');
        }
        return data;
      } catch (err) {
        clearTimeout(timeout);
        return { ok: false, error: err.name === 'AbortError' ? '連線逾時' : (err.message || '連線失敗') };
      }
    }

    async testConnection() {
      const url = this.getGasUrl();
      if (!url) {
        this.setSyncStatus('local');
        return { ok: false, error: '請先輸入 Google Apps Script 網址' };
      }
      this.setSyncStatus('syncing');
      const res = await this.callGas('ping');
      if (res.ok) {
        this.setSyncStatus('synced');
      } else {
        this.setSyncStatus('error', res.error);
      }
      return res;
    }

    async loginOrRegister({ displayName, agentId, pin }) {
      const cleanName = String(displayName || '').trim();
      const cleanId = String(agentId || '').trim() || genAgentId();
      const pinHash = simpleHash(pin);

      if (!cleanName) return { ok: false, error: '請輸入探員顯示名稱' };
      if (String(pin || '').length < 4) return { ok: false, error: 'PIN 碼至少需要 4 碼' };

      const account = { agentId: cleanId, displayName: cleanName, pinHash };

      // If GAS configured, sync account from cloud first
      if (this.getGasUrl()) {
        this.setSyncStatus('syncing');
        const res = await this.callGas('registerOrLogin', {
          agentId: cleanId,
          displayName: cleanName,
          pinHash
        });
        if (!res.ok) {
          this.setSyncStatus('error', res.error);
          return res;
        }
        this.state.account = {
          agentId: res.account.agentId,
          displayName: res.account.displayName,
          pinHash
        };
        if (res.progress) {
          this.mergeProgress(res.progress);
        }
        this.saveLocal();
        this.setSyncStatus('synced');
        return { ok: true, mode: 'cloud', account: this.state.account, isNew: !!res.isNew };
      }

      // Local-only mode
      this.state.account = account;
      this.saveLocal();
      this.setSyncStatus('local');
      return { ok: true, mode: 'local', account, isNew: true };
    }

    logout() {
      this.state.account = null;
      this.saveLocal();
    }

    mergeProgress(remote) {
      const p = this.state.progress;
      // Union achievements
      if (remote.unlockedAchievements && typeof remote.unlockedAchievements === 'object') {
        Object.keys(remote.unlockedAchievements).forEach(k => {
          if (!p.unlockedAchievements[k]) p.unlockedAchievements[k] = remote.unlockedAchievements[k];
        });
      }
      // Union completed chapters
      if (Array.isArray(remote.completedChapters)) {
        remote.completedChapters.forEach(c => {
          if (!p.completedChapters.includes(c)) p.completedChapters.push(c);
        });
      }
      // Union clues
      if (Array.isArray(remote.clues)) {
        remote.clues.forEach(cl => {
          if (!p.clues.some(x => x.id === cl.id)) p.clues.push(cl);
        });
      }
      // Union endings
      if (Array.isArray(remote.endingsSeen)) {
        remote.endingsSeen.forEach(e => {
          if (!p.endingsSeen.includes(e)) p.endingsSeen.push(e);
        });
      }
      // Take newer position if remote is newer
      const localTime = p.updatedAt ? Date.parse(p.updatedAt) : 0;
      const remoteTime = remote.updatedAt ? Date.parse(remote.updatedAt) : 0;
      if (remoteTime >= localTime && remote.chapterId && remote.nodeId) {
        p.chapterId = remote.chapterId;
        p.nodeId = remote.nodeId;
        p.flags = Object.assign({}, p.flags, remote.flags || {});
        p.trust = Object.assign({}, p.trust, remote.trust || {});
        p.playSeconds = Math.max(p.playSeconds || 0, remote.playSeconds || 0);
      }
    }

    scheduleCloudSave() {
      this.saveLocal();
      if (!this.getGasUrl() || !this.state.account) return;
      clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(() => {
        this.syncProgressNow();
      }, 1800);
    }

    async syncProgressNow() {
      this.saveLocal();
      if (!this.getGasUrl() || !this.state.account) {
        this.setSyncStatus(this.getGasUrl() ? 'ready' : 'local');
        return { ok: false, localOnly: true };
      }
      this.setSyncStatus('syncing');
      const res = await this.callGas('saveProgress', {
        agentId: this.state.account.agentId,
        pinHash: this.state.account.pinHash,
        displayName: this.state.account.displayName,
        progress: this.state.progress
      });
      if (res.ok) {
        this.setSyncStatus('synced');
      } else {
        this.setSyncStatus('error', res.error);
      }
      return res;
    }

    async unlockAchievement(id) {
      if (this.state.progress.unlockedAchievements[id]) return false;
      const at = new Date().toISOString();
      this.state.progress.unlockedAchievements[id] = at;
      this.saveLocal();

      if (this.getGasUrl() && this.state.account) {
        const ach = PP.CONFIG.ACHIEVEMENTS.find(a => a.id === id);
        this.setSyncStatus('syncing');
        const res = await this.callGas('unlockAchievement', {
          agentId: this.state.account.agentId,
          pinHash: this.state.account.pinHash,
          displayName: this.state.account.displayName,
          achievementId: id,
          achievementTitle: ach ? ach.title : id,
          unlockedAt: at
        });
        this.setSyncStatus(res.ok ? 'synced' : 'error');
      }
      return true;
    }

    addClue(clue) {
      if (!clue || !clue.id) return false;
      if (this.state.progress.clues.some(c => c.id === clue.id)) return false;
      this.state.progress.clues.push(clue);
      this.scheduleCloudSave();
      return true;
    }

    recordChoice(nodeId, choiceId, text) {
      this.state.progress.choices.push({
        nodeId,
        choiceId,
        text,
        at: new Date().toISOString()
      });
      if (this.state.progress.choices.length > 80) {
        this.state.progress.choices = this.state.progress.choices.slice(-80);
      }
      this.scheduleCloudSave();
    }

    resetLocalProgress() {
      const keepSettings = Object.assign({}, this.state.settings);
      const keepAccount = this.state.account ? Object.assign({}, this.state.account) : null;
      this.state = DEFAULT_STATE();
      this.state.settings = keepSettings;
      this.state.account = keepAccount;
      this.saveLocal();
    }
  }

  PP.storage = new StorageManager();
  PP.simpleHash = simpleHash;
})(window);
