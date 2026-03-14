import { useDispatch, useSelector } from "react-redux";
import { updateField } from "../../store/slices/interactionSlice";
import "./SentimentSelector.css";

const options = [
    { value: "Positive", icon: "😊", color: "#16a34a" },
    { value: "Neutral", icon: "😐", color: "#d97706" },
    { value: "Negative", icon: "😟", color: "#dc2626" },
];

export default function SentimentSelector() {
    const dispatch = useDispatch();
    const selected = useSelector((s) => s.interaction.form.sentiment);

    return (
        <div className="sentiment-group">
            {options.map((opt) => (
                <label
                    key={opt.value}
                    className={`sentiment-option ${selected === opt.value ? "active" : ""}`}
                    style={{ "--accent": opt.color }}
                >
                    <input
                        type="radio"
                        name="sentiment"
                        value={opt.value}
                        checked={selected === opt.value}
                        onChange={() => dispatch(updateField({ field: "sentiment", value: opt.value }))}
                    />
                    <span className="sentiment-icon">{opt.icon}</span>
                    <span className="sentiment-label">{opt.value}</span>
                </label>
            ))}
        </div>
    );
}