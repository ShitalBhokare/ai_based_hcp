import json
from datetime import datetime, time, timezone

from langchain_core.tools import tool
from sqlalchemy import select

from src.configs.session import AsyncSessionLocal
from src.models.interaction_model import Interaction


# ──────────────────────────────────────────────
# Tool 1 — Log Interaction
# ──────────────────────────────────────────────
@tool
async def log_interaction(
    hcp_name: str,
    interaction_type: str = "Meeting",
    interaction_date: str = "",
    interaction_time: str = "",
    attendees: str = "",
    topics: str = "",
    materials: str = "",
    samples: str = "",
    sentiment: str = "Neutral",
    outcomes: str = "",
    followup: str = "",
    summary: str = "",
    entities: str = "",
) -> str:
    """
    Log a new interaction with a Healthcare Professional (HCP) directly into the database.

    Args:
        hcp_name: Full name of the HCP (e.g., "Dr. Priya Sharma").
        interaction_type: Type — Meeting, Call, Visit, Email, Conference.
        interaction_date: Date in YYYY-MM-DD format. Defaults to today.
        interaction_time: Time in HH:MM format (24hr). Defaults to now.
        attendees: Comma-separated attendee names.
        topics: Key topics discussed.
        materials: Materials or brochures shared.x
        samples: Drug samples distributed.
        sentiment: HCP sentiment — Positive, Neutral, or Negative.
        outcomes: Key outcomes or agreements.
        followup: Follow-up actions to complete.
        summary: AI-generated or user-provided interaction summary.
        entities: Extracted entities — drugs, diseases, competitors.

    Returns:
        Confirmation message with success or error detail.
    """
    try:
        # Parse date/time or fall back to current UTC
        parsed_date = (
            datetime.strptime(interaction_date, "%Y-%m-%d")
            if interaction_date
            else datetime.now(timezone.utc)
        )
        parsed_time = (
            datetime.strptime(interaction_time, "%H:%M").time()
            if interaction_time
            else datetime.now(timezone.utc).time()
        )

        async with AsyncSessionLocal() as db:
            async with db.begin():
                new_interaction = Interaction(
                    hcp_name=hcp_name,
                    interaction_type=interaction_type,
                    interaction_date=parsed_date,
                    interaction_time=parsed_time,
                    attendees=attendees,
                    topics=topics,
                    materials=materials,
                    samples=samples,
                    sentiment=sentiment,
                    outcomes=outcomes,
                    followup=followup,
                    summary=summary,
                    entities=entities,
                )
                db.add(new_interaction)

        return f"✅ Interaction with {hcp_name} logged successfully."

    except Exception as e:
        return f"❌ Failed to log interaction: {str(e)}"


# ──────────────────────────────────────────────
# Tool 2 — Edit Interaction
# ──────────────────────────────────────────────
@tool
async def edit_interaction(
    interaction_id: str,
    hcp_name: str = "",
    interaction_type: str = "",
    interaction_date: str = "",
    interaction_time: str = "",
    attendees: str = "",
    topics: str = "",
    materials: str = "",
    samples: str = "",
    sentiment: str = "",
    outcomes: str = "",
    followup: str = "",
    summary: str = "",
    entities: str = "",
) -> str:
    """
    Edit an existing HCP interaction record directly in the database.
    Only fields explicitly provided will be updated — blank strings keep existing values.

    Args:
        interaction_id: UUID of the interaction to update (required).
        hcp_name: Updated HCP name.
        interaction_type: Updated interaction type.
        interaction_date: Updated date in YYYY-MM-DD format.
        interaction_time: Updated time in HH:MM format.
        attendees: Updated attendee list.
        topics: Updated topics discussed.
        materials: Updated materials shared.
        samples: Updated samples distributed.
        sentiment: Updated sentiment — Positive, Neutral, or Negative.
        outcomes: Updated outcomes.
        followup: Updated follow-up actions.
        summary: Updated summary.
        entities: Updated extracted entities.

    Returns:
        Confirmation message with success or error detail.
    """
    try:
        async with AsyncSessionLocal() as db:
            # Fetch existing record
            result = await db.execute(
                select(Interaction).where(Interaction.interaction_id == interaction_id)
            )
            record = result.scalar_one_or_none()

            if not record:
                return f"❌ No interaction found with ID: {interaction_id}"

            # Only overwrite fields that were explicitly provided
            if hcp_name:
                record.hcp_name = hcp_name
            if interaction_type:
                record.interaction_type = interaction_type
            if interaction_date:
                record.interaction_date = datetime.strptime(
                    interaction_date, "%Y-%m-%d"
                )
            if interaction_time:
                record.interaction_time = datetime.strptime(
                    interaction_time, "%H:%M"
                ).time()
            if attendees:
                record.attendees = attendees
            if topics:
                record.topics = topics
            if materials:
                record.materials = materials
            if samples:
                record.samples = samples
            if sentiment:
                record.sentiment = sentiment
            if outcomes:
                record.outcomes = outcomes
            if followup:
                record.followup = followup
            if summary:
                record.summary = summary
            if entities:
                record.entities = entities

            await db.commit()

        return f"✅ Interaction {interaction_id} updated successfully."

    except Exception as e:
        return f"❌ Failed to update interaction: {str(e)}"


# ──────────────────────────────────────────────
# Tool 3 — Get Interactions
# ──────────────────────────────────────────────
# @tool
# async def get_interactions(interaction_id: str = "") -> str:
#     """
#     Retrieve HCP interactions directly from the database.
#     Fetches a specific record if interaction_id is provided, otherwise returns all.

#     Args:
#         interaction_id: Optional UUID of a specific interaction to retrieve.

#     Returns:
#         JSON-formatted string of the interaction(s) or an error message.
#     """
#     try:
#         async with AsyncSessionLocal() as db:
#             if interaction_id:
#                 result = await db.execute(
#                     select(Interaction).where(
#                         Interaction.interaction_id == interaction_id
#                     )
#                 )
#                 record = result.scalar_one_or_none()

#                 if not record:
#                     return f"ℹ️ No interaction found with ID: {interaction_id}"

#                 return json.dumps(_serialize_interaction(record), indent=2)

#             else:
#                 result = await db.execute(select(Interaction))
#                 records = result.scalars().all()

#                 if not records:
#                     return "ℹ️ No interactions found in the system."

#                 # Return a lightweight list (id + hcp_name) for overview
#                 return json.dumps(
#                     [
#                         {
#                             "interaction_id": str(r.interaction_id),
#                             "hcp_name": r.hcp_name,
#                             "interaction_date": str(r.interaction_date),
#                             "interaction_type": r.interaction_type,
#                         }
#                         for r in records
#                     ],
#                     indent=2,
#                 )

#     except Exception as e:
#         return f"❌ Failed to fetch interactions: {str(e)}"


@tool
async def get_interactions() -> str:
    """
    Retrieve all HCP interactions from the database.
    Always returns all interactions — no filtering, no ID needed.
    The assistant will analyze the results and find the relevant record.

    Returns:
        JSON-formatted string of all interactions or an error message.
    """
    try:
        async with AsyncSessionLocal() as db:
            result = await db.execute(select(Interaction))
            records = result.scalars().all()

            if not records:
                return "ℹ️ No interactions found in the system."

            return json.dumps(
                [_serialize_interaction(r) for r in records],
                indent=2,
            )

    except Exception as e:
        return f"❌ Failed to fetch interactions: {str(e)}"
    
# ──────────────────────────────────────────────
# Tool 4 — Summarize Interaction (LLM, no DB)
# ──────────────────────────────────────────────

@tool
async def summarize_interaction(raw_notes: str) -> str:
    """
    Generate a concise, professional summary of raw HCP interaction notes using the LLM.

    Use this tool ONLY when the user explicitly asks for a summary of notes.
    Do NOT call log_interaction after this unless the user separately asks to log an interaction.
    This tool is standalone — it does not trigger any database write.

    Args:
        raw_notes: Free-form notes from the field representative.

    Returns:
        A clean 3–5 sentence summary suitable for CRM storage.
    """
    from src.configs.llm_client import llm
    from langchain_core.messages import HumanMessage

    prompt = f"""
You are a medical field representative assistant. Summarize the following HCP interaction notes
into a clean, professional 3–5 sentence summary. Focus on: who was met, key topics discussed,
HCP sentiment, outcomes, and follow-up actions.

Raw Notes:
{raw_notes}

Summary:"""

    response = await llm.ainvoke([HumanMessage(content=prompt)])
    return response.content.strip()


# ──────────────────────────────────────────────
# Tool 5 — Extract Entities (LLM, no DB)
# ──────────────────────────────────────────────
@tool
async def extract_entities(raw_notes: str) -> str:
    """
    Extract structured clinical and commercial entities from interaction notes using the LLM.
    Call this before log_interaction to populate the entities field.

    Args:
        raw_notes: Free-form notes from the interaction.

    Returns:
        JSON string with keys: products, diseases, competitors, drugs, objections.
    """
    from src.configs.llm_client import llm
    from langchain_core.messages import HumanMessage

    prompt = f"""
You are a life sciences AI assistant. Extract structured entities from the HCP interaction notes below.
Return ONLY a valid JSON object with these exact keys:
- "products": list of company products mentioned
- "diseases": list of diseases or conditions discussed
- "competitors": list of competitor companies or products mentioned
- "drugs": list of drug names mentioned
- "objections": list of HCP objections or concerns raised

Raw Notes:
{raw_notes}

JSON Output:"""

    response = await llm.ainvoke([HumanMessage(content=prompt)])
    raw = response.content.strip()

    # Strip markdown code fences if the LLM wraps with ```json ... ```
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    try:
        return json.dumps(json.loads(raw), indent=2)
    except json.JSONDecodeError:
        return raw  # Fallback: return as-is


# ──────────────────────────────────────────────
# Internal helper — not a tool
# ──────────────────────────────────────────────
def _serialize_interaction(record: Interaction) -> dict:
    """Convert an Interaction ORM object to a JSON-serializable dict."""
    return {
        "interaction_id": str(record.interaction_id),
        "hcp_name": record.hcp_name,
        "interaction_type": record.interaction_type,
        "interaction_date": str(record.interaction_date),
        "interaction_time": str(record.interaction_time),
        "attendees": record.attendees,
        "topics": record.topics,
        "materials": record.materials,
        "samples": record.samples,
        "sentiment": record.sentiment,
        "outcomes": record.outcomes,
        "followup": record.followup,
        "summary": record.summary,
        "entities": record.entities,
    }
