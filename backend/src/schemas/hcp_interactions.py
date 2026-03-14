from pydantic import BaseModel, field_validator
from uuid import UUID as TypeUUID
from datetime import datetime


# Schema for the Post Interaction API
class InteractionPOSTSchema(BaseModel):
    hcp_name: str
    interaction_type: str | None = "Meeting"
    interaction_date: str | None = None
    interaction_time: str | None = None
    attendees: str | None = ""
    topics: str | None = ""
    materials: str | None = ""
    samples: str | None = ""
    sentiment: str | None = "Neutral"
    outcomes: str | None = ""
    followup: str | None = ""
    summary: str | None = ""
    entities: str | None = ""

    @field_validator("interaction_date", mode="before")
    @classmethod
    def parse_date(cls, v):
        if not v:
            return datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%S")
        for fmt in ("%Y-%m-%dT%H:%M:%S", "%Y-%m-%d"):
            try:
                return datetime.strptime(v, fmt).strftime("%Y-%m-%dT%H:%M:%S")
            except ValueError:
                continue
        raise ValueError(f"Cannot parse date: {v!r}")

    @field_validator("interaction_time", mode="before")
    @classmethod
    def parse_time(cls, v):
        if not v:
            return datetime.utcnow().strftime("%H:%M:%S")
        for fmt in ("%H:%M:%S", "%H:%M"):
            try:
                return datetime.strptime(v, fmt).strftime("%H:%M:%S")
            except ValueError:
                continue
        raise ValueError(f"Cannot parse time: {v!r}")


# Schema for the Put Interaction API
class InteractionPUTSchema(BaseModel):
    interaction_id: TypeUUID
    hcp_name: str | None = ""
    interaction_type: str | None = ""
    interaction_date: str | None = None
    interaction_time: str | None = None
    attendees: str | None = ""
    topics: str | None = ""
    materials: str | None = ""
    samples: str | None = ""
    sentiment: str | None = ""
    outcomes: str | None = ""
    followup: str | None = ""
    summary: str | None = ""
    entities: str | None = ""

    @field_validator("interaction_date", mode="before")
    @classmethod
    def parse_date(cls, v):
        if not v:
            return None
        for fmt in ("%Y-%m-%dT%H:%M:%S", "%Y-%m-%d"):
            try:
                return datetime.strptime(v, fmt).strftime("%Y-%m-%dT%H:%M:%S")
            except ValueError:
                continue
        raise ValueError(f"Cannot parse date: {v!r}")

    @field_validator("interaction_time", mode="before")
    @classmethod
    def parse_time(cls, v):
        if not v:
            return None
        for fmt in ("%H:%M:%S", "%H:%M"):
            try:
                return datetime.strptime(v, fmt).strftime("%H:%M:%S")
            except ValueError:
                continue
        raise ValueError(f"Cannot parse time: {v!r}")


# Schema for the Delete Interaction API
class InteractionDELETESchema(BaseModel):
    interaction_id: TypeUUID
