import "./ChatMessage.css";

export default function ChatMessage({ role, content, timestamp }) {
    const isUser = role === "user";
    return (
        <div className={`cm-wrapper ${isUser ? "cm-user" : "cm-assistant"}`}>
            {!isUser && (
                <div className="cm-avatar">
                    <span>AI</span>
                </div>
            )}
            <div className="cm-bubble">
                <p className="cm-text">{content}</p>
                <span className="cm-time">{timestamp}</span>
            </div>
        </div>
    );
}