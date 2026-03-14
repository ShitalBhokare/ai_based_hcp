import { Save } from "lucide-react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { updateInteraction } from "../../services/api";
import { setError, setSelectedInteraction, setStatus } from "../../store/slices/historySlice";
import "./EditTab.css";

// ── Safely extract just the date part regardless of format ──
// Handles: "2026-03-14T00:00:00", "2026-03-14 00:00:00", "2026-03-14"
const toDateInput = (val) => {
    if (!val) return "";
    return val.split("T")[0].split(" ")[0];
};

// ── Safely extract HH:MM from "16:47:00" or "16:47" ──
const toTimeInput = (val) => {
    if (!val) return "";
    return val.slice(0, 5);
};

export default function EditTab() {
    const dispatch = useDispatch();
    const { selectedInteraction, status } = useSelector((s) => s.history);

    const set = (field) => (e) =>
        dispatch(setSelectedInteraction({ ...selectedInteraction, [field]: e.target.value }));

    const handleUpdate = async () => {
        if (!selectedInteraction) return;
        dispatch(setStatus("loading"));
        try {
            // ✅ Send only what the PUT schema expects
            const payload = {
                interaction_id: selectedInteraction.interaction_id,
                hcp_name: selectedInteraction.hcp_name,
                interaction_type: selectedInteraction.interaction_type,
                interaction_date: toDateInput(selectedInteraction.interaction_date),
                interaction_time: toTimeInput(selectedInteraction.interaction_time),
                attendees: selectedInteraction.attendees || "",
                topics: selectedInteraction.topics || "",
                materials: selectedInteraction.materials || "",
                samples: selectedInteraction.samples || "",
                sentiment: selectedInteraction.sentiment || "",
                outcomes: selectedInteraction.outcomes || "",
                followup: selectedInteraction.followup || "",
                summary: selectedInteraction.summary || "",
                entities: selectedInteraction.entities || "",
            };

            await updateInteraction(payload);
            dispatch(setStatus("success"));
            toast.success("Interaction updated successfully!");
        } catch (err) {
            const msg = err.response?.data?.message || "Failed to update interaction.";
            dispatch(setError(msg));
            toast.error(msg);
        }
    };

    const isLoading = status === "loading";

    if (!selectedInteraction) {
        return (
            <div className="et-empty">
                <p>Go to <strong>History</strong>, click the ✏️ edit button on a row, then come back here.</p>
            </div>
        );
    }

    const f = selectedInteraction;

    return (
        <div className="et-wrapper">
            <div className="et-header">
                <h2 className="et-title">Edit Interaction</h2>
                <p className="et-subtitle">Editing: <strong>{f.hcp_name}</strong></p>
            </div>

            {/* ── HCP Name + Type ── */}
            <div className="et-row-2col">
                <div className="et-field">
                    <label className="field-label">HCP Name</label>
                    <input className="field-input" value={f.hcp_name || ""} onChange={set("hcp_name")} />
                </div>
                <div className="et-field">
                    <label className="field-label">Interaction Type</label>
                    <select className="field-input" value={f.interaction_type || ""} onChange={set("interaction_type")}>
                        {["Meeting", "Call", "Visit", "Email", "Conference"].map((t) => (
                            <option key={t}>{t}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* ── Date + Time ── */}
            <div className="et-row-2col">
                <div className="et-field">
                    <label className="field-label">Date</label>
                    <input
                        className="field-input"
                        type="date"
                        value={toDateInput(f.interaction_date)}   // ✅ handles both formats
                        onChange={set("interaction_date")}
                    />
                </div>
                <div className="et-field">
                    <label className="field-label">Time</label>
                    <input
                        className="field-input"
                        type="time"
                        value={toTimeInput(f.interaction_time)}   // ✅ always HH:MM
                        onChange={set("interaction_time")}
                    />
                </div>
            </div>

            {/* ── Attendees ── */}
            <div className="et-field">
                <label className="field-label">Attendees</label>
                <input className="field-input" value={f.attendees || ""} onChange={set("attendees")} />
            </div>

            {/* ── Topics ── */}
            <div className="et-field">
                <label className="field-label">Topics Discussed</label>
                <textarea className="field-input field-textarea" value={f.topics || ""} onChange={set("topics")} />
            </div>

            {/* ── Outcomes ── */}
            <div className="et-field">
                <label className="field-label">Outcomes</label>
                <textarea className="field-input field-textarea" value={f.outcomes || ""} onChange={set("outcomes")} />
            </div>

            {/* ── Follow-up ── */}
            <div className="et-field">
                <label className="field-label">Follow-up Actions</label>
                <textarea className="field-input field-textarea" value={f.followup || ""} onChange={set("followup")} />
            </div>

            {/* ── Sentiment ── */}
            <div className="et-field">
                <label className="field-label">Sentiment</label>
                <div className="et-sentiment-group">
                    {["Positive", "Neutral", "Negative"].map((s) => (
                        <label
                            key={s}
                            className={`et-sentiment-opt ${f.sentiment === s ? "et-sent-active" : ""}`}
                            style={{
                                "--accent": s === "Positive" ? "#16a34a" : s === "Negative" ? "#dc2626" : "#d97706",
                            }}
                        >
                            <input
                                type="radio"
                                name="edit-sentiment"
                                value={s}
                                checked={f.sentiment === s}
                                onChange={() => dispatch(setSelectedInteraction({ ...f, sentiment: s }))}
                            />
                            {s === "Positive" ? "😊" : s === "Negative" ? "😟" : "😐"} {s}
                        </label>
                    ))}
                </div>
            </div>

            {/* ── Save ── */}
            <button className="et-save-btn" onClick={handleUpdate} disabled={isLoading}>
                {isLoading ? <span className="lif-spinner" /> : <Save size={15} />}
                {isLoading ? "Saving..." : "Save Changes"}
            </button>
        </div>
    );
}