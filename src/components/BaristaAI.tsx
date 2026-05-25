import React, { useState, useRef, useEffect } from 'react';
import { Send, Coffee, Info, RefreshCw, Cpu, UserCheck } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export default function BaristaAI() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: '¡Allianllachu, amigo/a! ☕✨ Bienvenido/a a nuestro rincón digital de Café Center en Andahuaylas. Soy tu Barista Virtual de Especialidad, y estoy aquí para presentarte los mejores sabores de nuestra carta y revivir las tradiciones de la tierra Chanka. ¿Te gustaría saber qué te recomiendo de maridaje, de dónde extraemos nuestros granos selectos, o tal vez conversar sobre la laguna de Pacucha? ¡Pregúntame con confianza!',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyCount, setHistoryCount] = useState(0);

  const endOfChatRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll on new chats
  useEffect(() => {
    endOfChatRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      role: 'user',
      text: textToSend,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      // Package conversation history for Gemini API context on server
      const chatHistory = messages
        .filter((msg) => msg.id !== 'welcome') // Skip first welcome to prevent pollution
        .map((msg) => ({
          role: msg.role,
          text: msg.text,
        }));

      const res = await fetch('/api/barista/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: chatHistory,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const modelMsg: ChatMessage = {
          id: 'model_' + Date.now(),
          role: 'model',
          text: data.text,
        };
        setMessages((prev) => [...prev, modelMsg]);
        setHistoryCount((prev) => prev + 1);
      } else {
        throw new Error();
      }
    } catch {
      // Graceful local error fallback handling
      const errorMsg: ChatMessage = {
        id: 'error_' + Date.now(),
        role: 'model',
        text: 'Disculpa, mi molino de café sufrió un leve percance térmico en los servidores de la nube. ¿Podrías repetir tu consulta o probar tocando alguno de los botones sugeridos?',
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendMessage(inputText);
    }
  };

  const handleSuggestionClick = (query: string) => {
    handleSendMessage(query);
  };

  const suggestions = [
    { label: '☕ Recomiéndame un café', q: '¿Qué cafés de especialidad o bebidas me sugieres de Café Center?' },
    { label: '🍰 Postres de Pacucha', q: '¿Tienen postres locales de Andahuaylas o inspirados en Pacucha?' },
    { label: '📍 ¿Dónde están ubicados?', q: '¿Cuál es la dirección física de Café Center en Andahuaylas y en qué horario atienden?' },
    { label: '💻 ¿Quién diseñó esta web?', q: '¿Quiénes son BerMatCode y AnthZz Berrocal y qué papel jugaron en este sitio interactivo?' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-20 space-y-8 animate-fade-in text-stone-850">
      
      {/* Visual Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex p-3 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-600 mb-2">
          <Coffee className="h-6 w-6 animate-bounce" />
        </div>
        <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">Barista Virtual de Café Center</h2>
        <p className="text-stone-500 text-sm">
          Pregúntale a nuestro sumiller experto de Andahuaylas sobre el origen de nuestros granos de especialidad Chanka, maridajes perfectos o mitología local.
        </p>
      </div>

      {/* Main chat box container */}
      <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-xl flex flex-col h-[520px] bg-gradient-to-b from-white to-stone-50">
        
        {/* Chat Header details */}
        <div className="p-4 bg-[#1c130d] border-b border-[#2d1e15] flex items-center justify-between text-white">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-full bg-amber-600 border border-amber-400 flex items-center justify-center text-stone-900 font-bold text-xs">
              AI
            </div>
            <div>
              <span className="block text-sm font-bold">Barista Inteligente</span>
              <span className="text-[10px] text-amber-400/95 font-mono uppercase tracking-widest flex items-center gap-1">
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping shrink-0" />
                Gemini 3.5 Active
              </span>
            </div>
          </div>
          <button
            onClick={() => {
              setMessages([
                {
                  id: 'welcome_' + Date.now(),
                  role: 'model',
                  text: 'Conversación reiniciada. ¿De qué café o tradición de Andahuaylas hablaremos hoy?',
                },
              ]);
              setHistoryCount(0);
            }}
            className="p-1 px-2.5 rounded-lg text-stone-400 text-xs border border-stone-800 hover:text-amber-400 hover:border-stone-700 font-mono transition-all flex items-center gap-1 cursor-pointer"
            title="Reiniciar chat"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>

        {/* Message scroll space */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-xs ${
                    isUser
                      ? 'bg-amber-600 text-stone-950 rounded-tr-none font-medium'
                      : 'bg-white border border-stone-250 text-stone-800 rounded-tl-none font-sans whitespace-pre-wrap'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}
          
          {/* Loading status representation */}
          {loading && (
            <div className="flex justify-start items-center space-x-3 text-stone-400 font-mono text-xs animate-pulse">
              <div className="h-6 w-10 flex items-center justify-center bg-stone-100 border border-stone-200 rounded-full">
                <span className="h-1 bg-amber-500 rounded-full w-1 animate-ping" />
                <span className="h-1 bg-amber-500 rounded-full w-1 animate-ping mx-0.5" />
                <span className="h-1 bg-amber-500 rounded-full w-1 animate-ping" />
              </div>
              <span className="text-[10px]">Tostando aroma, aguarda un instante...</span>
            </div>
          )}
          <div ref={endOfChatRef} />
        </div>

        {/* Dynamic Suggesters inside Chat bounds */}
        <div className="p-3 border-t border-stone-200 bg-stone-100 flex items-center gap-2 overflow-x-auto scrollbar-none">
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleSuggestionClick(s.q)}
              className="text-[11px] font-semibold bg-white text-stone-700 border border-stone-200 rounded-lg px-2.5 py-1.5 whitespace-nowrap hover:bg-amber-500 hover:text-stone-950 hover:border-amber-500 transition-all cursor-pointer shadow-xs"
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Input box form */}
        <div className="p-4 bg-white border-t border-stone-200 flex items-center space-x-3">
          <input
            type="text"
            placeholder="Pregunta sobre la carta, Pacucha, Sondor o reservas..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyPress}
            disabled={loading}
            className="flex-1 bg-stone-100 border border-stone-200 focus:border-amber-500 rounded-xl px-4 py-3 text-sm outline-none transition-all text-stone-800 disabled:opacity-60"
          />
          <button
            onClick={() => handleSendMessage(inputText)}
            disabled={!inputText.trim() || loading}
            className="p-3 bg-amber-500 hover:bg-amber-600 font-bold rounded-xl text-[#1c130d] disabled:opacity-40 transition-all cursor-pointer shadow-md shadow-amber-500/10 shrink-0"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </div>

      </div>

      {/* Trust & Educational notes about developers */}
      <div className="p-4 bg-stone-50 border border-stone-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-stone-500">
        <div className="flex items-center space-x-2.5">
          <Cpu className="h-5 w-5 text-amber-500 shrink-0" />
          <div>
            <p className="font-semibold text-stone-800">Sistema Seguro de AI Barista</p>
            <p>Implementado con autenticidad utilizando el SDK oficial de Google GenAI en el servidor.</p>
          </div>
        </div>
        <div className="flex items-center space-x-1.5 bg-white px-3 py-1.5 rounded-lg border border-stone-200 self-start sm:self-center font-mono">
          <UserCheck className="h-3.5 w-3.5 text-stone-500" />
          <span>Firma: <strong className="text-stone-700">BerMatCode & AnthZz</strong></span>
        </div>
      </div>

    </div>
  );
}
