import { useState } from "react";
import { ClipboardList, History, Pencil, Trash2 } from "lucide-react";
import LogInteractionForm from "../components/LogInteractionForm";
import HistoryTab from "../components/HistoryTab";
import EditTab from "../components/EditTab";
import DeleteTab from "../components/DeleteTab";
import AIAssistant from "../components/AIAssistant";
import "./LogInteractionPage.css";

const TABS = [
    { key: "log", label: "Log", icon: ClipboardList },
    { key: "history", label: "History", icon: History },
    { key: "edit", label: "Edit", icon: Pencil },
    { key: "delete", label: "Delete", icon: Trash2 },
];

export default function LogInteractionPage() {
    const [activeTab, setActiveTab] = useState("log");

    return (
        <div className="lip-root">
            <div className="lip-layout">
                {/* ── Left panel ── */}
                <div className="lip-left">
                    {/* Tab bar */}
                    <div className="lip-tabs">
                        {TABS.map(({ key, label, icon: Icon }) => (
                            <button
                                key={key}
                                className={`lip-tab ${activeTab === key ? "lip-tab-active" : ""} ${key === "delete" ? "lip-tab-danger" : ""}`}
                                onClick={() => setActiveTab(key)}
                            >
                                <Icon size={14} />
                                {label}
                            </button>
                        ))}
                    </div>

                    {/* Tab content */}
                    <div className="lip-tab-content">
                        {activeTab === "log" && <LogInteractionForm />}
                        {activeTab === "history" && <HistoryTab onEdit={() => setActiveTab("edit")} />}
                        {activeTab === "edit" && <EditTab />}
                        {activeTab === "delete" && <DeleteTab />}
                    </div>
                </div>

                {/* ── Right panel — AI chat ── */}
                <div className="lip-chat-col">
                    <AIAssistant />
                </div>
            </div>
        </div>
    );
}