import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, User, HelpCircle, PhoneCall } from 'lucide-react';
import { useLang } from '../context/LangContext';

export default function AIModal({ isOpen, setIsOpen }) {
  const { lang, t, isRtl } = useLang();
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: lang === 'fr'
        ? 'Bonjour ! Je suis KHASHABA AI, votre assistant spécialisé en économie circulaire et valorisation du bois en Algérie. Comment puis-je vous aider aujourd\'hui ?'
        : (lang === 'en'
          ? 'Hello! I am KHASHABA AI, your circular economy & wood valorization assistant in Algeria. How can I help you today?'
          : 'مرحباً بك! أنا «KHASHABA AI»، مساعدك الذكي المتخصص في الاقتصاد الدائري واللوجستيك وتثمين مخلفات الخشب بالجزائر. كيف يمكنني إفادتك اليوم؟')
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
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
        setMessages(prev => [...prev, { sender: 'ai', text: data.reply }]);
      } else {
        setMessages(prev => [...prev, { sender: 'ai', text: 'عذراً، حدث خطأ في معالجة طلبك.' }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'ai', text: 'تعذر الاتصال بخادم المساعد الذكي حالياً.' }]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    'كيف أسجل مخلفات النجارة لورشتي؟',
    'ما هي أسعار ومواصفات ألواح EcoBoard؟',
    'كيف أصمم كشكاً تجارياً مسبق الصنع؟',
    'ما هي شروط الدفع بالبطاقة الذهبية و CIB؟'
  ];

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className={`fixed bottom-6 ${isRtl ? 'left-6' : 'right-6'} z-50 flex items-center gap-2.5 px-4 py-3 bg-[#173F35] text-white rounded-full shadow-2xl hover:bg-[#4C956C] border-2 border-[#BA824A] transition-all hover:scale-105 group`}
          title="مساعد خشبة الذكي"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-amber-300" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full animate-ping" />
          </div>
          <span className="font-bold text-xs font-cairo">KHASHABA AI</span>
          <span className="text-[10px] bg-[#BA824A] px-1.5 py-0.5 rounded-full font-mono">BETA</span>
        </button>
      )}

      {/* Chat Window Modal */}
      {isOpen && (
        <div className={`fixed bottom-6 ${isRtl ? 'left-6' : 'right-6'} z-50 w-96 max-w-[calc(100vw-3rem)] h-[540px] bg-white dark:bg-[#1f2824] rounded-2xl shadow-2xl border border-[#BA824A]/40 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200`}>
          
          {/* Header */}
          <div className="p-3.5 bg-[#173F35] text-white flex items-center justify-between border-b border-[#BA824A]/30">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#BA824A]/20 border border-[#BA824A] flex items-center justify-center">
                <Bot className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h3 className="text-xs font-bold leading-tight flex items-center gap-1.5">
                  <span>KHASHABA AI</span>
                  <span className="text-[9px] bg-[#4C956C] px-1.5 py-0.2 rounded font-mono">24/7</span>
                </h3>
                <p className="text-[10px] text-white/70">مساعد الاقتصاد الدائري واللوجستيك الأخضر</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              aria-label="إغلاق نافذة المساعد الذكي"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Suggestions */}
          <div className="px-3 py-2 bg-[#F5F1E8] dark:bg-[#173F35]/40 border-b border-[#BA824A]/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {quickPrompts.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSend(prompt)}
                className="whitespace-nowrap px-2.5 py-1 text-[10px] font-semibold bg-white dark:bg-[#252D2A] text-[#173F35] dark:text-[#F5F1E8] rounded-full border border-gray-200 dark:border-gray-700 hover:border-[#BA824A] transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-3 overflow-y-auto space-y-3 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-2 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'ai' && (
                  <div className="w-6 h-6 rounded-full bg-[#173F35] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] p-3 rounded-2xl leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#173F35] text-white rounded-br-none'
                      : 'bg-[#F5F1E8] dark:bg-[#283530] text-gray-800 dark:text-gray-100 rounded-bl-none border border-gray-200/50 dark:border-gray-700/50'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2 items-center text-gray-400 text-xs">
                <Bot className="w-4 h-4 animate-spin" />
                <span>جاري معالجة السؤال والبحث في قاعدة بيانات المنصة...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input & Escalation Footer */}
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
                placeholder="اسأل عن الخشب، الأسعار، بسكرة، القوانين..."
                className="flex-1 px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#252D2A] border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:border-[#4C956C] text-gray-800 dark:text-gray-100"
              />
              <button
                type="submit"
                aria-label="إرسال الرسالة"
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
