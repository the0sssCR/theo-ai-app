import { useState, useEffect, createContext, useContext } from 'react';
import {
  Shield, Lock, Smartphone, Download, Mic, Globe, Cpu, WifiOff,
  ChevronDown, ArrowRight, CheckCircle2, Fingerprint, Zap
} from 'lucide-react';
import logoUrl from './assets/logo.png';

/* ─── Translations ─── */
const translations = {
  en: {
    nav: { download: "Download" },
    hero: {
      badge: "Now available for Android",
      title1: "Your Second Brain.",
      title2: "Now in Your Pocket.",
      desc: "Theo AI is a deeply contextual artificial intelligence that understands your daily workflows. Secure, lightning-fast, and entirely private.",
      cta: "Download APK for Android",
      version: "Version 1.2.4 • 24 MB • Requires Android 8+",
      social: "Loved by 12,000+ users"
    },
    trust: [
      "100% Malware Free",
      "Scanned by VirusTotal",
      "End-to-End Encrypted",
      "No Root Required"
    ],
    bento: {
      subtitle: "Capabilities",
      title1: "Everything you need.",
      title2: "Nothing you don't.",
      cards: [
        { title: "Voice-to-Text Memory", desc: "Speak naturally and Theo remembers everything. Your voice memos are transcribed, indexed, and searchable instantly." },
        { title: "Seamless Web Integration", desc: "Pull context from any webpage, article, or document. Theo integrates with your browser workflow." },
        { title: "Local Processing", desc: "Your data never leaves your device. All AI inference runs locally for maximum privacy and speed." },
        { title: "Offline Mode", desc: "Full functionality without internet. Theo works in airplane mode, underground, and everywhere in between." },
        { title: "Biometric Lock", desc: "Secure your AI assistant with fingerprint or face unlock. Your conversations stay private, always." }
      ]
    },
    install: {
      subtitle: "Installation",
      title1: "Up and running",
      title2: "in 60 seconds.",
      steps: [
        { title: "Download the APK", desc: "Tap the download button to get the secure APK file directly to your device." },
        { title: "Install on Android", desc: "Tap 'Install anyway' when prompted by Android's security dialog." },
        { title: "Launch & Enjoy", desc: "Open Theo AI and upgrade your workflow with contextual intelligence." }
      ]
    },
    footerCTA: {
      title1: "Ready to upgrade",
      title2: "your mind?",
      desc: "Join thousands who've already transformed their productivity with a private, intelligent second brain.",
      btn: "Download Theo AI APK"
    },
    footer: { privacy: "Privacy Policy", terms: "Terms of Service", contact: "Contact" },
    chat: {
      msg1: "Summarize my meeting notes from today",
      msg2: "Here's your summary from 3 meetings today:",
      msg2_1: "Product sync",
      msg2_1_desc: "Launch moved to Q3",
      msg2_2: "Design review",
      msg2_2_desc: "Approved new flow",
      msg2_3: "1:1 with Alex",
      msg2_3_desc: "OKRs finalized",
      msg3: "Draft a follow-up email to the team",
      placeholder: "Ask Theo anything..."
    }
  },
  ru: {
    nav: { download: "Скачать" },
    hero: {
      badge: "Теперь на Android",
      title1: "Твой второй мозг.",
      title2: "Теперь в кармане.",
      desc: "Theo AI — это искусственный интеллект с глубоким контекстом, который понимает твои рабочие процессы. Безопасный, молниеносный и полностью приватный.",
      cta: "Скачать APK для Android",
      version: "Версия 1.2.4 • 24 МБ • Требуется Android 8+",
      social: "Нам доверяют 12,000+ пользователей"
    },
    trust: [
      "Без вирусов (100%)",
      "Проверено VirusTotal",
      "Сквозное шифрование",
      "Root не требуется"
    ],
    bento: {
      subtitle: "Возможности",
      title1: "Всё, что тебе нужно.",
      title2: "Ничего лишнего.",
      cards: [
        { title: "Голосовая память", desc: "Говори естественно, и Theo всё запомнит. Голосовые заметки переводятся в текст, индексируются и мгновенно доступны для поиска." },
        { title: "Интеграция с Web", desc: "Извлекай контекст из любой веб-страницы, статьи или документа. Theo встроен в твой браузер." },
        { title: "Локальная обработка", desc: "Твои данные никогда не покидают устройство. Нейросети работают локально для приватности." },
        { title: "Офлайн режим", desc: "Полный функционал без интернета. Theo работает в авиарежиме, в метро и везде между ними." },
        { title: "Биометрический замок", desc: "Защити свой ИИ отпечатком пальца или Face ID. Твои диалоги всегда остаются приватными." }
      ]
    },
    install: {
      subtitle: "Установка",
      title1: "Готово к работе",
      title2: "за 60 секунд.",
      steps: [
        { title: "Скачай APK", desc: "Нажми кнопку скачивания, чтобы безопасно загрузить установочный файл." },
        { title: "Установи на Android", desc: "Нажми «Всё равно установить», когда появится окно безопасности Android." },
        { title: "Запускай и кайфуй", desc: "Открой Theo AI и улучши свою продуктивность с помощью ИИ." }
      ]
    },
    footerCTA: {
      title1: "Готов прокачать",
      title2: "свой разум?",
      desc: "Присоединяйся к тысячам людей, которые уже удвоили свою продуктивность с приватным ассистентом.",
      btn: "Скачать Theo AI APK"
    },
    footer: { privacy: "Политика приватности", terms: "Условия", contact: "Контакты" },
    chat: {
      msg1: "Сделай саммари моих встреч за сегодня",
      msg2: "Вот краткая выжимка из 3 встреч:",
      msg2_1: "Синхрон по продукту",
      msg2_1_desc: "Релиз перенесён на Q3",
      msg2_2: "Ревью дизайна",
      msg2_2_desc: "Новый флоу утверждён",
      msg2_3: "1:1 с Алексом",
      msg2_3_desc: "Цели (OKR) согласованы",
      msg3: "Напиши фоллоу-ап письмо команде",
      placeholder: "Спроси Theo о чём угодно..."
    }
  }
};

type Lang = 'en' | 'ru';
const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'en', setLang: () => {} });

function useLang() {
  const { lang } = useContext(LangContext);
  return translations[lang];
}

/* ─── Navbar ─── */
function Navbar() {
  const t = useLang();
  const { lang, setLang } = useContext(LangContext);
  const [scrolled, setScrolled] = useState(false);
  
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  return (
    <nav className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${scrolled ? 'w-[90%] max-w-xl' : 'w-[85%] max-w-lg'}`}>
      <div className={`glass rounded-2xl px-5 py-3 flex items-center justify-between transition-all duration-500 ${scrolled ? 'shadow-2xl' : ''}`}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-black flex items-center justify-center shadow-lg shadow-white/5 border border-white/10 overflow-hidden">
            <img src={logoUrl} alt="Theo AI" className="w-full h-full object-cover" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-text-primary">Theo AI</span>
        </div>
        <div className="flex items-center gap-3">
          {/* Language Switcher */}
          <button 
            onClick={() => setLang(lang === 'en' ? 'ru' : 'en')}
            className="text-xs font-medium text-gray-400 hover:text-white transition-colors uppercase w-6 text-center"
          >
            {lang}
          </button>
          
          <a href="#download" className="px-4 py-2 rounded-xl text-sm font-medium bg-white/10 hover:bg-white/15 text-text-primary transition-all duration-300 border border-white/5 hover:border-white/10 flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> <span className="hidden sm:inline">{t.nav.download}</span>
          </a>
        </div>
      </div>
    </nav>
  );
}

/* ─── Phone Mockup ─── */
function PhoneMockup() {
  const t = useLang();
  return (
    <div className="phone-mockup flex justify-center mt-12 lg:mt-0">
      <div className="phone-inner relative w-[280px] h-[560px] lg:w-[300px] lg:h-[600px]">
        {/* Phone shell */}
        <div className="absolute inset-0 rounded-[40px] bg-gradient-to-b from-[#2a2a2e] to-[#1a1a1c] border border-white/10 shadow-2xl shadow-black/50 overflow-hidden">
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-7 bg-[#121212] rounded-b-2xl z-20" />
          {/* Status bar */}
          <div className="pt-9 px-5 flex justify-between items-center text-[10px] text-gray-500 relative z-10">
            <span>9:41</span>
            <div className="flex gap-1 items-center">
              <div className="w-3.5 h-2 border border-gray-500 rounded-sm flex items-center p-px"><div className="w-full h-full bg-green-400 rounded-[1px]" /></div>
            </div>
          </div>
          {/* Chat header */}
          <div className="px-4 pt-3 pb-2 flex items-center gap-2 border-b border-white/5">
            <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center overflow-hidden border border-white/10">
              <img src={logoUrl} alt="Theo AI" className="w-full h-full object-cover scale-[1.2]" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-100">Theo AI</p>
              <p className="text-[10px] text-green-400">Online</p>
            </div>
          </div>
          {/* Chat messages */}
          <div className="px-3 pt-4 space-y-3 overflow-hidden">
            <div className="chat-bubble flex justify-end"><div className="max-w-[75%] bg-white/10 border border-white/10 rounded-2xl rounded-tr-md px-3 py-2 text-[11px] text-gray-200 leading-snug">{t.chat.msg1}</div></div>
            <div className="chat-bubble flex justify-start"><div className="max-w-[85%] bg-[#1a1a1c] border border-white/10 rounded-2xl rounded-tl-md px-3 py-2 text-[11px] text-gray-300 leading-snug">{t.chat.msg2}<br/><br/><span className="text-violet-400 font-medium">• {t.chat.msg2_1}</span> — {t.chat.msg2_1_desc}<br/><span className="text-blue-400 font-medium">• {t.chat.msg2_2}</span> — {t.chat.msg2_2_desc}<br/><span className="text-cyan-400 font-medium">• {t.chat.msg2_3}</span> — {t.chat.msg2_3_desc}</div></div>
            <div className="chat-bubble flex justify-end"><div className="max-w-[75%] bg-white/10 border border-white/10 rounded-2xl rounded-tr-md px-3 py-2 text-[11px] text-gray-200 leading-snug">{t.chat.msg3}</div></div>
            <div className="chat-bubble flex justify-start">
              <div className="max-w-[60%] bg-[#1a1a1c] border border-white/10 rounded-2xl rounded-tl-md px-3 py-2.5 flex items-center gap-1.5">
                <div className="typing-dot w-1.5 h-1.5 rounded-full bg-gray-400" />
                <div className="typing-dot w-1.5 h-1.5 rounded-full bg-gray-400" />
                <div className="typing-dot w-1.5 h-1.5 rounded-full bg-gray-400" />
              </div>
            </div>
          </div>
          {/* Input bar */}
          <div className="absolute bottom-4 left-3 right-3">
            <div className="glass-subtle rounded-2xl px-3 py-2.5 flex items-center gap-2 border border-white/10">
              <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center"><Mic className="w-3.5 h-3.5 text-gray-400" /></div>
              <span className="text-[11px] text-gray-500 flex-1">{t.chat.placeholder}</span>
              <ArrowRight className="w-4 h-4 text-gray-600" />
            </div>
          </div>
          {/* Screen ambient glow */}
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-40 h-40 bg-white/5 rounded-full blur-[60px] pointer-events-none" />
        </div>
        {/* Phone outer glow */}
        <div className="absolute -inset-8 bg-white/5 rounded-[60px] blur-[40px] pointer-events-none -z-10" />
      </div>
    </div>
  );
}

/* ─── Trust Badges ─── */
const trustBadgeIcons = [Shield, CheckCircle2, Lock, Smartphone];

function TrustBadges() {
  const t = useLang();
  return (
    <section className="py-12 lg:py-16">
      <div className="max-w-4xl mx-auto px-5">
        <div className="glass rounded-2xl p-4 lg:p-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 lg:gap-4">
            {t.trust.map((label, i) => {
              const Icon = trustBadgeIcons[i];
              return (
                <div key={i} className="flex items-center gap-2.5 justify-center py-2">
                  <div className="w-8 h-8 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-green-400" />
                  </div>
                  <span className="text-xs lg:text-sm text-gray-400 font-medium">{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Bento Feature Grid ─── */
const featureIcons = [Mic, Globe, Cpu, WifiOff, Fingerprint];
const featureColors = ['violet', 'blue', 'cyan', 'amber', 'rose'];
const featureSpans = ['md:col-span-2', 'md:col-span-1', 'md:col-span-1', 'md:col-span-1', 'md:col-span-1'];

const colorMap: Record<string, { bg: string; border: string; text: string; glow: string }> = {
  violet: { bg: 'bg-violet-500/10', border: 'border-violet-500/20', text: 'text-violet-400', glow: 'from-violet-600' },
  blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400', glow: 'from-blue-600' },
  cyan: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', text: 'text-cyan-400', glow: 'from-cyan-600' },
  amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', glow: 'from-amber-600' },
  rose: { bg: 'bg-rose-500/10', border: 'border-rose-500/20', text: 'text-rose-400', glow: 'from-rose-600' },
};

function BentoGrid() {
  const t = useLang();
  return (
    <section id="features" className="py-16 lg:py-24 relative">
      <div className="glow-orb glow-orb-blue w-[400px] h-[400px] -right-40 top-20" />
      <div className="max-w-5xl mx-auto px-5">
        <div className="text-center mb-12 lg:mb-16">
          <p className="text-sm font-semibold text-gray-400 tracking-widest uppercase mb-3">{t.bento.subtitle}</p>
          <h2 className="text-3xl lg:text-5xl font-bold tracking-tight text-text-primary">{t.bento.title1}<br /><span className="text-gray-500">{t.bento.title2}</span></h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {t.bento.cards.map((f, i) => {
            const Icon = featureIcons[i];
            const c = colorMap[featureColors[i]];
            const span = featureSpans[i];
            return (
              <div key={i} className={`${span} glass rounded-3xl p-6 lg:p-8 group transition-all duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:-translate-y-1 hover:scale-[1.01] hover:bg-white/10 cursor-default`}>
                <div className={`w-12 h-12 rounded-2xl ${c.bg} border ${c.border} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-500`}>
                  <Icon className={`w-5 h-5 ${c.text}`} />
                </div>
                <h3 className="text-lg lg:text-xl font-semibold text-text-primary mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─── Installation Steps ─── */
const stepIcons = [Download, Smartphone, Zap];

function InstallGuide() {
  const t = useLang();
  return (
    <section id="install" className="py-16 lg:py-24 relative">
      <div className="glow-orb glow-orb-violet w-[350px] h-[350px] -left-32 top-0" />
      <div className="max-w-4xl mx-auto px-5">
        <div className="text-center mb-12 lg:mb-16">
          <p className="text-sm font-semibold text-gray-400 tracking-widest uppercase mb-3">{t.install.subtitle}</p>
          <h2 className="text-3xl lg:text-5xl font-bold tracking-tight text-text-primary">{t.install.title1}<br /><span className="text-gray-500">{t.install.title2}</span></h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.install.steps.map((s, i) => {
            const Icon = stepIcons[i];
            return (
              <div key={i} className={`relative ${i < t.install.steps.length - 1 ? 'step-connector' : ''}`}>
                <div className="glass rounded-3xl p-6 lg:p-8 text-center group transition-all duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:-translate-y-1 hover:bg-white/10 h-full">
                  <div className="text-4xl font-black text-white/5 mb-4 select-none">0{i + 1}</div>
                  <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform duration-500">
                    <Icon className="w-6 h-6 text-gray-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-text-primary mb-2">{s.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─── Footer CTA ─── */
function FooterCTA() {
  const t = useLang();
  return (
    <section id="download" className="py-16 lg:py-24 relative">
      <div className="glow-orb glow-orb-violet w-[500px] h-[300px] left-1/2 -translate-x-1/2 top-10" />
      <div className="glow-orb glow-orb-blue w-[400px] h-[250px] left-1/3 top-20" />
      <div className="max-w-3xl mx-auto px-5">
        <div className="glass rounded-[32px] p-8 lg:p-14 text-center relative overflow-hidden">
          {/* Inner ambient glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-60 h-40 bg-white/10 rounded-full blur-[80px] pointer-events-none" />
          <h2 className="text-3xl lg:text-5xl font-bold tracking-tight text-text-primary mb-4 relative">{t.footerCTA.title1}<br />{t.footerCTA.title2}</h2>
          <p className="text-gray-400 mb-8 max-w-md mx-auto relative">{t.footerCTA.desc}</p>
          <div className="relative">
            <a href="#" className="cta-glow inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-white text-black font-semibold text-base lg:text-lg transition-all duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:shadow-2xl hover:shadow-white/20 hover:scale-[1.03] active:scale-[0.98] min-h-[56px]">
              <Download className="w-5 h-5" /> {t.footerCTA.btn}
            </a>
            <p className="text-xs text-gray-500 mt-4">{t.hero.version}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Footer ─── */
function Footer() {
  const t = useLang();
  return (
    <footer className="pb-8 pt-4">
      <div className="max-w-5xl mx-auto px-5">
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-black border border-white/10 flex items-center justify-center overflow-hidden">
               <img src={logoUrl} alt="Theo AI" className="w-full h-full object-cover" />
            </div>
            <span className="text-sm text-gray-500">© 2026 Theo AI. All rights reserved.</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="text-xs text-gray-500 hover:text-gray-300 transition-colors duration-300">{t.footer.privacy}</a>
            <a href="#" className="text-xs text-gray-500 hover:text-gray-300 transition-colors duration-300">{t.footer.terms}</a>
            <a href="#" className="text-xs text-gray-500 hover:text-gray-300 transition-colors duration-300">{t.footer.contact}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ─── Main App ─── */
export default function App() {
  const [lang, setLang] = useState<Lang>('ru');

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      <div className="relative min-h-screen bg-[#121212]">
        {/* Global ambient orbs */}
        <div className="glow-orb glow-orb-violet w-[600px] h-[600px] -top-40 -left-40" />
        <div className="glow-orb glow-orb-blue w-[500px] h-[500px] top-[30%] -right-40" />
        <div className="glow-orb glow-orb-cyan w-[400px] h-[400px] bottom-[10%] -left-32" />

        <Navbar />

        {/* ── Hero ── */}
        <header className="relative pt-28 lg:pt-36 pb-8 lg:pb-16 overflow-hidden">
          <div className="max-w-6xl mx-auto px-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
              {/* Copy */}
              <div className="text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-subtle text-xs text-gray-300 font-medium mb-6">
                  <span className="relative flex h-2 w-2"><span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" /></span>
                  {translations[lang].hero.badge}
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-[64px] font-extrabold leading-[1.05] tracking-tight mb-6">
                  <span className="text-text-primary">{translations[lang].hero.title1}</span><br />
                  <span className="text-gray-400">{translations[lang].hero.title2}</span>
                </h1>
                <p className="text-base lg:text-lg text-gray-400 leading-relaxed max-w-lg mx-auto lg:mx-0 mb-8">
                  {translations[lang].hero.desc}
                </p>
                {/* CTA */}
                <div className="flex flex-col items-center lg:items-start gap-4">
                  <a href="#download" className="cta-glow inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-white text-black font-semibold text-base lg:text-lg transition-all duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:shadow-2xl hover:shadow-white/20 hover:scale-[1.03] active:scale-[0.98] min-h-[56px]">
                    <Download className="w-5 h-5" /> {translations[lang].hero.cta}
                  </a>
                  <p className="text-xs text-gray-500">{translations[lang].hero.version}</p>
                </div>
                {/* Social proof */}
                <div className="flex items-center gap-4 mt-8 justify-center lg:justify-start">
                  <div className="flex -space-x-2">
                    {['from-violet-400 to-purple-600','from-blue-400 to-cyan-600','from-emerald-400 to-teal-600','from-amber-400 to-orange-600'].map((g, i) => (
                      <div key={i} className={`w-8 h-8 rounded-full bg-gradient-to-br ${g} border-2 border-[#121212] flex items-center justify-center text-[10px] font-bold text-white`}>
                        {['A','M','K','S'][i]}
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => <span key={i} className="text-amber-400 text-xs">★</span>)}
                    </div>
                    <p className="text-xs text-gray-500">{translations[lang].hero.social}</p>
                  </div>
                </div>
              </div>
              {/* Phone */}
              <PhoneMockup />
            </div>
          </div>
          {/* Scroll indicator */}
          <div className="flex justify-center mt-12 lg:mt-16">
            <ChevronDown className="w-5 h-5 text-gray-600 animate-bounce" />
          </div>
        </header>

        <main>
          <TrustBadges />
          <BentoGrid />
          <InstallGuide />
          <FooterCTA />
        </main>

        <Footer />
      </div>
    </LangContext.Provider>
  );
}
