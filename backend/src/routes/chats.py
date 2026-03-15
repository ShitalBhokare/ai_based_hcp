from fastapi import APIRouter
from langchain_core.messages import HumanMessage, AIMessage

from src.agents.graph import hcp_agent
from src.schemas.chats import ChatRequestSchema, ChatResponseSchema

router = APIRouter(prefix="/api/v1/chat", tags=["AI Agent"])


@router.post("", response_model=ChatResponseSchema)
async def chat_with_agent(payload: ChatRequestSchema):
    """
    Chat endpoint for the HCP LangGraph agent.
    Accepts a user message + conversation history, runs the agent graph,
    and returns the assistant's reply along with any tools that were called.
    """

    print("Received chat request with message:", payload.message)
    try:
        # Reconstruct message history from the frontend payload
        history = []
        for msg in payload.history:
            if msg.role == "user":
                history.append(HumanMessage(content=msg.content))
            elif msg.role == "assistant":
                history.append(AIMessage(content=msg.content))

        # Append the new user message
        history.append(HumanMessage(content=payload.message))

        # Invoke the compiled LangGraph agent
        result = await hcp_agent.ainvoke({"messages": history})

        # Extract the final AI response (last message in state)
        final_messages = result["messages"]
        reply_message = final_messages[-1]
        reply_text = (
            reply_message.content
            if hasattr(reply_message, "content")
            else str(reply_message)
        )

        # Collect names of any tools that were called during this turn
        tools_called = []
        for msg in final_messages:
            if hasattr(msg, "tool_calls") and msg.tool_calls:
                for tc in msg.tool_calls:
                    tools_called.append(tc.get("name", "unknown_tool"))
        print("✅ Returning reply:", reply_text[:100])
        return ChatResponseSchema(reply=reply_text, tool_calls_made=tools_called)
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(e)