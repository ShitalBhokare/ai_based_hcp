import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    interactions: [],
    selectedInteraction: null,   // used by Edit tab
    status: "idle",              // idle | loading | success | error
    errorMessage: "",
};

const historySlice = createSlice({
    name: "history",
    initialState,
    reducers: {
        setInteractions(state, { payload }) {
            state.interactions = payload;
        },
        setSelectedInteraction(state, { payload }) {
            state.selectedInteraction = payload;
        },
        setStatus(state, { payload }) {
            state.status = payload;
        },
        setError(state, { payload }) {
            state.errorMessage = payload;
            state.status = "error";
        },
        removeInteraction(state, { payload: id }) {
            state.interactions = state.interactions.filter(
                (i) => i.interaction_id !== id
            );
        },
    },
});

export const {
    setInteractions,
    setSelectedInteraction,
    setStatus,
    setError,
    removeInteraction,
} = historySlice.actions;

export default historySlice.reducer;