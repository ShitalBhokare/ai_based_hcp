from fastapi import APIRouter, Body, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from src.services.interactions_service import (
    interactions_post,
    interactions_get,
    interactions_put,
    interactions_delete,
)
from src.schemas.hcp_interactions import (
    InteractionPOSTSchema,
    InteractionDELETESchema,
    InteractionPUTSchema,
)

from uuid import UUID as TypeUUD
from src.configs.session import get_database


# Configure the router
interaction_router = APIRouter(prefix="/user")


# Post the interaction details
@interaction_router.post("/interaction")
async def interaction_post_call(
    payload: InteractionPOSTSchema = Body(...),
    db: AsyncSession = Depends(get_database),
):
    print("Received interaction post request with payload:", payload)
    return await interactions_post(payload=payload, db=db)


# Get the interaction details
@interaction_router.get("/interaction")
async def interaction_get_call(
    interaction_id: TypeUUD = Query(...),
    db: AsyncSession = Depends(get_database),
):
    return await interactions_get(interaction_id=interaction_id, db=db)


# Get all the interactions
@interaction_router.get("/interactions")
async def interactions_get_call(
    db: AsyncSession = Depends(get_database),
):
    return await interactions_get(db=db)


# Update the interaction details
@interaction_router.put("/interaction")
async def interaction_put_call(
    payload: InteractionPUTSchema = Body(...),
    db: AsyncSession = Depends(get_database),
):
    return await interactions_put(payload=payload, db=db)


# Delete the interaction details
@interaction_router.delete("/interaction")
async def interaction_delete_call(
    payload: InteractionDELETESchema = Body(...),
    db: AsyncSession = Depends(get_database),
):
    return await interactions_delete(payload=payload, db=db)
