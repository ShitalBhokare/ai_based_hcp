from datetime import datetime
from uuid import UUID as TypeUUID

from fastapi import status
from fastapi.responses import JSONResponse
from sqlalchemy import Select
from sqlalchemy.ext.asyncio import AsyncSession

from src.models.interaction_model import Interaction
from src.schemas.hcp_interactions import (
    InteractionDELETESchema,
    InteractionPOSTSchema,
    InteractionPUTSchema,
)
from src.utils.generators import parse_datetime, parse_time


# Function to handle the POST request for creating a new interaction
async def interactions_post(db: AsyncSession, payload: InteractionPOSTSchema):
    """
    Handles the POST request for creating a new interaction.
    Args:
        payload (InteractionPOSTSchema): The schema for the POST request.
    Returns:
        dict: A dictionary containing the created interaction.
    """
    try:
        async with db.begin():
            # Create a new interaction instance using the payload data
            new_interaction = Interaction(
                hcp_name=payload.hcp_name,
                interaction_type=payload.interaction_type,
                interaction_date=parse_datetime(payload.interaction_date),
                interaction_time=parse_time(payload.interaction_time),
                attendees=payload.attendees,
                topics=payload.topics,
                materials=payload.materials,
                samples=payload.samples,
                sentiment=payload.sentiment,
                outcomes=payload.outcomes,
                followup=payload.followup,
                summary=payload.summary,
                entities=payload.entities,
            )

            # Add the new interaction to the database session
            db.add(new_interaction)

        # Return the response
        return JSONResponse(
            status_code=status.HTTP_201_CREATED,
            content={
                "success": True,
                "message": "Interaction created successfully.",
            },
        )

    except Exception as e:
        print(e)
        await db.rollback()
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "success": False,
                "message": "An error occurred while creating the interaction.",
            },
        )


# Function to handle the GET request for retrieving all interactions
async def interactions_get(db: AsyncSession, interaction_id: TypeUUID | None = None):
    """
    Handles the GET request for retrieving all interactions.
    Args:
        db (AsyncSession): The database session.
        interaction_id (TypeUUID | None): The ID of the specific interaction to retrieve.
    Returns:
        dict: A dictionary containing the retrieved interactions.
    """
    try:
        # Get the particular interaction if interaction_id is provided, else get all interactions
        if interaction_id:
            interaction_fetch_query = await db.execute(
                Select(Interaction).where(Interaction.interaction_id == interaction_id)
            )

            interaction_fetch_result = interaction_fetch_query.scalar_one_or_none()

            if not interaction_fetch_result:
                return JSONResponse(
                    status_code=status.HTTP_404_NOT_FOUND,
                    content={
                        "success": False,
                        "message": "Interaction not found.",
                    },
                )

            # Create a proper response for the single interaction
            interaction_data = {
                "interaction_id": str(interaction_fetch_result.interaction_id),
                "hcp_name": interaction_fetch_result.hcp_name,
                "interaction_type": interaction_fetch_result.interaction_type,
                "interaction_date": str(interaction_fetch_result.interaction_date),
                "interaction_time": str(interaction_fetch_result.interaction_time),
                "attendees": interaction_fetch_result.attendees,
                "topics": interaction_fetch_result.topics,
                "materials": interaction_fetch_result.materials,
                "samples": interaction_fetch_result.samples,
                "sentiment": interaction_fetch_result.sentiment,
                "outcomes": interaction_fetch_result.outcomes,
                "followup": interaction_fetch_result.followup,
                "summary": interaction_fetch_result.summary,
                "entities": interaction_fetch_result.entities,
            }

            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={
                    "success": True,
                    "message": "Interaction retrieved successfully.",
                    "interaction_details": interaction_data,
                },
            )

        else:
            # Fetch all the interactions from the database
            interactions_fetch_query = await db.execute(Select(Interaction))

            interactions_fetch_result = interactions_fetch_query.scalars().all()

            if not interactions_fetch_result:
                return JSONResponse(
                    status_code=status.HTTP_404_NOT_FOUND,
                    content={
                        "success": False,
                        "message": "No interactions found.",
                        "interactions": [],
                    },
                )

            # Create a proper response for the interactions
            interactions_data = [
                {
                    "interaction_id": str(interaction.interaction_id),
                    "hcp_name": interaction.hcp_name,
                    "interaction_type": interaction.interaction_type,
                    "interaction_date": str(interaction.interaction_date),
                    "sentiment": interaction.sentiment,
                }
                for interaction in interactions_fetch_result
            ]

            # Return the response
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={
                    "success": True,
                    "message": "Interactions retrieved successfully.",
                    "interactions": interactions_data,
                },
            )

    except Exception as e:
        print(e)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "success": False,
                "message": "An error occurred while retrieving the interactions.",
            },
        )


# Function to handle the PUT request for updating an existing interaction
async def interactions_put(db: AsyncSession, payload: InteractionPUTSchema):
    """
    Handles the PUT request for updating an existing interaction.
    Args:
        payload (InteractionPUTSchema): The schema for the PUT request.
    Returns:
        dict: A dictionary containing the updated interaction.
    """
    try:
        # Fetch the interaction from the database
        interaction_fetch_query = await db.execute(
            Select(Interaction).where(
                Interaction.interaction_id == payload.interaction_id
            )
        )

        interaction_fetch_result = interaction_fetch_query.scalar_one_or_none()

        if not interaction_fetch_result:
            return JSONResponse(
                status_code=status.HTTP_404_NOT_FOUND,
                content={
                    "success": False,
                    "message": "Interaction not found.",
                },
            )

        # Update the interaction in the database
        if payload.hcp_name is not None:
            interaction_fetch_result.hcp_name = payload.hcp_name
        if payload.interaction_type is not None:
            interaction_fetch_result.interaction_type = payload.interaction_type
        if payload.interaction_date is not None:
            interaction_fetch_result.interaction_date = parse_datetime(
                payload.interaction_date
            )
        if payload.interaction_time is not None:
            interaction_fetch_result.interaction_time = parse_time(
                payload.interaction_time
            )
        if payload.attendees is not None:
            interaction_fetch_result.attendees = payload.attendees
        if payload.topics is not None:
            interaction_fetch_result.topics = payload.topics
        if payload.materials is not None:
            interaction_fetch_result.materials = payload.materials
        if payload.samples is not None:
            interaction_fetch_result.samples = payload.samples
        if payload.sentiment is not None:
            interaction_fetch_result.sentiment = payload.sentiment
        if payload.outcomes is not None:
            interaction_fetch_result.outcomes = payload.outcomes
        if payload.followup is not None:
            interaction_fetch_result.followup = payload.followup
        if payload.summary is not None:
            interaction_fetch_result.summary = payload.summary
        if payload.entities is not None:
            interaction_fetch_result.entities = payload.entities

        # Commit the changes to the database
        await db.commit()

        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={
                "success": True,
                "message": "Interaction updated successfully.",
            },
        )

    except Exception as e:
        print(e)
        await db.rollback()
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "success": False,
                "message": "An error occurred while updating the interaction.",
            },
        )


# Function to handle the DELETE request for deleting an existing interaction
async def interactions_delete(db: AsyncSession, payload: InteractionDELETESchema):
    """
    Handles the DELETE request for deleting an existing interaction.
    Args:
        interaction_id (TypeUUID): The ID of the interaction to delete.
    Returns:
        dict: A dictionary containing the deleted interaction.
    """
    try:
        # Fetch the interaction from the database
        interaction_fetch_query = await db.execute(
            Select(Interaction).where(
                Interaction.interaction_id == payload.interaction_id
            )
        )

        interaction_fetch_result = interaction_fetch_query.scalar_one_or_none()

        if not interaction_fetch_result:
            return JSONResponse(
                status_code=status.HTTP_404_NOT_FOUND,
                content={
                    "success": False,
                    "message": "Interaction not found.",
                },
            )

        # Delete the interaction from the database
        await db.delete(interaction_fetch_result)

        # Commit the changes to the database
        await db.commit()

        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={
                "success": True,
                "message": "Interaction deleted successfully.",
            },
        )
    except Exception as e:
        print(e)
        await db.rollback()

        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "success": False,
                "message": "An error occurred while deleting the interaction.",
            },
        )
