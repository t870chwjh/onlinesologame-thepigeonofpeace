/* ============================================================================
 * 《和平鴿》Peace Pigeon — Interactive Mini-Games & Deduction Puzzles
 * Touch-friendly (mobile) & Mouse/Keyboard-friendly (desktop).
 * ============================================================================ */
(function (global) {
  'use strict';

  const PP = (global.PeacePigeon = global.PeacePigeon || {});

  function createEl(tag, className, html) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (html !== undefined) el.innerHTML = html;
    return el;
  }

  class MiniGameHost {
    constructor() {
      this.cleanupFn = null;
    }

    cleanup() {
      if (this.cleanupFn) {
        try { this.cleanupFn(); } catch (e) {}
        this.cleanupFn = null;
      }
    }

    launch(id, handlers) {
      this.cleanup();
      const overlay = document.getElementById('minigameOverlay');
      const tag = document.getElementById('mgTag');
      const title = document.getElementById('mgTitle');
      const desc = document.getElementById('mgDesc');
      const body = document.getElementById('mgBody');
      const footer = document.getElementById('mgFooter');
      const helpBtn = document.getElementById('mgHelpBtn');

      body.innerHTML = '';
      footer.innerHTML = '';
      overlay.classList.remove('hidden');

      const finish = (achievementId, success = true) => {
        this.cleanup();
        overlay.classList.add('hidden');
        if (handlers && typeof handlers.onComplete === 'function') {
          handlers.onComplete({ achievementId, success });
        }
      };

      const setHelp = (hintText) => {
        helpBtn.onclick = () => {
          PP.audio.sfx('click');
          if (handlers.onToast) handlers.onToast('任務提示', hintText, 'info');
        };
      };

      switch (id) {
        case 'radio_rescue':
          this.radioRescue({ tag, title, desc, body, footer, setHelp, finish, handlers });
          break;
        case 'truncation_puzzle':
          this.truncationPuzzle({ tag, title, desc, body, footer, setHelp, finish, handlers });
          break;
        case 'case_matrix':
          this.caseMatrix({ tag, title, desc, body, footer, setHelp, finish, handlers });
          break;
        case 'hijack_trace':
          this.hijackTrace({ tag, title, desc, body, footer, setHelp, finish, handlers });
          break;
        case 'ar_scan_411':
          this.arScan411({ tag, title, desc, body, footer, setHelp, finish, handlers });
          break;
        case 'uv_reveal':
          this.uvReveal({ tag, title, desc, body, footer, setHelp, finish, handlers });
          break;
        case 'linguistic_fp':
          this.linguisticFp({ tag, title, desc, body, footer, setHelp, finish, handlers });
          break;
        default:
          finish(null, true);
      }
    }

    /* 1. Ch.01 — Radio Frequency Lock + Route Dispatch */
    radioRescue({ tag, title, desc, body, footer, setHelp, finish }) {
      tag.textContent = 'CH.01 // EMERGENCY COMMS';
      title.textContent = '無線電頻率追蹤與通道引導';
      desc.textContent = '調整滑桿鎖定三號車的微弱求救頻率（142.8 MHz），再為車隊選擇暢通的救援路線。';
      setHelp('目標頻率介於 142.5 ~ 143.1 MHz；波形變為穩定青色時代表鎖定成功。');

      const box = createEl('div', 'mg-radio-box');
      const canvas = createEl('canvas', 'mg-canvas');
      canvas.width = 560;
      canvas.height = 130;
      const readout = createEl('div', 'mg-freq-readout', '<span>FREQ: <strong id="mgFreqVal">136.0</strong> MHz</span><span id="mgSigState">NOISE</span>');
      const slider = createEl('input');
      slider.type = 'range';
      slider.min = '1320';
      slider.max = '1480';
      slider.value = '1360';

      const laneTitle = createEl('div', 'muted-xs', '步驟 2：頻率鎖定後，選擇前往醫院急診二號門的緊急路線：');
      const lanes = createEl('div', 'mg-lane-grid');
      const laneData = [
        { label: '高架主幹道（壅塞）', ok: false },
        { label: '巷弄切回中央路 → 二號門', ok: true },
        { label: '原路折返千葉議事廳', ok: false }
      ];
      lanes.style.opacity = '0.45';
      lanes.style.pointerEvents = 'none';

      let locked = false;
      let mistakes = 0;

      const laneBtns = laneData.map(item => {
        const b = createEl('button', 'mg-lane-btn', item.label);
        b.type = 'button';
        b.onclick = () => {
          if (!locked) return;
          if (item.ok) {
            PP.audio.sfx('correct');
            b.classList.add('active');
            status.textContent = '路線確認！三號車已安全駛入急診二號門！';
            status.className = 'mg-status ok';
            setTimeout(() => finish(mistakes === 0 ? 'ACH_RADIO_ACE' : null, true), 650);
          } else {
            mistakes++;
            PP.audio.sfx('wrong');
            b.classList.add('danger');
            status.textContent = '該路線無法及時通過，請再選擇正確通道！';
            status.className = 'mg-status err';
          }
        };
        lanes.appendChild(b);
        return b;
      });

      box.append(canvas, readout, slider, laneTitle, lanes);
      body.appendChild(box);

      const status = createEl('span', 'mg-status', '請拖動頻率滑桿尋找求救訊號...');
      footer.appendChild(status);

      const ctx = canvas.getContext('2d');
      let phase = 0;
      let rafId = 0;
      const target = 1428;

      const draw = () => {
        const val = Number(slider.value);
        const diff = Math.abs(val - target);
        const clarity = Math.max(0, 1 - diff / 60);

        ctx.fillStyle = '#040810';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // grid
        ctx.strokeStyle = 'rgba(69,209,255,0.1)';
        ctx.lineWidth = 1;
        for (let y = 26; y < canvas.height; y += 26) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
        }

        // wave
        ctx.beginPath();
        ctx.lineWidth = locked ? 3 : 2.2;
        ctx.strokeStyle = locked ? '#2ed593' : (clarity > 0.7 ? '#45d1ff' : '#f0a830');
        for (let x = 0; x < canvas.width; x += 3) {
          const noise = (1 - clarity) * (Math.random() - 0.5) * 44;
          const sig = Math.sin(x * 0.045 + phase) * (10 + clarity * 32);
          const y = canvas.height / 2 + sig + noise;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        phase += 0.14;
        rafId = requestAnimationFrame(draw);
      };
      draw();

      const freqEl = readout.querySelector('#mgFreqVal');
      const sigEl = readout.querySelector('#mgSigState');

      slider.addEventListener('input', () => {
        const val = Number(slider.value);
        freqEl.textContent = (val / 10).toFixed(1);
        const diff = Math.abs(val - target);
        if (diff <= 3 && !locked) {
          locked = true;
          slider.disabled = true;
          PP.audio.sfx('correct');
          sigEl.textContent = 'LOCKED';
          sigEl.style.color = '#2ed593';
          lanes.style.opacity = '1';
          lanes.style.pointerEvents = 'auto';
          status.textContent = '已截獲「有、有毒……」訊號！請選擇緊急救援通道。';
          status.className = 'mg-status ok';
        } else if (diff < 12) {
          sigEl.textContent = 'STRONG';
          sigEl.style.color = '#45d1ff';
          if (Math.random() < 0.25) PP.audio.sfx('radioStatic');
        } else {
          sigEl.textContent = 'NOISE';
          sigEl.style.color = '#f0a830';
        }
      });

      this.cleanupFn = () => cancelAnimationFrame(rafId);
    }

    /* 2. Ch.02 — 7-Character Truncation Deduction */
    truncationPuzzle({ tag, title, desc, body, footer, setHelp, finish }) {
      tag.textContent = 'CH.02 // VISUAL BLINDSPOT';
      title.textContent = '儀表板「七字元截斷」推理';
      desc.textContent = '三號車系統沒有被駭入。觀察兩個地點在車載儀表板上的顯示方式，找出造成氧氣中毒誤設的真正原因。';
      setHelp('點選顯示螢幕上的截斷處，選出三號車實際被登錄的「七字元相同」目的地。');

      const sim = createEl('div', 'display-sim-grid');
      const makeDash = (label, full, warn) => {
        const box = createEl('div', 'dash-screen');
        const cells = Array.from(full).map((ch, i) =>
          `<span class="char-cell ${i < 7 ? 'visible' : 'cutoff'}">${ch}</span>`
        ).join('');
        box.innerHTML = `
          <div class="dash-screen-label">${label}</div>
          <div class="dash-screen-val ${warn ? 'warn' : ''}">${full.slice(0, 7)}…</div>
          <div class="char-slots">${cells}</div>
        `;
        return box;
      };
      sim.append(
        makeDash('原定任務目的地（10 字）', '千葉市聯合大廈議事廳', false),
        makeDash('三號車實際登錄（？字）', '千葉市聯合大學醫院', true)
      );

      const qWrap = createEl('div', 'form-stack');
      qWrap.innerHTML = '<div class="muted-xs">根據上述比對，為何出發前護衛隊沒有察覺目的地異常？</div>';
      const opts = [
        { text: '因為兩者前七個字都是「千葉市聯合大…」，後續被儀表板省略號隱藏了', ok: true },
        { text: '因為智慧助理強制關閉了後座螢幕的亮度', ok: false },
        { text: '因為醫院距離警視廳超過兩百公里，無法顯示', ok: false }
      ];
      const status = createEl('span', 'mg-status', '請選擇正確的推論。');

      opts.forEach(o => {
        const btn = createEl('button', 'choice-btn', `<span class="choice-key">?</span><span>${o.text}</span>`);
        btn.type = 'button';
        btn.onclick = () => {
          if (o.ok) {
            PP.audio.sfx('correct');
            status.textContent = '推理正確！這正是五百公尺外的致命盲點。';
            status.className = 'mg-status ok';
            setTimeout(() => finish('ACH_TRUNCATION', true), 700);
          } else {
            PP.audio.sfx('wrong');
            status.textContent = '再仔細數一下藍色字元格子的數量吧。';
            status.className = 'mg-status err';
          }
        };
        qWrap.appendChild(btn);
      });

      body.append(sim, qWrap);
      footer.appendChild(status);
    }

    /* 3. Ch.03 — Case Timeline & Cause Matching Matrix */
    caseMatrix({ tag, title, desc, body, footer, setHelp, finish }) {
      tag.textContent = 'CH.03 // CASE MATRIX';
      title.textContent = '四起「意外事故」比對連線';
      desc.textContent = '將早川交給你的四份舊報導，與對應的數位故障原因正確配對，找出他們的共通交集。';
      setHelp('宮田惠理→自駕車墜橋；石川澈→毒氣與AI延遲；瀨戶美香→直升機輔助故障；山本津一郎→空調高濃度氧氣。');

      const cases = [
        { id: 'miyata', name: '宮田惠理', date: '2050 / 02', answer: 'car' },
        { id: 'ishikawa', name: '石川澈', date: '2051 / 01', answer: 'gas' },
        { id: 'seto', name: '瀨戶美香', date: '2051 / 10', answer: 'heli' },
        { id: 'yamamoto', name: '山本津一郎', date: '2051 / 11', answer: 'oxy' }
      ];
      const options = [
        { value: '', label: '— 請選擇事故機制 —' },
        { value: 'car', label: '自駕車失控蛇行、高架墜落' },
        { value: 'gas', label: '管路毒氣洩漏＋AI 延遲偵測生命徵象' },
        { value: 'heli', label: '直升機空間迷向＋輔助駕駛同時故障' },
        { value: 'oxy', label: '護衛車空調設定異常→高濃度氧氣中毒' }
      ];

      const grid = createEl('div', 'match-grid');
      const selects = {};
      cases.forEach(c => {
        const row = createEl('div', 'match-row');
        const info = createEl('div', `<strong>${c.name}</strong><small>${c.date}</small>`);
        const sel = createEl('select', 'match-select');
        options.forEach(o => {
          const opt = document.createElement('option');
          opt.value = o.value;
          opt.textContent = o.label;
          sel.appendChild(opt);
        });
        selects[c.id] = sel;
        row.append(info, sel);
        grid.appendChild(row);
      });

      const status = createEl('span', 'mg-status', '完成全部配對後點擊驗證。');
      const verifyBtn = createEl('button', 'btn btn-cyan btn-sm', '驗證比對結果');
      verifyBtn.type = 'button';
      verifyBtn.onclick = () => {
        const correct = cases.filter(c => selects[c.id].value === c.answer).length;
        if (correct === cases.length) {
          PP.audio.sfx('correct');
          status.textContent = '全數吻合！四人皆與「進和黨」及數位載具故障有關！';
          status.className = 'mg-status ok';
          setTimeout(() => finish('ACH_MATRIX_MASTER', true), 700);
        } else {
          PP.audio.sfx('wrong');
          status.textContent = `目前答對 ${correct} / 4 項，請再核對一次檔案。`;
          status.className = 'mg-status err';
        }
      };

      body.appendChild(grid);
      footer.append(status, verifyBtn);
    }

    /* 4. Ch.04 — Hijack Broadcast Pattern Intercept */
    hijackTrace({ tag, title, desc, body, footer, setHelp, finish }) {
      tag.textContent = 'CH.04 // SIGNAL INTERCEPT';
      title.textContent = '截獲白鴿異常廣播節點';
      desc.textContent = '白鴿劫持了全勢守市的智慧助理！請從雜訊封包中選出【3 個】真正的關鍵情報節點。';
      setHelp('請選出：「預言→發生→附和」、「坂上夏子」與「地下瓦斯管線」。');

      const nodes = [
        { label: '預言→發生→附和', ok: true },
        { label: '天氣預報：晴', ok: false },
        { label: '公車 54 號延誤', ok: false },
        { label: '坂上夏子', ok: true },
        { label: '麥香軟法促銷', ok: false },
        { label: '地下瓦斯管線', ok: true },
        { label: '咖啡廳折價券', ok: false },
        { label: '系統更新 v4.2', ok: false },
        { label: '自動駕駛正常', ok: false }
      ];

      const selected = new Set();
      const grid = createEl('div', 'node-grid');
      const status = createEl('span', 'mg-status', '已選取 0 / 3 個關鍵節點');

      nodes.forEach((n, idx) => {
        const btn = createEl('button', 'node-tile', n.label);
        btn.type = 'button';
        btn.onclick = () => {
          if (selected.has(idx)) {
            selected.delete(idx);
            btn.classList.remove('selected');
          } else if (selected.size < 3) {
            selected.add(idx);
            btn.classList.add('selected');
          }
          PP.audio.sfx('click');
          status.textContent = `已選取 ${selected.size} / 3 個關鍵節點`;
        };
        grid.appendChild(btn);
      });

      const lockBtn = createEl('button', 'btn btn-danger btn-sm', '鎖定並截獲');
      lockBtn.type = 'button';
      lockBtn.onclick = () => {
        const chosen = Array.from(selected).map(i => nodes[i]);
        if (chosen.length === 3 && chosen.every(x => x.ok)) {
          PP.audio.sfx('correct');
          status.textContent = '封包截獲成功！白鴿的啟蒙確實指向坂上夏子！';
          status.className = 'mg-status ok';
          setTimeout(() => finish('ACH_HIJACK_TRACE', true), 700);
        } else {
          PP.audio.sfx('wrong');
          status.textContent = '含雜訊節點！請重選 3 個與白鴿宣言有關的項目。';
          status.className = 'mg-status err';
        }
      };

      body.appendChild(grid);
      footer.append(status, lockBtn);
    }

    /* 5. Ch.05 — AR Visor Scan & Voiceprint Match */
    arScan411({ tag, title, desc, body, footer, setHelp, finish }) {
      tag.textContent = 'CH.05 // AR TACTICAL VISOR';
      title.textContent = '勢和大廈 411 室戰術掃描';
      desc.textContent = '點擊 AR 視野中的 3 個標記點：滾入鋼珠確認生命徵象、檢視懸空手機、比對數位聲紋。';
      setHelp('依序點擊畫面內所有發光的青色目標即可完成掃描。');

      const room = createEl('div', 'ar-room');
      const spots = [
        { id: 'ball', label: '① 門縫鋼珠', x: '24%', y: '72%', msg: '無生命徵象，無熱源反應。' },
        { id: 'phone', label: '② 懸空手機', x: '52%', y: '40%', msg: '畫面為微笑的「數位人類・椎名千里惠」！' },
        { id: 'voice', label: '③ 聲紋比對', x: '78%', y: '62%', msg: '確認聲符編號：2ndahumannew（數位人類）！' }
      ];
      const found = new Set();
      const status = createEl('span', 'mg-status', '已掃描 0 / 3 個目標');

      spots.forEach(s => {
        const btn = createEl('button', 'ar-hotspot', s.label);
        btn.type = 'button';
        btn.style.left = s.x;
        btn.style.top = s.y;
        btn.onclick = () => {
          if (found.has(s.id)) return;
          found.add(s.id);
          btn.classList.add('found');
          PP.audio.sfx(s.id === 'voice' ? 'glitch' : 'uvClick');
          status.textContent = `${s.msg} (${found.size}/3)`;
          if (found.size === spots.length) {
            status.className = 'mg-status ok';
            PP.audio.sfx('correct');
            setTimeout(() => finish('ACH_VOICEPRINT', true), 800);
          }
        };
        room.appendChild(btn);
      });

      body.appendChild(room);
      footer.appendChild(status);
    }

    /* 6. Ch.06 — UV Blacklight Reveal Canvas */
    uvReveal({ tag, title, desc, body, footer, setHelp, finish }) {
      tag.textContent = 'CH.06 // UV FORENSICS';
      title.textContent = '紫外線手電筒顯影搜證';
      desc.textContent = '在影本紙張上滑動（手機觸控拖曳 / 電腦移動滑鼠），用紫光找出邊角隱藏的螢光編碼！';
      setHelp('重點掃描畫面右側與下方邊緣，找到發亮的「SK-NATSUKO // 2046」編碼。');

      const wrap = createEl('div', 'uv-surface');
      const canvas = createEl('canvas', 'uv-canvas');
      canvas.width = 640;
      canvas.height = 230;
      wrap.appendChild(canvas);
      body.appendChild(wrap);

      const status = createEl('span', 'mg-status', '掃描進度：0%（找到隱藏編碼後可確認）');
      const confirmBtn = createEl('button', 'btn btn-cyan btn-sm', '抄錄隱藏編碼');
      confirmBtn.type = 'button';
      confirmBtn.disabled = true;
      confirmBtn.style.opacity = '0.45';
      confirmBtn.onclick = () => {
        PP.audio.sfx('correct');
        finish('ACH_UV_DETECTIVE', true);
      };
      footer.append(status, confirmBtn);

      const ctx = canvas.getContext('2d');
      let beamX = -120;
      let beamY = -120;
      let revealedHits = new Set();

      const targetPoints = [
        { x: 430, y: 158 }, { x: 480, y: 158 }, { x: 530, y: 158 }, { x: 580, y: 158 }
      ];

      const render = () => {
        // Dark paper background
        ctx.fillStyle = '#181b22';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Normal printed text (faint)
        ctx.fillStyle = 'rgba(200,210,225,0.22)';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('KITEFU NETWORK NEURAL TECH — INCIDENT LOG #411', 28, 42);
        ctx.font = '13px sans-serif';
        ctx.fillText('2050-02  宮田惠理   [訊號波動：無異常編碼]', 28, 78);
        ctx.fillText('2051-01  石川澈     [訊號波動：無異常編碼]', 28, 106);
        ctx.fillText('2051-10  瀨戶美香   [訊號波動：無異常編碼]', 28, 134);
        ctx.fillText('2051-11  山本津一郎 [訊號波動：無異常編碼]', 28, 162);

        // UV glow cone
        if (beamX > -60) {
          const grad = ctx.createRadialGradient(beamX, beamY, 8, beamX, beamY, 96);
          grad.addColorStop(0, 'rgba(168, 107, 255, 0.58)');
          grad.addColorStop(0.6, 'rgba(124, 58, 237, 0.25)');
          grad.addColorStop(1, 'rgba(124, 58, 237, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Secret UV ink revealed strictly inside beam radius
          ctx.save();
          ctx.beginPath();
          ctx.arc(beamX, beamY, 88, 0, Math.PI * 2);
          ctx.clip();
          ctx.fillStyle = '#e9d5ff';
          ctx.shadowColor = '#a855f7';
          ctx.shadowBlur = 16;
          ctx.font = 'bold 20px monospace';
          ctx.fillText('REF: 2ndahumannew', 385, 146);
          ctx.font = 'bold 16px monospace';
          ctx.fillStyle = '#f0abfc';
          ctx.fillText('LINK -> 坂上夏子 (2046)', 385, 178);
          ctx.restore();
        }
      };

      const moveBeam = (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        beamX = ((clientX - rect.left) / rect.width) * canvas.width;
        beamY = ((clientY - rect.top) / rect.height) * canvas.height;
        targetPoints.forEach((pt, idx) => {
          if (Math.hypot(beamX - pt.x, beamY - pt.y) < 72) {
            if (!revealedHits.has(idx)) {
              revealedHits.add(idx);
              PP.audio.sfx('uvClick');
            }
          }
        });
        const pct = Math.min(100, Math.round((revealedHits.size / targetPoints.length) * 100));
        status.textContent = pct >= 100
          ? '顯影完成！發現隱藏註記「LINK -> 坂上夏子」'
          : `掃描進度：${pct}%（請照亮紙張右下角邊緣）`;
        if (pct >= 100) {
          status.className = 'mg-status ok';
          confirmBtn.disabled = false;
          confirmBtn.style.opacity = '1';
        }
        render();
      };

      wrap.addEventListener('pointermove', e => moveBeam(e.clientX, e.clientY));
      wrap.addEventListener('pointerdown', e => moveBeam(e.clientX, e.clientY));
      render();
    }

    /* 7. Ch.07 — Linguistic Fingerprint Analyzer */
    linguisticFp({ tag, title, desc, body, footer, setHelp, finish }) {
      tag.textContent = 'CH.07 // LINGUISTIC FINGERPRINT';
      title.textContent = '語言指紋情緒峰值分析';
      desc.textContent = '根據《語言透明協定》，AI 產出的文字情緒曲線平緩安全。請找出「人類故意偽裝成 AI」的異常樣本！';
      setHelp('找出「負面詞彙重複率高於模型平均值 3 倍」且情緒峰值異常集中在段落尾端的樣本。');

      const samples = [
        {
          id: 's1',
          tag: 'SAMPLE A // CURVE 1.0x',
          text: '根據公開報導顯示，事故原因尚待調查單位進一步確認。',
          spike: '情緒波動：平緩（符合 AI 安全曲線）',
          ok: false
        },
        {
          id: 's2',
          tag: 'SAMPLE B // CURVE 3.2x',
          text: '又是一場可笑的意外。你們都活該。他們早該消失、早該消失。',
          spike: '情緒峰值：尾端劇烈飆升（負面詞 3.2×）',
          ok: true
        },
        {
          id: 's3',
          tag: 'SAMPLE C // CURVE 0.9x',
          text: '對此事件社會各界看法不一，呼籲民眾保持理性勿轉傳。',
          spike: '情緒波動：穩定（統計浮水印完整）',
          ok: false
        }
      ];

      let picked = null;
      const grid = createEl('div', 'fp-samples');
      const status = createEl('span', 'mg-status', '請點選最可疑的樣本。');
      const cards = [];

      samples.forEach(s => {
        const card = createEl('button', 'fp-card', `
          <div class="fp-tag">${s.tag}</div>
          <p>「${s.text}」</p>
          <span class="fp-spike">${s.spike}</span>
        `);
        card.type = 'button';
        card.onclick = () => {
          cards.forEach(c => c.classList.remove('selected'));
          card.classList.add('selected');
          picked = s;
          PP.audio.sfx('click');
          status.textContent = `已選擇 ${s.tag.split(' //')[0]}，點擊確認解析。`;
        };
        cards.push(card);
        grid.appendChild(card);
      });

      const confirmBtn = createEl('button', 'btn btn-cyan btn-sm', '確認解析');
      confirmBtn.type = 'button';
      confirmBtn.onclick = () => {
        if (!picked) return;
        if (picked.ok) {
          PP.audio.sfx('correct');
          status.textContent = '破譯成功！這是人類偽裝成 AI 的痕跡，指向「網軍掃蕩事件」！';
          status.className = 'mg-status ok';
          setTimeout(() => finish('ACH_LINGUISTIC_PRO', true), 750);
        } else {
          PP.audio.sfx('wrong');
          status.textContent = '該樣本符合 AI 安全曲線，請再檢查負面詞彙倍率。';
          status.className = 'mg-status err';
        }
      };

      body.appendChild(grid);
      footer.append(status, confirmBtn);
    }
  }

  PP.minigames = new MiniGameHost();
})(window);
