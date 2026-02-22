import React, { useState, useEffect, useRef, useCallback } from "react";
import io from "socket.io-client";
import "../styles/Chatbot.css";

const SOCKET_URL = "http://localhost:5000";

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [socket, setSocket] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Auto-scroll to bottom
    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping, scrollToBottom]);

    // Socket connection
    useEffect(() => {
        const newSocket = io(SOCKET_URL, {
            transports: ["websocket", "polling"],
            reconnection: true,
        });

        newSocket.on("connect", () => setIsConnected(true));
        newSocket.on("disconnect", () => setIsConnected(false));

        newSocket.on("bot_message", (data) => {
            setIsTyping(false);
            setMessages((prev) => [
                ...prev,
                {
                    type: "bot",
                    content: data.message,
                    suggestions: data.suggestions,
                    timestamp: data.timestamp,
                },
            ]);
        });

        setSocket(newSocket);
        return () => newSocket.disconnect();
    }, []);

    // Focus input when panel opens
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 300);
        }
    }, [isOpen]);

    const sendMessage = (text) => {
        const msgText = text || inputValue.trim();
        if (!msgText || !socket) return;

        setMessages((prev) => [
            ...prev,
            { type: "user", content: msgText, timestamp: new Date().toISOString() },
        ]);
        setInputValue("");
        setIsTyping(true);
        socket.emit("user_message", { message: msgText });
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const clearChat = () => {
        setMessages([]);
        // Reconnect to get a fresh session
        if (socket) {
            socket.disconnect();
            socket.connect();
        }
    };

    const formatMessage = (text) => {
        if (!text) return "";
        return text
            .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
            .replace(/\n/g, "<br/>")
            .replace(/• /g, '<span class="ai-bullet">•</span> ');
    };

    const formatTime = (ts) => {
        if (!ts) return "";
        return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };

    return (
        <>
            {/* Toggle Button */}
            <button
                className={`ai-toggle-btn ${isOpen ? "ai-toggle-btn--active" : ""}`}
                onClick={() => setIsOpen(!isOpen)}
                title={isOpen ? "Close AI Assistant" : "Open AI Assistant"}
            >
                {isOpen ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                ) : (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 2a7 7 0 0 1 7 7c0 2.38-1.19 4.47-3 5.74V17a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 0 1 7-7z"></path>
                        <line x1="10" y1="22" x2="14" y2="22"></line>
                        <line x1="9" y1="17" x2="15" y2="17"></line>
                    </svg>
                )}
                {!isOpen && (
                    <span className="ai-toggle-label">AI</span>
                )}
            </button>

            {/* Side Panel */}
            <div className={`ai-panel ${isOpen ? "ai-panel--open" : ""}`}>
                {/* Header */}
                <div className="ai-panel-header">
                    <div className="ai-panel-header-left">
                        <div className="ai-panel-avatar">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 2a7 7 0 0 1 7 7c0 2.38-1.19 4.47-3 5.74V17a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 0 1 7-7z"></path>
                                <line x1="10" y1="22" x2="14" y2="22"></line>
                            </svg>
                        </div>
                        <div>
                            <h3 className="ai-panel-title">BizFlow AI</h3>
                            <span className={`ai-panel-status ${isConnected ? "ai-panel-status--online" : ""}`}>
                                <span className="ai-panel-status-dot"></span>
                                {isConnected ? "Online" : "Connecting..."}
                            </span>
                        </div>
                    </div>
                    <div className="ai-panel-header-actions">
                        <button className="ai-panel-action-btn" onClick={clearChat} title="New conversation">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 20h9"></path>
                                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                            </svg>
                        </button>
                        <button className="ai-panel-action-btn" onClick={() => setIsOpen(false)} title="Close">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="13 17 18 12 13 7"></polyline>
                                <polyline points="6 17 11 12 6 7"></polyline>
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Messages */}
                <div className="ai-panel-messages">
                    {messages.length === 0 && (
                        <div className="ai-panel-empty">
                            <div className="ai-panel-empty-icon">
                                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3">
                                    <path d="M12 2a7 7 0 0 1 7 7c0 2.38-1.19 4.47-3 5.74V17a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 0 1 7-7z"></path>
                                    <line x1="10" y1="22" x2="14" y2="22"></line>
                                </svg>
                            </div>
                            <p className="ai-panel-empty-title">Ask me anything</p>
                            <p className="ai-panel-empty-sub">I can answer questions, analyze your business data, and provide insights.</p>
                        </div>
                    )}

                    {messages.map((msg, idx) => (
                        <div
                            key={idx}
                            className={`ai-msg ${msg.type === "user" ? "ai-msg--user" : "ai-msg--bot"}`}
                        >
                            {msg.type === "bot" && (
                                <div className="ai-msg-avatar">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 2a7 7 0 0 1 7 7c0 2.38-1.19 4.47-3 5.74V17a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 0 1 7-7z"></path>
                                    </svg>
                                </div>
                            )}
                            <div className="ai-msg-content">
                                <div
                                    className="ai-msg-bubble"
                                    dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                                />
                                <span className="ai-msg-time">{formatTime(msg.timestamp)}</span>
                            </div>

                            {msg.suggestions && msg.suggestions.length > 0 && (
                                <div className="ai-msg-suggestions">
                                    {msg.suggestions.map((s, si) => (
                                        <button
                                            key={si}
                                            className="ai-suggestion-btn"
                                            onClick={() => sendMessage(s)}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}

                    {isTyping && (
                        <div className="ai-msg ai-msg--bot">
                            <div className="ai-msg-avatar">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M12 2a7 7 0 0 1 7 7c0 2.38-1.19 4.47-3 5.74V17a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 0 1 7-7z"></path>
                                </svg>
                            </div>
                            <div className="ai-msg-content">
                                <div className="ai-msg-bubble ai-typing">
                                    <span className="ai-typing-dot"></span>
                                    <span className="ai-typing-dot"></span>
                                    <span className="ai-typing-dot"></span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="ai-panel-input-area">
                    <div className="ai-panel-input-wrapper">
                        <textarea
                            ref={inputRef}
                            className="ai-panel-input"
                            placeholder="Ask BizFlow AI anything..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={handleKeyPress}
                            rows={1}
                            disabled={!isConnected}
                        />
                        <button
                            className="ai-send-btn"
                            onClick={() => sendMessage()}
                            disabled={!inputValue.trim() || !isConnected}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="22" y1="2" x2="11" y2="13"></line>
                                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                            </svg>
                        </button>
                    </div>
                    <span className="ai-panel-disclaimer">BizFlow AI can make mistakes. Verify important info.</span>
                </div>
            </div>

            {/* Backdrop for mobile */}
            {isOpen && <div className="ai-panel-backdrop" onClick={() => setIsOpen(false)} />}
        </>
    );
};

export default Chatbot;
