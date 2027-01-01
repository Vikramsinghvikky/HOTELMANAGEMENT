import React, { useState } from 'react';
import { MessageSquare, X, Send, Sparkles, Plus } from 'lucide-react';
import { api } from '../services/api';
import { useDiet } from '../context/DietContext';
import { useLanguage } from '../i18n/LanguageContext';
import { formatINR } from '../utils/formatINR';

const QUICK_PROMPTS = [
  'Less spicy veg combo for 2 under ₹600',
  'Best high-protein non-veg starter',
  'Mild sweet drink for kids',
];

export function AIMenuWaiter({ menu = [], restrictions = [], onAddDish }) {
  const { dietMode } = useDiet();
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Namaste! Ask me for dish recommendations, spice levels, or budget combos.',
      dishes: [],
    },
  ]);

  const sendQuery = async (text) => {
    const q = (text || input).trim();
    if (!q || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: q, dishes: [] }]);
    setLoading(true);
    try {
      const res = await api.aiMenuChat({
        message: q,
        language: lang,
        diet_mode: dietMode,
        restrictions,
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.reply,
          mode: res.mode,
          dishes: res.suggested_dishes || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: err.message || 'Unable to reach AI Waiter right now.', dishes: [] },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 px-4 py-3 rounded-full bg-[#6B0D1D] hover:bg-[#981122] border-2 border-[#F1B434] text-white text-xs font-bold uppercase tracking-wider shadow-2xl flex items-center gap-2 cursor-pointer"
      >
        <Sparkles className="w-4 h-4 text-[#F1B434]" />
        Ask AI Waiter
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md h-[80vh] sm:h-[560px] bg-[#FBF8F4] rounded-t-3xl sm:rounded-3xl border-2 border-[#D4A843] shadow-2xl flex flex-col overflow-hidden">
            <div className="bg-[#6B0D1D] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#F1B434]" />
                <span className="font-display text-lg uppercase tracking-wide">AI Menu Waiter</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 flex gap-1.5 overflow-x-auto custom-scroll">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => sendQuery(qp)}
                  className="px-2.5 py-1 rounded-full bg-white border border-amber-300 text-[11px] font-semibold text-[#3B2012] whitespace-nowrap cursor-pointer hover:bg-amber-100"
                >
                  {qp}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#981122] text-white'
                        : 'bg-white border border-stone-200 text-[#160808]'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.dishes?.length > 0 && (
                    <div className="mt-2 w-full flex flex-col gap-1.5">
                      {m.dishes.map((s) => {
                        const fullDish = menu.find((d) => d.backendId === s.id);
                        if (!fullDish) return null;
                        return (
                          <div
                            key={s.id}
                            className="rounded-xl bg-white border border-[#D4A843]/50 p-2 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-[#160808] block truncate">
                                {fullDish.name}
                              </span>
                              <span className="text-[10px] text-stone-500 block truncate">
                                {s.reason}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => onAddDish?.(fullDish)}
                              className="px-2.5 py-1 rounded-full bg-[#F1B434] text-[#160808] text-[10px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              {formatINR(fullDish.price)}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
              {loading && <p className="text-xs text-stone-400">Thinking...</p>}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuery();
              }}
              className="p-3 bg-white border-t border-stone-200 flex items-center gap-2"
            >
              <input
                type="text"
                maxLength={500}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for spicy, mild, budget..."
                className="flex-1 px-3.5 py-2 rounded-full bg-stone-100 text-xs focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="p-2.5 rounded-full bg-[#981122] text-white cursor-pointer disabled:opacity-50"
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
