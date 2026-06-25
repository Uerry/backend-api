import React, { useState, useRef, useEffect } from 'react';
import { ChatbotService } from '../services/api';
import { Bot, Send, User } from 'lucide-react';

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Xin chào! Tôi là SmartBot. Tôi có thể giúp gì cho bạn hôm nay? (Bạn có thể hỏi về tồn kho, doanh thu...)' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { sender: 'user', text: userMessage }]);
    setIsTyping(true);

    try {
      const response = await ChatbotService.askChatbot(userMessage);
      setMessages(prev => [...prev, { sender: 'ai', text: response.reply }]);
    } catch (error) {
      setMessages(prev => [...prev, { sender: 'ai', text: `Lỗi kết nối tới AI: ${error.message}` }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <header className="topbar">
        <h1 className="page-title animate-slide-up">AI Trợ lý Quản lý</h1>
        <div className="user-profile glass-panel">
          <span className="avatar">A</span>
          <span>Admin</span>
        </div>
      </header>

      <div className="glass-panel animate-slide-up" style={{ 
        marginTop: '2rem', 
        display: 'flex', 
        flexDirection: 'column',
        height: 'calc(100vh - 160px)',
        overflow: 'hidden',
        padding: '0'
      }}>
        {/* Chat Header */}
        <div style={{ 
          padding: '1.5rem', 
          borderBottom: '1px solid rgba(128, 128, 128, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          background: 'rgba(59, 130, 246, 0.1)'
        }}>
          <div style={{ background: 'var(--color-primary)', padding: '10px', borderRadius: '50%', display: 'flex' }}>
            <Bot size={24} color="white" />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>SmartBot Assistant</h2>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-success)' }}>Trực tuyến</p>
          </div>
        </div>

        {/* Chat Messages */}
        <div style={{ 
          flex: 1, 
          overflowY: 'auto', 
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          {messages.map((msg, idx) => (
            <div key={idx} style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '8px',
              alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
              flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row',
              maxWidth: '80%'
            }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: msg.sender === 'user' ? 'var(--color-accent)' : 'var(--color-primary)',
                flexShrink: 0
              }}>
                {msg.sender === 'user' ? <User size={18} color="white"/> : <Bot size={18} color="white"/>}
              </div>
              <div style={{
                background: msg.sender === 'user' ? 'var(--color-primary)' : 'rgba(128, 128, 128, 0.15)',
                color: msg.sender === 'user' ? 'white' : 'inherit',
                padding: '12px 16px',
                borderRadius: '16px',
                borderBottomRightRadius: msg.sender === 'user' ? '4px' : '16px',
                borderBottomLeftRadius: msg.sender === 'ai' ? '4px' : '16px',
                boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                lineHeight: '1.5',
                whiteSpace: 'pre-wrap'
              }}>
                {msg.text}
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', alignSelf: 'flex-start' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={18} color="white"/>
              </div>
              <div style={{
                background: 'rgba(128, 128, 128, 0.15)', padding: '12px 16px', borderRadius: '16px', borderBottomLeftRadius: '4px'
              }}>
                <span style={{ animation: 'blink 1s infinite' }}>...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <div style={{ padding: '1.5rem', borderTop: '1px solid rgba(128, 128, 128, 0.2)' }}>
          <form onSubmit={handleSend} style={{ display: 'flex', gap: '10px' }}>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập câu hỏi của bạn (ví dụ: Tình hình doanh thu hôm nay thế nào?)" 
              style={{
                flex: 1,
                padding: '12px 20px',
                borderRadius: '30px',
                border: '1px solid rgba(128, 128, 128, 0.3)',
                background: 'rgba(128, 128, 128, 0.05)',
                color: 'inherit',
                fontSize: '1rem',
                outline: 'none',
                transition: 'border-color 0.3s'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(128, 128, 128, 0.3)'}
            />
            <button type="submit" disabled={isTyping || !input.trim()} style={{
              background: 'var(--color-primary)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '46px',
              height: '46px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: (isTyping || !input.trim()) ? 'not-allowed' : 'pointer',
              opacity: (isTyping || !input.trim()) ? 0.6 : 1,
              transition: 'transform 0.2s',
            }}
            onMouseOver={(e) => { if (!isTyping && input.trim()) e.currentTarget.style.transform = 'scale(1.05)' }}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <Send size={20} style={{ marginLeft: '2px' }}/>
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
