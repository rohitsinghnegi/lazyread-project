import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Sparkles, FileText, HelpCircle, Loader } from 'lucide-react';

interface Message {
    id: string;
    role: 'user' | 'ai';
    content: string;
    timestamp: number;
}

interface AIPanelProps {
    onClose: () => void;
    selectedText?: string;
    currentPageText?: string;
}

export default function AIPanel({ onClose, selectedText }: AIPanelProps) {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 'welcome',
            role: 'ai',
            content: 'Hi! I\'m your AI reading assistant. I can help you summarize pages or explain complex text. Select some text or ask me a question!',
            timestamp: Date.now()
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg: Message = {
            id: crypto.randomUUID(),
            role: 'user',
            content: input,
            timestamp: Date.now()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        // Mock AI response for now
        setTimeout(() => {
            const aiMsg: Message = {
                id: crypto.randomUUID(),
                role: 'ai',
                content: `I'm a placeholder AI. You asked: "${userMsg.content}". In the next step, I'll be connected to a real API!`,
                timestamp: Date.now()
            };
            setMessages(prev => [...prev, aiMsg]);
            setIsLoading(false);
        }, 1000);
    };

    const handleExplain = () => {
        if (!selectedText) return;
        setInput(`Explain this: "${selectedText.substring(0, 100)}..."`);
        // In real impl, trigger immediately
    };

    const handleSummarize = () => {
        setInput('Summarize this page');
        // In real impl, trigger immediately
    };

    return (
        <div className="ai-panel">
            <div className="ai-header">
                <div className="ai-title">
                    <Sparkles size={18} className="ai-icon" />
                    <h2>AI Assistant</h2>
                </div>
                <button onClick={onClose} className="close-btn">
                    <X size={18} />
                </button>
            </div>

            <div className="ai-messages">
                {messages.map(msg => (
                    <div key={msg.id} className={`message ${msg.role}`}>
                        <div className="message-content">{msg.content}</div>
                        <div className="message-time">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="message ai loading">
                        <Loader size={16} className="spin" />
                        <span>Thinking...</span>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="ai-suggestions">
                {selectedText && (
                    <button onClick={handleExplain} className="suggestion-btn">
                        <HelpCircle size={14} />
                        Explain Selection
                    </button>
                )}
                <button onClick={handleSummarize} className="suggestion-btn">
                    <FileText size={14} />
                    Summarize Page
                </button>
            </div>

            <div className="ai-input-area">
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a question..."
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                        }
                    }}
                />
                <button onClick={handleSend} disabled={!input.trim() || isLoading} className="send-btn">
                    <Send size={18} />
                </button>
            </div>
        </div>
    );
}
