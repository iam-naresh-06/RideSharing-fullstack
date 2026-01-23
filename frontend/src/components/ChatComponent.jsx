import React, { useState, useEffect, useRef } from "react";
import { FiSend, FiX } from "react-icons/fi";
import { useAuth } from "../auth/AuthContext";
import socketService from "../utils/socketService";
import api from "../api/axios";
import "./css/ChatComponent.css";

export default function ChatComponent({ rideId, isOpen, onClose }) {
    const { auth } = useAuth();
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState("");
    const messagesEndRef = useRef(null);

    // Fetch history and Subscribe
    useEffect(() => {
        const loadHistory = async () => {
            try {
                const res = await api.get(`/api/chat/${rideId}`);
                setMessages(res.data);
            } catch (error) {
                console.error("Failed to load chat history", error);
            }
        };

        if (isOpen && rideId) {
            loadHistory();

            const subscription = socketService.subscribe(`/topic/chat/${rideId}`, (msg) => {
                const newMsg = JSON.parse(msg.body);
                setMessages((prev) => [...prev, newMsg]);
            });

            return () => {
                if (subscription) subscription.unsubscribe();
            };
        }
    }, [isOpen, rideId]);

    // Auto scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSend = () => {
        if (!inputText.trim()) return;

        const chatMessage = {
            rideId: rideId,
            senderEmail: auth.email,
            senderName: auth.name || "User",
            message: inputText.trim(),
        };

        socketService.sendMessage(`/app/chat/${rideId}`, chatMessage);
        setInputText("");
    };

    if (!isOpen) return null;

    return (
        <div className="chat-overlay">
            <div className="chat-container">

                {/* HEADER */}
                <div className="chat-header">
                    <h3>Chat with Driver</h3>
                    <button className="close-chat-btn" onClick={onClose}>
                        <FiX />
                    </button>
                </div>

                {/* MESSAGES */}
                <div className="chat-messages">
                    {messages.map((msg, index) => {
                        const isMe = msg.senderEmail === auth.email;
                        return (
                            <div
                                key={index}
                                className={`message-bubble ${isMe ? "message-right" : "message-left"}`}
                            >
                                <div>{msg.message}</div>
                                <div className="message-time">
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                {/* INPUT */}
                <div className="chat-input-area">
                    <input
                        type="text"
                        className="chat-input"
                        placeholder="Type a message..."
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    />
                    <button
                        className="send-btn"
                        onClick={handleSend}
                        disabled={!inputText.trim()}
                    >
                        <FiSend size={20} />
                    </button>
                </div>

            </div>
        </div>
    );
}
