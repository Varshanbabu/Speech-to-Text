
from fastapi import (
    FastAPI, UploadFile, File,
    HTTPException, Depends, Form
)
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from pathlib import Path

from backend.speech import transcribe_audio
from backend.database import Base, engine, get_db
from backend.models import Transcription

import tempfile
import os


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="VoiceScript AI",
    description="Multilingual Speech-to-Text",
    version="1.0"
)

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"


SUPPORTED_LANGUAGES = {
    "af", "am", "ar", "as", "az", "ba", "be",
    "bg", "bn", "bo", "br", "bs", "ca", "cs",
    "cy", "da", "de", "el", "en", "es", "et",
    "eu", "fa", "fi", "fo", "fr", "gl", "gu",
    "ha", "haw", "he", "hi", "hr", "ht", "hu",
    "hy", "id", "is", "it", "ja", "jw", "ka",
    "kk", "km", "kn", "ko", "la", "lb", "ln",
    "lo", "lt", "lv", "mg", "mi", "mk", "ml",
    "mn", "mr", "ms", "mt", "my", "ne", "nl",
    "nn", "no", "oc", "pa", "pl", "ps", "pt",
    "ro", "ru", "sa", "sd", "si", "sk", "sl",
    "sn", "so", "sq", "sr", "su", "sv", "sw",
    "ta", "te", "tg", "th", "tk", "tl", "tr",
    "tt", "uk", "ur", "uz", "vi", "yi", "yo",
    "zh"
}


class TranscriptionRequest(BaseModel):
    text: str


def serialize(record):

    return {
        "id": record.id,
        "text": record.text,
        "created_at": record.created_at.isoformat(),
        "updated_at": record.updated_at.isoformat()
    }


@app.get("/")
def home():

    return FileResponse(
        FRONTEND_DIR / "index.html"
    )


@app.get("/api/health")
def health_check():

    return {
        "status": "success",
        "message": "Backend is running"
    }


# Return supported languages
@app.get("/api/languages")
def get_languages():

    return {
        "languages": sorted(SUPPORTED_LANGUAGES)
    }


# Speech-to-text
@app.post("/api/transcribe")
def transcribe(
    file: UploadFile = File(...),
    language: str = Form("auto")
):

    temp_path = None

    try:

        if language == "auto":
            selected_language = None

        elif language in SUPPORTED_LANGUAGES:
            selected_language = language

        else:
            raise HTTPException(
                status_code=400,
                detail="Unsupported language"
            )

        suffix = Path(
            file.filename or "audio.webm"
        ).suffix

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=suffix
        ) as temp_file:

            temp_path = temp_file.name

            audio = file.file.read(
                10 * 1024 * 1024 + 1
            )

            if len(audio) > 10 * 1024 * 1024:

                raise HTTPException(
                    status_code=413,
                    detail="Audio file is too large"
                )

            temp_file.write(audio)

        result = transcribe_audio(
            temp_path,
            selected_language
        )

        return {
            "status": "success",
            "text": result["text"],
            "language": result["language"]
        }

    except HTTPException:
        raise

    except Exception as error:

        print("Transcription error:", error)

        raise HTTPException(
            status_code=500,
            detail="Audio transcription failed"
        )

    finally:

        file.file.close()

        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


# CREATE
@app.post("/api/transcriptions", status_code=201)
def create_transcription(
    data: TranscriptionRequest,
    db: Session = Depends(get_db)
):

    content = data.text.strip()

    if not content:

        raise HTTPException(
            status_code=400,
            detail="Transcription cannot be empty"
        )

    record = Transcription(text=content)

    db.add(record)
    db.commit()
    db.refresh(record)

    return serialize(record)


# READ ALL
@app.get("/api/transcriptions")
def get_transcriptions(
    db: Session = Depends(get_db)
):

    records = db.query(Transcription).order_by(
        Transcription.id.desc()
    ).all()

    return [
        serialize(record)
        for record in records
    ]


# READ ONE
@app.get("/api/transcriptions/{record_id}")
def get_transcription(
    record_id: int,
    db: Session = Depends(get_db)
):

    record = db.get(Transcription, record_id)

    if not record:

        raise HTTPException(
            status_code=404,
            detail="Transcription not found"
        )

    return serialize(record)


# UPDATE
@app.put("/api/transcriptions/{record_id}")
def update_transcription(
    record_id: int,
    data: TranscriptionRequest,
    db: Session = Depends(get_db)
):

    record = db.get(Transcription, record_id)

    if not record:

        raise HTTPException(
            status_code=404,
            detail="Transcription not found"
        )

    content = data.text.strip()

    if not content:

        raise HTTPException(
            status_code=400,
            detail="Transcription cannot be empty"
        )

    record.text = content

    db.commit()
    db.refresh(record)

    return serialize(record)


# DELETE
@app.delete("/api/transcriptions/{record_id}")
def delete_transcription(
    record_id: int,
    db: Session = Depends(get_db)
):

    record = db.get(Transcription, record_id)

    if not record:

        raise HTTPException(
            status_code=404,
            detail="Transcription not found"
        )

    db.delete(record)
    db.commit()

    return {
        "message": "Transcription deleted successfully"
    }


# Serve frontend
app.mount(
    "/",
    StaticFiles(directory=FRONTEND_DIR),
    name="frontend"
)
