import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, User, Bot, Sparkles, ShieldCheck } from 'lucide-react';

const PublicChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    const addMessage = (text, type) => {
        setMessages(prev => [...prev, { id: Date.now() + Math.random(), type, text, time: new Date() }]);
    };

    const sendMessage = async (userMessage, hideUser = false) => {
      if (!userMessage.trim()) return;
      
      // Add user message to chat
      if (!hideUser) {
        addMessage(userMessage, 'user');
      }
      setInputValue('');
      setIsTyping(true);
      
      try {
        const response = await fetch('/api/chatbot', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json' 
          },
          body: JSON.stringify({ message: userMessage })
        });
        
        const data = await response.json();
        
        // Simulate natural typing delay
        setTimeout(() => {
          addMessage(data.response, 'bot');
          setIsTyping(false);
        }, 800);
        
      } catch (error) {
        setTimeout(() => {
          addMessage(
            "⚠️ Connection error. Please check your network.", 
            'bot'
          );
          setIsTyping(false);
        }, 800);
      }
    };

    const handleSend = () => {
        sendMessage(inputValue);
    };

    useEffect(() => {
      // API call on component mount for dynamic greeting
      sendMessage('hello', true);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end pointer-events-none">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: 50, scale: 0.9, filter: 'blur(10px)' }}
                        transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                        className="pointer-events-auto mb-4 w-[380px] h-[550px] bg-[#051412]/80 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_25px_80px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden overflow-y-hidden"
                    >
                        {/* Header */}
                        <div className="p-5 border-b border-white/10 bg-teal/5 flex items-center justify-between relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <ShieldCheck size={80} />
                            </div>
                            <div className="flex items-center gap-3 relative z-10">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal to-sky-400 flex items-center justify-center text-white shadow-[0_0_15px_rgba(0,229,200,0.4)]">
                                    <Bot size={22} />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-white flex items-center gap-2">
                                        CrymeX Assistant <Sparkles size={12} className="text-teal animate-pulse" />
                                    </div>
                                    <div className="text-[10px] text-teal font-black uppercase tracking-widest flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-teal animate-ping"></span> Online // Ready
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-white/40 hover:text-white transition-colors bg-white/5 p-1 rounded-lg"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div 
                            ref={scrollRef}
                            className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin scrollbar-thumb-teal/20"
                        >
                            {messages.map((msg) => (
                                <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`flex gap-2 max-w-[85%] ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${msg.type === 'user' ? 'bg-sky-500/10 text-sky-400' : 'bg-teal/10 text-teal'}`}>
                                            {msg.type === 'user' ? <User size={16} /> : <Bot size={16} />}
                                        </div>
                                        <div className={`p-3.5 rounded-2xl text-[13.5px] leading-relaxed shadow-sm ${msg.type === 'user' ? 'bg-sky-500/80 text-white rounded-tr-none' : 'bg-white/5 text-white/90 border border-white/10 rounded-tl-none'}`}>
                                            {msg.text}
                                            <div className={`text-[9px] mt-1.5 opacity-40 font-mono ${msg.type === 'user' ? 'text-right' : 'text-left'}`}>
                                                {msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {isTyping && (
                                <div className="flex justify-start">
                                    <div className="flex gap-2 p-3.5 bg-white/5 border border-white/10 rounded-2xl rounded-tl-none">
                                        <div className="w-1.5 h-1.5 bg-teal/60 rounded-full animate-bounce"></div>
                                        <div className="w-1.5 h-1.5 bg-teal/60 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                        <div className="w-1.5 h-1.5 bg-teal/60 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input Area */}
                        <div className="p-4 border-t border-white/10 bg-black/20">
                            <div className="relative flex items-center">
                                <input
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Type your security inquiry..."
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-teal/50 transition-all placeholder:text-white/20"
                                />
                                <button
                                    onClick={handleSend}
                                    className="absolute right-2 w-8 h-8 rounded-xl bg-teal text-[#0a1a18] flex items-center justify-center hover:scale-110 active:scale-90 transition-all"
                                >
                                    <Send size={14} />
                                </button>
                            </div>
                            <p className="text-[9px] text-white/20 text-center mt-3 uppercase tracking-tighter">Powered by CrymeX Intelligence Engine</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toggle Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className="pointer-events-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-teal to-[#14b8a6] text-[#0a1a18] flex items-center justify-center shadow-[0_10px_30px_rgba(0,180,160,0.4)] relative group overflow-hidden"
            >
                <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ type: 'spring', damping: 20 }}
                >
                    {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
                </motion.div>
                {!isOpen && (
                   <span className="absolute top-0 right-0 flex h-3 w-3 -mt-1 -mr-1">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                   </span>
                )}
                {/* Glow effect on hover */}
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            </motion.button>
        </div>
    );
};

export default PublicChatbot;
