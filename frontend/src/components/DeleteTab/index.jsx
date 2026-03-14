import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Trash2, RefreshCw, AlertTriangle } from "lucide-react";
import {
    setInteractions,
    removeInteraction,
    setStatus,
    setError,
} from "../../store/slices/historySlice";
import { getInteractions, deleteInteraction } from "../../services/api";
import toast from "react-hot-toast";
import "./DeleteTab.css";

export default function DeleteTab() {
    const dispatch = useDispatch();
    const { interactions, status } = useSelector((s) => s.history);
    const [confirmId, setConfirmId] = useState(null); // which row is pending confirm

    const fetchAll = async () => {
        dispatch(setStatus("loading"));
        try {
            const { data } = await getInteractions();
            dispatch(setInteractions(data.interactions || []));
            dispatch(setStatus("idle"));
        } catch {
            dispatch(setError("Failed to fetch."));
        }
    };

    useEffect(() => { fetchAll(); }, []);

    const handleDelete = async (id) => {
        try {
            await deleteInteraction({ interaction_id: id });
            dispatch(removeInteraction(id));
            setConfirmId(null);
            toast.success("Interaction deleted.");
        } catch (err) {
            toast.error(err.response?.data?.message || "Delete failed.");
        }
    };

    const isLoading = status === "loading";

    return (
        <div className="dt-wrapper">
            {/* ── Header ── */}
            <div className="dt-header">
                <div>
                    <h2 className="dt-title">Delete Interactions</h2>
                    <p className="dt-subtitle">{interactions.length} record{interactions.length !== 1 ? "s" : ""}</p>
                </div>
                <button className="dt-refresh-btn" onClick={fetchAll} disabled={isLoading}>
                    <RefreshCw size={13} className={isLoading ? "ht-spin" : ""} />
                    Refresh
                </button>
            </div>

            {/* ── Warning banner ── */}
            <div className="dt-warning">
                <AlertTriangle size={14} />
                Deletions are permanent and cannot be undone.
            </div>

            {isLoading ? (
                <div className="ht-loading">
                    <RefreshCw size={20} className="ht-spin" />
                    <span>Loading...</span>
                </div>
            ) : interactions.length === 0 ? (
                <div className="ht-empty"><p>No interactions to delete.</p></div>
            ) : (
                <div className="ht-table-wrap">
                    <table className="ht-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>HCP Name</th>
                                <th>Type</th>
                                <th>Date</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {interactions.map((row, idx) => (
                                <tr key={row.interaction_id} className={confirmId === row.interaction_id ? "dt-row-confirm" : ""}>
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
                                        {confirmId === row.interaction_id ? (
                                            // Confirm step
                                            <div className="dt-confirm-row">
                                                <span className="dt-confirm-text">Sure?</span>
                                                <button
                                                    className="dt-confirm-yes"
                                                    onClick={() => handleDelete(row.interaction_id)}
                                                >
                                                    Yes, Delete
                                                </button>
                                                <button
                                                    className="dt-confirm-no"
                                                    onClick={() => setConfirmId(null)}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                className="ht-action-btn dt-delete-btn"
                                                title="Delete"
                                                onClick={() => setConfirmId(row.interaction_id)}
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}