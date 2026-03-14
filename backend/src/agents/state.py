from typing import Annotated, TypedDict
from langgraph.graph.message import add_messages


class AgentState(TypedDict):
    """
    The state of the HCP LangGraph agent.
    messages: Accumulates the full conversation history using LangGraph's
              add_messages reducer (handles HumanMessage, AIMessage, ToolMessage).
    """

    messages: Annotated[list, add_messages]
