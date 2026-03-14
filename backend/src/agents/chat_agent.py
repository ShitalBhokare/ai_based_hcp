from langchain.agents import create_agent

from src.agents.prompts import HCP_AGENT_SYSTEM_PROMPT
from src.configs.llm_client import llm

from src.agents.tools import (
    log_interaction,
    edit_interaction,
    get_interactions,
    summarize_interaction,
    extract_entities,
)

tools = [
    log_interaction,
    edit_interaction,
    get_interactions,
    summarize_interaction,
    extract_entities,
]

agent = create_agent(model=llm, tools=tools, system_prompt=HCP_AGENT_SYSTEM_PROMPT)
