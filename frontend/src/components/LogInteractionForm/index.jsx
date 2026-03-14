import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Mic, MicOff, Sparkles, Save, RotateCcw } from "lucide-react";
import { updateField, setStatus, setError, resetForm } from "../../store/slices/interactionSlice";
import { createInteraction } from "../../services/api";
import SentimentSelector from "./SentimentSelector";
import MaterialsSection from "./MaterialsSection";
import SamplesSection from "./SamplesSection";
import toast from "react-hot-toast";
import "./LogInteractionForm.css";

// ── Speech Recognition setup ─────────────────────────────
const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition || null;

export default function LogInteractionForm() {
    const dispatch = useDispatch();
    const { form, aiFollowups, status } = useSelector((s) => s.interaction);

    // ── Voice state ──────────────────────────────────────
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef(null);

    const set = (field) => (e) =>
        dispatch(updateField({ field, value: e.target.value }));

    // ── Start / Stop voice input ─────────────────────────
    const toggleVoice = () => {
        if (!SpeechRecognition) {
            toast.error("Your browser does not support voice input. Try Chrome.");
            return;
        }

        // If already listening — stop
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
            return;
        }

        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;

        recognition.lang = "en-US";
        recognition.continuous = true;       // keep listening until stopped
        recognition.interimResults = true;   // show partial results live

        let finalTranscript = form.topics;   // start from existing text

        recognition.onstart = () => {
            setIsListening(true);
            toast("🎙️ Listening... Speak now.", { duration: 2000 });
        };

        recognition.onresult = (event) => {
            let interim = "";

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    // Append confirmed words with a space
                    finalTranscript += (finalTranscript ? " " : "") + transcript.trim();
                } else {
                    interim = transcript;
                }
            }

            // Update the field live — show final + interim together
            dispatch(
                updateField({
                    field: "topics",
                    value: finalTranscript + (interim ? ` ${interim}` : ""),
                })
            );
        };

        recognition.onerror = (event) => {
            setIsListening(false);
            const errorMessages = {
                "not-allowed": "Microphone access denied. Allow it in browser settings.",
                "no-speech": "No speech detected. Please try again.",
                "network": "Network error during voice recognition.",
                "aborted": null, // user stopped manually, no toast needed
            };
            const msg = errorMessages[event.error];
            if (msg) toast.error(msg);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.start();
    };

    // ── Form submit ──────────────────────────────────────
    const handleSubmit = async () => {
        // Stop voice if still running on submit
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
        }

        if (!form.hcp_name.trim()) {
            toast.error("HCP Name is required.");
            return;
        }
        dispatch(setStatus("loading"));
        try {
            await createInteraction(form);
            dispatch(setStatus("success"));
            toast.success("Interaction logged successfully!");
            dispatch(resetForm());
        } catch (err) {
            const msg = err.response?.data?.message || "Failed to log interaction.";
            dispatch(setError(msg));
            toast.error(msg);
        }
    };

    const isLoading = status === "loading";

    return (
        <div className="lif-card">
            {/* ── Header ── */}
            <div className="lif-header">
                <h1 className="lif-title">Log HCP Interaction</h1>
                <button className="lif-reset-btn" onClick={() => dispatch(resetForm())}>
                    <RotateCcw size={13} />
                    Reset
                </button>
            </div>

            <div className="lif-section-label">Interaction Details</div>

            {/* ── Row 1: HCP Name + Type ── */}
            <div className="lif-row-2col">
                <div className="lif-field">
                    <label className="field-label">HCP Name</label>
                    <input
                        className="field-input"
                        placeholder="Search or select HCP..."
                        value={form.hcp_name}
                        onChange={set("hcp_name")}
                    />
                </div>
                <div className="lif-field">
                    <label className="field-label">Interaction Type</label>
                    <select className="field-input" value={form.interaction_type} onChange={set("interaction_type")}>
                        {["Meeting", "Call", "Visit", "Email", "Conference"].map((t) => (
                            <option key={t}>{t}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* ── Row 2: Date + Time ── */}
            <div className="lif-row-2col">
                <div className="lif-field">
                    <label className="field-label">Date</label>
                    <input
                        className="field-input"
                        type="date"
                        value={form.interaction_date}
                        onChange={set("interaction_date")}
                    />
                </div>
                <div className="lif-field">
                    <label className="field-label">Time</label>
                    <input
                        className="field-input"
                        type="time"
                        value={form.interaction_time}
                        onChange={set("interaction_time")}
                    />
                </div>
            </div>

            {/* ── Attendees ── */}
            <div className="lif-field">
                <label className="field-label">Attendees</label>
                <input
                    className="field-input"
                    placeholder="Enter names or search..."
                    value={form.attendees}
                    onChange={set("attendees")}
                />
            </div>

            {/* ── Topics + Mic ── */}
            <div className="lif-field">
                <label className="field-label">
                    Topics Discussed
                    {isListening && (
                        <span className="lif-listening-badge">
                            <span className="lif-recording-dot" />
                            Recording...
                        </span>
                    )}
                </label>
                <div className="lif-textarea-wrap">
                    <textarea
                        className={`field-input field-textarea ${isListening ? "lif-textarea-recording" : ""}`}
                        placeholder="Enter key discussion points or use the mic..."
                        value={form.topics}
                        onChange={set("topics")}
                    />
                    <button
                        className={`lif-mic-btn ${isListening ? "lif-mic-active" : ""}`}
                        title={isListening ? "Stop recording" : "Start voice input"}
                        onClick={toggleVoice}
                        type="button"
                    >
                        {isListening ? <MicOff size={14} /> : <Mic size={14} />}
                    </button>
                </div>
            </div>

            {/* ── Voice Note summarize ── */}
            <button className="lif-voice-btn" type="button">
                <Sparkles size={14} />
                Summarize from Voice Note (Requires Consent)
            </button>

            {/* ── Materials + Samples ── */}
            <div className="lif-section-label" style={{ marginTop: 20 }}>
                Materials Shared / Samples Distributed
            </div>
            <MaterialsSection />
            <SamplesSection />

            {/* ── Sentiment ── */}
            <div className="lif-field">
                <label className="field-label">Observed / Inferred HCP Sentiment</label>
                <SentimentSelector />
            </div>

            {/* ── Outcomes ── */}
            <div className="lif-field">
                <label className="field-label">Outcomes</label>
                <textarea
                    className="field-input field-textarea"
                    placeholder="Key outcomes or agreements..."
                    value={form.outcomes}
                    onChange={set("outcomes")}
                />
            </div>

            {/* ── Follow-up ── */}
            <div className="lif-field">
                <label className="field-label">Follow-up Actions</label>
                <textarea
                    className="field-input field-textarea"
                    placeholder="Enter next steps or tasks..."
                    value={form.followup}
                    onChange={set("followup")}
                />
            </div>

            {/* ── AI Suggested Followups ── */}
            {aiFollowups.length > 0 && (
                <div className="lif-ai-suggestions">
                    <div className="lif-ai-suggestions-header">
                        <Sparkles size={13} />
                        AI Suggested Follow-ups
                    </div>
                    {aiFollowups.map((s, i) => (
                        <button
                            key={i}
                            className="lif-suggestion-chip"
                            onClick={() =>
                                dispatch(
                                    updateField({
                                        field: "followup",
                                        value: form.followup ? `${form.followup}\n${s}` : s,
                                    })
                                )
                            }
                        >
                            + {s}
                        </button>
                    ))}
                </div>
            )}

            {/* ── Submit ── */}
            <button className="lif-submit-btn" onClick={handleSubmit} disabled={isLoading}>
                {isLoading ? <span className="lif-spinner" /> : <Save size={15} />}
                {isLoading ? "Logging..." : "Log Interaction"}
            </button>
        </div>
    );
}