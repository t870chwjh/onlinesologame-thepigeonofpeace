/* ============================================================================
 * 《和平鴿》Peace Pigeon — Global Configuration
 * ----------------------------------------------------------------------------
 * If you deploy the Google Apps Script backend (gas/Code.gs) as a Web App,
 * paste its URL into DEFAULT_GAS_URL below so every player connects to your
 * Google Sheet automatically. Players can also override it in Settings.
 * ============================================================================ */
(function (global) {
  'use strict';

  const PP = (global.PeacePigeon = global.PeacePigeon || {});

  PP.CONFIG = {
    APP_VERSION: '1.0.0',
    GAME_TITLE: '和平鴿',
    GAME_SUBTITLE: 'PEACE PIGEON — 勢守市特別搜查檔案 2051',
    DEFAULT_GAS_URL: 'https://script.google.com/macros/u/1/s/AKfycbwn_JUfaoXHWRc_vdY-eVtMFxlJF-M69VJy0hv_72nFy4VZGw5Wb3eL8EO7EcdrZP2J/exec', // Paste https://script.google.com/macros/s/XXXX/exec here
    STORAGE_PREFIX: 'pp2051_',
    REQUEST_TIMEOUT_MS: 12000,
    ACHIEVEMENTS: [
      {
        id: 'ACH_FIRST_BRIEF',
        icon: 'badge',
        title: '新進探員報到',
        desc: '建立探員檔案並完成第一次警視廳簡報。',
        category: '劇情',
        secret: false
      },
      {
        id: 'ACH_RADIO_ACE',
        icon: 'radio',
        title: '急診二號門',
        desc: '在護衛車隊危機中，精準鎖定無線電求救頻率並零失誤抵達醫院。',
        category: '挑戰',
        secret: false
      },
      {
        id: 'ACH_TRUNCATION',
        icon: 'eye',
        title: '七字元的盲點',
        desc: '識破「千葉市聯合大…」的顯示截斷陷阱，還原三號車的真實目的地。',
        category: '推理',
        secret: false
      },
      {
        id: 'ACH_MATRIX_MASTER',
        icon: 'network',
        title: '預言、發生、附和',
        desc: '在圖書館成功比對四起「意外事故」的共通點並完成時序連線。',
        category: '推理',
        secret: false
      },
      {
        id: 'ACH_CLOUD_WARN',
        icon: 'shield',
        title: '早川的忠告',
        desc: '在第三章明確提醒椎名不要將案件資料交給雲端智慧助理。',
        category: '抉擇',
        secret: false
      },
      {
        id: 'ACH_HIJACK_TRACE',
        icon: 'signal',
        title: '白鴿的雜訊',
        desc: '在勢守市全網劫持廣播中成功截獲異常封包與「坂上夏子」的關鍵訊號。',
        category: '挑戰',
        secret: false
      },
      {
        id: 'ACH_VOICEPRINT',
        icon: 'wave',
        title: '數位幽靈 2ndahumannew',
        desc: '在勢和大廈 411 室完成門縫掃描並比對虛擬椎名的異常聲紋。',
        category: '推理',
        secret: false
      },
      {
        id: 'ACH_BLAST_SURVIVOR',
        icon: 'flame',
        title: '西側防爆梯',
        desc: '在勢和大廈爆破前的最後幾秒做出正確撤離指令。',
        category: '劇情',
        secret: false
      },
      {
        id: 'ACH_UV_DETECTIVE',
        icon: 'uv',
        title: '紫光下的名字',
        desc: '使用紫外線手電筒顯影出機密影本邊角隱藏的編碼。',
        category: '搜證',
        secret: false
      },
      {
        id: 'ACH_LINGUISTIC_PRO',
        icon: 'fingerprint',
        title: '語言指紋破譯',
        desc: '在千葉鄉間的離線分析中，正確辨識出「網軍掃蕩事件」倖存者的情緒峰值。',
        category: '推理',
        secret: false
      },
      {
        id: 'ACH_CANON_END',
        icon: 'pigeon',
        title: '和平鴿 完',
        desc: '見證原作主線結局：「那我們最成功的公關部門。」',
        category: '結局',
        secret: false
      },
      {
        id: 'ACH_SECRET_END',
        icon: 'key',
        title: '離線的回響',
        desc: '集齊關鍵證據並保持警戒，在終章成功留存真相備份。',
        category: '隱藏',
        secret: true
      },
      {
        id: 'ACH_BAD_END',
        icon: 'warning',
        title: '盲信的代價',
        desc: '觸發任一不良結局，見證數位陷阱的殘酷。',
        category: '隱藏',
        secret: true
      }
    ],
    CHAPTERS: [
      { id: 'ch1', num: '01', title: '護衛任務', subtitle: '警視廳・市民大道', sceneCount: 1 },
      { id: 'ch2', num: '02', title: '氧氣中毒', subtitle: '車庫・中央綜合醫院', sceneCount: 1 },
      { id: 'ch3', num: '03', title: '孤獨的線索', subtitle: '圖書館・單人讀書間', sceneCount: 1 },
      { id: 'ch4', num: '04', title: '白鴿的宣言', subtitle: '醉心亭・天台劫持', sceneCount: 1 },
      { id: 'ch5', num: '05', title: '勢和爆破', subtitle: '中央公園・411 辦公室', sceneCount: 1 },
      { id: 'ch6', num: '06', title: '餘燼與紫光', subtitle: '病房・紫外線顯影', sceneCount: 1 },
      { id: 'ch7', num: '07', title: '語言指紋', subtitle: '千葉聚落・離線 A2', sceneCount: 1 },
      { id: 'ch8', num: '08', title: '和平鴿', subtitle: '山岐市・最終對決', sceneCount: 1 }
    ]
  };
})(window);
