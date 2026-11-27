import React, { useState, useEffect } from 'react';
import {
  Users, BookOpen, ExternalLink, ShieldCheck, MessageSquare,
  FileText, Send, Building2, MapPin, Search
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

export default function CommunityHubPage() {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLang();

  const [activeTabSub, setActiveTabSub] = useState('resources'); // 'resources', 'articles', 'partners', 'messages'
  const [resources, setResources] = useState([]);
  const [articles, setArticles] = useState([]);
  const [partners, setPartners] = useState([]);

  // Messages
  const [conversations, setConversations] = useState([]);
  const [selectedConvo, setSelectedConvo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [verifyingId, setVerifyingId] = useState(null);
  const [verifyResults, setVerifyResults] = useState({});

  useEffect(() => {
    fetch('/api/community/official-resources')
      .then(res => res.json())
      .then(data => {
        if (data.success) setResources(data.resources);
      })
      .catch(console.error);

    fetch('/api/community/articles')
      .then(res => res.json())
      .then(data => {
        if (data.success) setArticles(data.articles);
      })
      .catch(console.error);

    fetch('/api/community/verified-partners')
      .then(res => res.json())
      .then(data => {
        if (data.success) setPartners(data.partners);
      })
      .catch(console.error);
  }, []);

  const loadConversations = () => {
    const token = localStorage.getItem('khashaba_token');
    if (!token) return;

    fetch('/api/community/conversations', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.conversations.length > 0) {
          setConversations(data.conversations);
          if (!selectedConvo) loadMessages(data.conversations[0].id);
        }
      })
      .catch(console.error);
  };

  const loadMessages = (convoId) => {
    const token = localStorage.getItem('khashaba_token');
    fetch(`/api/community/conversations/${convoId}/messages`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setSelectedConvo(convoId);
          setMessages(data.messages);
        }
      })
      .catch(console.error);
  };

  useEffect(() => {
    if (activeTabSub === 'messages' && isAuthenticated) {
      loadConversations();
    }
  }, [activeTabSub, isAuthenticated]);

  const handleVerifyResource = async (e, resItem) => {
    e.preventDefault();
    e.stopPropagation();
    setVerifyingId(resItem.id);
    try {
      const response = await fetch('/api/community/official-resources/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: resItem.url })
      });
      const data = await response.json();
      if (data.success) {
        setVerifyResults(prev => ({ ...prev, [resItem.id]: data.verification }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setVerifyingId(null);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    const token = localStorage.getItem('khashaba_token');
    try {
      const res = await fetch('/api/community/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          conversationId: selectedConvo,
          messageText: replyText
        })
      });
      const data = await res.json();
      if (data.success) {
        setReplyText('');
        loadMessages(selectedConvo);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-xs">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#173F35] dark:text-[#F5F1E8]">
              مجتمع خشبة ومركز الموارد الرسمية
            </h1>
            <span className="text-xs bg-[#BA824A]/20 text-[#BA824A] px-2.5 py-0.5 rounded-full font-bold">
              معارف وروابط جزائرية
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
            دليل الهيئات الحكومية الشريكة، مقالات الاقتصاد الدائري، دليل المهنيين، والمراسلة الآمنة
          </p>
        </div>

        {/* Subtabs Navigation */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-100 dark:bg-[#252D2A] rounded-2xl">
          <button
            onClick={() => setActiveTabSub('resources')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeTabSub === 'resources' ? 'bg-[#173F35] text-white dark:bg-[#4C956C]' : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            الموارد الرسمية
          </button>
          <button
            onClick={() => setActiveTabSub('articles')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeTabSub === 'articles' ? 'bg-[#173F35] text-white dark:bg-[#4C956C]' : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            المقالات والأدلة
          </button>
          <button
            onClick={() => setActiveTabSub('partners')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeTabSub === 'partners' ? 'bg-[#173F35] text-white dark:bg-[#4C956C]' : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            دليل الشركاء
          </button>
          <button
            onClick={() => setActiveTabSub('messages')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeTabSub === 'messages' ? 'bg-[#173F35] text-white dark:bg-[#4C956C]' : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            المراسلة
          </button>
        </div>
      </div>

      {/* SUBTAB 1: OFFICIAL ALGERIAN RESOURCES */}
      {activeTabSub === 'resources' && (
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            روابط رسمية مباشرة للهيئات العمومية والمؤسسات الوطنية في الجزائر ذات الصلة بالاقتصاد الدائري، تسيير النفايات، التجارة الإلكترونية، والدفع الرقمي:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {resources.map((res) => (
              <a
                key={res.id}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-5 bg-white dark:bg-[#252D2A] rounded-2xl border border-gray-200 dark:border-gray-800 hover:border-[#BA824A] shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between text-gray-400 mb-2">
                    <span className="text-[10px] font-bold text-[#4C956C] bg-green-50 dark:bg-green-950/40 px-2 py-0.5 rounded-full">
                      {res.category}
                    </span>
                    <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-[#BA824A] transition-colors" />
                  </div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white group-hover:text-[#173F35] dark:group-hover:text-[#4C956C]">
                    {res.nameAr}
                  </h3>
                  <div className="text-[10px] text-gray-400 font-mono mt-0.5">{res.nameFr}</div>
                  <p className="text-gray-600 dark:text-gray-300 text-[11px] mt-2 line-clamp-3 leading-relaxed">
                    {res.descriptionAr}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#BA824A] font-bold flex items-center gap-1">
                      <span>زيارة البوابة الرسمية</span>
                      <ExternalLink className="w-3 h-3" />
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleVerifyResource(e, res)}
                      disabled={verifyingId === res.id}
                      className="px-2.5 py-1 rounded-lg bg-[#173F35]/10 hover:bg-[#173F35] hover:text-white dark:bg-[#4C956C]/20 dark:text-[#68B087] font-bold text-[10px] transition-colors"
                    >
                      {verifyingId === res.id ? 'جاري الفحص...' : 'فحص حي للرابط'}
                    </button>
                  </div>

                  {verifyResults[res.id] && (
                    <div className={`p-2 rounded-lg text-[10px] font-mono ${
                      verifyResults[res.id].reachable
                        ? 'bg-green-50 text-green-800 dark:bg-green-950/30 dark:text-green-300'
                        : 'bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300'
                    }`}>
                      {verifyResults[res.id].reachable
                        ? `✓ متصل (HTTP ${verifyResults[res.id].statusCode} • ${verifyResults[res.id].latencyMs}ms)`
                        : `⚠ ${verifyResults[res.id].error || 'تعذر الوصول'}`}
                    </div>
                  )}
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 2: ARTICLES & KNOWLEDGE HUB */}
      {activeTabSub === 'articles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {articles.map((art) => (
            <div key={art.id} className="bg-white dark:bg-[#252D2A] rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-xs space-y-3">
              <img src={art.image} alt={art.title} className="w-full h-48 object-cover" />
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between text-gray-400 text-[11px]">
                  <span className="font-bold text-[#BA824A]">{art.category}</span>
                  <span>{art.readTimeMinutes} دقائق قراءة • {art.publishedDate}</span>
                </div>
                <h3 className="text-base font-black text-gray-900 dark:text-white leading-snug">
                  {art.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-xs leading-relaxed">
                  {art.summary}
                </p>
                <div className="pt-2 text-xs text-gray-500 font-mono">
                  بقلم: {art.author}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB 3: VERIFIED PARTNERS DIRECTORY */}
      {activeTabSub === 'partners' && (
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            قائمة الورشات والمصانع المعتمدة رسمياً بشارة التوثيق المهني بعد مراجعة السجل التجاري والبطاقة الجبائية:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {partners.map((p) => (
              <div key={p.id} className="p-5 bg-white dark:bg-[#252D2A] rounded-2xl border border-gray-200 dark:border-gray-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-gray-900 dark:text-white">{p.name}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300">
                    {p.membershipTier || 'شريك بيئي'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-500 text-[11px]">
                  <MapPin className="w-3.5 h-3.5 text-[#BA824A]" />
                  <span>{p.wilaya}</span>
                </div>
                <div className="text-[10px] text-gray-400 font-mono">
                  السجل التجاري: {p.commercialRegister}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 4: MESSAGING */}
      {activeTabSub === 'messages' && (
        <div>
          {!isAuthenticated ? (
            <div className="text-center py-12 bg-white dark:bg-[#252D2A] rounded-2xl border border-gray-200 dark:border-gray-800 space-y-2">
              <MessageSquare className="w-10 h-10 text-gray-400 mx-auto" />
              <p className="font-bold">يرجى تسجيل الدخول للوصول إلى نظام المحادثات والمراسلة الداخلية الآمنة</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-white dark:bg-[#252D2A] rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm h-[480px]">
              
              {/* Convo list */}
              <div className="md:col-span-4 border-l border-gray-200 dark:border-gray-800 p-3 overflow-y-auto space-y-1">
                <div className="font-bold text-xs p-2 text-gray-400">المحادثات النشطة</div>
                {conversations.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => loadMessages(c.id)}
                    className={`w-full text-right p-3 rounded-xl transition-colors ${
                      selectedConvo === c.id ? 'bg-[#173F35] text-white dark:bg-[#4C956C]' : 'hover:bg-gray-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="font-bold text-xs line-clamp-1">{c.subject}</div>
                    <div className="text-[10px] opacity-70 mt-1 line-clamp-1">{c.lastMessage}</div>
                  </button>
                ))}
              </div>

              {/* Chat Thread */}
              <div className="md:col-span-8 flex flex-col justify-between p-4 h-full">
                <div className="flex-1 overflow-y-auto space-y-2.5 p-2">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${m.senderId === user?.id ? 'items-end' : 'items-start'}`}
                    >
                      <div className={`p-3 rounded-2xl max-w-[80%] ${
                        m.senderId === user?.id
                          ? 'bg-[#173F35] text-white rounded-br-none'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-none'
                      }`}>
                        {m.text}
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="pt-3 border-t border-gray-100 dark:border-gray-800 flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="اكتب ردك هنا..."
                    className="flex-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#1a211e]"
                  />
                  <button
                    type="submit"
                    className="p-2.5 bg-[#173F35] text-white rounded-xl hover:bg-[#4C956C]"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>

            </div>
          )}
        </div>
      )}

    </div>
  );
}
