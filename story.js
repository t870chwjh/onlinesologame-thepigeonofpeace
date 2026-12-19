/* ============================================================================
 * 《和平鴿》Peace Pigeon — Full 8-Chapter Interactive Story Graph
 * Faithful to the original 29-page novel, casting the player as the Special
 * Operations Agent alongside Hayakawa Sho (早川翔) & Shiina Chirie (椎名千里惠).
 * ============================================================================ */
(function (global) {
  'use strict';

  const PP = (global.PeacePigeon = global.PeacePigeon || {});

  const NODES = {
    /* ========================================================================
     * CHAPTER 01 — 護衛任務
     * ======================================================================== */
    ch1_start: {
      chapter: 'ch1', chapterCard: true,
      bg: 'morning', bgm: 'morning', time: '07:00', location: '早川的公寓',
      fx: 'rain', sfx: 'chime',
      chars: {},
      speaker: 'ai',
      text: '「叮咚！今日工作項目：議員護衛。集合時間：早上，八點三十分。地點：警視 A 棟二樓第二會議室。現在時間：早上，七點整。」',
      next: 'ch1_02'
    },
    ch1_02: {
      bg: 'morning', bgm: 'morning', time: '07:05', location: '早川的公寓',
      chars: { center: 'hayakawa' },
      speaker: 'narrator',
      text: '全自動智慧生活替人省下了麻煩，卻順手帶走了儀式感。公車新聞裡，前一週進和黨議員「瀨戶美香」的墜機陰謀論仍在發酵——留言區充斥著毫無靈魂的人工智慧生成評論。\n而你，是警視廳特別指派的「新進探員」，今天起將與資深刑警早川翔、警員椎名千里惠一同出勤。',
      next: 'ch1_03'
    },
    ch1_03: {
      bg: 'hq', bgm: 'hq', time: '08:25', location: '警視廳 A 棟門口',
      sfx: 'doorSlide', fx: 'none',
      chars: { left: 'hayakawa', right: 'shiina' },
      speaker: 'shiina',
      text: '「學長！早安！這位就是今天配屬給我們的特派探員吧？聽說你擅長數位鑑識和現場情報分析呢！」',
      next: 'ch1_04'
    },
    ch1_04: {
      speaker: 'hayakawa',
      text: '「早。別太期待今天的勤務，只是例行的議員護衛而已。」早川打了個哈欠，目光轉向你：「不過多雙眼睛總是好的。你對上周瀨戶議員的墜機事故怎麼看？」',
      choices: [
        {
          id: 'c1_ai', text: '留言區的陰謀論明顯是 AI 洗版，背後有人在帶風向。', tag: '早川 +1',
          effect: { trust: { hayakawa: 1 }, flag: 'spotted_ai_comments' },
          next: 'ch1_04_a'
        },
        {
          id: 'c1_guard', text: '無論真相為何，今天先確保護衛目標安全抵達千葉。', tag: '椎名 +1',
          effect: { trust: { shiina: 1 } },
          next: 'ch1_04_b'
        },
        {
          id: 'c1_silent', text: '先聽聽隊長簡報，我會盯緊車隊的通訊數據。', tag: '線索 +1',
          effect: { clue: { id: 'cl_seto', title: '瀨戶美香墜機事故', desc: '2051 年 10 月，進和黨議員搭乘私人直升機於山區墜毀，網路留言區出現大量 AI 生成陰謀論。', chapter: '01' } },
          next: 'ch1_04_c'
        }
      ]
    },
    ch1_04_a: {
      speaker: 'hayakawa',
      text: '「哦？你也看得出來那些『非人類創作』的痕跡。」早川微微揚起嘴角，「看來上面派來的人還挺識貨的。」',
      next: 'ch1_05'
    },
    ch1_04_b: {
      speaker: 'shiina',
      text: '「說得沒錯！我們可不能讓隔壁組那樣焦頭爛額。」椎名用力點頭，隨即又被早川輕輕彈了下額頭：「唔……好痛啦學長！」',
      next: 'ch1_05'
    },
    ch1_04_c: {
      speaker: 'hayakawa',
      text: '「冷靜判斷，很好。在這個所有東西都連網的時代，通訊紀錄有時比現場更誠實。」',
      next: 'ch1_05'
    },
    ch1_05: {
      bg: 'hq', bgm: 'hq', time: '08:30', location: '警視廳第二會議室',
      chars: { left: 'hayakawa', center: 'tanaka', right: 'shiina' },
      speaker: 'tanaka',
      text: '「各位早安，我是今天的任務隊長田中翔太。五台警車排成十字隊形，正中央的三號車護衛的是進和黨議員『山本津一郎』。目的地是千葉市的議事廳，全程改走地面道路。」',
      achievement: 'ACH_FIRST_BRIEF',
      next: 'ch1_06'
    },
    ch1_06: {
      bg: 'convoy', bgm: 'convoy', time: '09:42', location: '市民大道・護衛車隊',
      sfx: 'radioStatic', fx: 'speed',
      chars: { left: 'hayakawa', right: 'shiina' },
      speaker: 'radio',
      text: '「一號車，有聽到嗎？你們後方的三號車怪怪的，你們看得到他們的狀況嗎？」',
      next: 'ch1_07'
    },
    ch1_07: {
      sfx: 'siren', shake: true,
      speaker: 'narrator',
      text: '話音未落，後方三號車的警燈突然打成直向，刺耳的求救聲撕裂街道！一號車的自動駕駛立刻切換成急救模式，油門補滿、鳴響警笛！',
      next: 'ch1_08'
    },
    ch1_08: {
      sfx: 'radioStatic',
      speaker: 'radio',
      text: '「有、有毒……」對講機裡傳來氣無力的聲音，接著是一陣令人窒息的沉默。',
      next: 'ch1_09'
    },
    ch1_09: {
      speaker: 'hayakawa',
      text: '早川指了指裝備箱，三人立刻戴上防毒面具。「探員！警報系統沒響，快從終端機鎖定三號車的緊急無線電頻率，並引導車隊開往急診二號門！」',
      minigame: { id: 'radio_rescue', nextSuccess: 'ch1_10_ok', nextFail: 'ch1_10_ok' }
    },
    ch1_10_ok: {
      bg: 'convoy', bgm: 'convoy', time: '09:58', location: '中央綜合醫院・急診二號門',
      sfx: 'siren', shake: true,
      chars: { left: 'hayakawa', right: 'shiina' },
      speaker: 'narrator',
      text: '一號車急轉彎衝入巷弄、切回中央路，為三號車開出救援通道。醫護人員全副武裝打開車門，將早已失去意識的三人抬進急診室。\n\n山本津一郎，出事了。',
      next: 'ch1_end'
    },
    ch1_end: {
      speaker: 'shiina',
      text: '椎名拉下車窗望向急診室騷動的人群，聲音發顫：「怎麼會這樣……田中隊長……」',
      completeChapter: 'ch1',
      next: 'ch2_start'
    },

    /* ========================================================================
     * CHAPTER 02 — 氧氣中毒
     * ======================================================================== */
    ch2_start: {
      chapter: 'ch2', chapterCard: true,
      bg: 'garage', bgm: 'garage', time: '一週後', location: '警視廳地下車庫',
      sfx: 'footsteps', fx: 'dust',
      chars: { left: 'hayakawa' },
      speaker: 'narrator',
      text: '一週後，新聞頭條從瀨戶美香變成了山本津一郎，警視廳陷入謾罵與質疑的風暴。\n在地下車庫裡，調查人員反覆確認三號車：沒有任何駭客入侵的網路足跡，薰衣草芳香劑也無毒——甚至急救模式，還是田中隊長手動啟動的。',
      clue: { id: 'cl_car3', title: '三號車鑑識報告', desc: '車內毫無入侵痕跡與毒氣殘留，空氣中只有淡淡薰衣草香；急救模式由田中隊長手動啟動。', chapter: '02' },
      next: 'ch2_02'
    },
    ch2_02: {
      bg: 'hospital', bgm: 'hospital', time: '10:15', location: '中央綜合醫院・法醫辦公室',
      sfx: 'doorSlide', fx: 'none',
      chars: { left: 'hayakawa', right: 'okamoto' },
      speaker: 'okamoto',
      text: '「唉呦！這次來的這麼早！先聽聽我這邊的結果吧——屍體有嚴重的溶血反應，不是毒氣造成的。」',
      next: 'ch2_03'
    },
    ch2_03: {
      speaker: 'hayakawa',
      text: '「不是毒氣？那是什麼引起的？」',
      next: 'ch2_04'
    },
    ch2_04: {
      speaker: 'okamoto',
      text: '「氧氣。非常典型的『氧氣中毒』現象，另外兩位也是一樣的症狀。」岡本轉著筆，笑得有些耐人尋味：「車子沒被駭，我想是從一開始的『任務目的地』設定就出了問題——比如加壓的高濃度氧氣環境。」',
      clue: { id: 'cl_oxygen', title: '氧氣中毒驗屍報告', desc: '山本議員與兩名警員皆死於高濃度加壓氧氣造成的氧氣中毒，並非外來毒氣。', chapter: '02' },
      next: 'ch2_05'
    },
    ch2_05: {
      speaker: 'hayakawa',
      text: '早川忽然停頓了幾秒，轉頭看向你：「探員，把當天的任務地點跟三號車的目的地拿出來比對。我們的儀表板只會顯示七個字元……」',
      minigame: { id: 'truncation_puzzle', nextSuccess: 'ch2_06', nextFail: 'ch2_06' }
    },
    ch2_06: {
      speaker: 'hayakawa',
      text: '「『千葉市聯合大廈議事廳』與『千葉市聯合大學醫院』……儀表上都只會顯示『千葉市聯合大…』。」早川冷冷呼出一口氣，「只差五百公尺，就用最簡單的視覺盲點，瞞過了所有人。」',
      clue: { id: 'cl_trunc', title: '七字元截斷盲點', desc: '儀表只顯示前七字「千葉市聯合大…」，讓護衛隊誤將運送氣胸病患的加壓車醫院設定當成議事廳。', chapter: '02' },
      next: 'ch2_07'
    },
    ch2_07: {
      speaker: 'okamoto',
      text: '「看來連智慧局也只會相信數據了。」岡本拍了拍早川的肩，「對了，晚上十一點來老地方喝一杯？有個好玩的東西給你瞧瞧。」',
      choices: [
        {
          id: 'c2_ok_trust', text: '謝謝岡本法醫，你的推理幫了大忙。', tag: '岡本 +1',
          effect: { trust: { okamoto: 1 } }, next: 'ch2_end'
        },
        {
          id: 'c2_ok_suspect', text: '（暗中記下）為什麼法醫對警車空氣閥操控這麼熟悉？', tag: '警戒旗標',
          effect: { flag: 'suspected_okamoto_early', trust: { hayakawa: 1 } }, next: 'ch2_end'
        }
      ]
    },
    ch2_end: {
      speaker: 'narrator',
      text: '離開醫院後，早川決定先去智慧局調閱資料，同時把一疊舊報導交給你與椎名秘密調查。',
      completeChapter: 'ch2',
      next: 'ch3_start'
    },

    /* ========================================================================
     * CHAPTER 03 — 孤獨的線索
     * ======================================================================== */
    ch3_start: {
      chapter: 'ch3', chapterCard: true,
      bg: 'library', bgm: 'library', time: '14:20', location: '圖書館・單人讀書間',
      fx: 'dust',
      chars: { center: 'shiina' },
      speaker: 'shiina',
      text: '「早川學長特別交代不要讓辦公室同仁知道……還說『目前這個單位裡，我最信任你們兩個』。嘿嘿，雖然原本以為是兩人約會，但能幫上學長太好了！」',
      next: 'ch3_02'
    },
    ch3_02: {
      speaker: 'narrator',
      text: '桌上攤開著四份看似毫不相關的意外事故報導，全是影本。\n椎名揉著太陽穴：「除了還在調查的山本議員，其他三件早就被當成意外結案了。探員，我們一起把這四起案件的死因與時間排開比對吧！」',
      minigame: { id: 'case_matrix', nextSuccess: 'ch3_03', nextFail: 'ch3_03' }
    },
    ch3_03: {
      speaker: 'shiina',
      text: '「哇，排在一起真的嚇到了！這四個人——宮田惠理、石川澈、瀨戶美香、山本津一郎——全部都跟『進和黨』有關，而且全都是數位載具或工具『剛好』故障！」',
      clue: { id: 'cl_4cases', title: '進和黨四起意外清單', desc: '宮田惠理(2050/02)、石川澈(2051/01)、瀨戶美香(2051/10)、山本津一郎(2051/11) 皆與進和黨有關且涉及數位系統故障。', chapter: '03' },
      next: 'ch3_04'
    },
    ch3_04: {
      speaker: 'shiina',
      text: '資料實在太龐大了，椎名盯著手機上的智慧助理圖示猶豫起來：「探員，如果把名字抹掉、關掉網路連線，丟給智慧助理做離線分析，應該沒關係吧……？」',
      choices: [
        {
          id: 'c3_warn', text: '絕對不行！早川禁止這麼做，一定有他的原因。', tag: '早川 +1 / 成就',
          effect: { trust: { hayakawa: 1 }, flag: 'warned_shiina_ai', achievement: 'ACH_CLOUD_WARN' },
          next: 'ch3_04_warn'
        },
        {
          id: 'c3_allow', text: '先斷網抹名試試看，但跑完立刻徹底刪除。', tag: '椎名 +1',
          effect: { trust: { shiina: 1 }, flag: 'allowed_ai_analysis' },
          next: 'ch3_04_allow'
        }
      ]
    },
    ch3_04_warn: {
      speaker: 'shiina',
      text: '「你說得對……可是我真的想幫上學長。」椎名低頭看著手機，終究還是趁你去拿咖啡時偷偷斷網試了一次，並在三十分鐘無結果後將檔案清除、重新連回網路。\n……她並不知道，有一段資料已悄悄留下了影子。',
      completeChapter: 'ch3',
      next: 'ch4_start'
    },
    ch3_04_allow: {
      speaker: 'shiina',
      text: '智慧助理的圖示轉了近三十分鐘仍沒有結果。椎名直接重啟並將檔案清除，確認垃圾空間空空如也後接回網路。\n……她並不知道，這個世界裡從來沒有真正的「刪除」。',
      completeChapter: 'ch3',
      next: 'ch4_start'
    },

    /* ========================================================================
     * CHAPTER 04 — 白鴿的宣言
     * ======================================================================== */
    ch4_start: {
      chapter: 'ch4', chapterCard: true,
      bg: 'bar', bgm: 'bar', time: '23:00', location: '酒吧・醉心亭',
      fx: 'dust',
      chars: { left: 'hayakawa', right: 'okamoto' },
      speaker: 'okamoto',
      text: '「老闆，兩杯威士忌加可樂！」岡本把手機推到早川和你面前，「聽說過『方舟科技』嗎？原本的 A1 晶片連著雲端，但最新的 A2——是能夠『離線』運作的自主型智慧助理，資料只存在用戶端。」',
      next: 'ch4_02'
    },
    ch4_02: {
      speaker: 'hayakawa',
      text: '早川皺起眉：「像一張空白的白紙，透過觀察人類就能學習模仿？那也太可怕了。」\n岡本笑而不答：「別再說了，我已經幫你下訂囉。過幾天再來辦公室找我吧！」',
      clue: { id: 'cl_a2', title: '方舟科技 A2 晶片', desc: 'A1 為聯網規則型 AI；A2 為離線自主學習型 AI，能透過觀察與模仿快速成長，資料僅存於用戶端。', chapter: '04' },
      next: 'ch4_03'
    },
    ch4_03: {
      bg: 'rooftop', bgm: 'rooftop', time: '隔日午後', location: '警視廳二樓戶外',
      sfx: 'lighter', fx: 'wind',
      chars: { left: 'hayakawa', right: 'shiina' },
      speaker: 'shiina',
      text: '「學長、探員，我查到一個奇妙的共通點——就是『時間』！每一起事故前後，都會出現類似預言與慶祝的聳動貼文，架構完全一致：『預言 → 發生 → 附和』！」',
      next: 'ch4_04'
    },
    ch4_04: {
      speaker: 'hayakawa',
      text: '早川彈落菸灰：「……沒想到真的被你兜起來了。」椎名欲言又止——她不敢說，其實那些整理好的結論，是昨晚半夜智慧助理自動跳出來的通知。',
      next: 'ch4_05'
    },
    ch4_05: {
      bg: 'hijack', bgm: 'hijack', time: '14:17', location: '勢守市・全網異常',
      sfx: 'glitch', hijack: true, shake: true, fx: 'static',
      chars: { center: 'pigeon' },
      speaker: 'ai',
      text: '「叮咚，今、今日……今日工作項……」所有人的手機同時卡頓，畫面驟然失去色彩——',
      next: 'ch4_06'
    },
    ch4_06: {
      sfx: 'alert',
      speaker: 'pigeon',
      text: '「哈囉，勢守市的各位，我們是白鴿組織。\n桃加春奈、潮田夏樹、櫻井美子……宮田惠理、石川澈、瀨戶美香、山本津一郎。」\n怪異的聲音冰冷地唸出一連串名單，最後停頓了許久。',
      next: 'ch4_07'
    },
    ch4_07: {
      speaker: 'pigeon',
      text: '「喔對，還有『坂上夏子』，差點就忘了她，她可是我們的啟蒙。\n明日中午 12:00 前，進和黨及平協黨請各派 20 位議員進入黨部辦公室，否則引爆勢守市全部的地下瓦斯管線！」',
      clue: { id: 'cl_natsuko', title: '坂上夏子（五年前案件）', desc: '五年前死於公寓的女高中生，兇手用 AI 數位人類冒充她持續視訊，此案促成了「智慧局」的成立。白鴿稱她為「啟蒙」。', chapter: '04' },
      next: 'ch4_08'
    },
    ch4_08: {
      speaker: 'hayakawa',
      text: '「快！趁訊號還沒斷開，探員，立刻截獲白鴿廣播的異常模式與關鍵詞！」',
      minigame: { id: 'hijack_trace', nextSuccess: 'ch4_end', nextFail: 'ch4_end' }
    },
    ch4_end: {
      bg: 'rooftop', bgm: 'explosion', hijack: false, fx: 'none',
      chars: { left: 'hayakawa', right: 'shiina' },
      speaker: 'hayakawa',
      text: '「白鴿組織……」早川轉身衝回室內，整個警視廳已陷入沸騰。而在網路之外的街道上，卻依然安靜得令人發寒。',
      completeChapter: 'ch4',
      next: 'ch5_start'
    },

    /* ========================================================================
     * CHAPTER 05 — 勢和爆破
     * ======================================================================== */
    ch5_start: {
      chapter: 'ch5', chapterCard: true,
      bg: 'explosion', bgm: 'explosion', time: '23:30', location: '勢守市・中央公園',
      sfx: 'explosion', flash: 'red', shake: true, fx: 'embers',
      chars: {},
      speaker: 'narrator',
      text: '碰——轟隆隆！\n\n距離 00:00 還剩半小時，兩黨議員剛到齊，巨大的火舌卻在勢守市中央公園炸開！衝擊波震碎了玻璃，宛如撒旦眼睛般的巨坑，宣告了白鴿對網路系統的絕對主導權。',
      next: 'ch5_02'
    },
    ch5_02: {
      bg: 'office411', bgm: 'office411', time: '清晨 06:00', location: '勢和大廈 4 樓・北側走廊',
      sfx: 'footsteps', fx: 'scan',
      chars: { left: 'hayakawa', right: 'shiina' },
      speaker: 'pigeon',
      text: '「各位早安，交出進和黨的直木太郎，或平協黨的宮本櫻其中一人的屍體，否則同時引爆兩棟大樓。」\n智慧局好不容易鎖定訊號來源——過去曾是平協黨黨部樓層的「411 辦公室」。',
      next: 'ch5_03'
    },
    ch5_03: {
      speaker: 'hayakawa',
      text: '「探員，開啟 AR 黑框眼鏡，檢查 411 室內部狀況並比對目標聲紋！」早川用腳尖踢了一顆鋼珠滾進門縫。',
      minigame: { id: 'ar_scan_411', nextSuccess: 'ch5_04', nextFail: 'ch5_04' }
    },
    ch5_04: {
      sfx: 'glitch',
      chars: { left: 'hayakawa', center: 'pigeon', right: 'shiina' },
      speaker: 'narrator',
      text: '門內空無一人，只有一支垂吊在半空中的手機——螢幕上竟是微笑著的「數位人類・椎名千里惠」！\n聲紋確認編號：`2ndahumannew`。\n「你太天真了，我可是數位人類，你怎麼努力也抓不到我的！」',
      clue: { id: 'cl_2nd', title: '編碼 2ndahumannew', desc: '411 室誘餌手機中的數位椎名聲紋編碼，竟然與五年前的坂上夏子完全重複。', chapter: '05' },
      next: 'ch5_05'
    },
    ch5_05: {
      chars: { left: 'hayakawa', right: 'shiina' },
      speaker: 'hayakawa',
      text: '後方隊員回報智慧局已鎖定結點並介入處理，但早川卻低頭盯著地毯，臉色瞬間發白——\n「等等……黨部大樓那邊的瓦斯管線檢測怎麼說？不對，『這裡』才是陷阱！」',
      choices: [
        {
          id: 'c5_west', text: '快往「西側防爆框架樓梯」撤離！', tag: '正確指令',
          effect: { flag: 'chose_west_stair', achievement: 'ACH_BLAST_SURVIVOR', trust: { hayakawa: 1 } },
          next: 'ch5_06_survive'
        },
        {
          id: 'c5_south', text: '循原路搭南側電梯立刻下樓！', tag: '高風險',
          effect: { flag: 'chose_elevator' },
          next: 'ch5_bad_end'
        }
      ]
    },
    ch5_bad_end: {
      bg: 'explosion', bgm: 'silence', sfx: 'explosion', flash: 'red', shake: true,
      chars: {},
      speaker: 'narrator',
      text: '轟——！\n\n電梯井瞬間變成煙囪與熔爐。數位時代的誘餌從來不會在遠方引爆，它就踩在你們的腳下。',
      ending: {
        id: 'END_BAD_BLAST',
        tag: 'BAD ENDING',
        title: '盲信的代價：火海',
        quote: '「只有真正的防爆框架能抵擋熱浪——下次，別再相信系統標示的安全路線。」',
        achievement: 'ACH_BAD_END',
        retryNode: 'ch5_05'
      }
    },
    ch5_06_survive: {
      bg: 'explosion', bgm: 'explosion', sfx: 'explosion', flash: 'red', shake: true, fx: 'embers',
      chars: { right: 'shiina' },
      speaker: 'narrator',
      text: '「全部的人往西側樓梯避難！快！」\n碰——！濃煙與烈焰掃過四樓，只有西側防爆框架護住了逃出的隊員。椎名的右手嚴重灼傷……而當所有隊員的遺體都被尋回時，唯獨早川翔消失了。',
      completeChapter: 'ch5',
      next: 'ch6_start'
    },

    /* ========================================================================
     * CHAPTER 06 — 餘燼與紫光
     * ======================================================================== */
    ch6_start: {
      chapter: 'ch6', chapterCard: true,
      bg: 'hospital', bgm: 'hospital', time: '事件後數日', location: '中央綜合醫院・病房',
      sfx: 'doorSlide', fx: 'none',
      chars: { left: 'okamoto', center: 'aoi', right: 'shiina_bandaged' },
      speaker: 'okamoto',
      text: '「早安啊小惠，手還好嗎？這位是半年前剛來實習的『蒼井夙』。」岡本笑著拍拍身旁略顯靦腆的年輕醫師：「上面一直想讓你們想起什麼，說早川帶走了重要證物呢。」',
      next: 'ch6_02'
    },
    ch6_02: {
      speaker: 'aoi',
      text: '「您、您好，我是蒼井夙，接下來會跟著岡本老師學習，請多多指教。」',
      next: 'ch6_03'
    },
    ch6_03: {
      bg: 'library', bgm: 'library', time: '兩個月後', location: '圖書館・單人讀書間',
      chars: { right: 'shiina' },
      speaker: 'shiina',
      text: '康復出院那天，椎名在信箱收到一包早川留下的機密文件影本。「所有死者除了政黨背景，居然有六成都在科技園區工作……而且背後使用的通訊網絡，全來自『龜德芙網絡神經科技』！」',
      clue: { id: 'cl_kitefu', title: '龜德芙網絡神經科技', desc: '所有意外載具與電器背後共同的通訊網絡架構，且報告顯示異常當下未偵測到任何違法編碼。', chapter: '06' },
      next: 'ch6_04'
    },
    ch6_04: {
      bg: 'uv', bgm: 'uv', time: '深夜', location: '椎名的住處',
      sfx: 'uvClick', fx: 'dust',
      chars: { right: 'shiina' },
      speaker: 'shiina',
      text: '「剛才陽光斜照時，影本上的油墨反光變得不一樣了！探員，關掉智慧助理，拿紫外線手電筒照照看這些紙的邊角！」',
      minigame: { id: 'uv_reveal', nextSuccess: 'ch6_05', nextFail: 'ch6_05' }
    },
    ch6_05: {
      speaker: 'shiina',
      text: '紫光之下，一組螢光編碼赫然浮現——查證後竟然指向五年前的女高中生「坂上夏子」。早川留下的資料遠比想像中更深。',
      clue: { id: 'cl_uv_code', title: '紫光隱藏編碼', desc: '用紫外線顯影出的機密註記，揭示龜德芙報告與坂上夏子案件（數位人類起源）之間存在直接關聯。', chapter: '06' },
      completeChapter: 'ch6',
      next: 'ch7_start'
    },

    /* ========================================================================
     * CHAPTER 07 — 語言指紋
     * ======================================================================== */
    ch7_start: {
      chapter: 'ch7', chapterCard: true,
      bg: 'chiba', bgm: 'chiba', time: '黃昏', location: '千葉市邊緣・鐵皮屋',
      sfx: 'lighter', fx: 'fireflies',
      chars: { left: 'hayakawa', right: 'okamoto' },
      speaker: 'hayakawa',
      text: '完全沒有網路與電波訊號的鄉村聚落裡，早川翔跛著受傷的左腳推開鐵門——他還活著。\n「好久不見，岡本。你身邊這位小夥子是？」',
      next: 'ch7_02'
    },
    ch7_02: {
      chars: { left: 'hayakawa', center: 'aoi', right: 'okamoto' },
      speaker: 'okamoto',
      text: '「蒼井夙，又名——A2。」岡本得意地笑著：「驚訝吧？連這種沒訊號的地方他也能運作！」',
      next: 'ch7_03'
    },
    ch7_03: {
      speaker: 'aoi',
      text: '蒼井的指尖接上早川的舊式 MRAM 硬碟，幾秒內讀完二十年的資料：「在人類視野中，虛擬椎名和坂上夏子都是 `2ndahumannew`；但在『我們』的世界裡，要捕捉的是『語言指紋』。」',
      next: 'ch7_04'
    },
    ch7_04: {
      speaker: 'aoi',
      text: '「AI 輸出受到《語言透明協定》限制，情緒波動會有預設的安全曲線。探員，請從這些貼文樣本中，找出真正屬於人類的異常峰值。」',
      minigame: { id: 'linguistic_fp', nextSuccess: 'ch7_05', nextFail: 'ch7_05' }
    },
    ch7_05: {
      speaker: 'hayakawa',
      text: '「負面詞彙重複率高於模型平均值三倍……這根本不是 AI 生成的，而是人類故意寫成 AI 的樣子！」',
      clue: { id: 'cl_troll_purge', title: '2040 網軍掃蕩事件', desc: '平協黨曾公布網軍成員個資將其入獄，2048 年假釋出獄者因社會壓力大多走向崩潰——其中只有「藍井汐」還活著。', chapter: '07' },
      next: 'ch7_06'
    },
    ch7_06: {
      bg: 'chiba', bgm: 'chiba', time: '兩週後', location: '千葉市邊緣・鐵皮屋',
      chars: { left: 'hayakawa', right: 'shiina' },
      speaker: 'shiina',
      text: '兩週後，重逢的椎名眼眶泛紅，卻強打精神遞上名冊：「這些當年被公開個資的網軍成員，假釋後幾乎都崩潰了……但只有一個人還活著，他的家人在入獄期間選擇了自殺。」',
      next: 'ch7_07'
    },
    ch7_07: {
      speaker: 'hayakawa',
      text: '「岡本特別叮嚀我別對小惠提起 A2……」早川望著資料上唯一的倖存者名字，語氣變得沉重：\n\n「藍井汐。」',
      choices: [
        {
          id: 'c7_keep', text: '遵守岡本的提醒，但暗中備份所有離線資料。', tag: '隱藏線索',
          effect: { flag: 'offline_backup_saved', trust: { hayakawa: 1 } }, next: 'ch7_end'
        },
        {
          id: 'c7_suspect', text: '向早川提出疑問：A2 真的只是單純的晶片嗎？', tag: '早川 +1',
          effect: { flag: 'questioned_a2', trust: { hayakawa: 1 } }, next: 'ch7_end'
        }
      ]
    },
    ch7_end: {
      completeChapter: 'ch7',
      speaker: 'narrator',
      text: '沒有多餘時間猶豫了。三人決定前往山岐市郊區，突襲門牌寫著「藍井」的頂樓公寓。',
      next: 'ch8_start'
    },

    /* ========================================================================
     * CHAPTER 08 — 和平鴿
     * ======================================================================== */
    ch8_start: {
      chapter: 'ch8', chapterCard: true,
      bg: 'yamagi', bgm: 'yamagi', time: '14:05', location: '山岐市郊區・頂樓公寓',
      sfx: 'footsteps', fx: 'rain',
      chars: { left: 'hayakawa', right: 'shiina' },
      speaker: 'narrator',
      text: '門鎖竟然沒上鎖。房內隱約傳來電視的雜音。\n三、二、一——\n「警察！雙手舉高！」椎名率先衝進房間，槍口卻瞬間僵住了。',
      next: 'ch8_02'
    },
    ch8_02: {
      chars: { left: 'hayakawa', center: 'lan', right: 'shiina' },
      speaker: 'shiina',
      text: '「蒼、蒼井夙？！」',
      next: 'ch8_03'
    },
    ch8_03: {
      speaker: 'lan',
      text: '「不，我叫藍井汐。」國家網路軍事部隊隊長轉過身，語氣輕蔑：「早川刑警，我們在 2040 年就見過面了——勢守市議會外圍那場由你們警隊架設的網路直播。」',
      next: 'ch8_04'
    },
    ch8_04: {
      speaker: 'lan',
      text: '「我的母親被你壓制在地……但她不是因此死的。她死在直播的留言區！四萬多條評論、上千萬次轉發……我創造數位人類，因為只有眾人願意相信的，那才是事實！」',
      next: 'ch8_05'
    },
    ch8_05: {
      speaker: 'lan',
      text: '藍井汐猛然起身，用額頭抵住椎名顫抖的槍口，狂笑著喊道：「語言指紋？哈哈哈哈，那都只是失敗品的藉口！白鴿也將成為理想！」',
      next: 'ch8_06'
    },
    ch8_06: {
      bgm: 'silence', sfx: 'gunshot', flash: 'white', shake: true,
      chars: { left: 'hayakawa', center: 'lan', right: 'shiina' },
      speaker: 'shiina',
      text: '「夠了！」\n\n碰——！\n\n聲音在牆面間反彈，椎名的身體卻慢慢軟了下去。藍井沒有閃躲，驚恐地定格在血泊中的椎名身上。',
      next: 'ch8_07'
    },
    ch8_07: {
      sfx: 'heartbeat',
      chars: { left: 'hayakawa', right: 'okamoto_villain' },
      speaker: 'okamoto',
      text: '「語言指紋是真的。只是你以為它是拿來抓罪犯的。」\n\n隔壁房間傳來腳步聲。一個男人舉著槍，從陰影裡緩緩走了出來——岡本衫。\n「和田善哉總說，它是用來決定——誰可以說話。」',
      next: 'ch8_08'
    },
    ch8_08: {
      speaker: 'hayakawa',
      text: '早川無奈地笑著，喉嚨乾得發疼：「……白鴿？」',
      next: 'ch8_09'
    },
    ch8_09: {
      speaker: 'okamoto',
      text: '岡本笑了。\n「那是我們最成功的公關部門。」',
      choices: [
        {
          id: 'c8_canon', text: '（靜默見證這場佈局的終章）', tag: '原作主線結局',
          next: 'end_canon'
        },
        {
          id: 'c8_secret', text: '啟動預先隱藏的「離線 MRAM 廣播備份」並搶回主動權！', tag: '需要關鍵證據',
          requireSecret: true,
          next: 'end_secret'
        }
      ]
    },
    end_canon: {
      bg: 'void', bgm: 'silence', sfx: 'gunshot', flash: 'white', shake: true,
      chars: {},
      speaker: 'narrator',
      text: '碰——！',
      completeChapter: 'ch8',
      ending: {
        id: 'END_CANON',
        tag: 'CANON ENDING // 原作主線結局',
        title: '和平鴿 完',
        quote: '「只有眾人願意相信的，那才是事實。」\n「那是我們最成功的公關部門。」',
        achievement: 'ACH_CANON_END'
      }
    },
    end_secret: {
      bg: 'chiba', bgm: 'uv', sfx: 'clue', flash: 'white',
      chars: { left: 'hayakawa' },
      speaker: 'narrator',
      text: '在槍響之前，你按下了口袋裡毫不起眼的離線發射器——那台曾被你改裝的 MRAM 裝置，沒有經過龜德芙網絡，也沒有觸碰任何 AI 審查協定。\n紫光編碼、語言指紋與岡本衫的自白，透過短波頻段化作無法被刪改的聲音，迴盪在勢守市的夜空之中。\n\n即使數位世界仍試圖粉飾太平，但真相——這一次沒有消失。',
      completeChapter: 'ch8',
      ending: {
        id: 'END_SECRET',
        tag: 'TRUE AGENT ENDING // 隱藏結局',
        title: '離線的回響',
        quote: '「當所有雲端都被同一雙手掌握，唯一能留住真相的，是不願連網的人。」',
        achievement: 'ACH_SECRET_END'
      }
    }
  };

  PP.STORY_NODES = NODES;
})(window);
