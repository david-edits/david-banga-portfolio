import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Bot, Globe } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'EN' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'es', label: 'Spanish', native: 'ES' },
  { code: 'fr', label: 'French', native: 'FR' },
  { code: 'ar', label: 'Arabic', native: 'العربية' },
  { code: 'de', label: 'German', native: 'DE' },
  { code: 'pt', label: 'Portuguese', native: 'PT' },
  { code: 'ja', label: 'Japanese', native: '日本語' },
  { code: 'zh', label: 'Chinese', native: '中文' },
  { code: 'ko', label: 'Korean', native: '한국어' },
];

const WELCOME_BY_LANG = {
  en: "Welcome! I'm Deav, David Banga's studio assistant. Thank you so much for stopping by—every frame here is crafted with passion, rhythm, and heart. Tell me your vision or ask me anything in any language!",
  hi: 'नमस्ते और स्वागत है! मैं Deav हूँ, David Banga का AI स्टूडियो असिस्टेंट। यहाँ आने के लिए दिल से धन्यवाद—यहाँ हर फ्रेम जुनून और कहानी के साथ बनाया जाता है। आप मुझसे किसी भी भाषा में बात कर सकते हैं!',
  es: '¡Bienvenido de corazón! Soy Deav, el asistente de estudio de David Banga. Gracias por estar aquí—cada corte está hecho con pasión y alma. ¡Cuéntame tu idea en cualquier idioma!',
  fr: 'Bienvenue avec toute notre gratitude ! Je suis Deav, l’assistant studio de David Banga. Chaque image ici est montée avec passion et émotion. Parlez-moi de votre projet dans la langue de votre choix !',
  ar: 'أهلاً وسهلاً بك من القلب! أنا Deav، المساعد الذكي لاستوديو David Banga. شكراً لزيارتك—كل لقطة هنا تُصنع بشغف وروح سينمائية. تفضل بسؤالي بأي لغة!',
  de: 'Herzlich willkommen! Ich bin Deav, der Studio-Assistent von David Banga. Schön, dass du hier bist—jeder Schnitt entsteht hier mit Leidenschaft und Gefühl. Schreib mir gern in jeder Sprache!',
  pt: 'Seja muito bem-vindo! Eu sou o Deav, assistente de estúdio do David Banga. Obrigado por visitar—cada frame aqui é editado com paixão e propósito. Fale comigo em qualquer idioma!',
  ja: 'ようこそお越しくださいました！私はDavid Bangaのスタジオアシスタント「Deav」です。すべての映像に情熱と心を込めています。どの言語でもお気軽にお話しください！',
  zh: '衷心欢迎您的到来！我是 David Banga 的 AI 工作室助手 Deav。感谢您的到访——这里的每一帧都倾注了热爱与节奏感。请随时用任何语言与我交流！',
  ko: '진심으로 환영합니다! 저는 David Banga의 AI 스튜디오 어시스턴트 Deav입니다. 방문해 주셔서 감사합니다—이곳의 모든 프레임에는 열정과 진심이 담겨 있습니다. 어떤 언어로든 편하게 질문해 주세요!',
};

const QUICK_PROMPTS_BY_LANG = {
  en: ['What niches do you edit?', 'What AI & software tools?', 'How can I hire David?', 'Tell me about Live Lab'],
  hi: ['आप किन निचेस में एडिट करते हैं?', 'कौन से सॉफ्टवेयर और AI टूल्स?', 'David को हायर कैसे करें?', 'Live Lab के बारे में बताएं'],
  es: ['¿Qué nichos editas?', '¿Qué herramientas e IA usas?', '¿Cómo contratar a David?', 'Cuéntame del Live Lab'],
  fr: ['Quels domaines montez-vous ?', 'Quels logiciels et outils IA ?', 'Comment engager David ?', 'Parlez-moi du Live Lab'],
  ar: ['ما هي المجالات التي تعدلها؟', 'ما هي البرامج وأدوات الذكاء الاصطناعي؟', 'كيف أتواصل مع ديفيد؟', 'أخبرني عن Live Lab'],
  de: ['Welche Nischen schneidest du?', 'Welche Software & KI-Tools?', 'Wie kann ich David buchen?', 'Was ist das Live Lab?'],
  pt: ['Quais nichos você edita?', 'Quais softwares e IAs usa?', 'Como contratar o David?', 'Sobre o Live Lab'],
  ja: ['どのジャンルを編集しますか？', '使用ソフトとAIツールは？', 'Davidへの依頼方法は？', 'Live Labについて'],
  zh: ['你剪辑哪些类型？', '使用什么软件和AI工具？', '如何联系 David 合作？', '介绍一下 Live Lab'],
  ko: ['어떤 분야를 편집하나요?', '사용하는 소프트웨어와 AI 도구는?', 'David에게 의뢰하는 방법은?', 'Live Lab 소개'],
};

function detectLanguage(text, fallbackLang) {
  if (/[\u0900-\u097F]/.test(text)) return 'hi'; // Devanagari
  if (/[\u0600-\u06FF]/.test(text)) return 'ar'; // Arabic
  if (/[\u3040-\u30FF]/.test(text)) return 'ja'; // Japanese Kana
  if (/[\uAC00-\uD7AF]/.test(text)) return 'ko'; // Korean Hangul
  if (/[\u4E00-\u9FFF]/.test(text)) return 'zh'; // Chinese Hanzi

  const lower = text.toLowerCase();
  if (/\b(hola|gracias|qué|cómo|editar|video|contratar|idiomas?)\b/.test(lower)) return 'es';
  if (/\b(bonjour|merci|comment|quels?|montage|vidéo|engager)\b/.test(lower)) return 'fr';
  if (/\b(hallo|danke|welche|schneiden|buchen|wie)\b/.test(lower)) return 'de';
  if (/\b(olá|obrigado|quais|como|contratar|editar|você)\b/.test(lower)) return 'pt';
  if (/\b(namaste|kaise|kya|aap|hindi)\b/.test(lower)) return 'hi';

  return fallbackLang || 'en';
}

function getTopic(text) {
  const q = text.toLowerCase();
  if (
    /(niche|type|real estate|tile|product|health|cinema|commercial|निचेस|nichos|domaines|المجالات|nischen|ジャンル|类型|분야)/.test(q)
  ) {
    return 'niches';
  }
  if (/(tool|software|ai|davinci|higgsfield|premiere|after|photoshop|सॉफ्टवेयर|herramientas|logiciels|البرامج|ソフト|软件|도구)/.test(q)) {
    return 'tools';
  }
  if (/(live|lab|color|sound|mixer|grading)/.test(q)) {
    return 'livelab';
  }
  if (/(revision|sample|turnaround|long|time|timeline)/.test(q)) {
    return 'workflow';
  }
  if (/(hire|contact|email|mail|book|हायर|संपर्क|contratar|engager|أتواصل|buchen|依頼|联系|의뢰)/.test(q)) {
    return 'contact';
  }
  return 'general';
}

const REPLIES = {
  en: {
    niches: 'David edits across Real Estate, Luxury Tiles, Products, Commercial & Cinema Ads, Health & Dietitian, Marketing Campaigns, and Cinematic Storytelling.',
    tools: 'David uses DaVinci Resolve, After Effects, Premiere Pro, and Photoshop, paired with Higgsfield AI, Claude, and ChatGPT for photorealistic AI visuals and sharp storytelling.',
    livelab: 'In the Live Lab section, you can drag the Before/After Color Grading split slider and adjust Dialogue, SFX, and Music in real time!',
    workflow: 'Turnaround depends on project scope and is confirmed before starting. Revisions are included per scope, and samples can be provided depending on the project.',
    contact: 'You can reach David directly at editor.david263@gmail.com or send your brief through the Contact form below—we would love to bring your vision to life!',
    general: "I'm Deav! I can speak with you in any language—ask me about David's niches, DaVinci & AI tools, Live Lab, or how to reach him at editor.david263@gmail.com.",
  },
  hi: {
    niches: 'David Real Estate, Luxury Tiles, Products, Commercial और Cinema Ads, Health & Dietitian, Marketing Campaigns, और Cinematic Storytelling में एडिटिंग करते हैं।',
    tools: 'David DaVinci Resolve, After Effects, Premiere Pro और Photoshop के साथ Higgsfield AI, Claude और ChatGPT का उपयोग करते हैं।',
    livelab: 'Live Lab सेक्शन में आप Before/After Color Grading स्लाइडर और Dialogue, SFX व Music मिक्सर को लाइव टेस्ट कर सकते हैं!',
    workflow: 'प्रोजेक्ट का समय उसके स्कोप पर निर्भर करता है जिसे शुरुआत में कन्फर्म किया जाता है। रिवीजन और सैंपल प्रोजेक्ट के अनुसार उपलब्ध हैं।',
    contact: 'आप David को सीधे editor.david263@gmail.com पर मेल कर सकते हैं या नीचे Contact फॉर्म भर सकते हैं—हमें आपके प्रोजेक्ट पर काम करके खुशी होगी!',
    general: 'मैं Deav हूँ! आप मुझसे हिंदी या किसी भी भाषा में David के काम, AI टूल्स, Live Lab या संपर्क (editor.david263@gmail.com) के बारे में पूछ सकते हैं।',
  },
  es: {
    niches: 'David edita para Bienes Raíces, Azulejos de Lujo, Productos, Anuncios Comerciales y de Cine, Salud y Nutrición, Campañas y Narrativa Cinematográfica.',
    tools: 'David combina DaVinci Resolve, After Effects, Premiere Pro y Photoshop con Higgsfield AI, Claude y ChatGPT.',
    livelab: '¡En Live Lab puedes deslizar la comparación de Color Antes/Después y mezclar Diálogo, SFX y Música en vivo!',
    workflow: 'El tiempo de entrega depende del alcance del proyecto. Incluye revisiones y muestras según el proyecto.',
    contact: 'Puedes escribirle directamente a editor.david263@gmail.com o usar el formulario de Contacto abajo. ¡Será un honor dar vida a tu idea!',
    general: '¡Soy Deav! Puedo hablar contigo en cualquier idioma sobre los nichos de David, herramientas de IA, Live Lab o cómo contactarlo en editor.david263@gmail.com.',
  },
  fr: {
    niches: 'David monte pour l’Immobilier, le Carrelage de Luxe, les Produits, les Publicités Cinéma, la Santé, le Marketing et le Storytelling Cinématographique.',
    tools: 'David utilise DaVinci Resolve, After Effects, Premiere Pro et Photoshop avec Higgsfield AI, Claude et ChatGPT.',
    livelab: 'Dans le Live Lab, comparez l’étalonnage Avant/Après et mixez Dialogues, SFX et Musique en temps réel !',
    workflow: 'Les délais dépendent de l’ampleur du projet. Les révisions sont incluses et des échantillons sont possibles selon le projet.',
    contact: 'Écrivez directement à editor.david263@gmail.com ou remplissez le formulaire Contact ci-dessous !',
    general: 'Je suis Deav ! Je peux discuter avec vous dans n’importe quelle langue des projets de David, de ses outils IA ou de son contact (editor.david263@gmail.com).',
  },
  ar: {
    niches: 'يعمل David في العقارات، البلاط الفاخر، المنتجات، الإعلانات التجارية والسينمائية، الصحة والتغذية، الحملات التسويقية، والسرد القصصي.',
    tools: 'يستخدم David برامج DaVinci Resolve وAfter Effects وPremiere Pro وPhotoshop مع Higgsfield AI وClaude وChatGPT.',
    livelab: 'في قسم Live Lab يمكنك مقارنة تصحيح الألوان قبل/بعد والتحكم في الصوت والمؤثرات والموسيقى مباشرة!',
    workflow: 'تعتمد مدة التسليم على حجم المشروع، وتتوفر التعديلات والنماذج حسب طبيعة المشروع.',
    contact: 'يمكنك مراسلة David مباشرة على editor.david263@gmail.com أو عبر نموذج التواصل بالأسفل!',
    general: 'أنا Deav! أتحدث معك بأي لغة—اسألني عن مجالات David أو أدوات الذكاء الاصطناعي أو التواصل عبر editor.david263@gmail.com.',
  },
  de: {
    niches: 'David schneidet für Immobilien, Luxusfliesen, Produkte, Kino- & Werbespots, Gesundheit, Kampagnen und Cinematic Storytelling.',
    tools: 'David nutzt DaVinci Resolve, After Effects, Premiere Pro und Photoshop zusammen mit Higgsfield AI, Claude und ChatGPT.',
    livelab: 'Im Live Lab kannst du den Vorher/Nachher-Color-Grading-Regler testen und Dialog, SFX sowie Musik live mischen!',
    workflow: 'Die Lieferzeit richtet sich nach dem Projektumfang. Revisionen und Muster sind je nach Projekt möglich.',
    contact: 'Schreib David direkt an editor.david263@gmail.com oder nutze das Kontaktformular unten!',
    general: 'Ich bin Deav! Frag mich in jeder Sprache nach Davids Nischen, KI-Tools, dem Live Lab oder Kontakt (editor.david263@gmail.com).',
  },
  pt: {
    niches: 'David edita para Imóveis, Revestimentos de Luxo, Produtos, Anúncios Comerciais e de Cinema, Saúde, Campanhas e Storytelling.',
    tools: 'David usa DaVinci Resolve, After Effects, Premiere Pro e Photoshop com Higgsfield AI, Claude e ChatGPT.',
    livelab: 'No Live Lab, deslize a comparação de Cores Antes/Depois e misture Diálogo, SFX e Música ao vivo!',
    workflow: 'O prazo depende do escopo do projeto. Revisões e amostras estão disponíveis conforme o escopo.',
    contact: 'Envie um e-mail para editor.david263@gmail.com ou preencha o formulário de Contato abaixo!',
    general: 'Eu sou o Deav! Posso conversar em qualquer idioma sobre os nichos do David, ferramentas de IA ou contato (editor.david263@gmail.com).',
  },
  ja: {
    niches: 'Davidは不動産、高級タイル、製品、CM・シネマ広告、健康・栄養、マーケティング、シネマティック編集を手掛けています。',
    tools: 'DaVinci Resolve、After Effects、Premiere Pro、Photoshopに加え、Higgsfield AI、Claude、ChatGPTを活用しています。',
    livelab: 'Live Labでは、カラーグレーディングのビフォー・アフター比較や音声・効果音・音楽のリアルタイム調整が可能です！',
    workflow: '納期はプロジェクトの規模によります。修正対応やサンプル提供もプロジェクトに応じて可能です。',
    contact: 'editor.david263@gmail.com まで直接ご連絡いただくか、下のContactフォームをご利用ください！',
    general: '私はDeavです！どの言語でも対応できます。編集ジャンル、AIツール、Live Lab、ご依頼についてお気軽にご質問ください。',
  },
  zh: {
    niches: 'David 专注于房产、奢华瓷砖、产品、商业与电影广告、健康营养、营销活动以及电影感叙事剪辑。',
    tools: 'David 使用 DaVinci Resolve、After Effects、Premiere Pro、Photoshop，并结合 Higgsfield AI、Claude 和 ChatGPT 创作。',
    livelab: '在 Live Lab 区域，您可以拖动调色前后对比滑块，并实时调节对白、音效和音乐音量！',
    workflow: '交付周期取决于项目复杂度，开始前会确认时间。支持按项目范围修改，也可视项目提供样片。',
    contact: '欢迎直接发邮件至 editor.david263@gmail.com 或填写下方的联系表单与 David 合作！',
    general: '我是 Deav！我可以用任何语言与您交流——欢迎咨询 David 的剪辑领域、AI 工具或合作方式（editor.david263@gmail.com）。',
  },
  ko: {
    niches: 'David는 부동산, 럭셔리 타일, 제품, 상업/시네마 광고, 건강/영양, 마케팅 캠페인, 시네마틱 스토리텔링 편집을 전문으로 합니다.',
    tools: 'DaVinci Resolve, After Effects, Premiere Pro, Photoshop과 함께 Higgsfield AI, Claude, ChatGPT를 활용합니다.',
    livelab: 'Live Lab 섹션에서 컬러 그레이딩 전/후 비교 슬라이더와 대사, SFX, 음악 믹서를 실시간으로 체험해 보세요!',
    workflow: '작업 기간은 프로젝트 규모에 따라 달라지며, 범위 내 수정 및 프로젝트별 샘플 제공이 가능합니다.',
    contact: 'editor.david263@gmail.com 으로 이메일을 보내시거나 아래 Contact 양식을 통해 문의해 주세요!',
    general: '저는 Deav입니다! 어떤 언어로든 대화할 수 있어요. David의 편집 분야, AI 도구, Live Lab, 협업 문의를 편하게 물어보세요.',
  },
};

export default function AiChatbot() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState('en');
  const [input, setInput] = useState('');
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
  }, [messages, open]);

  const handleLanguageChange = (newLang) => {
    setLang(newLang);
    setMessages((prev) => [
      ...prev,
      { role: 'bot', text: WELCOME_BY_LANG[newLang] || WELCOME_BY_LANG.en },
    ]);
  };

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const detectedLang = detectLanguage(trimmed, lang);
    if (detectedLang !== lang) {
      setLang(detectedLang);
    }
    const topic = getTopic(trimmed);
    const reply = (REPLIES[detectedLang] || REPLIES.en)[topic];

    setMessages((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      { role: 'bot', text: reply },
    ]);
    setInput('');
  };

  const quickPrompts = QUICK_PROMPTS_BY_LANG[lang] || QUICK_PROMPTS_BY_LANG.en;

  return (
    <div className="fixed right-5 bottom-5 z-[70]">
      {/* Chat Window */}
      {open && (
        <div className="mb-3 flex h-[460px] w-[335px] flex-col overflow-hidden rounded-3xl border border-white/20 bg-[#0d0d13]/90 backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:w-[375px]">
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
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Speaks Every Language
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
            <div ref={endRef} />
          </div>

          {/* Quick Prompt Chips (clean swipe without visible scrollbar) */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-white/8 px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {quickPrompts.map((qp) => (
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
