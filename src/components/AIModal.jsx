import React, { useState, useRef, useEffect } from 'react';
import { MessageCircleQuestion, X, Send, ArrowLeft } from 'lucide-react';
import { useLang } from '../context/LangContext';

/**
 * Platform Help Bot ("مرشد خشبة")
 * Answers user questions instantly and guides them directly to the right section
 * without needing to search inside the platform or exposing internal AI mechanisms.
 */
export default function AIModal({ isOpen, setIsOpen, setActiveTab }) {
  const { lang, t, tr, isRtl } = useLang();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setMessages([
      {
        sender: 'bot',
        text: tr(
          'مرحباً بك في مرشد خشبة! اسألني أي سؤال حول بيع أو شراء الأخشاب والمخلفات، سلسلة التوريد من الشجرة إلى المنتج، تصميم الوحدات، أو الدفع وسأجيبك فوراً.',
          'Bienvenue dans le Guide Khashaba ! Posez votre question sur le bois, les résidus, la chaîne d\'approvisionnement ou les commandes.',
          'Welcome to Khashaba Guide! Ask any question about wood/waste trading, the supply chain, custom units, or payments for an instant answer.',
          'ⴰⵏⵙⵓⴼ ⵖⴻⵔ ⵓⵎⴰⵡⴰⵢ ⵏ ⵅⴰⵛⴰⴱⴰ! ⵙⴻⵇⵙⵉ ⵖⴻⴼ ⵓⵙⴰⵖⵓⵔ, ⵜⵓⵔⵙⵉⵏ, ⵏⴻⵖ ⵉⴼⴰⵔⵉⵙⴻⵏ.'
        ),
        suggestedTab: null
      }
    ]);
  }, [lang]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend) => {
    const query = textToSend || inputText;
    if (!query.trim()) return;

    const userMsg = { sender: 'user', text: query };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query, lang })
      });
      const data = await res.json();
      if (data.success) {
        setMessages(prev => [
          ...prev,
          { sender: 'bot', text: data.reply, suggestedTab: data.suggestedTab || null }
        ]);
      } else {
        setMessages(prev => [...prev, { sender: 'bot', text: tr('عذراً، تعذر جلب الإجابة.', 'Désolé, erreur.', 'Sorry, error.', 'ⵙⵓⵔⴼ-ⵉ, ⵜⵓⵛⵛⴹⴰ.') }]);
      }
    } catch {
      setMessages(prev => [...prev, { sender: 'bot', text: tr('تعذر الاتصال حالياً.', 'Connexion impossible.', 'Connection failed.', 'ⵓⵔ ⵢⴻⵣⵎⵉⵔ ⴰⴷ ⵢⴻⵇⵇⴻⵏ.') }]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    tr('كيف أبيع أو أشتري مخلفات الخشب؟', 'Vendre/acheter des résidus bois ?', 'How to buy/sell wood waste?', 'ⴰⴳⴷⵓⵣ ⵏ ⵜⵓⵔⵙⵉⵏ'),
    tr('اشرح سلسلة التوريد من الشجرة للمنتج', 'Chaîne de l\'arbre au produit', 'Tree to final product chain', 'ⴰⵣⵔⴰⵔ ⵙⴻⴳ ⵓⴷⴷⴰⴳ'),
    tr('كيف أصمم كشكاً أو وحدة بناء؟', 'Concevoir un kiosque 3D', 'Design a 3D building unit', 'ⴰⵙⴻⵖⵡⴻⵏ 3D'),
    tr('ما هي طرق الدفع المتاحة؟', 'Modes de paiement CIB/Edahabia', 'Available payment methods', 'ⴰⵅⴻⵍⵍⴻⵚ CIB')
  ];

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label={t('helpBotName')}
          className={`fixed bottom-6 ${isRtl ? 'left-6' : 'right-6'} z-50 flex items-center gap-2.5 px-4 py-3 bg-[#173F35] text-white rounded-full shadow-2xl hover:bg-[#4C956C] border-2 border-[#BA824A] transition-all hover:scale-105 cursor-pointer`}
        >
          <MessageCircleQuestion className="w-5 h-5 text-amber-300" />
          <span className="font-bold text-xs font-cairo">{t('helpBotName')}</span>
        </button>
      )}

      {isOpen && (
        <div className={`fixed bottom-6 ${isRtl ? 'left-6' : 'right-6'} z-50 w-96 max-w-[calc(100vw-3rem)] h-[540px] bg-white dark:bg-[#1f2824] rounded-2xl shadow-2xl border border-[#BA824A]/40 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200`}>
          
          <div className="p-3.5 bg-[#173F35] text-white flex items-center justify-between border-b border-[#BA824A]/30">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#BA824A]/20 border border-[#BA824A] flex items-center justify-center">
                <MessageCircleQuestion className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h3 className="text-xs font-bold leading-tight">{t('helpBotName')}</h3>
                <p className="text-[10px] text-white/75">{t('helpBotSubtitle')}</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              aria-label={tr('إغلاق نافذة المرشد', 'Fermer le guide', 'Close guide', 'Mdel')}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-3 py-2 bg-[#F5F1E8] dark:bg-[#173F35]/40 border-b border-[#BA824A]/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {quickPrompts.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSend(prompt)}
                className="whitespace-nowrap px-2.5 py-1 text-[10px] font-semibold bg-white dark:bg-[#252D2A] text-[#173F35] dark:text-[#F5F1E8] rounded-full border border-gray-200 dark:border-gray-700 hover:border-[#BA824A] transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="flex-1 p-3 overflow-y-auto space-y-3 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col gap-1 ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl leading-relaxed whitespace-pre-line ${
                    m.sender === 'user'
                      ? 'bg-[#173F35] text-white rounded-br-none'
                      : 'bg-[#F5F1E8] dark:bg-[#283530] text-gray-800 dark:text-gray-100 rounded-bl-none border border-gray-200/50 dark:border-gray-700/50'
                  }`}
                >
                  {m.text}
                </div>
                {m.suggestedTab && setActiveTab && (
                  <button
                    type="button"
                    onClick={() => { setActiveTab(m.suggestedTab); setIsOpen(false); }}
                    className="px-2.5 py-1 rounded-lg bg-[#BA824A]/20 text-[#173F35] dark:text-[#D8A472] font-bold text-[10px] flex items-center gap-1 hover:bg-[#BA824A]/30 cursor-pointer"
                  >
                    <span>{tr('الانتقال مباشرة إلى القسم', 'Aller à la section', 'Go directly to section', 'Ddu ɣer uḥric')}</span>
                    <ArrowLeft className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-gray-400 text-xs">
                {tr('جاري جلب الإجابة...', 'Recherche en cours...', 'Finding answer...', 'ⴰⵏⴰⴷⵉ...')}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-2.5 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#1b2320]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={tr('اكتب سؤالك هنا...', 'Posez votre question...', 'Type your question...', 'ⴰⵔⵓ ⴰⵙⴻⵇⵙⵉ-ⵉⴽ...')}
                className="flex-1 px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#252D2A] border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:border-[#4C956C] text-gray-800 dark:text-gray-100"
              />
              <button
                type="submit"
                aria-label={tr('إرسال', 'Envoyer', 'Send', 'ⴰⵣⴻⵏ')}
                disabled={loading || !inputText.trim()}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl disabled:opacity-40 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>
      )}
    </>
  );
}
