from pydantic import BaseModel
from typing import List


class ChatMessageSchema(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequestSchema(BaseModel):
    message: str
    history: List[ChatMessageSchema] = []  # Full conversation history from frontend


class ChatResponseSchema(BaseModel):
    reply: str
    tool_calls_made: List[str] = []  # Names of tools that were invoked, for UI display
