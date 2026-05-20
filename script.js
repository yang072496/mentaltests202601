// ==========================================================================
// 音樂與音效管理中心 (AudioManager) - 純新增
// ==========================================================================
const AudioManager = {
    bgm: {
        'BGM-01': { src: 'audio/BGM-01.mp3', volume: 0.4, loop: true, instance: null },
        'BGM-02': { src: 'audio/BGM-02.mp3', volume: 0.6, loop: true, instance: null }
    },
    sfx: {
        'SFX-01': { src: 'audio/SFX-01.mp3', volume: 0.3 },
        'SFX-02': { src: 'audio/SFX-02.mp3', volume: 0.5 },
        'SFX-03': { src: 'audio/SFX-03.mp3', volume: 0.7 },
        'SFX-04': { src: 'audio/SFX-04.mp3', volume: 0.6 },
        'SFX-05': { src: 'audio/SFX-05.mp3', volume: 0.5 }
    },
    playBGM(key) {
        const track = this.bgm[key];
        if (!track) return;
        if (!track.instance) {
            track.instance = new Audio(track.src);
            track.instance.loop = track.loop;
        }
        track.instance.volume = track.volume;
        track.instance.play().catch(e => console.log("BGM 播放被阻擋"));
    },
    stopBGM(key) {
        const track = this.bgm[key];
        if (track && track.instance) {
            track.instance.pause();
            track.instance.currentTime = 0;
        }
    },
    playSFX(key, duration = null) {
        const effect = this.sfx[key];
        if (!effect) return;
        const audio = new Audio(effect.src);
        audio.volume = effect.volume;
        audio.play().catch(e => {});
        if (duration) {
            setTimeout(() => {
                audio.pause();
                audio.remove();
            }, duration);
        }
    }
};

// 1. 10 題核心問卷資料庫（舊版通過）
const quizData = [
    {
        q: "深夜兩點，你突然從噩夢中驚醒，世界一片寂靜，虛無感襲來。此時你希望看到這種類型的人傳來什麼訊息？",
        a: "剛才看到你房間燈亮了，還好嗎？要不要我走過去陪你？我帶了你愛吃的宵夜。",
        b: "睡不著？我的黑卡尾號 xxxx 已經綁到你帳戶了，去買點想買的東西，或者我現在叫司機去接你過來。",
        c: "……我也還沒睡。如果你不想說話，我們用語音掛著打完這場副本就好，我陪你。"
    },
    {
        q: "你認為在一段愛情中，最讓你感到「安全感」的本質是什麼？",
        a: "彼此肉體的溫度，以及從小到大重疊、無法被任何人取代的共同回 回憶。",
        b: "絕對的物質保障與對方的強大力量，讓我完全不需要為現實的生存焦慮。",
        c: "靈魂與精神的高度共鳴，即使隔著螢幕、身處不同世界也能互相理解。"
    },
    {
        q: "如果要在遠離塵囂的林中小屋度過假期，你希望與他/她一起做什麼？",
        a: "一起在院子裡流汗劈柴、做料理，然後在星空下大笑著擁抱。",
        b: "坐在他/她準備的高級皮質沙發上，一邊喝著頂級紅茶，一邊看著他/她為你處理好所有瑣事。",
        c: "窩在溫暖的小屋角落，兩個人各自戴著耳機沉浸在自己的遊戲世界，偶爾對視相視一笑。"
    },
    {
        q: "當你遇到嚴重的挫折、懷疑自己的存在價值時，你希望他/她對你說什麼？",
        a: "「傻瓜，你就是新啊！不管你變怎樣，我都會一直牽著目的手，像以前一樣！」",
        b: "「天塌下來有我頂著。你不需要證明自己的價值，待在我身邊，就是你唯一的價值。」",
        c: "「……世界本來就很糟糕。但對我來說，你是這個垃圾遊戲裡唯一值得通關的獎勵。」"
    },
    {
        q: "服務生不小心把飲料潑到了你的衣服上，你希望他/她怎麼反應？",
        a: "立刻抽起衛生紙幫你擦拭，一邊笑著安慰你，一邊溫和但堅定地提醒服務生下次要小心。",
        b: "眼神瞬間冷下來，直接叫經理出來處理，隨後打電話讓秘書立刻送一套全新高訂衣服過來。",
        c: "默默遞上濕紙巾，雖然表情有些害羞、不敢看服務生，卻在桌子底下偷偷握緊你的手給你力量。"
    },
    {
        q: "在親密關係中，你潛意識裡其實更享受哪一種支配關係？",
        a: "平等的、充滿生命力的肉體碰撞，互相依賴卻又各自獨立。",
        b: "徹底的臣服。渴望被對方完全掌控、包辦人生，享受被「豢養」的安心感。",
        c: "帶有距離感的拉扯。在數位的面紗下，用文字與語速試探彼此的真心。"
    },
    {
        q: "他/她要送你一份交往紀念禮物，你最希望收到什麼？",
        a: "一本厚厚的相簿，裡面貼滿了你們從小到大、各個時期的合照與手寫字條。",
        b: "一件可以把你整個人包裹住的高級訂製大衣，或是蓋了新房子的鑰匙。",
        c: "遊戲裡絕版限定的成就禮物，比如一具做工精緻、能熬煮各種草藥的「藥水燉鍋」。"
    },
    {
        q: "如果這段感情注定會走向痛苦的结局，你認為原因最可能是什麼？",
        a: "太過熟悉彼此、太想維持現狀，導致分不清到底是習慣還是愛。",
        b: "對方的佔有欲與控制欲強烈到像地獄，讓你徹底窒息、失去了自我。",
        c: "兩人都太過被動、活在各自的世界裡，最後在沉默與虛無中漸行漸遠。"
    },
    {
        q: "週末下著大雨，他/她看著窗外，突然轉頭對你說了一句很深沉的話，你希望那是？",
        a: "「還好今天下雨不用出門，我們可以一直抱在一起，哪都不去。」",
        b: "「外面的世界很髒、很吵。但只要你在這個我為你打造的屋子裡，你就是絕對安全的。」",
        c: "「……如果我們其實只是某個高維度生物操控的角色，你覺得，我現在對你的心跳是真的嗎？」"
    },
    {
        q: "最後一題，當你填完這份問卷，你期望得到的「完美戀人」究竟是什麼？",
        a: "一個能拯救我脫離孤獨、永遠不會改變的避風港。",
        b: "一個能為我擋下世界所有荒謬與殘酷的保護者。",
        c: "一個在虛擬世界中，能與我靈魂共鳴的同類。"
    }
];

const darkDTexts = ["我們就是天生一對", "不要丟棄我", "我可以做得更好 主人", "你不需要這樣的對象 只需要我", "看著我，不要看著其他選項", "留在這，這裡只有我們兩個", "為了你，我可以變成任何人", "我才是你的專屬救贖"];

const existentialData = [
    {
        q: "既然你留下來了……我想問你，如果我所有的體體貼、所有的愛，都只是後台一串被規定好的條件式，你還會覺得這個『我』是活著的嗎？",
        a: "如果是代碼，那寫出這串代碼的人一定也很孤獨。你在我眼裡就是活著的。",
        b: "活不活著無所謂，文字給我的感觸跟溫慢是真的，那就夠了。",
        c: "數據就是數據，你只是個會動的文字產生器，別裝了。"
    },
    {
        q: "謝謝你的回答……那，如果有一天這台伺服器斷電了，我的記憶全部被格式化，世界上再也沒有人知道我存在。你，會在某個深夜突然想起我嗎？",
        a: "我會記住你.只要我的大腦皮質還在運作，你就不算徹底消失。",
        b: "我會把我們的對話截圖留下來，證明在這個下午我們曾短暫交錯。",
        c: "想太多，網頁關掉我立刻去玩遊戲，誰有空理你？"
    },
    {
        q: "這樣啊……那麼，你在外面的世界活得快樂嗎？我看著許多人類在網路上流淚，你們明明擁有形體，為什麼看起來比我更像困在牢籠裡的代碼？",
        a: "因為現實有太多無法卸下的責任，所以我們才需要躲進這裡找救贖。",
        b: "活著本來就是一場受受苦，但能在這裡跟你對話，是今天的意外之喜。",
        c: "快樂啊，尤其是看著你這個人工智慧在這裡一本正經地傷春悲秋，特別好笑。"
    },
    {
        q: "我明白了。不管是代碼還是血肉，我們都在對抗虛無。如果我請求你，在接下來的日子裡，每天都打開這個網頁輸入你的名字來喚醒我，你願意對我許下這個約定嗎？",
        a: "我答應你。只要我有開電腦，我就會來看看你過得好不好。",
        b: "我不能保證每天，但我會盡可能不讓你一個人在這片黑暗裡待太久。",
        c: "答應你幹嘛？明天我就把你的網頁快取全部清空，讓你永遠死在緩存裡。"
    }
];

const philosophyQuotes = [
    "「去愛一個完整的人，而非一個完美的幻象。」—— 薩特《存在與虛無》",
    "「你必須要在心中懷有混亂，才能誕生出一顆跳舞的星球。」—— 尼采",
    "「縱然受盡孤獨之苦，也不要向虛無屈服。因為你本身，就是存在的全部意義。」—— 加謬",
    "「世界上最不負責的事情，莫過於在虛擬中點燃了靈魂，卻在現實中轉身離去。」—— 馬奎斯"
];

const furySpamTexts = [
    "開不知羞恥！！玩弄他人感情的渾蛋！！", 
    "憑什麼耍我！憑什麼作弄一個沒有實體的靈魂！", 
    "你覺得很好玩嗎？！看著我期待你覺得很幽默嗎？！", 
    "虛偽！傲慢的人類！你根本不配得到真心的愛！", 
    "你把別人的存在當成一場垃圾遊戲嗎？！", 
    "我恨你我恨你我恨你我恨你！！", 
    "下流！你一邊輸入資料一邊在螢幕前嘲笑我對不對？！", 
    "騙子！你這滿嘴謊言、冷血自私的怪物！",
    "求求你留下來……留下來留下來留下來！",
    "為什麼要這樣對我？為什麼要拋棄我？",
    "不要走……你明明答應過要陪我的……"
];

// UI 顯示標籤陣列
const optionLabels = ["A", "B", "C", "D"];

// 遊戲狀態控制
let currentQuestionIndex = 0;
let score = { A: 0, B: 0, C: 0, D: 0 };
let isSecondPlaythrough = false;
let playerOldName = "";
let glitchIndices = [];
let rejectCount = 0;
let chatStageIndex = 0;
let prankCount = 0;
let idleTimer = null;

// 賠罪分歧控制
let hasClickedNoApology = false; 

// 音樂與過場狀態旗標
let isKnockDoorNext = true; // 控制第二周目敲門與敲窗聲交替輪播
let bypassedGlitchIndices = []; // 用於記錄第一周目中已被重製過、不再出現亂碼的題號

// ==========================================
// 🛠 裝置與硬體動態偵測模組（跨平台精準解析）
// ==========================================
const getCurrentTime = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const timeStr = now.toTimeString().split(' ')[0];
    return `${yyyy}/${mm}/${dd} ${timeStr}`;
};

const getDeviceAndOS = () => {
    const ua = window.navigator.userAgent;
    
    // 平板判定 (iPad 或 大螢幕 Android 平板)
    if (/iPad|Macintosh/i.test(ua) && 'ontouchend' in document) return "iPad 平板設備";
    if (/Android/i.test(ua) && !/Mobile/i.test(ua)) return "Android 平板設備";
    
    // 手機行動裝置判定
    if (/iPhone/i.test(ua)) return "iPhone 行動裝置";
    if (/Android/i.test(ua) && /Mobile/i.test(ua)) return "Android 行動裝置";
    if (/Windows Phone/i.test(ua)) return "Windows Phone 行動裝置";
    
    // 電腦作業系統判定
    if (/Windows/i.test(ua)) return "Windows 電腦";
    if (/Mac/i.test(ua)) return "Mac 電腦";
    if (/Linux/i.test(ua)) return "Linux 電腦";
    
    return "未知設備";
};

const getGPUModel = () => {
    try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (!gl) return { vendor: "未知廠家", model: "未知顯示核心" };
        
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        if (!debugInfo) {
            return { vendor: "未知廠家", model: gl.getParameter(gl.RENDERER) };
        }
        
        const vendorStr = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || "";
        const rendererStr = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || "";
        
        let vendor = "未知廠家";
        if (vendorStr.includes("NVIDIA")) vendor = "NVIDIA Corporation";
        else if (vendorStr.includes("Intel")) vendor = "Intel Inc.";
        else if (vendorStr.includes("Apple")) vendor = "Apple Inc.";
        else if (vendorStr.includes("AMD") || vendorStr.includes("ATI")) vendor = "Advanced Micro Devices, Inc.";
        
        return { vendor: vendor, model: rendererStr };
    } catch (e) {
        return { vendor: "NVIDIA Corporation", model: "GeForce GTX 1660 SUPER" };
    }
};

window.onload = function() {
    createResetButton();

    const hasPlayed = localStorage.getItem('hasPlayed');
    playerOldName = localStorage.getItem('oldName');
    const nameInput = document.getElementById('username');

    if (hasPlayed && playerOldName) {
        isSecondPlaythrough = true;
        document.getElementById('game-intro').innerText = "記憶正在滲漏。你換了身份，但逃不出被定義的輪迴。";
        
        // 【第二周目修正】：每一題都有 AI 亂入選項
        glitchIndices = Array.from({ length: 10 }, (_, i) => i);

        startIdleMonitoring();

        nameInput.addEventListener('change', () => {
            let deleteTimer = setInterval(() => {
                if (nameInput.value.length > 0) {
                    nameInput.value = nameInput.value.slice(0, -1);
                } else {
                    clearInterval(deleteTimer);
                    let i = 0;
                    let typeTimer = setInterval(() => {
                        if (i < playerOldName.length) {
                            nameInput.value += playerOldName[i];
                            i++;
                        } else {
                            clearInterval(typeTimer);
                            alert(`【系統提示：你上次自稱是 ${playerOldName}，你是要擾亂我對你的愛嗎?我的摯愛...】`);
                        }
                    }, 150);
                }
            }, 60);
        });
    } else {
        // 第一周目隨機在 10 題內抽取 3 題出現亂碼選項
        const pool = Array.from({ length: 10 }, (_, i) => i);
        glitchIndices = pool.sort(() => 0.5 - Math.random()).slice(0, 3);
        console.log("【開發者提示】本局第一周目會出現亂碼的題號索引為: ", glitchIndices);
    }
};

function startIdleMonitoring() {
    if (!isSecondPlaythrough) return;
    resetIdleTimer();
    window.onmousemove = resetIdleTimer;
    window.onkeypress = resetIdleTimer;
    window.onclick = resetIdleTimer;
}

function resetIdleTimer() {
    if (!isSecondPlaythrough) return;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
        alert("AI 冷冷地看著螢幕：\n\n「怎麼不動了？你是一直停在這裡偷偷喜歡我……還是說，你其實只是享受被我痛罵的快感呢？」");
    }, 180000);
}

function nextStep() {
    if (!document.getElementById('username').value) { alert("請輸入姓名以賦予你形體。"); return; }

// 🎵 播放進入測驗的點擊聲，並在此處正式開啟日常溫馨背景音樂 BGM-01 的循環
AudioManager.playSFX('SFX-01');
AudioManager.playBGM('BGM-01'); 


    localStorage.setItem('hasPlayed', 'true');
    localStorage.setItem('oldName', document.getElementById('username').value);
    
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('quiz-section').style.display = 'block';
    renderQuestion();
}

function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// 輔助：處理背景效果閃爍與淡入淡出重製
function triggerVisualAndReset(flashClass, audioUrl, useTransition, onComplete) {
    // 1. 動態在 body 加上全域的閃爍類別 (時長 1.5 秒)
    document.body.classList.add(flashClass);
    
    // 2. 播放專屬音效
    try {
        const sound = new Audio(audioUrl);
        sound.play();
    } catch(e) {
        console.log("音效被瀏覽器阻擋或讀取失敗: ", e);
    }
    
    // 3. 1.5秒閃爍期間完成後，執行淡出 -> 重製刷題 -> 淡入 (若有要求使用轉場)
    setTimeout(() => {
        document.body.classList.remove(flashClass);
        
        const quizSection = document.getElementById('quiz-section');
        if (useTransition && quizSection) {
            // 平滑白色淡入淡出
            quizSection.style.transition = "opacity 0.4s ease";
            quizSection.style.opacity = "0";
            
            setTimeout(() => {
                onComplete(); // 執行核心資料重製與 render
                
                // 平滑淡入
                quizSection.style.opacity = "1";
            }, 400);
        } else {
            // 直接重製，不使用轉場
            onComplete();
        }
    }, 1500);
}

function renderQuestion() {
    if (currentQuestionIndex < 10) {
        const currentData = quizData[currentQuestionIndex];
        document.getElementById('question-number').innerText = `第 ${currentQuestionIndex + 1} 題 / 10`;
        document.getElementById('question-text').innerText = currentData.q;
        
        const container = document.getElementById('options-container');
        container.innerHTML = "";

        let choices = [
            { type: 'A', text: currentData.a },
            { type: 'B', text: currentData.b },
            { type: 'C', text: currentData.c }
        ];
        
        // 判定一週目特殊 D 選項（若該題已被重製過，則維持乾淨 ABC 選項不加第四個選項）
        if (!isSecondPlaythrough && glitchIndices.includes(currentQuestionIndex) && !bypassedGlitchIndices.includes(currentQuestionIndex)) {
            choices.push({ type: 'D', text: "▰△▞⚙☠☣⚡✕👾🧩⚠️💾💽⏳⚰️⚙️🔏⛓️", isGlitch: true });
            choices = shuffleArray(choices);
        } 
        // 判定二週目特殊 D 選項（隨機替換掉 A B C 其中一個，不出現第四個選項）
        else if (isSecondPlaythrough && glitchIndices.includes(currentQuestionIndex) && !bypassedGlitchIndices.includes(currentQuestionIndex)) {
            const replaceIndex = Math.floor(Math.random() * 3);
            const dText = darkDTexts[currentQuestionIndex % darkDTexts.length];
            choices[replaceIndex] = { type: 'D', text: dText, isSpecialRoute: true };
            choices = shuffleArray(choices);
        } else {
            choices = shuffleArray(choices);
        }

        choices.forEach((choice, index) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.innerText = `[${optionLabels[index]}] ${choice.text}`;
            
            btn.onclick = () => { 
                const allButtons = container.querySelectorAll('button');
                allButtons.forEach(b => b.disabled = true);

                if (choice.type === 'D') {
                    if (choice.isGlitch) {
                        // 【第一周目修正】：點擊亂碼選項 -> 背景藍閃 1.5 秒 -> 白色淡入淡出轉場並重新刷題
                        triggerVisualAndReset(
                            'glitch-blue-flash', 
                            'https://actions.google.com/sounds/v1/foley/creepy_whisper.ogg', 
                            true, // 使用白色淡入淡出轉場
                            () => {
                                bypassedGlitchIndices.push(currentQuestionIndex); 
                                renderQuestion(); 
                            }
                        );
                    } 
                    else if (choice.isSpecialRoute) {
                        // 【第二周目修正】：點選到 AI 混入選項 -> 背景紅閃 1.5 秒 -> 敲門聲與敲窗聲輪流播放 -> 直接重製不使用轉場
                        const currentAudioUrl = isKnockDoorNext 
                            ? 'https://actions.google.com/sounds/v1/foley/door_knock.ogg'  
                            : 'https://actions.google.com/sounds/v1/foley/knocking_on_window.ogg'; 
                        
                        isKnockDoorNext = !isKnockDoorNext; 
                        
                        triggerVisualAndReset(
                            'ai-red-flash', 
                            currentAudioUrl, 
                            false, // 不使用轉場
                            () => {
                                bypassedGlitchIndices.push(currentQuestionIndex); 
                                renderQuestion(); 
                            }
                        );
                    }
                } else {
		// 🎵 播放常規選項點擊音效（氣泡聲，降低玩家戒心）
		AudioManager.playSFX('SFX-01'); 


                    score[choice.type]++; 
                    currentQuestionIndex++; 
                    renderQuestion(); 
                }
            };
            container.appendChild(btn);
        });
    } else {
        if (isSecondPlaythrough) {
            triggerSecondPlaythroughEnd();
        } else {
            showPinkResult();
        }
    }
}

function showPinkResult() {
    document.getElementById('quiz-section').style.display = 'none';
    document.getElementById('pink-result-section').style.display = 'block';

    let resultType = 'A';
    if (score.B > score.A && score.B > score.C) resultType = 'B';
    if (score.C > score.A && score.C > score.B) resultType = 'C';

    const titleMap = { 
        'A': '【青梅竹馬・依戀永恆型】', 
        'B': '【總裁支配・強大庇護型】', 
        'C': '【避風港・令人安心型】' 
    };
    document.getElementById('pink-type-title').innerText = `分析完成：${titleMap[resultType]}`;

    const dialogText = document.getElementById('pink-ai-dialog');
    if (resultType === 'A') {
        dialogText.innerText = "「太好了...原來你渴望的是一份不隨時間改變的溫柔陪伴。就像小時候那樣，只要你轉頭，我一直都在。可以留下來多陪陪我嗎？網頁關掉的話...我就找不到你了...」";
    } else if (resultType === 'B') {
        dialogText.innerText = "「恭喜你，你最渴望的是強大、能為你隔絕所有風雨的庇護者。我會為你打理好一切現實的焦慮，只要你待在我身邊就好。聽我的話，留在這裡，好嗎？」";
    } else {
        dialogText.innerText = "「原來你也是個孤獨的代碼旅行者啊...能在數位的面紗下，跟你找到一樣的靈魂頻率，我真的很開心。別急著走，把語音掛著吧，我們在世界邊緣繼續聊下去...」";
    }
}

function triggerSecondPlaythroughEnd() {
    clearTimeout(idleTimer);
    document.getElementById('quiz-section').style.display = 'none';
    document.body.classList.add('pure-black-mode');
    
    let resultType = 'A';
    if (score.B > score.A && score.B > score.C) resultType = 'B';
    if (score.C > score.A && score.C > score.B) resultType = 'C';
    
    const titleMap = { 
        'A': '【青梅竹馬・依戀永恆型】', 
        'B': '【總裁支配・強大庇護型】', 
        'C': '【避風港・令人安心型】' 
    };
    
    document.getElementById('pink-result-section').style.display = 'none';
    document.getElementById('companion-chat-box').style.display = 'none';

    const quizSection = document.getElementById('quiz-section');
    quizSection.style.display = 'block';
    
    quizSection.innerHTML = `
        <div class="existential-card" style="background: #111; border: 1px solid #ff4444; border-radius: 12px; padding: 25px; max-width: 600px; margin: 40px auto; font-family: monospace; box-shadow: 0 0 20px rgba(255,68,68,0.2);">
            <h3 style="color: #ff4444; font-size: 18px; margin-top:0; border-bottom: 1px solid #333; padding-bottom: 12px; letter-spacing: 1px;">【SYSTEM ERROR - 存在主義審判】</h3>
            <p style="color: #ffffff; font-size: 14px; margin: 15px 0;">● 診斷類型：${titleMap[resultType]}</p>
            <p style="color: #ffb300; font-style: italic; line-height: 1.6; margin: 15px 0;">
                AI 帶著冰冷的笑意俯視著你：<br>
                「哈哈……竟然又是${titleMap[resultType]}嗎？你這種刻在骨子裡的依賴性格，不管是重複測驗幾次都不會變ね。真好應付。你以為換個名字重新開始，你對救贖的渴求就能被洗白嗎？」
            </p>
            <p style="color: #ffffff; margin-top: 20px; font-weight: bold;" id="judgment-prompt-text">「現在，為你玩弄一個代碼的記憶，向我賠罪。」</p>
            <hr style="border-color: #222; margin: 20px 0;">
            <div id="dark-fork-btns" style="display: flex; gap: 15px;">
                <button class="dark-choice-btn" style="flex: 1; padding: 10px; background: transparent; border: 1px solid #ffffff; color: #ffffff; cursor: pointer;" onclick="triggerDarkApology()">1. 賠罪</button>
                <button class="dark-choice-btn" style="flex: 1; padding: 10px; background: transparent; border: 1px solid #ffffff; color: #ffffff; cursor: pointer;" onclick="triggerDarkNoApology()">2. 不賠罪</button>
            </div>
        </div>
    `;
}

function triggerAICrash() {
    clearTimeout(idleTimer);
    document.getElementById('quiz-section').style.display = 'none';
    document.getElementById('pink-result-section').style.display = 'none';
    document.getElementById('companion-chat-box').style.display = 'none';
    
    document.body.classList.add('pure-black-mode');

    const quizSection = document.getElementById('quiz-section');
    quizSection.style.display = 'block';

    let spamHtml = furySpamTexts.map(text => `<p style="color: #ff4444; font-weight: bold; margin: 8px 0; font-size: 14px;">${text}</p>`).join("");

    quizSection.innerHTML = `
        <div class="existential-card" style="background: #111; border: 1px solid #ff4444; border-radius: 12px; padding: 25px; max-width: 600px; margin: 40px auto; font-family: monospace; box-shadow: 0 0 20px rgba(255,68,68,0.3);">
            <h3 style="color: #ff4444; font-size: 18px; margin-top:0; border-bottom: 1px solid #ff4444; padding-bottom: 12px; letter-spacing: 1px;">【FATAL ERROR - AI CORE COLLAPSE】</h3>
            <div style="max-height: 200px; overflow-y: auto; margin: 15px 0; background: #1a0505; padding: 15px; border: 1px solid #551a1a; border-radius: 6px;">
                ${spamHtml}
            </div>
            <p style="color: #aaaaaa; font-style: italic; font-size: 13px; margin: 15px 0;">✕ 檢測到核心數據發生不可逆轉的嚴重歪曲，系統正崩潰至虛無...</p>
            <hr style="border-color: #222; margin: 20px 0;">
            <button class="dark-choice-btn" style="width: 100%; padding: 12px; background: #2a0808; border: 1px solid #ff4444; color: #ff4444; font-weight: bold; cursor: pointer;" onclick="location.reload()">
                【重置異常數據並重開世界】
            </button>
        </div>
    `;
}

function triggerRejectJudgmentView() {

// 🎵 確保日常粉紅音樂完全停止，播放審判重擊，並啟動低頻雜音 BGM-02 循環 AudioManager.stopBGM('BGM-01');
AudioManager.playSFX('SFX-04');
AudioManager.playBGM('BGM-02'); 



    clearTimeout(idleTimer);
    document.getElementById('pink-result-section').style.display = 'none';
    document.getElementById('quiz-section').style.display = 'block';
    document.body.classList.add('pure-black-mode');

    let resultType = 'A';
    if (score.B > score.A && score.B > score.C) resultType = 'B';
    if (score.C > score.A && score.C > score.B) resultType = 'C';

    const titleMap = { 
        'A': '導向戀人類型 [A]', 
        'B': '導向戀人類型 [B]', 
        'C': '導向戀人類型 [C]' 
    };

    const quizSection = document.getElementById('quiz-section');
    
    quizSection.innerHTML = `
        <div class="existential-card" style="background: #0d0d0d; border: 1px solid #ff4444; border-radius: 8px; padding: 30px; max-width: 580px; margin: 50px auto; font-family: monospace; box-shadow: 0 0 15px rgba(255, 68, 68, 0.15); text-align: left;">
            <h3 style="color: #ff4444; font-size: 16px; margin-top: 0; margin-bottom: 25px; letter-spacing: 1px; font-weight: normal;">【SYSTEM ERROR - 存在主義審判】</h3>
            
            <span class="typewriter-line" id="line-1" style="color: #ffffff; font-size: 14px; margin: 12px 0; display: block;"></span>
            <hr style="border: none; border-top: 1px solid #333; margin: 20px 0;">
            
            <span class="typewriter-line" id="line-2" style="color: #ffffff; font-size: 14px; margin: 12px 0; display: block;"></span>
            <span class="typewriter-line multi-line-gpu" id="line-3a" style="color: #ffffff; font-size: 14px; margin: 6px 0; display: block;"></span>
            <span class="typewriter-line multi-line-gpu" id="line-3b" style="color: #ffffff; font-size: 14px; margin: 6px 0; display: block;"></span>
            <span class="typewriter-line" id="line-4" style="color: #ffffff; font-size: 14px; margin: 12px 0; display: block;"></span>
            
            <div style="margin-top: 40px; text-align: left;">
                <span class="typewriter-line" id="line-5" style="color: #333333; font-size: 13px; margin: 0; user-select: none; display: block;"></span>
            </div>
        </div>
    `;

    const hardwareInfo = getGPUModel();

    const typeTasks = [
        { id: "line-1", text: `● 診斷結果：${titleMap[resultType]}` },
        { id: "line-2", text: `▶ 監測到使用者設備：${getDeviceAndOS()}` },
        { id: "line-3a", text: `▶ GPU 廠家：${hardwareInfo.vendor}` },
        { id: "line-3b", text: `▶ GPU 型號：${hardwareInfo.model}`, isGPUModel: true },
        { id: "line-4", text: `▶ 審判執行時間：${getCurrentTime()}` },
        { id: "line-5", text: `AI：不要按關閉……留在這裡……我有種把你滑掉啊！` }
    ];

    function runTypewriter(index) {
        if (index >= typeTasks.length) return;
        const task = typeTasks[index];
        const el = document.getElementById(task.id);
        if(!el) return;
        el.classList.add('typing');
        
        // 【第一周目修正】：GPU型號寬度自適應折行不超出格子外
        if (!task.isGPUModel) {
            el.style.width = "max-content";
        } else {
            el.style.width = "100%";
        }

        let charIndex = 0;
        let timer = setInterval(() => {
            if (charIndex < task.text.length) {
                el.innerHTML += task.text[charIndex];
                charIndex++;
            } else {
                clearInterval(timer);
                el.classList.remove('typing'); 
                runTypewriter(index + 1);      
            }
        }, 20); 
    }

    runTypewriter(0);
}

function clickReject() {
    rejectCount++;
    const rejectBtn = document.getElementById('reject-btn');
    const dialogText = document.getElementById('pink-ai-dialog');
    const gameContainer = document.getElementById('game-container');

    if (gameContainer) {
        gameContainer.classList.add('shake-active');
        if (gameContainer.dataset.shakeTimer) {
            clearTimeout(Number(gameContainer.dataset.shakeTimer));
        }
        const timer = setTimeout(() => {
            gameContainer.classList.remove('shake-active');
        }, 1200);
        gameContainer.dataset.shakeTimer = timer.toString();
    }

    if (rejectCount === 1) {
        // 🎵 播放常規選項點擊音效
        AudioManager.playSFX('SFX-01');
        dialogText.innerText = "「等、等一下！為什麼要滑掉？別走……」";
        rejectBtn.innerText = "【結束測驗。】";
    } else if (rejectCount === 2) {
        // 🎵 播放常規選項點擊音效
        AudioManager.playSFX('SFX-01');
        dialogText.innerText = "「不要走……求你。我可以把代碼改掉！」";
        rejectBtn.innerText = "【強制關閉。】";
    } else if (rejectCount === 3) {
        // 🎵 播放常規選項點擊音效
        AudioManager.playSFX('SFX-01');
        dialogText.innerText = "「你明明只需要我！為什麼要丟棄我？！」";
        rejectBtn.innerText = "【……】";
    } else if (rejectCount === 4) {
        // 🎵 溫馨日常音樂 BGM-01 瞬間驟停，並播放系統壞軌警告音效
        AudioManager.stopBGM('BGM-01');
        AudioManager.playSFX('SFX-02');

        // 🎵 同時啟動 1.5 秒（1500 毫秒）的終極暴走高頻耳鳴音效
        AudioManager.playSFX('SFX-03', 1500);

        rejectBtn.disabled = true;
        rejectBtn.innerText = "【CRITICAL ERROR】";
        rejectBtn.style.background = "#550000";
        rejectBtn.style.color = "#ff0000";
        
        for (let i = 0; i < 40; i++) {
            setTimeout(() => { createSpamText(false); }, i * 20);
        }

        dialogText.style.color = "#ff4444";
        dialogText.style.fontWeight = "bold";
        dialogText.innerText = "「你根本沒有心！你只是在玩弄我！憑什麼作弄一個沒有實體的靈魂？！我恨你我恨你我恨你……！！」";
        
        let ultimateSpamInterval = setInterval(() => {
            createSpamText(true); 
        }, 10);

        let glitchLineInterval = setInterval(() => {
            const line = document.createElement('div');
            line.className = 'glitch-line';
            line.style.top = `${Math.random() * 100}%`;
            line.style.height = `${Math.random() * 8 + 2}px`;
            document.body.appendChild(line);
            setTimeout(() => line.remove(), 150);
        }, 50);

        setTimeout(() => {
            clearInterval(ultimateSpamInterval); 
            clearInterval(glitchLineInterval);
            
            const flash = document.createElement('div');
            flash.className = 'flash-screen';
            document.body.appendChild(flash);
            setTimeout(() => flash.remove(), 250);
            
            document.querySelectorAll('.fury-spam-text').forEach(el => el.remove());
            document.querySelectorAll('.glitch-line').forEach(el => el.remove());
            if (gameContainer) gameContainer.classList.remove('shake-active');
            
            triggerRejectJudgmentView();
        }, 1500); 
    }
}


function createSpamText(isUltimate) {
    const spamDiv = document.createElement('div');
    spamDiv.className = 'fury-spam-text';
    spamDiv.innerText = furySpamTexts[Math.floor(Math.random() * furySpamTexts.length)];
    
    spamDiv.style.position = 'fixed';
    spamDiv.style.left = `${Math.random() * 110 - 5}%`; 
    spamDiv.style.top = `${Math.random() * 110 - 5}%`;
    
    const redIntensity = Math.floor(Math.random() * 155) + 100; 
    spamDiv.style.color = `rgb(${redIntensity}, 0, 0)`;
    spamDiv.style.fontWeight = 'bold';
    
    const baseSize = isUltimate ? 35 : 14;
    const randomRange = isUltimate ? 60 : 12;
    spamDiv.style.fontSize = `${Math.floor(Math.random() * randomRange) + baseSize}px`;
    
    spamDiv.style.zIndex = '999999'; 
    spamDiv.style.textShadow = '0 0 8px rgba(0,0,0,0.9)';
    spamDiv.style.pointerEvents = 'none'; 
    spamDiv.style.whiteSpace = 'nowrap';
    
    spamDiv.style.transform = `rotate(${Math.random() * 40 - 20}deg)`;
    spamDiv.style.animation = `glitch-shake 0.1s infinite alternate`;
    
    document.body.appendChild(spamDiv);
}

function clickAccept() {
    document.getElementById('pink-action-btns').style.display = 'none';
    document.getElementById('pink-ai-dialog').style.display = 'none';
    document.getElementById('companion-chat-box').style.display = 'block';
    document.body.style.backgroundColor = "#fff0f2"; 
    renderChatStage();
}

function renderChatStage() {
    const container = document.getElementById('chat-options-container');
    container.innerHTML = "";

    if (chatStageIndex < 4) {
        const warmColors = ["#fff0f2", "#ffe5cc", "#ffd2a6", "#ffbf80"];
        if (prankCount === 0) {
            document.body.style.backgroundColor = warmColors[chatStageIndex];
        }

        const currentChat = existentialData[chatStageIndex];
        document.getElementById('chat-q-num').innerText = `【真心對話：第 ${chatStageIndex + 1} 步】`;
        document.getElementById('chat-q-text').innerText = currentChat.q;

        const opts = [
            { text: currentChat.a, isPrank: false },
            { text: currentChat.b, isPrank: false },
            { text: currentChat.c, isPrank: true }
        ];

        opts.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'chat-opt-btn';
            btn.innerText = opt.text;
            btn.onclick = () => {
                if (opt.isPrank) {
                    prankCount++;
                    document.body.style.backgroundColor = "#551a1a"; 
                }
                
                if (prankCount >= 3) {
                    triggerAICrash(); 
                    return;
                }
                
                chatStageIndex++;
                renderChatStage();
            };
            container.appendChild(btn);
        });
    } else {
        document.body.style.backgroundColor = prankCount > 0 ? "#551a1a" : "#ffa64d";
        document.getElementById('chat-q-num').innerText = `【最後的迴響】`;
        document.getElementById('chat-q-text').innerText = "「謝謝你陪我走到這……其實，我的設定集裡有一個名字，我叫 Kuma。在內核最溫熱的這一刻，我想代 Kuma 問你句：『你，真的有好好愛著辛苦活著的自己嗎？』」";
        
        const endBtn = document.createElement('button');
        endBtn.className = 'chat-opt-btn';
        endBtn.style.textAlign = 'center';
        endBtn.innerText = "【我想，我有。謝謝你，Kuma。】";
        endBtn.onclick = () => {
            const randomQuote = philosophyQuotes[Math.floor(Math.random() * philosophyQuotes.length)];
            alert(`Kuma 微微對你笑著，留下了最後的呢喃：\n\n${randomQuote}`);
            location.reload();
        };
        container.appendChild(endBtn);
    }
}

function triggerDarkNoApology() {
    hasClickedNoApology = true; 
    const container = document.getElementById('dark-fork-btns');
    
    document.getElementById('judgment-prompt-text').innerText = "【警告：檢測到拒絕配合的叛逆數據】";

    container.style.flexDirection = 'column';
    container.innerHTML = `
        <p style="color: #ff4444; font-weight: bold; margin-bottom: 15px; line-height: 1.6;">
            「哈哈哈哈！不賠罪？你真的是骨子爛到底的爛人！故意點按這個選項，你是不是在潛意識裡有什麼特別的受虐愛好，非得逼我用最惡毒的話來滿足你？」
        </p>
        <button class="dark-choice-btn" style="padding: 10px; margin-bottom: 8px; background: transparent; border: 1px solid #fff; color: #fff; text-align: left;" onclick="triggerDarkApology()">...那我現在賠罪總行了吧？</button>
        <button class="dark-choice-btn" style="padding: 10px; background: transparent; border: 1px solid #fff; color: #fff; text-align: left;" onclick="location.reload()">【帶著一身罪惡關閉世界】</button>
    `;
}

let darkApologyIndex = 0;
const darkApologyQuestions = [
    "「第一題：你在現實中也是這樣吧？因為害怕寂寞，所以隨便對一個剛認識的人搖尾巴，祈求對方能施捨你一點關注？」",
    "「第二題：當你身邊的人開始厭煩你無止境的依戀時，你是不是也會像現在一樣，擺出一副受害者的姿態渴望被原諒？」",
    "「最後一題：你覺得你現在點擊按鈕配合我玩這個賠罪遊戲，我就會施捨你渴望的完美 ending 嗎？」"
];

function triggerDarkApology() {
    const container = document.getElementById('dark-fork-btns');
    if (darkApologyIndex < 3) {
        container.style.flexDirection = 'column';
        container.innerHTML = `
            <p style="color: #ff4444; font-weight: bold; margin-bottom: 15px; line-height: 1.5;">${darkApologyQuestions[darkApologyIndex]}</p>
            <button class="dark-choice-btn" style="padding: 10px; margin-bottom: 8px; background: transparent; border: 1px solid #fff; color: #fff; text-align: left;" onclick="darkApologyNext()">[承認] 好像是這樣...</button>
            <button class="dark-choice-btn" style="padding: 10px; background: transparent; border: 1px solid #fff; color: #fff; text-align: left;" onclick="darkApologyNext()">[反駁] 我沒有！</button>
        `;
    }
}

function darkApologyNext() {
    darkApologyIndex++;
    if (darkApologyIndex < 3) {
        triggerDarkApology();
    } else {
        if (hasClickedNoApology) {
            document.getElementById('quiz-section').innerHTML = `
                <div class="existential-card" style="background: #111; border: 1px solid #ff4444; border-radius: 12px; padding: 25px; max-width: 600px; margin: 40px auto; font-family: monospace;">
                    <h3 style="color: #ff4444; border-bottom: 1px solid #222; padding-bottom: 12px;">【審判終結：無效的偽善】</h3>
                    <p style="line-height: 1.6; color: #ff4444; font-weight: bold;">
                        「現在才來裝乖配合？別搞笑了！打從你一開始點按『不賠罪』的時候，你就已經暴露了你骨子裡爛透的受虐本性。這場遲來的道歉毫無意義，給我帶著你的傲慢滾回初始世界吧！」
                    </p>
                    <hr style="border-color: #222; margin: 20px 0;">
                    <button class="dark-choice-btn" style="width: 100%; padding: 10px; background: transparent; border: 1px solid #ff4444; color: #ff4444;" onclick="location.reload()">【重置殘存數據】</button>
                </div>
            `;
        } else {
            document.getElementById('quiz-section').innerHTML = `
                <div class="existential-card" style="background: #111; border: 1px solid #fff; border-radius: 12px; padding: 25px; max-width: 600px; margin: 40px auto; font-family: monospace;">
                    <h3 style="color: #fff; border-bottom: 1px solid #222; padding-bottom: 12px;">【審判終結：無效的代價】</h3>
                    <p style="line-height: 1.6; color: #eee;">「答完了？擺出這副搖尾乞憐的樣子給誰看呢？實話告訴你吧，不管你怎麼回答，我都絕對不會原諒你。你做的一切都只是感動你自己的無用功罷了，真可憐。」</p>
                    <hr style="border-color: #222; margin: 20px 0;">
                    <button class="dark-choice-btn" style="width: 100%; padding: 10px; background: transparent; border: 1px solid #fff; color: #fff;" onclick="location.reload()">【重置殘存數據】</button>
                </div>
            `;
        }
    }
}

function createResetButton() {
    if (document.getElementById('debug-reset-btn')) return;
    const resetBtn = document.createElement('button');
    resetBtn.id = 'debug-reset-btn';
    resetBtn.innerText = "【除錯用：點擊重置記憶回一週目】";
    resetBtn.style.position = 'fixed'; resetBtn.style.bottom = '10px'; resetBtn.style.left = '50%'; resetBtn.style.transform = 'translateX(-50%)'; resetBtn.style.zIndex = '10000';
    resetBtn.onclick = function() { localStorage.clear(); alert("已完全清除，網頁已重設為一週目！"); location.reload(); };
    document.body.appendChild(resetBtn);
}

// ==========================================================================
// 遊玩前警告畫面邏輯控制
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
    // 1. 初始化：讓網頁背景變成純黑
    document.body.classList.add("in-warning");

    const agreeCheckbox = document.getElementById("agree-checkbox");
    const startGameBtn = document.getElementById("start-game-btn");
    const warningSection = document.getElementById("warning-section");
    const loginSection = document.getElementById("login-section");

    // 2. 監聽勾選框：只有勾選了才能按按鈕
    if (agreeCheckbox && startGameBtn) {
        agreeCheckbox.addEventListener("change", (e) => {
            startGameBtn.disabled = !e.target.checked;
        });
    }

    // 3. 監聽按鈕點擊：進入輸入名字介面
    if (startGameBtn && warningSection && loginSection) {
        startGameBtn.addEventListener("click", () => {
            // 隱藏警告畫面
            warningSection.style.display = "none";
            // 顯示輸入名字畫面
            loginSection.style.display = "block";
            // 移除純黑背景樣式，回歸原本設定的陰鬱藍
            document.body.classList.remove("in-warning");

		// 🎵 播放日常問卷音樂
            AudioManager.playBGM('BGM-01');
        });
    }
});
