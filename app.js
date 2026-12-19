/* ============================================================================
 * 《和平鴿》Peace Pigeon — Main Interactive Narrative Controller
 * Connects Story Graph, Audio Engine, Mini-Games, Portraits, Modals & GAS Sync.
 * ============================================================================ */
(function (global) {
  'use strict';

  const PP = (global.PeacePigeon = global.PeacePigeon || {});
  const $ = id => document.getElementById(id);

  const ACH_ICONS = {
    badge: '🛡️', radio: '📻', eye: '👁️', network: '🕸️', shield: '⚠️',
    signal: '📡', wave: '〰️', flame: '🔥', uv: '🔦', fingerprint: '🧬',
    pigeon: '🕊️', key: '🗝️', warning: '💥'
  };

  const SPEED_MAP = { 1: 48, 2: 34, 3: 22, 4: 13, 5: 6 };
  const SPEED_LABEL = { 1: '慢速', 2: '偏慢', 3: '標準', 4: '快速', 5: '極快' };

  class PeacePigeonApp {
    constructor() {
      this.currentNodeId = null;
      this.typingTimer = null;
      this.fullText = '';
      this.isTyping = false;
      this.autoPlay = false;
      this.autoTimer = null;
      this.log = [];
      this.sceneFxMode = 'none';
      this.playTimer = null;
      this.unreadClue = false;
      this.titleAnimId = 0;
      this.sceneAnimId = 0;
    }

    init() {
      this.applySettingsToUI();
      this.bindEvents();
      this.initTitleCanvas();
      this.initSceneFxCanvas();
      this.updateSyncBadge();
      this.updateTitleMeta();

      PP.storage.onSyncStatusChange = () => this.updateSyncBadge();
      PP.audio.onTrackChange = (track, label) => {
        const el = $('sceneBgmLabel');
        if (el) el.textContent = `BGM: ${label}`;
      };

      // Audio unlock pill for mobile / strict autoplay browsers
      const checkUnlock = () => {
        if (!PP.audio.isUnlocked()) {
          $('audioUnlockPill').classList.remove('hidden');
        }
      };
      setTimeout(checkUnlock, 400);

      const unlockOnce = () => {
        PP.audio.unlock();
        $('audioUnlockPill').classList.add('hidden');
        if ($('titleScreen').classList.contains('active')) {
          PP.audio.playBgm('title');
        }
        document.removeEventListener('pointerdown', unlockOnce);
        document.removeEventListener('keydown', unlockOnce);
      };
      document.addEventListener('pointerdown', unlockOnce, { passive: true });
      document.addEventListener('keydown', unlockOnce, { passive: true });

      // Track total play time
      this.playTimer = setInterval(() => {
        if ($('gameScreen').classList.contains('active')) {
          PP.storage.state.progress.playSeconds = (PP.storage.state.progress.playSeconds || 0) + 5;
          PP.storage.saveLocal();
        }
      }, 5000);
    }

    bindEvents() {
      $('audioUnlockPill').onclick = () => {
        PP.audio.unlock();
        $('audioUnlockPill').classList.add('hidden');
        PP.audio.sfx('chime');
        if ($('titleScreen').classList.contains('active')) PP.audio.playBgm('title');
      };

      // Title controls
      $('btnStartNew').onclick = () => {
        PP.audio.unlock();
        PP.audio.sfx('click');
        this.startNewCase();
      };
      $('btnContinueGame').onclick = () => {
        PP.audio.unlock();
        PP.audio.sfx('click');
        const p = PP.storage.state.progress;
        this.enterGame(p.nodeId || 'ch1_start');
      };
      $('btnOpenChapters').onclick = () => this.openChapters();
      $('btnOpenAchievements').onclick = () => this.openAchievements();
      $('btnOpenAccount').onclick = () => this.openAccount();
      $('titleAgentCard').onclick = () => this.openAccount();
      $('titleSyncChip').onclick = () => this.openSettings();
      $('titleSettingsBtn').onclick = () => this.openSettings();
      $('titleAudioBtn').onclick = () => this.toggleMute();

      // HUD controls
      $('btnHudHome').onclick = () => this.goTitle();
      $('btnHudClues').onclick = () => this.openClues();
      $('btnHudLog').onclick = () => this.openLog();
      $('btnHudAch').onclick = () => this.openAchievements();
      $('btnHudAudio').onclick = () => this.toggleMute();
      $('btnHudSettings').onclick = () => this.openSettings();

      // Dialogue controls
      $('stageTapZone').onclick = () => this.handleAdvance();
      $('dialogueBox').onclick = e => {
        if (e.target.closest('button')) return;
        this.handleAdvance();
      };
      $('btnAutoPlay').onclick = e => {
        e.stopPropagation();
        this.autoPlay = !this.autoPlay;
        $('btnAutoPlay').classList.toggle('active', this.autoPlay);
        PP.audio.sfx('click');
        if (this.autoPlay && !this.isTyping) this.scheduleAutoAdvance();
      };
      $('btnSkipTyping').onclick = e => {
        e.stopPropagation();
        PP.audio.sfx('click');
        if (this.isTyping) this.finishTyping();
        else this.handleAdvance();
      };

      // Modal close buttons
      document.querySelectorAll('[data-close]').forEach(btn => {
        btn.onclick = () => this.closeModal(btn.getAttribute('data-close'));
      });
      document.querySelectorAll('.modal-backdrop').forEach(bd => {
        bd.addEventListener('click', e => {
          if (e.target === bd && bd.id !== 'modalEnding') {
            this.closeModal(bd.id);
          }
        });
      });

      // Account form
      $('accountForm').onsubmit = async e => {
        e.preventDefault();
        PP.audio.sfx('click');
        const submitBtn = $('btnAccountSubmit');
        submitBtn.disabled = true;
        submitBtn.textContent = '驗證連線中...';
        const res = await PP.storage.loginOrRegister({
          displayName: $('inputDisplayName').value,
          agentId: $('inputAgentId').value,
          pin: $('inputAgentPin').value
        });
        submitBtn.disabled = false;
        submitBtn.textContent = '登入 / 建立探員檔案';
        if (!res.ok) {
          this.showToast('登入失敗', res.error || '請檢查輸入資料', 'info');
          return;
        }
        PP.audio.sfx('correct');
        this.showToast(
          res.mode === 'cloud' ? '已同步 Google Sheet' : '探員檔案已建立（本機）',
          `${res.account.displayName} (${res.account.agentId})`,
          'info'
        );
        this.refreshAccountStats();
        this.updateTitleMeta();
      };

      $('btnAccountLogout').onclick = () => {
        PP.storage.logout();
        $('inputDisplayName').value = '';
        $('inputAgentId').value = '';
        $('inputAgentPin').value = '';
        this.updateTitleMeta();
        this.showToast('已登出', '目前切換回訪客本機模式', 'info');
      };

      $('btnSyncNow').onclick = async () => {
        PP.audio.sfx('click');
        const res = await PP.storage.syncProgressNow();
        if (res.ok) {
          this.showToast('雲端同步完成', '遊玩紀錄與成就已寫入 Google Sheet', 'info');
        } else {
          this.showToast('無法同步', res.localOnly ? '請先於設定填入 GAS 網址並登入帳號' : res.error, 'info');
        }
      };

      // Settings sliders & GAS
      $('rngBgm').oninput = e => {
        const v = Number(e.target.value);
        PP.storage.state.settings.bgmVolume = v;
        $('lblBgm').textContent = v + '%';
        PP.audio.setVolumes({ bgm: v / 100 });
        PP.storage.saveLocal();
      };
      $('rngSfx').oninput = e => {
        const v = Number(e.target.value);
        PP.storage.state.settings.sfxVolume = v;
        $('lblSfx').textContent = v + '%';
        PP.audio.setVolumes({ sfx: v / 100 });
        PP.storage.saveLocal();
      };
      $('rngTextSpeed').oninput = e => {
        const v = Number(e.target.value);
        PP.storage.state.settings.textSpeed = v;
        $('lblTextSpeed').textContent = SPEED_LABEL[v] || '標準';
        PP.storage.saveLocal();
      };
      $('chkHaptics').onchange = e => {
        PP.storage.state.settings.haptics = e.target.checked;
        PP.storage.saveLocal();
      };
      $('btnTestSfx').onclick = () => {
        PP.audio.unlock();
        PP.audio.sfx('achievement');
      };
      $('btnSaveGasUrl').onclick = async () => {
        PP.audio.unlock();
        PP.storage.state.settings.gasUrl = $('inputGasUrl').value.trim();
        PP.storage.saveLocal();
        const box = $('gasTestResult');
        box.textContent = '測試連線中...';
        box.className = 'gas-test-result muted-xs';
        const res = await PP.storage.testConnection();
        if (res.ok) {
          box.textContent = `連線成功！已連結試算表「${res.sheetName || 'Google Sheet'}」。`;
          box.className = 'gas-test-result ok muted-xs';
          PP.audio.sfx('correct');
        } else {
          box.textContent = `連線失敗：${res.error}`;
          box.className = 'gas-test-result err muted-xs';
          PP.audio.sfx('wrong');
        }
        this.updateSyncBadge();
      };
      $('btnResetLocal').onclick = () => {
        if (!global.confirm('確定要重置此裝置上的遊玩進度、線索與成就嗎？（不影響已同步的 Google Sheet 紀錄）')) return;
        PP.storage.resetLocalProgress();
        this.log = [];
        this.updateTitleMeta();
        this.showToast('已重置本機紀錄', '可從第一章重新開始調查。', 'info');
      };

      // Keyboard shortcuts (Desktop polish)
      document.addEventListener('keydown', e => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
        const key = e.key.toLowerCase();
        if (key === 'm') {
          this.toggleMute();
          return;
        }
        if (key === 'escape') {
          document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach(m => {
            if (m.id !== 'modalEnding') this.closeModal(m.id);
          });
          return;
        }
        if (!$('gameScreen').classList.contains('active')) return;
        const anyModal = document.querySelector('.modal-backdrop:not(.hidden)');
        const mgOpen = !$('minigameOverlay').classList.contains('hidden');
        if (anyModal || mgOpen) return;

        if (key === 'l') { this.openLog(); return; }
        if (key === 'a') { this.openAchievements(); return; }
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          this.handleAdvance();
          return;
        }
        if (['1', '2', '3', '4'].includes(e.key)) {
          const choices = $('choicesLayer').querySelectorAll('.choice-btn');
          const idx = Number(e.key) - 1;
          if (!$('choicesLayer').classList.contains('hidden') && choices[idx]) {
            choices[idx].click();
          }
        }
      });
    }

    applySettingsToUI() {
      const s = PP.storage.state.settings;
      PP.audio.setVolumes({
        bgm: s.bgmVolume / 100,
        sfx: s.sfxVolume / 100,
        muted: s.muted
      });
      $('rngBgm').value = s.bgmVolume;
      $('lblBgm').textContent = s.bgmVolume + '%';
      $('rngSfx').value = s.sfxVolume;
      $('lblSfx').textContent = s.sfxVolume + '%';
      $('rngTextSpeed').value = s.textSpeed;
      $('lblTextSpeed').textContent = SPEED_LABEL[s.textSpeed] || '標準';
      $('chkHaptics').checked = s.haptics !== false;
      $('inputGasUrl').value = s.gasUrl || '';
      this.updateMuteButtons();
    }

    toggleMute() {
      PP.audio.unlock();
      const s = PP.storage.state.settings;
      s.muted = !s.muted;
      PP.audio.setVolumes({ muted: s.muted });
      PP.storage.saveLocal();
      this.updateMuteButtons();
    }

    updateMuteButtons() {
      const muted = PP.storage.state.settings.muted;
      document.body.classList.toggle('audio-muted', muted);
      $('titleAudioBtn').classList.toggle('is-muted', muted);
      $('btnHudAudio').classList.toggle('is-muted', muted);
    }

    updateSyncBadge() {
      const dot = $('titleSyncDot');
      const txt = $('titleSyncText');
      const status = PP.storage.syncStatus;
      dot.className = 'sync-dot';
      if (status === 'synced') {
        dot.classList.add('synced');
        txt.textContent = 'Google Sheet 已同步';
      } else if (status === 'syncing') {
        txt.textContent = '雲端同步中...';
      } else if (status === 'error') {
        dot.classList.add('error');
        txt.textContent = '雲端連線異常';
      } else if (status === 'ready') {
        txt.textContent = 'GAS 已就緒（登入後同步）';
      } else {
        txt.textContent = '本機存檔模式';
      }
    }

    updateTitleMeta() {
      const acc = PP.storage.state.account;
      const p = PP.storage.state.progress;
      $('titleAgentName').textContent = acc ? `${acc.displayName} (${acc.agentId})` : '尚未登入探員帳號';
      $('titleAgentAction').textContent = acc ? '管理紀錄' : '登入 / 註冊';

      const achCount = Object.keys(p.unlockedAchievements || {}).length;
      const totalAch = PP.CONFIG.ACHIEVEMENTS.length;
      $('titleAchCount').textContent = `${achCount}/${totalAch}`;

      const hasProgress = p.nodeId && p.nodeId !== 'ch1_start';
      const contBtn = $('btnContinueGame');
      if (hasProgress) {
        contBtn.style.display = 'inline-flex';
        const ch = PP.CONFIG.CHAPTERS.find(c => c.id === p.chapterId);
        $('continueSubtitle').textContent = ch ? `CH.${ch.num} ${ch.title}` : p.chapterId.toUpperCase();
        $('btnStartNew').classList.remove('btn-primary');
        $('btnStartNew').classList.add('btn-glass');
      } else {
        contBtn.style.display = 'none';
        $('btnStartNew').classList.add('btn-primary');
        $('btnStartNew').classList.remove('btn-glass');
      }
    }

    startNewCase() {
      // Keep global achievements/endings but restart story cursor
      const p = PP.storage.state.progress;
      p.chapterId = 'ch1';
      p.nodeId = 'ch1_start';
      p.flags = {};
      p.trust = { hayakawa: 0, shiina: 0, okamoto: 0 };
      this.log = [];
      PP.storage.scheduleCloudSave();
      this.enterGame('ch1_start');
    }

    goTitle() {
      PP.audio.sfx('click');
      PP.minigames.cleanup();
      $('minigameOverlay').classList.add('hidden');
      document.body.classList.remove('mode-hijack');
      clearTimeout(this.typingTimer);
      clearTimeout(this.autoTimer);
      $('gameScreen').classList.remove('active');
      $('titleScreen').classList.add('active');
      PP.audio.playBgm('title');
      this.updateTitleMeta();
    }

    enterGame(nodeId) {
      $('titleScreen').classList.remove('active');
      $('gameScreen').classList.add('active');
      this.closeModal('modalChapters');
      this.closeModal('modalEnding');
      this.showNode(nodeId);
    }

    vibrate(pattern) {
      if (PP.storage.state.settings.haptics && navigator.vibrate) {
        try { navigator.vibrate(pattern); } catch (e) {}
      }
    }

    flashScreen(kind) {
      const el = $('flashOverlay');
      el.className = 'flash-overlay';
      void el.offsetWidth;
      el.classList.add(kind === 'red' ? 'flash-red' : 'flash-white');
    }

    shakeStage() {
      const stage = $('sceneStage');
      stage.classList.remove('shake');
      void stage.offsetWidth;
      stage.classList.add('shake');
      this.vibrate([45, 30, 80]);
    }

    showNode(nodeId) {
      const node = PP.STORY_NODES[nodeId];
      if (!node) return;
      this.currentNodeId = nodeId;
      clearTimeout(this.typingTimer);
      clearTimeout(this.autoTimer);
      $('choicesLayer').classList.add('hidden');
      $('choicesLayer').innerHTML = '';

      const p = PP.storage.state.progress;
      if (node.chapter) {
        p.chapterId = node.chapter;
        const ch = PP.CONFIG.CHAPTERS.find(c => c.id === node.chapter);
        if (ch) {
          $('hudChapterNum').textContent = `CH.${ch.num}`;
          $('hudChapterTitle').textContent = ch.title;
          const idx = PP.CONFIG.CHAPTERS.indexOf(ch);
          $('hudProgressBar').style.width = `${Math.round(((idx + 1) / PP.CONFIG.CHAPTERS.length) * 100)}%`;
          if (node.chapterCard) {
            this.showChapterCard(ch);
          }
        }
      }
      p.nodeId = nodeId;
      PP.storage.scheduleCloudSave();

      // Backdrop & effects
      if (node.bg) $('sceneBackdrop').className = `scene-backdrop bg-${node.bg}`;
      if (node.bgm) PP.audio.playBgm(node.bgm);
      if (node.time) $('sceneTime').textContent = node.time;
      if (node.location) $('sceneLocation').textContent = node.location;
      if (node.fx) this.sceneFxMode = node.fx;
      if (typeof node.hijack === 'boolean') {
        document.body.classList.toggle('mode-hijack', node.hijack);
      }
      if (node.sfx) PP.audio.sfx(node.sfx);
      if (node.flash) this.flashScreen(node.flash);
      if (node.shake) this.shakeStage();

      // Grant clue / achievement / chapter complete
      if (node.clue && PP.storage.addClue(node.clue)) {
        this.unreadClue = true;
        $('clueNewDot').classList.remove('hidden');
        PP.audio.sfx('clue');
        this.showToast('發現新證物', node.clue.title, 'clue');
      }
      if (node.achievement) this.unlockAch(node.achievement);
      if (node.completeChapter && !p.completedChapters.includes(node.completeChapter)) {
        p.completedChapters.push(node.completeChapter);
        PP.storage.scheduleCloudSave();
      }
      $('hudClueCount').textContent = String((p.clues || []).length);

      // Update characters
      if (node.chars) {
        this.renderCharacters(node.chars, node.speaker);
      } else {
        this.highlightSpeaker(node.speaker);
      }

      // Speaker metadata
      const meta = PP.CHARACTER_META[node.speaker] || PP.CHARACTER_META.narrator;
      $('speakerName').textContent = meta.name;
      $('speakerRole').textContent = meta.role;
      $('speakerBar').style.background = meta.color;

      const textEl = $('dialogueText');
      textEl.className = 'dialogue-text';
      if (node.speaker === 'narrator') textEl.classList.add('is-narration');
      if (node.speaker === 'pigeon') textEl.classList.add('is-hijack');

      // Append backlog
      this.log.push({ speaker: meta.name, text: node.text || '' });
      if (this.log.length > 60) this.log.shift();

      this.typeText(node.text || '', meta.pitch || 0, () => {
        if (node.choices) {
          this.renderChoices(node.choices);
        } else if (node.minigame) {
          this.launchMinigame(node.minigame);
        } else if (node.ending) {
          setTimeout(() => this.showEnding(node.ending), 650);
        } else if (this.autoPlay) {
          this.scheduleAutoAdvance();
        }
      });
    }

    showChapterCard(ch) {
      const card = $('chapterCard');
      $('cardChapterNum').textContent = `CHAPTER ${ch.num}`;
      $('cardChapterTitle').textContent = ch.title;
      $('cardChapterSub').textContent = ch.subtitle;
      card.classList.remove('hidden');
      card.style.animation = 'none';
      void card.offsetWidth;
      card.style.animation = '';
      clearTimeout(this.cardTimer);
      this.cardTimer = setTimeout(() => card.classList.add('hidden'), 2200);
    }

    renderCharacters(chars, activeSpeaker) {
      const slots = ['left', 'center', 'right'];
      slots.forEach(slot => {
        const el = $(`char${slot[0].toUpperCase()}${slot.slice(1)}`);
        const raw = chars[slot];
        if (!raw) {
          el.innerHTML = '';
          el.dataset.char = '';
          el.className = `char-slot char-${slot}`;
          return;
        }
        let id = raw;
        let mood = 'normal';
        if (raw === 'shiina_bandaged') { id = 'shiina'; mood = 'bandaged'; }
        if (raw === 'okamoto_villain') { id = 'okamoto'; mood = 'villain'; }
        el.dataset.char = id;
        el.innerHTML = PP.getPortraitSvg(id, mood);
      });
      this.highlightSpeaker(activeSpeaker);
    }

    highlightSpeaker(speaker) {
      ['left', 'center', 'right'].forEach(slot => {
        const el = $(`char${slot[0].toUpperCase()}${slot.slice(1)}`);
        const ch = el.dataset.char;
        if (!ch) return;
        const isActive = ch === speaker || (speaker === 'okamoto' && ch === 'okamoto');
        el.classList.toggle('is-speaking', isActive);
        el.classList.toggle('is-dim', speaker !== 'narrator' && speaker !== 'player' && !isActive);
      });
    }

    typeText(text, pitch, onDone) {
      this.fullText = text;
      this.onTypeDone = onDone;
      this.isTyping = true;
      $('dialogueBox').classList.add('is-typing');
      const el = $('dialogueText');
      el.textContent = '';

      const speed = SPEED_MAP[PP.storage.state.settings.textSpeed] || 22;
      let i = 0;

      const step = () => {
        if (i < text.length) {
          el.textContent += text[i];
          if (pitch > 0 && i % 4 === 0 && text[i] !== '\n' && text[i] !== ' ') {
            PP.audio.sfx('type', { pitch });
          }
          i++;
          this.typingTimer = setTimeout(step, speed);
        } else {
          this.finishTyping();
        }
      };
      step();
    }

    finishTyping() {
      clearTimeout(this.typingTimer);
      $('dialogueText').textContent = this.fullText;
      this.isTyping = false;
      $('dialogueBox').classList.remove('is-typing');
      const cb = this.onTypeDone;
      this.onTypeDone = null;
      if (cb) cb();
    }

    scheduleAutoAdvance() {
      clearTimeout(this.autoTimer);
      this.autoTimer = setTimeout(() => {
        const node = PP.STORY_NODES[this.currentNodeId];
        if (this.autoPlay && node && !node.choices && !node.minigame && !node.ending) {
          this.handleAdvance();
        }
      }, 2100);
    }

    handleAdvance() {
      PP.audio.unlock();
      if (!$('minigameOverlay').classList.contains('hidden')) return;
      if (!$('choicesLayer').classList.contains('hidden')) return;
      if (document.querySelector('.modal-backdrop:not(.hidden)')) return;

      if (this.isTyping) {
        this.finishTyping();
        return;
      }

      const node = PP.STORY_NODES[this.currentNodeId];
      if (!node) return;
      if (node.choices) {
        this.renderChoices(node.choices);
        return;
      }
      if (node.minigame) {
        this.launchMinigame(node.minigame);
        return;
      }
      if (node.ending) {
        this.showEnding(node.ending);
        return;
      }
      if (node.next) {
        PP.audio.sfx('advance');
        this.showNode(node.next);
      }
    }

    isSecretEndingUnlocked() {
      const p = PP.storage.state.progress;
      const hasUv = (p.clues || []).some(c => c.id === 'cl_uv_code');
      const hasFp = !!p.unlockedAchievements['ACH_LINGUISTIC_PRO'];
      const hasFlag = !!(p.flags.offline_backup_saved || p.flags.warned_shiina_ai || p.flags.questioned_a2 || p.flags.suspected_okamoto_early);
      return hasUv && hasFp && hasFlag;
    }

    renderChoices(choices) {
      const layer = $('choicesLayer');
      layer.innerHTML = '';
      layer.classList.remove('hidden');

      choices.forEach((c, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        const locked = c.requireSecret && !this.isSecretEndingUnlocked();
        btn.innerHTML = `
          <span class="choice-key">${idx + 1}</span>
          <span>${c.text}${locked ? '（需紫光編碼＋語言指紋＋警戒/備份線索）' : ''}</span>
          ${c.tag ? `<span class="choice-tag">${locked ? '未解鎖' : c.tag}</span>` : ''}
        `;
        if (locked) {
          btn.style.opacity = '0.52';
          btn.onclick = () => {
            PP.audio.sfx('wrong');
            this.showToast('隱藏結局條件不足', '需在第六章取得紫光編碼、第七章破譯語言指紋並做出警戒/備份抉擇。', 'info');
          };
        } else {
          btn.onclick = () => {
            PP.audio.sfx('click');
            layer.classList.add('hidden');
            this.applyChoiceEffect(c);
            PP.storage.recordChoice(this.currentNodeId, c.id, c.text);
            this.showNode(c.next);
          };
        }
        layer.appendChild(btn);
      });
    }

    applyChoiceEffect(choice) {
      const ef = choice.effect;
      if (!ef) return;
      const p = PP.storage.state.progress;
      if (ef.trust) {
        Object.keys(ef.trust).forEach(k => {
          p.trust[k] = (p.trust[k] || 0) + ef.trust[k];
        });
      }
      if (ef.flag) p.flags[ef.flag] = true;
      if (ef.clue && PP.storage.addClue(ef.clue)) {
        this.unreadClue = true;
        $('clueNewDot').classList.remove('hidden');
        PP.audio.sfx('clue');
        this.showToast('發現新證物', ef.clue.title, 'clue');
      }
      if (ef.achievement) this.unlockAch(ef.achievement);
      PP.storage.scheduleCloudSave();
    }

    launchMinigame(cfg) {
      PP.minigames.launch(cfg.id, {
        onToast: (t, s, kind) => this.showToast(t, s, kind),
        onComplete: res => {
          if (res && res.achievementId) this.unlockAch(res.achievementId);
          this.showNode(res && res.success ? cfg.nextSuccess : (cfg.nextFail || cfg.nextSuccess));
        }
      });
    }

    async unlockAch(id) {
      const added = await PP.storage.unlockAchievement(id);
      if (!added) return;
      const ach = PP.CONFIG.ACHIEVEMENTS.find(a => a.id === id);
      PP.audio.sfx('achievement');
      this.vibrate([30, 40, 30]);
      if (ach) {
        this.showToast(`成就解鎖：${ach.title}`, ach.desc, 'ach');
      }
      this.updateTitleMeta();
    }

    showEnding(ending) {
      const p = PP.storage.state.progress;
      if (ending.id && !p.endingsSeen.includes(ending.id)) {
        p.endingsSeen.push(ending.id);
      }
      if (ending.achievement) this.unlockAch(ending.achievement);
      PP.storage.syncProgressNow();

      $('endingTag').textContent = ending.tag || 'CASE CLOSED';
      $('endingTitle').textContent = ending.title || '和平鴿 完';
      $('endingQuote').textContent = ending.quote || '';

      const achCount = Object.keys(p.unlockedAchievements || {}).length;
      const mins = Math.max(1, Math.round((p.playSeconds || 60) / 60));
      $('endingStats').innerHTML = `
        <div class="stat-tile"><span class="stat-label">解鎖成就</span><strong class="mono">${achCount}/${PP.CONFIG.ACHIEVEMENTS.length}</strong></div>
        <div class="stat-tile"><span class="stat-label">搜集證物</span><strong class="mono">${(p.clues || []).length}</strong></div>
        <div class="stat-tile"><span class="stat-label">遊玩時間</span><strong class="mono">${mins}m</strong></div>
        <div class="stat-tile"><span class="stat-label">已見結局</span><strong class="mono">${p.endingsSeen.length}/3</strong></div>
      `;

      $('btnEndingAction').onclick = () => {
        this.closeModal('modalEnding');
        this.goTitle();
      };
      $('btnEndingRetry').onclick = () => {
        this.closeModal('modalEnding');
        this.showNode(ending.retryNode || 'ch8_start');
      };
      $('btnEndingAch').onclick = () => {
        this.closeModal('modalEnding');
        this.openAchievements();
      };

      this.openModal('modalEnding');
    }

    /* Modals */
    openModal(id) { $(id).classList.remove('hidden'); }
    closeModal(id) { $(id).classList.add('hidden'); }

    openAccount() {
      PP.audio.sfx('click');
      const acc = PP.storage.state.account;
      if (acc) {
        $('inputDisplayName').value = acc.displayName;
        $('inputAgentId').value = acc.agentId;
      }
      const hasGas = !!PP.storage.getGasUrl();
      $('accCloudLabel').textContent = hasGas ? 'Google Sheet 雲端連線已啟用' : '本機模式（未連接 Google Sheet）';
      $('accCloudDesc').textContent = hasGas
        ? '登入後，你的章節進度、證物、選擇紀錄與成就會自動寫入 Google Sheet。'
        : '資料目前保存於此瀏覽器。若想開啟跨裝置紀錄，請在「設定」填入 gas/Code.gs 部署網址。';
      this.refreshAccountStats();
      this.openModal('modalAccount');
    }

    refreshAccountStats() {
      const p = PP.storage.state.progress;
      const ch = PP.CONFIG.CHAPTERS.find(c => c.id === p.chapterId);
      $('statChapter').textContent = ch ? `CH.${ch.num}` : 'CH.01';
      $('statAch').textContent = `${Object.keys(p.unlockedAchievements || {}).length} / ${PP.CONFIG.ACHIEVEMENTS.length}`;
      $('statTime').textContent = `${Math.floor((p.playSeconds || 0) / 60)}m`;
      $('statClues').textContent = String((p.clues || []).length);
    }

    openChapters() {
      PP.audio.sfx('click');
      const grid = $('chapterGrid');
      grid.innerHTML = '';
      const completed = PP.storage.state.progress.completedChapters || [];
      PP.CONFIG.CHAPTERS.forEach(ch => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chapter-tile' + (completed.includes(ch.id) ? ' is-completed' : '');
        btn.innerHTML = `
          <div class="chapter-num-box">${ch.num}</div>
          <div class="chapter-tile-info">
            <strong>${ch.title}</strong>
            <span>${ch.subtitle}${completed.includes(ch.id) ? ' ・已完成' : ''}</span>
          </div>
        `;
        btn.onclick = () => {
          PP.audio.unlock();
          PP.audio.sfx('click');
          this.enterGame(`${ch.id}_start`);
        };
        grid.appendChild(btn);
      });
      this.openModal('modalChapters');
    }

    openAchievements() {
      PP.audio.sfx('click');
      const unlocked = PP.storage.state.progress.unlockedAchievements || {};
      const list = PP.CONFIG.ACHIEVEMENTS;
      const count = Object.keys(unlocked).length;
      $('achSummaryText').textContent = `${count} / ${list.length} 已解鎖`;
      $('achBarFill').style.width = `${Math.round((count / list.length) * 100)}%`;

      const grid = $('achGrid');
      grid.innerHTML = '';
      list.forEach(a => {
        const isOpen = !!unlocked[a.id];
        const card = document.createElement('div');
        card.className = 'ach-card' + (isOpen ? ' unlocked' : '');
        const desc = a.secret && !isOpen ? '隱藏成就——繼續探索真相以解鎖。' : a.desc;
        card.innerHTML = `
          <div class="ach-icon">${isOpen ? (ACH_ICONS[a.icon] || '★') : '🔒'}</div>
          <div>
            <div class="ach-title-row">
              <strong>${a.secret && !isOpen ? '？？？' : a.title}</strong>
              <span class="ach-cat">${a.category}</span>
            </div>
            <div class="ach-desc">${desc}</div>
          </div>
        `;
        grid.appendChild(card);
      });
      this.openModal('modalAchievements');
    }

    openClues() {
      PP.audio.sfx('click');
      this.unreadClue = false;
      $('clueNewDot').classList.add('hidden');
      const clues = PP.storage.state.progress.clues || [];
      const list = $('clueList');
      list.innerHTML = clues.length === 0
        ? '<div class="clue-empty">目前尚未搜集到證物。隨著劇情推進與完成推理關卡，檔案將自動收錄於此。</div>'
        : clues.map(c => `<div class="clue-card"><h3>[CH.${c.chapter || '00'}] ${c.title}</h3><p>${c.desc}</p></div>`).join('');
      this.openModal('modalClues');
    }

    openLog() {
      PP.audio.sfx('click');
      const el = $('logContent');
      el.innerHTML = this.log.length === 0
        ? '<div class="clue-empty">尚無對話紀錄。</div>'
        : this.log.map(item => `<div class="log-entry"><div class="log-speaker">${item.speaker}</div><div class="log-text">${item.text}</div></div>`).join('');
      this.openModal('modalLog');
      el.scrollTop = el.scrollHeight;
    }

    openSettings() {
      PP.audio.sfx('click');
      $('inputGasUrl').value = PP.storage.state.settings.gasUrl || '';
      $('gasTestResult').textContent = '';
      this.openModal('modalSettings');
    }

    showToast(title, sub = '', kind = 'ach') {
      const stack = $('toastStack');
      const t = document.createElement('div');
      t.className = `toast ${kind === 'info' ? 'toast-info' : kind === 'clue' ? 'toast-clue' : ''}`;
      const icon = kind === 'clue' ? '📁' : kind === 'info' ? '📡' : '🏆';
      t.innerHTML = `<span>${icon}</span><div><strong>${title}</strong>${sub ? `<span class="toast-sub">${sub}</span>` : ''}</div>`;
      stack.appendChild(t);
      setTimeout(() => {
        t.classList.add('out');
        setTimeout(() => t.remove(), 320);
      }, 3600);
    }

    /* Ambient Title Rain + Drifting Origami Pigeon Silhouettes */
    initTitleCanvas() {
      const canvas = $('titleCanvas');
      const ctx = canvas.getContext('2d');
      let w = 0, h = 0;
      const drops = Array.from({ length: 90 }, () => ({
        x: Math.random(), y: Math.random(), len: 12 + Math.random() * 24, spd: 0.008 + Math.random() * 0.015
      }));
      const feathers = Array.from({ length: 14 }, () => ({
        x: Math.random(), y: Math.random(), r: 4 + Math.random() * 6, vx: 0.0005 + Math.random() * 0.001, vy: 0.0003 + Math.random() * 0.0008, a: Math.random() * Math.PI * 2
      }));

      const resize = () => {
        w = canvas.width = canvas.offsetWidth * (global.devicePixelRatio || 1);
        h = canvas.height = canvas.offsetHeight * (global.devicePixelRatio || 1);
      };
      resize();
      global.addEventListener('resize', resize);

      const tick = () => {
        ctx.clearRect(0, 0, w, h);
        // Subtle rain streaks
        ctx.strokeStyle = 'rgba(148, 197, 255, 0.16)';
        ctx.lineWidth = 1.2;
        drops.forEach(d => {
          d.y += d.spd;
          d.x -= d.spd * 0.14;
          if (d.y > 1.05) { d.y = -0.05; d.x = Math.random() * 1.15; }
          const x = d.x * w, y = d.y * h;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - d.len * 0.25, y + d.len * 1.3);
          ctx.stroke();
        });
        // Drifting white paper feathers
        feathers.forEach(f => {
          f.x += f.vx; f.y += f.vy; f.a += 0.02;
          if (f.x > 1.08) f.x = -0.08;
          if (f.y > 1.08) f.y = -0.08;
          ctx.save();
          ctx.translate(f.x * w, f.y * h);
          ctx.rotate(Math.sin(f.a) * 0.6);
          ctx.fillStyle = 'rgba(241, 245, 249, 0.22)';
          ctx.beginPath();
          ctx.ellipse(0, 0, f.r * 2.2, f.r * 0.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
        this.titleAnimId = requestAnimationFrame(tick);
      };
      tick();
    }

    /* Dynamic Scene FX Canvas (rain, dust, embers, fireflies, static) */
    initSceneFxCanvas() {
      const canvas = $('sceneFxCanvas');
      const ctx = canvas.getContext('2d');
      let w = 0, h = 0;
      const pts = Array.from({ length: 48 }, () => ({
        x: Math.random(), y: Math.random(), s: 1 + Math.random() * 2.8, v: 0.001 + Math.random() * 0.003, p: Math.random() * 6.28
      }));

      const resize = () => {
        const rect = canvas.parentElement.getBoundingClientRect();
        w = canvas.width = Math.max(1, rect.width);
        h = canvas.height = Math.max(1, rect.height);
      };
      resize();
      global.addEventListener('resize', resize);

      const draw = () => {
        ctx.clearRect(0, 0, w, h);
        const mode = this.sceneFxMode;
        if (mode === 'rain') {
          ctx.strokeStyle = 'rgba(186,230,253,0.22)';
          ctx.lineWidth = 1;
          pts.forEach(p => {
            p.y += p.v * 5; if (p.y > 1) { p.y = 0; p.x = Math.random(); }
            ctx.beginPath();
            ctx.moveTo(p.x * w, p.y * h);
            ctx.lineTo(p.x * w - 3, p.y * h + 16);
            ctx.stroke();
          });
        } else if (mode === 'embers') {
          pts.forEach(p => {
            p.y -= p.v * 1.4; p.x += Math.sin(p.p += 0.04) * 0.0012;
            if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
            ctx.fillStyle = `rgba(255, ${100 + Math.floor(p.s * 40)}, 40, 0.55)`;
            ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.s, 0, Math.PI * 2); ctx.fill();
          });
        } else if (mode === 'fireflies') {
          pts.slice(0, 22).forEach(p => {
            p.x += Math.sin(p.p += 0.015) * 0.0007;
            p.y += Math.cos(p.p * 0.7) * 0.0006;
            const alpha = 0.25 + Math.abs(Math.sin(p.p * 2)) * 0.55;
            ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
            ctx.beginPath(); ctx.arc(((p.x + 1) % 1) * w, ((p.y + 1) % 1) * h, p.s, 0, Math.PI * 2); ctx.fill();
          });
        } else if (mode === 'dust') {
          ctx.fillStyle = 'rgba(255,255,255,0.16)';
          pts.slice(0, 24).forEach(p => {
            p.y -= p.v * 0.25; if (p.y < 0) p.y = 1;
            ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.s * 0.7, 0, Math.PI * 2); ctx.fill();
          });
        } else if (mode === 'speed') {
          ctx.strokeStyle = 'rgba(255,255,255,0.14)';
          pts.slice(0, 20).forEach(p => {
            p.x -= p.v * 14; if (p.x < 0) { p.x = 1; p.y = Math.random(); }
            ctx.beginPath(); ctx.moveTo(p.x * w, p.y * h); ctx.lineTo(p.x * w + 48, p.y * h); ctx.stroke();
          });
        } else if (mode === 'scan') {
          const y = ((Date.now() * 0.08) % Math.max(1, h));
          const g = ctx.createLinearGradient(0, y - 24, 0, y + 6);
          g.addColorStop(0, 'rgba(69,209,255,0)');
          g.addColorStop(1, 'rgba(69,209,255,0.28)');
          ctx.fillStyle = g;
          ctx.fillRect(0, y - 24, w, 30);
        }
        this.sceneAnimId = requestAnimationFrame(draw);
      };
      draw();
    }
  }

  PP.app = new PeacePigeonApp();
  document.addEventListener('DOMContentLoaded', () => PP.app.init());
})(window);
