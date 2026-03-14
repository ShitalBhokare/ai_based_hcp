import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    messages: [],   // [{ id, role: "user"|"assistant", content, timestamp }]
    input: "",
    isTyping: false,
};

const chatSlice = createSlice({
    name: "chat",
    initialState,
    reducers: {
        setInput(state, { payload }) {
            state.input = payload;
        },
        addMessage(state, { payload }) {
            state.messages.push({
                id: Date.now(),
                timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                ...payload,
            });
        },
        setTyping(state, { payload }) {
            state.isTyping = payload;
        },
        clearChat(state) {
            state.messages = [];
            state.input = "";
            state.isTyping = false;
        },
    },
});

export const { setInput, addMessage, setTyping, clearChat } = chatSlice.actions;
export default chatSlice.reducer;