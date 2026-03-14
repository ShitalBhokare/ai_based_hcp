import { createSlice } from "@reduxjs/toolkit";

const today = new Date().toISOString().split("T")[0];
const nowTime = new Date().toTimeString().slice(0, 5);

const initialState = {
    form: {
        hcp_name: "",
        interaction_type: "Meeting",
        interaction_date: today,
        interaction_time: nowTime,
        attendees: "",
        topics: "",
        materials: "",
        samples: "",
        sentiment: "Neutral",
        outcomes: "",
        followup: "",
        summary: "",
        entities: "",
    },
    materialsList: [],   // [{ id, name }]
    samplesList: [],     // [{ id, name, qty }]
    aiFollowups: [],     // strings suggested by agent
    status: "idle",      // idle | loading | success | error
    errorMessage: "",
};

const interactionSlice = createSlice({
    name: "interaction",
    initialState,
    reducers: {
        updateField(state, { payload: { field, value } }) {
            state.form[field] = value;
        },
        addMaterial(state, { payload }) {
            state.materialsList.push({ id: Date.now(), name: payload });
            state.form.materials = state.materialsList.map((m) => m.name).join(", ");
        },
        removeMaterial(state, { payload: id }) {
            state.materialsList = state.materialsList.filter((m) => m.id !== id);
            state.form.materials = state.materialsList.map((m) => m.name).join(", ");
        },
        addSample(state, { payload }) {
            state.samplesList.push({ id: Date.now(), ...payload });
            state.form.samples = state.samplesList
                .map((s) => `${s.name} x${s.qty}`)
                .join(", ");
        },
        removeSample(state, { payload: id }) {
            state.samplesList = state.samplesList.filter((s) => s.id !== id);
            state.form.samples = state.samplesList
                .map((s) => `${s.name} x${s.qty}`)
                .join(", ");
        },
        setAiFollowups(state, { payload }) {
            state.aiFollowups = payload;
        },
        setFormFromChat(state, { payload }) {
            // Merge partial fields returned by the agent into the form
            Object.keys(payload).forEach((key) => {
                if (key in state.form && payload[key]) {
                    state.form[key] = payload[key];
                }
            });
        },
        setStatus(state, { payload }) {
            state.status = payload;
        },
        setError(state, { payload }) {
            state.errorMessage = payload;
            state.status = "error";
        },
        resetForm(state) {
            Object.assign(state, initialState);
        },
    },
});

export const {
    updateField,
    addMaterial,
    removeMaterial,
    addSample,
    removeSample,
    setAiFollowups,
    setFormFromChat,
    setStatus,
    setError,
    resetForm,
} = interactionSlice.actions;

export default interactionSlice.reducer;