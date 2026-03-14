import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Bot, Send, Trash2 } from "lucide-react";
import { setInput, addMessage, setTyping, clearChat } from "../../store/slices/chatSlice";
import { setFormFromChat, setAiFollowups } from "../../store/slices/interactionSlice";
import { sendChatMessage } from "../../services/api";
import ChatMessage from "./ChatMessage";
import "./AIAssistant.css";

export default function AIAssistant() {
    const dispatch = useDispatch();
    const { messages, input, isTyping } = useSelector((s) => s.chat);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    const handleSend = async () => {
        const text = input.trim();
        if (!text) return;

        dispatch(addMessage({ role: "user", content: text }));
        dispatch(setInput(""));
        dispatch(setTyping(true));

        try {
            const history = messages.map((m) => ({ role: m.role, content: m.content }));
            const { data } = await sendChatMessage(text, history);

            dispatch(setTyping(false));
            dispatch(addMessage({ role: "assistant", content: data.reply }));

            // If the agent returned form fields, sync them to the form
            if (data.form_data) {
                dispatch(setFormFromChat(data.form_data));
            }
            // If the agent returned AI follow-up suggestions
            if (data.followup_suggestions?.length) {
                dispatch(setAiFollowups(data.followup_suggestions));
            }
        } catch {
            dispatch(setTyping(false));
            dispatch(
                addMessage({
                    role: "assistant",
                    content: "Sorry, I couldn't process that. Please try again.",
                })
            );
        }
    };

    return (
        <div className="aia-card">
            {/* ── Header ── */}
            <div className="aia-header">
                <div className="aia-header-left">
                    <div className="aia-icon">
                        <Bot size={15} />
                    </div>
                    <div>
                        <div className="aia-title">AI Assistant</div>
                        <div className="aia-subtitle">Log interaction via chat</div>
                    </div>
                </div>
                <button className="aia-clear-btn" onClick={() => dispatch(clearChat())} title="Clear chat">
                    <Trash2 size={13} />
                </button>
            </div>

            {/* ── Messages ── */}
            <div className="aia-messages">
                {messages.length === 0 && (
                    <div className="aia-placeholder">
                        <p>
                            Log interaction details here (e.g., "Met Dr. Smith, discussed
                            Product X efficacy, positive sentiment, shared brochure") or ask
                            for help.
                        </p>
                    </div>
                )}
                {messages.map((m) => (
                    <ChatMessage key={m.id} {...m} />
                ))}
                {isTyping && (
                    <div className="aia-typing">
                        <div className="aia-avatar-sm"><Bot size={11} /></div>
                        <div className="aia-typing-dots">
                            <span /><span /><span />
                        </div>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            {/* ── Input ── */}
            <div className="aia-input-row">
                <input
                    className="aia-input"
                    placeholder="Describe interaction..."
                    value={input}
                    onChange={(e) => dispatch(setInput(e.target.value))}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                />
                <button
                    className="aia-send-btn"
                    onClick={handleSend}
                    disabled={!input.trim()}
                >
                    <Send size={14} />
                    Log
                </button>
            </div>
        </div>
    );
}