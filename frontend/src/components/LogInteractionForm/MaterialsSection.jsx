import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addMaterial, removeMaterial } from "../../store/slices/interactionSlice";
import { Search, X, Plus } from "lucide-react";
import "./MaterialsSection.css";

export default function MaterialsSection() {
    const dispatch = useDispatch();
    const materials = useSelector((s) => s.interaction.materialsList);
    const [inputVal, setInputVal] = useState("");
    const [open, setOpen] = useState(false);

    const handleAdd = () => {
        if (inputVal.trim()) {
            dispatch(addMaterial(inputVal.trim()));
            setInputVal("");
            setOpen(false);
        }
    };

    return (
        <div className="ms-wrapper">
            <div className="ms-header">
                <span className="ms-title">Materials Shared</span>
                <button className="ms-add-btn" onClick={() => setOpen(!open)}>
                    <Search size={13} />
                    Search/Add
                </button>
            </div>

            {open && (
                <div className="ms-input-row">
                    <input
                        className="field-input"
                        placeholder="Material name..."
                        value={inputVal}
                        onChange={(e) => setInputVal(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                        autoFocus
                    />
                    <button className="ms-confirm-btn" onClick={handleAdd}>
                        <Plus size={14} />
                    </button>
                </div>
            )}

            {materials.length === 0 ? (
                <p className="ms-empty">No materials added.</p>
            ) : (
                <div className="ms-tags">
                    {materials.map((m) => (
                        <span key={m.id} className="ms-tag">
                            {m.name}
                            <button onClick={() => dispatch(removeMaterial(m.id))}>
                                <X size={11} />
                            </button>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}