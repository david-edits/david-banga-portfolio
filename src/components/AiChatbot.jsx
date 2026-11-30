import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Bot, Globe } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'EN' },
  { code: 'hinglish', label: 'Hinglish', native: 'Hinglish' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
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
  hinglish: 'Hey! Main Deav hoon, David Banga ka AI studio assistant. Yahan aane ke liye dil se shukriya—aap mujhse Hinglish, Hindi ya kisi bhi language mein baat kar sakte ho!',
  hi: 'नमस्ते और दिल से स्वागत है! मैं Deav हूँ, David Banga का AI स्टूडियो असिस्टेंट। यहाँ आने के लिए धन्यवाद—मुझसे किसी भी भाषा में खुलकर बात करें!',
  pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ Deav ਹਾਂ, David Banga ਦਾ AI ਸਟੂਡੀਓ ਅਸਿਸਟੈਂਟ। ਇੱਥੇ ਆਉਣ ਲਈ ਦਿਲੋਂ ਧੰਨਵਾਦ—ਤੁਸੀਂ ਕਿਸੇ ਵੀ ਭਾਸ਼ਾ ਵਿੱਚ ਗੱਲ ਕਰ ਸਕਦੇ ਹੋ!',
  ur: 'السلام علیکم! میں Deav ہوں، David Banga کا AI اسٹوڈیو اسسٹنٹ۔ آپ مجھ سے کسی بھی زبان میں بات کر سکتے ہیں!',
  es: '¡Hola y bienvenido! Soy Deav, el asistente de estudio de David Banga. ¡Háblame libremente en cualquier idioma!',
  fr: 'Bonjour et bienvenue ! Je suis Deav, l’assistant studio de David Banga. Parlez-moi librement dans n’importe quelle langue !',
  ar: 'أهلاً وسهلاً بك! أنا Deav، المساعد الذكي لاستوديو David Banga. تحدث معي بحرية بأي لغة!',
  de: 'Hallo und herzlich willkommen! Ich bin Deav, der Studio-Assistent von David Banga. Schreib mir gern in jeder Sprache!',
  pt: 'Olá e seja bem-vindo! Eu sou o Deav, assistente do estúdio do David Banga. Fale comigo em qualquer idioma!',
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

function isHinglish(text) {
  const q = text.toLowerCase();
  if (/[\u0900-\u097F]/.test(text)) return false; // Pure Hindi Devanagari, not Hinglish
  return /\b(kya|kaise|kaisa|kaisi|hai|hain|ho|hun|hoon|mera|meri|mere|bhai|yaar|karna|karwana|chahiye|batao|bata|kitna|kitne|kahan|kaun|kaunse|kaunsa|aap|tum|main|hum|nahi|nhi|haan|hanji|achha|acha|theek|thik|samjha|bheju|bhejna|lagta|lagega|milega|milegi|walon|wala|wali|aur|se|mein|me|ko|ke|ka|ki|pe|par)\b/.test(
    q
  );
}

function buildHinglishReply(rawText) {
  const q = rawText.toLowerCase().trim();

  if (/^(hi|hello|hey|namaste|salam|bhai|kaise ho|kya haal|wassup|sup)\b/.test(q)) {
    return 'Hey! Main bilkul badhiya hoon, aap batao kaise ho? Main Deav hoon, David ka studio assistant. Koi video edit karwana hai ya unka kaam dekhna hai?';
  }
  if (/(thank|shukriya|dhanyawad|thanks|mast|badhiya|awesome|acha)/.test(q)) {
    return 'Arey bilkul! Koi bhi video project ho ya sawaal ho, main yahin hoon—jab chaho pooch sakte ho!';
  }
  if (/(price|pricing|rate|cost|kitna|kitne|paisa|paise|charge|budget|fee)/.test(q)) {
    return 'David fixed pricing nahi rakhte kyunki har video ka style, length aur VFX/AI kaam alag hota hai. Aap apni requirement neeche Contact form mein bhej do ya editor.david263@gmail.com par mail kar do—wo aapko exact timeline aur plan bata denge!';
  }
  if (/(niche|category|kya edit|kis type|real estate|tile|product|health|cinema|commercial|reel|portfolio|kaam)/.test(q)) {
    return 'David Real Estate, Luxury Tiles, Products, Commercial & Cinema Ads, Health & Dietitian, Marketing Campaigns aur Cinematic Storytelling edits karte hain. Aap upar Work section ya Portfolio page par unke 30+ edits dekh sakte ho!';
  }
  if (/(tool|software|app|ai|davinci|after effects|premiere|photoshop|higgsfield|claude|chatgpt|kaunse|use)/.test(q)) {
    return 'David DaVinci Resolve, After Effects, Premiere Pro aur Photoshop ke saath Higgsfield AI, Claude aur ChatGPT jaise AI tools use karte hain taaki realistic visuals aur high-retention edits ban sakein!';
  }
  if (/(live|lab|color|grade|sound|sfx|audio|mixer|music)/.test(q)) {
    return 'Live Lab section mein jaakar aap left/right swipe karke Raw vs Color Graded video compare kar sakte ho, aur Sound Design ON/OFF ya Dialogue, SFX aur Music bars live adjust kar sakte ho!';
  }
  if (/(footage|bheju|bhejna|send|upload|drive|revision|sample|time|kitna time|lagega)/.test(q)) {
    return 'Aap raw footage Google Drive, Frame.io ya WeTransfer se bhej sakte ho. Delivery time project ke scope pe depend karta hai jo pehle hi confirm ho jaata hai, aur revisions bhi scope ke hisaab se milte hain!';
  }
  if (/(hire|contact|mail|email|connect|instagram|behance|linkedin|baat)/.test(q)) {
    return 'Aap David ko seedha editor.david263@gmail.com par mail kar sakte ho, neeche Contact form bhar sakte ho, ya Instagram, Behance aur LinkedIn par connect kar sakte ho!';
  }
  return `Samjha! "${rawText.slice(0, 50)}${rawText.length > 50 ? '...' : ''}" ke baare mein — David custom video editing, color grading, sound design aur AI visuals karte hain. Aap thoda aur detail batao ya neeche Contact form (editor.david263@gmail.com) par message bhej do!`;
}

function buildNaturalEnglishReply(rawText) {
  const q = rawText.toLowerCase().trim();

  // Greetings & small talk
  if (/^(hi|hello|hey|yo|sup|wassup|what'?s up|good morning|good evening|good afternoon|namaste|hola|bonjour|salam|sat sri akal)\b/.test(q)) {
    return "Hey there! Great to meet you. I'm Deav—think of me as David's right-hand studio assistant. Are you looking for a video edit, curious about his AI workflow, or just exploring his reels?";
  }
  if (/(how are you|who are you|what is your name|your name)/.test(q)) {
    return "I'm Deav, David Banga's AI studio assistant! I'm doing awesome and ready to help you explore David's editing work, color & sound lab, or set up a new video project.";
  }
  if (/(thank|thanks|thx|appreciate|nice|awesome|cool|great|love it)/.test(q)) {
    return "You're so welcome! If you'd like to collaborate with David on a project or ask anything else, I'm right here anytime.";
  }

  // Pricing / cost / budget
  if (/(price|pricing|cost|rate|budget|charge|much|fee|quote|dollar|rupee|inr|usd)/.test(q)) {
    return "David keeps pricing custom rather than fixed packages, because every video edit has its own scope, length, and VFX/AI needs. Share your project idea in the Contact form below or email editor.david263@gmail.com and he'll send you a tailored timeline & plan!";
  }

  // Niches / categories / portfolio
  if (/(niche|category|categories|type|kind|real estate|tile|product|health|dietitian|cinema|commercial|storytelling|reel|short|portfolio|work)/.test(q)) {
    return "David edits across Real Estate, Luxury Tiles, Products, Commercial & Cinema Ads, Health & Dietitian, Marketing Campaigns, and Cinematic Storytelling. You can preview highlights in the Work section or open the full 30-tile archive on the Portfolio page!";
  }

  // Software & AI tools
  if (/(tool|software|app|ai|davinci|resolve|after effects|premiere|photoshop|higgsfield|claude|chatgpt|gen)/.test(q)) {
    return "David combines industry-standard post-production—DaVinci Resolve, After Effects, Premiere Pro, and Photoshop—with AI tools like Higgsfield AI, Claude, and ChatGPT to create photorealistic visuals and high-retention pacing.";
  }

  // Live Lab (Color & Sound)
  if (/(live|lab|color|grade|grading|sound|sfx|audio|mixer|music|dialogue)/.test(q)) {
    return "In the Live Lab section, you can swipe left and right to compare Raw Log vs. Color Graded footage, toggle Sound Design ON/OFF, and mix Dialogue, SFX, and Music bars in real time!";
  }

  // Raw footage / turnaround / revisions / samples
  if (/(footage|send|upload|drive|wetransfer|frame\.io|revision|sample|turnaround|long|time|delivery|fast)/.test(q)) {
    return "You can share raw footage via Google Drive, Frame.io, or WeTransfer. Turnaround is confirmed upfront based on scope, revisions are included to match your vision, and samples are available depending on the project.";
  }

  // Hiring / Contact / Socials
  if (/(hire|contact|email|mail|book|reach|instagram|behance|linkedin|social)/.test(q)) {
    return "You can email David directly at editor.david263@gmail.com, fill out the Contact form below (which saves straight to his inbox & dashboard), or connect via Instagram, Behance, or LinkedIn in the 3D Socials folder!";
  }

  // Conversational fallback that acknowledges the user's exact input naturally
  return `Got it! Regarding "${rawText.slice(0, 60)}${rawText.length > 60 ? '...' : ''}" — David handles custom video editing, color grading, sound design, and AI-driven visuals. Tell me a bit more about your video style or deadline, or drop a message in the Contact section (editor.david263@gmail.com) so we can bring it to life!`;
}

async function detectAndTranslate(userText, replyEn, preferredLang) {
  // 1. Check Hinglish first (Roman Hindi) so it replies in natural Hinglish!
  if (isHinglish(userText)) {
    return { reply: buildHinglishReply(userText), lang: 'hinglish' };
  }

  // 2. If user explicitly selected Hinglish in the dropdown and wrote short generic text
  if (preferredLang === 'hinglish' && !/[\u0900-\u097F\u0600-\u06FF\u3040-\u30FF\uAC00-\uD7AF\u4E00-\u9FFF]/.test(userText)) {
    return { reply: buildHinglishReply(userText), lang: 'hinglish' };
  }

  // 3. Script quick-detection
  let targetLang = preferredLang === 'hinglish' ? 'en' : preferredLang;
  if (/[\u0900-\u097F]/.test(userText)) targetLang = 'hi';
  else if (/[\u0A00-\u0A7F]/.test(userText)) targetLang = 'pa';
  else if (/[\u0600-\u06FF]/.test(userText)) targetLang = 'ar';
  else if (/[\u3040-\u30FF]/.test(userText)) targetLang = 'ja';
  else if (/[\uAC00-\uD7AF]/.test(userText)) targetLang = 'ko';
  else if (/[\u4E00-\u9FFF]/.test(userText)) targetLang = 'zh-CN';

  try {
    // Auto-detect exact input language via Google Translate endpoint (free, no key)
    const detectRes = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(userText)}`
    );
    if (detectRes.ok) {
      const detectData = await detectRes.json();
      const detected = detectData?.[2];
      if (detected && typeof detected === 'string') {
        targetLang = detected;
      }
      // Also get English version of user's message so intent matching works in ANY language!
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

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setTyping(true);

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
