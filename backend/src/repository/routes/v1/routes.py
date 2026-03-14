from fastapi import APIRouter

from src.routes.chats import router as chat_router
from src.routes.interaction import interaction_router

# Configure the gloabl router
global_router = APIRouter(prefix="/v1")


# Include the interaction router in the global router
global_router.include_router(
    interaction_router, prefix="/interaction", tags=["Interactions"]
)

# Include the chat router
global_router.include_router(chat_router, prefix="/chat", tags=["AI Agent"])
