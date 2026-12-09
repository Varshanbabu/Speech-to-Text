from sqlalchemy import Column, Integer, Text, DateTime
from sqlalchemy.sql import func
from backend.database import Base


class Transcription(Base):

    __tablename__ = "transcriptions"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    text = Column(
        Text,
        nullable=False
    )

    created_at = Column(
        DateTime,
        server_default=func.now()
    )

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now()
    )