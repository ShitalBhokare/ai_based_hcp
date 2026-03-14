from datetime import datetime, time
from sqlalchemy import func
from sqlalchemy import DateTime, String, Text, Time
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column
from uuid6 import uuid7
from uuid import UUID
from src.models.base_model import RootModel


class Interaction(RootModel):
    __tablename__ = "interactions"

    # Primary key for each interaction
    interaction_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True), primary_key=True, default=uuid7
    )

    # Name of the Healthcare Professional involved in the interaction
    hcp_name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)

    # Type of interaction (Meeting, Call, Visit, etc.)
    interaction_type: Mapped[str | None] = mapped_column(String(100), nullable=True)

    # Date when the interaction happened
    interaction_date: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    # Time when the interaction happened
    interaction_time: Mapped[time | None] = mapped_column(Time, nullable=True)

    # People who attended the interaction
    attendees: Mapped[str | None] = mapped_column(Text, nullable=True, default="")

    # Topics discussed during the interaction
    topics: Mapped[str | None] = mapped_column(Text, nullable=True, default="")

    # Materials shared during the interaction
    materials: Mapped[str | None] = mapped_column(Text, nullable=True, default="")

    # Samples distributed to the HCP
    samples: Mapped[str | None] = mapped_column(Text, nullable=True, default="")

    # Sentiment observed from the HCP (Positive, Neutral, Negative)
    sentiment: Mapped[str | None] = mapped_column(
        String(50), nullable=True, default="Neutral"
    )

    # Outcomes or agreements from the interaction
    outcomes: Mapped[str | None] = mapped_column(Text, nullable=True, default="")

    # Follow-up actions to be taken after the interaction
    followup: Mapped[str | None] = mapped_column(Text, nullable=True, default="")

    # AI-generated summary of the interaction
    summary: Mapped[str | None] = mapped_column(Text, nullable=True, default="")

    # AI-extracted entities such as products, competitors, diseases
    entities: Mapped[str | None] = mapped_column(Text, nullable=True, default="")

    # Timestamp when the record was created
    created_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, default=func.now()
    )

    # Timestamp when the record was last updated
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, default=datetime.utcnow, onupdate=func.now()
    )
