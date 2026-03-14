import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:7070";

const api = axios.create({
    baseURL: BASE_URL,
    headers: { "Content-Type": "application/json" },
    timeout: 15000,
});

// ── Interactions ──────────────────────────────────────────
export const createInteraction = (payload) =>
    api.post("/v1/interaction/user/interaction", payload);

export const getInteractions = () =>
    api.get("/v1/interaction/user/interactions");

export const getInteractionById = (id) =>
    api.get("/v1/interaction/user/interaction", { params: { interaction_id: id } });


export const updateInteraction = (payload) =>
    api.put("/v1/interaction/user/interaction", payload);

export const deleteInteraction = (payload) =>
    api.delete("/v1/interaction/user/interaction", { data: payload });

// ── AI Agent Chat ──────────────────────────────────────────
export const sendChatMessage = (message, history = []) =>
    api.post("/v1/chat/api/v1/chat", { message, history });