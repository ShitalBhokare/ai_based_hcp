import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addSample, removeSample } from "../../store/slices/interactionSlice";
import { FlaskConical, X, Plus } from "lucide-react";
import "./SamplesSection.css";

export default function SamplesSection() {
    const dispatch = useDispatch();
    const samples = useSelector((s) => s.interaction.samplesList);
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [qty, setQty] = useState(1);

    const handleAdd = () => {
        if (name.trim()) {
            dispatch(addSample({ name: name.trim(), qty }));
            setName("");
            setQty(1);
            setOpen(false);
        }
    };

    return (
        <div className="ss-wrapper">
            <div className="ss-header">
                <span className="ss-title">Samples Distributed</span>
                <button className="ss-add-btn" onClick={() => setOpen(!open)}>
                    <FlaskConical size={13} />
                    Add Sample
                </button>
            </div>

            {open && (
                <div className="ss-input-row">
                    <input
                        className="field-input"
                        placeholder="Sample name..."
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoFocus
                    />
                    <input
                        className="field-input ss-qty"
                        type="number"
                        min="1"
                        value={qty}
                        onChange={(e) => setQty(Number(e.target.value))}
                        placeholder="Qty"
                    />
                    <button className="ss-confirm-btn" onClick={handleAdd}>
                        <Plus size={14} />
                    </button>
                </div>
            )}

            {samples.length === 0 ? (
                <p className="ss-empty">No samples added.</p>
            ) : (
                <div className="ss-list">
                    {samples.map((s) => (
                        <div key={s.id} className="ss-item">
                            <FlaskConical size={13} />
                            <span>{s.name}</span>
                            <span className="ss-qty-badge">×{s.qty}</span>
                            <button onClick={() => dispatch(removeSample(s.id))}>
                                <X size={11} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}