from langgraph.graph import StateGraph, START, END
from langgraph.prebuilt import ToolNode, tools_condition
from langchain_core.messages import SystemMessage

from src.agents.state import AgentState
from src.agents.prompts import HCP_AGENT_SYSTEM_PROMPT
from src.configs.llm_client import llm
from src.agents.tools import (
    log_interaction,
    edit_interaction,
    get_interactions,
    summarize_interaction,
    extract_entities,
)

# ── 1. Register all tools ────────────────────────────────────────────────────
tools = [
    log_interaction,
    edit_interaction,
    get_interactions,
    summarize_interaction,
    extract_entities,
]

# Bind tools to the LLM so it knows what it can call
llm_with_tools = llm.bind_tools(tools)


# ── 2. Agent node — calls the LLM with the full message history ──────────────
async def agent_node(state: AgentState) -> AgentState:
    """
    The core reasoning node. Prepends the system prompt and invokes the LLM.
    The LLM decides whether to call a tool or respond directly.
    """
    try :
        print("🔵 agent_node called")
        print("📨 Messages count:", len(state["messages"]))
        print("📨 Last message:", state["messages"][-1].content)
        system_message = SystemMessage(content=HCP_AGENT_SYSTEM_PROMPT)
        messages_with_system = [system_message] + state["messages"]
        response = await llm_with_tools.ainvoke(messages_with_system)
        print("✅ LLM response:", response.content)
        print("🔧 Tool calls:", response.tool_calls if hasattr(response, "tool_calls") else "None")
        return {"messages": [response]}
    except Exception as e:
        import traceback
        print("❌ LLM ERROR:\n", traceback.format_exc())
        raise  # re-raise so it bubbles up properly



# ── 3. Build the StateGraph ──────────────────────────────────────────────────
def build_hcp_agent():
    """
    Constructs and compiles the LangGraph agent graph.

    Graph flow:
        START → agent_node
        agent_node → tool_node  (if the LLM emitted tool calls)
        agent_node → END        (if the LLM responded directly)
        tool_node  → agent_node (loop back after tool execution)
    """
    graph = StateGraph(AgentState)

    # Nodes
    graph.add_node("agent", agent_node)
    graph.add_node("tools", ToolNode(tools))

    # Edges
    graph.add_edge(START, "agent")

    # Conditional: if last message has tool_calls → go to tools, else end
    graph.add_conditional_edges(
        "agent",
        tools_condition,  # Built-in LangGraph helper
    )

    # After tools run, always loop back to the agent
    graph.add_edge("tools", "agent")

    return graph.compile()


# Singleton compiled graph — import this in your router
hcp_agent = build_hcp_agent()
