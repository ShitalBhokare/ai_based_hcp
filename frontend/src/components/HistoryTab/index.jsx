import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RefreshCw, Pencil, Eye, X } from "lucide-react";
import {
    setInteractions,
    setSelectedInteraction,
    setStatus,
    setError,
} from "../../store/slices/historySlice";
import { getInteractions, getInteractionById } from "../../services/api";
import toast from "react-hot-toast";
import "./HistoryTab.css";

export default function HistoryTab({ onEdit }) {
    const dispatch = useDispatch();
    const { interactions, status } = useSelector((s) => s.history);
    const [viewDetail, setViewDetail] = useState(null); // holds full interaction for modal

    const fetchAll = async () => {
        dispatch(setStatus("loading"));
        try {
            const { data } = await getInteractions();
            dispatch(setInteractions(data.interactions || []));
            dispatch(setStatus("idle"));
        } catch {
            dispatch(setError("Failed to fetch interactions."));
            toast.error("Failed to fetch interactions.");
        }
    };

    useEffect(() => { fetchAll(); }, []);

    // ── View detail ──────────────────────────────────────
    const handleView = async (id) => {
        try {
            const { data } = await getInteractionById(id);
            setViewDetail(data.interaction_details);
        } catch {
            toast.error("Could not load interaction details.");
        }
    };

    // ── Load into edit tab ────────────────────────────────
    const handleEdit = async (id) => {
        try {
            const { data } = await getInteractionById(id);
            dispatch(setSelectedInteraction(data.interaction_details));
            onEdit();
        } catch {
            toast.error("Could not load interaction for editing.");
        }
    };

    const isLoading = status === "loading";

    return (
        <div className="ht-wrapper">
            {/* ── Header ── */}
            <div className="ht-header">
                <div>
                    <h2 className="ht-title">Interaction History</h2>
                    <p className="ht-subtitle">
                        {interactions.length} record{interactions.length !== 1 ? "s" : ""} found
                    </p>
                </div>
                <button className="ht-refresh-btn" onClick={fetchAll} disabled={isLoading}>
                    <RefreshCw size={13} className={isLoading ? "ht-spin" : ""} />
                    Refresh
                </button>
            </div>

            {/* ── Table ── */}
            {isLoading ? (
                <div className="ht-loading">
                    <RefreshCw size={20} className="ht-spin" />
                    <span>Loading interactions...</span>
                </div>
            ) : interactions.length === 0 ? (
                <div className="ht-empty">
                    <p>No interactions logged yet.</p>
                </div>
            ) : (
                <div className="ht-table-wrap">
                    <table className="ht-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>HCP Name</th>
                                <th>Type</th>
                                <th>Date</th>
                                <th>Sentiment</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {interactions.map((row, idx) => (
                                <tr key={row.interaction_id}>
                                    <td className="ht-td-num">{idx + 1}</td>
                                    <td className="ht-td-name">{row.hcp_name}</td>
                                    <td>
                                        <span className="ht-badge ht-badge-type">
                                            {row.interaction_type || "—"}
                                        </span>
                                    </td>
                                    <td className="ht-td-date">
                                        {row.interaction_date
                                            ? new Date(row.interaction_date).toLocaleDateString("en-IN", {
                                                day: "2-digit", month: "short", year: "numeric",
                                            })
                                            : "—"}
                                    </td>
                                    <td>
                                        {row.sentiment ? (
                                            <span className={`ht-badge ht-sentiment-${row.sentiment?.toLowerCase()}`}>
                                                {row.sentiment === "Positive" ? "😊" : row.sentiment === "Negative" ? "😟" : "😐"}{" "}
                                                {row.sentiment}
                                            </span>
                                        ) : "—"}
                                    </td>
                                    <td>
                                        <div className="ht-actions">
                                            {/* View */}
                                            <button
                                                className="ht-action-btn ht-view-btn"
                                                title="View details"
                                                onClick={() => handleView(row.interaction_id)}
                                            >
                                                <Eye size={13} />
                                            </button>
                                            {/* Edit */}
                                            <button
                                                className="ht-action-btn ht-edit-btn"
                                                title="Edit"
                                                onClick={() => handleEdit(row.interaction_id)}
                                            >
                                                <Pencil size={13} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ── Detail Modal ── */}
            {viewDetail && (
                <div className="ht-modal-overlay" onClick={() => setViewDetail(null)}>
                    <div className="ht-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="ht-modal-header">
                            <div>
                                <h3 className="ht-modal-title">{viewDetail.hcp_name}</h3>
                                <p className="ht-modal-subtitle">
                                    {viewDetail.interaction_type} &nbsp;·&nbsp;
                                    {viewDetail.interaction_date
                                        ? new Date(viewDetail.interaction_date).toLocaleDateString("en-IN", {
                                            day: "2-digit", month: "short", year: "numeric",
                                        })
                                        : "—"}
                                    &nbsp;·&nbsp;
                                    {viewDetail.interaction_time?.slice(0, 5) || "—"}
                                </p>
                            </div>
                            <button className="ht-modal-close" onClick={() => setViewDetail(null)}>
                                <X size={16} />
                            </button>
                        </div>

                        <div className="ht-modal-body">
                            <DetailRow label="Attendees" value={viewDetail.attendees} />
                            <DetailRow label="Topics" value={viewDetail.topics} />
                            <DetailRow label="Materials" value={viewDetail.materials} />
                            <DetailRow label="Samples" value={viewDetail.samples} />
                            <DetailRow label="Sentiment" value={viewDetail.sentiment} />
                            <DetailRow label="Outcomes" value={viewDetail.outcomes} />
                            <DetailRow label="Follow-up" value={viewDetail.followup} />
                            <DetailRow label="Summary" value={viewDetail.summary} />
                            <DetailRow label="Entities" value={viewDetail.entities} />
                        </div>

                        <div className="ht-modal-footer">
                            <button
                                className="ht-modal-edit-btn"
                                onClick={() => {
                                    dispatch(setSelectedInteraction(viewDetail));
                                    setViewDetail(null);
                                    onEdit();
                                }}
                            >
                                <Pencil size={13} />
                                Edit this interaction
                            </button>
                            <button className="ht-modal-close-btn" onClick={() => setViewDetail(null)}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Small helper component ───────────────────────────────
function DetailRow({ label, value }) {
    if (!value) return null;
    return (
        <div className="ht-detail-row">
            <span className="ht-detail-label">{label}</span>
            <span className="ht-detail-value">{value}</span>
        </div>
    );
}