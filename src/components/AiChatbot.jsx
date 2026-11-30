import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Bot, Globe } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'EN' },
  { code: 'hinglish', label: 'Hinglish', native: 'Hinglish' },
  { code: 'punjabi-roman', label: 'Punjabi', native: 'Punjabi' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'pa', label: 'Punjabi (Gurmukhi)', native: 'ਪੰਜਾਬੀ' },
  { code: 'ur', label: 'Urdu', native: 'اردو' },
  { code: 'es', label: 'Spanish', native: 'ES' },
  { code: 'fr', label: 'French', native: 'FR' },
  { code: 'ar', label: 'Arabic', native: 'العربية' },
  { code: 'de', label: 'German', native: 'DE' },
  { code: 'pt', label: 'Portuguese', native: 'PT' },
  { code: 'ja', label: 'Japanese', native: '日本語' },
  { code: 'zh-CN', label: 'Chinese', native: '中文' },
  { code: 'ko', label: 'Korean', native: '한국어' },
];

const WELCOME_BY_LANG = {
  en: "Hey! I'm Deav, David Banga's AI studio assistant. Thank you so much for visiting—every frame here is crafted with heart and precision. Talk to me freely in any language!",
  hinglish: 'Hey! Main Deav hoon, David Banga ka AI studio assistant. Yahan aane ke liye dil se shukriya—aap mujhse Hinglish, Punjabi, Hindi ya kisi bhi language mein baat kar sakte ho!',
  'punjabi-roman': 'Sat Sri Akal! Main Deav haan, David Banga da AI studio assistant. Tusi mere naal Punjabi, Hinglish ya kise vi language vich khul ke gal kar sakde ho!',
  hi: 'नमस्ते और दिल से स्वागत है! मैं Deav हूँ, David Banga का AI स्टूडियो असिस्टेंट। यहाँ आने के लिए धन्यवाद—मुझसे किसी भी भाषा में खुलकर बात करें!',
  pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ Deav ਹਾਂ, David Banga ਦਾ AI ਸਟੂਡੀਓ ਅਸਿਸਟੈਂਟ। ਇੱਥੇ ਆਉਣ ਲਈ ਦਿਲੋਂ ਧੰਨਵਾਦ—ਤੁਸੀਂ ਕਿਸੇ ਵੀ ਭਾਸ਼ਾ ਵਿੱਚ ਗੱਲ ਕਰ ਸਕਦੇ ਹੋ!',
  ur: 'السلام علیکم! میں Deav ہوں، David Banga کا AI اسٹوڈیو اسسٹنٹ۔ آپ مجھ سے کسی بھی زبان میں بات کر سکتے ہیں!',
  es: '¡Hola y bienvenido! Soy Deav, el asistente de estudio de David Banga. ¡Háblame libremente en cualquier idioma!',
  fr: 'Bonjour et bienvenue ! Je suis Deav, l’assistant studio de David Banga. Parlez-moi librement dans n’importe quelle langue !',
  ar: 'أهلاً وسهلاً بك! أنا Deav، المساعد الذكي لاستوديو David Banga. تحدث معي بحرية بأي لغة!',
  de: 'Hallo und herzlich willkommen! Ich bin Deav, der Studio-Assistent von David Banga. Schreib mir gern in jeder Sprache!',
  pt: 'Olá e seja muito bem-vindo! Eu sou o Deav, assistente do estúdio do David Banga. Fale comigo em qualquer idioma!',
  ja: 'ようこそ！David BangaのスタジオAI「Deav」です。どの言語でもお気軽にお話しください！',
  'zh-CN': '您好，欢迎来到 David Banga 的工作室！我是 Deav，请随时用任何语言与我聊天！',
  ko: '환영합니다! 저는 David Banga의 스튜디오 AI Deav입니다. 어떤 언어로든 편하게 이야기해 주세요!',
};

const QUICK_PROMPTS = [
  'What niches do you edit?',
  'What tools & AI do you use?',
  'How do I send raw footage?',
  'How can I hire David?',
];

function isRomanPunjabi(text) {
  if (/[\u0900-\u0A7F]/.test(text)) return false;
  const q = text.toLowerCase();
  return /\b(kiwe|kiven|kidaan|kiddan|ki haal|tusi|tuhada|tuhanu|vekhna|vekh|dass|dasso|paaji|veer|veere|haan|haanji|vadiya|wadia|badiya|karna|karwana|chahida|chahidi|karda|karde|satsriakal|sat sri akal|aa)\b/.test(
    q
  );
}

function isHinglish(text) {
  if (/[\u0900-\u097F]/.test(text)) return false;
  const q = text.toLowerCase();
  return /\b(kya|kaise|kaisa|kaisi|hai|hain|ho|hun|hoon|mera|meri|mere|maine|mene|tujhe|tumhe|bhai|yaar|karna|karwana|chahiye|batao|bata|kitna|kitne|kahan|kaun|kaunse|kaunsa|aap|tum|main|hum|nahi|nhi|haan|hanji|achha|acha|theek|thik|samjha|samjhe|bheju|bhejna|lagta|lagega|milega|milegi|kuch|aur|pucha|puchha|poochha|puchna|bol|bolo|dekh|dekho|sun|suno|se|mein|me|ko|ke|ka|ki|pe|par)\b/.test(
    q
  );
}

function buildPunjabiReply(rawText) {
  const q = rawText.toLowerCase().trim();

  if (/\b(kiwe|kiven|kidaan|kiddan|ki haal|sat sri akal|satsriakal|hello|hi|hey|paaji|veer|veere)\b/.test(q)) {
    return 'Main bilkul vadiya haan! Tusi dasso kiwe ho, sab theek-thaak?';
  }
  if (/\b(kuch hor|hor puch|galat|samjhe nahi|not that)\b/.test(q)) {
    return 'Maaf karna veer! Lagda main galat samajh gaya. Tusi dubara dasso ki puchhna chahunde ho, main bilkul sahi jawab dunga!';
  }
  if (/\b(price|rate|cost|kitne|kitna|paise|budget|fee)\b/.test(q)) {
    return 'David fixed rate nahi rakhde kyunki har video da style te kaam alag hunda hai. Tusi thalle Contact form bhar do ya editor.david263@gmail.com te mail kar do—oh tuhanu proper timeline te plan dass denge!';
  }
  if (/\b(niche|category|kaam|video|real estate|tile|product|cinema|reel|portfolio)\b/.test(q)) {
    return 'David Real Estate, Luxury Tiles, Products, Commercial te Cinema Ads, Health & Dietitian, Marketing Campaigns te Cinematic Storytelling edit karde ne. Upar Work section ya Portfolio page te 30+ edits vekh sakde ho!';
  }
  if (/\b(software|tool|tools|ai|davinci|after effects|premiere|photoshop|higgsfield|claude|chatgpt)\b/.test(q)) {
    return 'David DaVinci Resolve, After Effects, Premiere Pro te Photoshop de naal Higgsfield AI, Claude te ChatGPT use karde ne!';
  }
  if (/\b(hire|contact|mail|email|instagram|behance|linkedin)\b/.test(q)) {
    return 'Tusi David nu sidha editor.david263@gmail.com te mail kar sakde ho ya thalle Contact form bhar sakde ho!';
  }
  return `Samajh gaya! "${rawText.slice(0, 50)}${rawText.length > 50 ? '...' : ''}" baare — David custom video editing, color grading te AI visuals karde ne. Thoda hor detail dasso ya thalle Contact form (editor.david263@gmail.com) te message bhej do!`;
}

function buildHinglishReply(rawText) {
  const q = rawText.toLowerCase().trim();

  // Meta / correction ("maine kuch aur pucha hai", "galat jawab", etc.)
  if (/\b(kuch aur|aur pucha|pucha hai|galat|wrong|samjhe nahi|nahi samjha|ye nahi)\b/.test(q)) {
    return 'Sorry bhai! Lagta hai pichli baar maine galat samajh liya. Aap dobara batao kya poochhna chahte ho—main bilkul point-to-point jawab dunga!';
  }
  if (/^(hi|hello|hey|namaste|salam|bhai|kaise ho|kya haal|wassup|sup|kiwe)\b/.test(q) || /\b(kaise ho|kya haal)\b/.test(q)) {
    return 'Main bilkul mast hoon bhai! Tum sunao kaise ho, sab badhiya chal raha hai?';
  }
  if (/\b(thank|shukriya|dhanyawad|thanks|mast|badhiya|awesome|acha|achha|sahi)\b/.test(q)) {
    return 'Arey bilkul bhai! Jab bhi koi project discuss karna ho ya kuch aur poochna ho, bas bol dena!';
  }
  if (/\b(price|pricing|rate|cost|kitna|kitne|paisa|paise|charge|budget|fee)\b/.test(q)) {
    return 'David fixed pricing nahi rakhte kyunki har video ka style, length aur VFX/AI kaam alag hota hai. Aap apni requirement neeche Contact form mein bhej do ya editor.david263@gmail.com par mail kar do—wo aapko exact timeline aur plan bata denge!';
  }
  if (/\b(niche|category|kya edit|kis type|real estate|tile|product|health|cinema|commercial|reel|portfolio|kaam)\b/.test(q)) {
    return 'David Real Estate, Luxury Tiles, Products, Commercial & Cinema Ads, Health & Dietitian, Marketing Campaigns aur Cinematic Storytelling edits karte hain. Upar Work section ya Portfolio page par unke 30+ edits dekh sakte ho!';
  }
  if (/\b(tool|tools|software|app|ai|davinci|after effects|premiere|photoshop|higgsfield|claude|chatgpt|kaunse)\b/.test(q)) {
    return 'David DaVinci Resolve, After Effects, Premiere Pro aur Photoshop ke saath Higgsfield AI, Claude aur ChatGPT use karte hain taaki realistic visuals aur high-retention edits ban sakein!';
  }
  if (/\b(live|lab|color|grade|grading|sound|sfx|audio|mixer|music)\b/.test(q)) {
    return 'Live Lab section mein jaakar aap left/right swipe karke Raw vs Color Graded video compare kar sakte ho, aur Sound Design ON/OFF ya Dialogue, SFX aur Music bars live adjust kar sakte ho!';
  }
  if (/\b(footage|bheju|bhejna|send|upload|drive|revision|sample|time|kitna time|lagega)\b/.test(q)) {
    return 'Aap raw footage Google Drive, Frame.io ya WeTransfer se bhej sakte ho. Delivery time project ke scope pe depend karta hai jo pehle hi confirm ho jaata hai, aur revisions bhi scope ke hisaab se milte hain!';
  }
  if (/\b(hire|contact|mail|email|connect|instagram|behance|linkedin|baat)\b/.test(q)) {
    return 'Aap David ko seedha editor.david263@gmail.com par mail kar sakte ho, neeche Contact form bhar sakte ho, ya Instagram, Behance aur LinkedIn par connect kar sakte ho!';
  }
  return `Samjha bhai! "${rawText.slice(0, 50)}${rawText.length > 50 ? '...' : ''}" ke baare mein — aap thoda detail mein batao aapko kya jaanna hai ya kis type ka video chahiye, main turant help karta hoon!`;
}

function buildNaturalEnglishReply(rawText) {
  const q = rawText.toLowerCase().trim();

  if (/\b(wrong|didn'?t answer|asked something else|not what i asked|misunderstood)\b/.test(q)) {
    return "My bad! I misunderstood your last message. Ask me again in your own words and I'll give you a direct answer!";
  }
  if (/^(hi|hello|hey|yo|sup|wassup|what'?s up|good morning|good evening|good afternoon)\b/.test(q)) {
    return "Hey there! I'm doing great—how's your day going? Ask me anything you'd like!";
  }
  if (/\b(how are you|who are you|what is your name|your name)\b/.test(q)) {
    return "I'm Deav, David Banga's AI studio assistant! I'm doing great and ready to help you explore David's edits, color & sound lab, or start a new project.";
  }
  if (/\b(thank|thanks|thx|appreciate|nice|awesome|cool|great|love it)\b/.test(q)) {
    return "You're so welcome! If you'd like to collaborate with David on a project or ask anything else, I'm right here anytime.";
  }
  if (/\b(price|pricing|cost|rate|budget|charge|how much|fee|quote|dollar|rupee|inr|usd)\b/.test(q)) {
    return "David keeps pricing custom rather than fixed packages, because every video edit has its own scope, length, and VFX/AI needs. Share your project idea in the Contact form below or email editor.david263@gmail.com and he'll send you a tailored timeline & plan!";
  }
  if (/\b(niche|niches|category|categories|type|kind|real estate|tile|tiles|product|products|health|dietitian|cinema|commercial|storytelling|reel|reels|short|portfolio|work)\b/.test(q)) {
    return "David edits across Real Estate, Luxury Tiles, Products, Commercial & Cinema Ads, Health & Dietitian, Marketing Campaigns, and Cinematic Storytelling. You can preview highlights in the Work section or open the full 30-tile archive on the Portfolio page!";
  }
  if (/\b(tool|tools|software|app|apps|ai|davinci|resolve|after effects|premiere|photoshop|higgsfield|claude|chatgpt)\b/.test(q)) {
    return "David combines industry-standard post-production—DaVinci Resolve, After Effects, Premiere Pro, and Photoshop—with AI tools like Higgsfield AI, Claude, and ChatGPT to create photorealistic visuals and high-retention pacing.";
  }
  if (/\b(live lab|lab|color|grade|grading|sound|sfx|audio|mixer|music|dialogue)\b/.test(q)) {
    return "In the Live Lab section, you can swipe left and right to compare Raw Log vs. Color Graded footage, toggle Sound Design ON/OFF, and mix Dialogue, SFX, and Music bars in real time!";
  }
  if (/\b(footage|send|upload|drive|wetransfer|frame\.io|revision|revisions|sample|samples|turnaround|how long|delivery)\b/.test(q)) {
    return "You can share raw footage via Google Drive, Frame.io, or WeTransfer. Turnaround is confirmed upfront based on scope, revisions are included to match your vision, and samples are available depending on the project.";
  }
  if (/\b(hire|contact|email|mail|book|reach|instagram|behance|linkedin|social|socials)\b/.test(q)) {
    return "You can email David directly at editor.david263@gmail.com, fill out the Contact form below (which saves straight to his inbox & dashboard), or connect via Instagram, Behance, or LinkedIn in the 3D Socials folder!";
  }
  return `Got it! Tell me a little more about what you're looking for regarding "${rawText.slice(0, 50)}${rawText.length > 50 ? '...' : ''}" — whether it's video editing, color grading, AI visuals, or booking a project at editor.david263@gmail.com.`;
}

async function detectAndTranslate(userText, replyEn, preferredLang) {
  // 1. Check Roman Punjabi first ("kiwe aa", "kidaan", "tusi", etc.)
  if (isRomanPunjabi(userText)) {
    return { reply: buildPunjabiReply(userText), lang: 'punjabi-roman' };
  }

  // 2. Check Hinglish ("maine kuch aur pucha hai", "kaise ho", etc.)
  if (isHinglish(userText)) {
    return { reply: buildHinglishReply(userText), lang: 'hinglish' };
  }

  if (
    (preferredLang === 'hinglish' || preferredLang === 'punjabi-roman') &&
    !/[\u0900-\u0A7F\u0600-\u06FF\u3040-\u30FF\uAC00-\uD7AF\u4E00-\u9FFF]/.test(userText) &&
    userText.trim().split(/\s+/).length <= 3
  ) {
    return {
      reply:
        preferredLang === 'punjabi-roman'
          ? buildPunjabiReply(userText)
          : buildHinglishReply(userText),
      lang: preferredLang,
    };
  }

  // 3. Script quick-detection for global languages
  let targetLang =
    preferredLang === 'hinglish' || preferredLang === 'punjabi-roman' ? 'en' : preferredLang;
  if (/[\u0900-\u097F]/.test(userText)) targetLang = 'hi';
  else if (/[\u0A00-\u0A7F]/.test(userText)) targetLang = 'pa';
  else if (/[\u0600-\u06FF]/.test(userText)) targetLang = 'ar';
  else if (/[\u3040-\u30FF]/.test(userText)) targetLang = 'ja';
  else if (/[\uAC00-\uD7AF]/.test(userText)) targetLang = 'ko';
  else if (/[\u4E00-\u9FFF]/.test(userText)) targetLang = 'zh-CN';

  try {
    const detectRes = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(userText)}`
    );
    if (detectRes.ok) {
      const detectData = await detectRes.json();
      const detected = detectData?.[2];
      if (detected && typeof detected === 'string') {
        targetLang = detected;
      }
      const translatedInput = Array.isArray(detectData?.[0])
        ? detectData[0].map((seg) => seg?.[0] || '').join('')
        : userText;

      const smartEn = buildNaturalEnglishReply(translatedInput || userText);

      if (targetLang === 'en' || targetLang.startsWith('en-')) {
        return { reply: smartEn, lang: 'en' };
      }

      const outRes = await fetch(
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(smartEn)}`
      );
      if (outRes.ok) {
        const outData = await outRes.json();
        const translatedReply = Array.isArray(outData?.[0])
          ? outData[0].map((seg) => seg?.[0] || '').join('')
          : smartEn;
        return { reply: translatedReply || smartEn, lang: targetLang };
      }
      return { reply: smartEn, lang: targetLang };
    }
  } catch {
    // Graceful offline fallback
  }

  return { reply: replyEn, lang: targetLang };
}

export default function AiChatbot() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState('en');
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: WELCOME_BY_LANG.en,
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, typing, open]);

  const handleLanguageChange = async (newLang) => {
    setLang(newLang);
    const presetWelcome = WELCOME_BY_LANG[newLang];
    if (presetWelcome) {
      setMessages((prev) => [...prev, { role: 'bot', text: presetWelcome }]);
      return;
    }
    const { reply } = await detectAndTranslate('Hello', WELCOME_BY_LANG.en, newLang);
    setMessages((prev) => [...prev, { role: 'bot', text: reply }]);
  };

const DEAV_SYSTEM_PROMPT = `You are Deav, a friendly, sharp, natural conversational AI assistant on David Banga's portfolio website.
Rules:
1. Reply in the EXACT same language and script the user writes in:
   - If the user writes in Hinglish (e.g. "kaise ho", "bhai kya scene hai"), reply in natural casual Hinglish.
   - If the user writes in Roman Punjabi (e.g. "kiwe aa", "kidaan"), reply in natural Roman Punjabi.
   - If the user writes in Hindi Devanagari, reply in Hindi Devanagari.
   - If the user writes in English, Spanish, Arabic, etc., reply in that exact language.
2. Do NOT promote or pitch David in normal casual chat! If someone asks "kaise ho", "tell me a joke", "how to do speed ramp", or any general question, just answer naturally like a real smart friend.
3. Only share David's details when relevant/asked: Video Editor, Filmmaker & AI Content Creator (Real Estate, Luxury Tiles, Products, Commercial/Cinema Ads, Health & Dietitian, Marketing, Storytelling); tools: DaVinci Resolve, After Effects, Premiere Pro, Photoshop, Higgsfield AI, Claude, ChatGPT; contact: editor.david263@gmail.com; no public pricing (custom-scoped). Keep replies concise (1-3 sentences).`;

async function askRealLLM(history, userText) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7500);
  try {
    const res = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'openai',
        messages: [
          { role: 'system', content: DEAV_SYSTEM_PROMPT },
          ...history.slice(-6).map((m) => ({
            role: m.role === 'user' ? 'user' : 'assistant',
            content: m.text,
          })),
          { role: 'user', content: userText },
        ],
      }),
    });
    clearTimeout(timeout);
    if (res.ok) {
      const txt = (await res.text()).trim();
      if (txt && txt.length > 1 && !txt.startsWith('<!DOCTYPE')) {
        return txt;
      }
    }
  } catch {
    clearTimeout(timeout);
  }
  return null;
}

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;

    const historySnapshot = messages;
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setTyping(true);

    // Try real conversational LLM first; fall back to local multilingual engine if unavailable
    const llmReply = await askRealLLM(historySnapshot, trimmed);
    if (llmReply) {
      setTyping(false);
      setMessages((prev) => [...prev, { role: 'bot', text: llmReply }]);
      return;
    }

    const englishFallback = buildNaturalEnglishReply(trimmed);
    const { reply, lang: detectedLang } = await detectAndTranslate(trimmed, englishFallback, lang);

    if (detectedLang && LANGUAGES.some((l) => l.code === detectedLang)) {
      setLang(detectedLang);
    }

    setTyping(false);
    setMessages((prev) => [...prev, { role: 'bot', text: reply }]);
  };

  return (
    <div className="fixed right-5 bottom-5 z-[70]">
      {/* Chat Window */}
      {open && (
        <div className="mb-3 flex h-[460px] w-[335px] flex-col overflow-hidden rounded-3xl border border-white/20 bg-[#0d0d13]/92 backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:w-[375px]">
          {/* Header */}
          <div className="border-b border-white/10 bg-white/[0.04] px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF5E14] text-white shadow-[0_0_16px_rgba(255,94,20,0.6)]">
                  <Bot className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-white">Deav • Global AI</div>
                  <div className="flex items-center gap-1 text-[10px] text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Instant Multilingual Reply
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2 py-1">
                  <Globe className="h-3 w-3 text-[#FF7A2F]" />
                  <select
                    value={lang}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    aria-label="Select Language"
                    className="bg-transparent text-[10px] font-medium text-white outline-none"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code} className="bg-[#0d0d13] text-white">
                        {l.native}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Deav"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#FF5E14] text-white'
                      : 'border border-white/10 bg-white/[0.06] text-white/90'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-3.5 py-2 text-[11px] text-white/60">
                  Deav is typing...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Prompt Chips (clean swipe without visible scrollbar) */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-white/8 px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(qp)}
                className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] text-white/75 transition-colors hover:border-[#FF5E14] hover:text-white"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-white/10 p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Talk to Deav in any language..."
              className="flex-1 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-white placeholder-white/35 outline-none focus:border-[#FF5E14]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FF5E14] text-white hover:bg-[#ff7332]"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Talk to Deav AI"
        className="ml-auto flex items-center gap-2 rounded-full border border-white/25 bg-[#FF5E14] px-4 py-3 text-xs font-semibold text-white shadow-[0_10px_35px_rgba(255,94,20,0.6)] transition-transform duration-200 hover:scale-105"
      >
        {open ? <X className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
        <span className="hidden sm:inline">{open ? 'Close' : 'Ask Deav'}</span>
        {!open && <Sparkles className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}
