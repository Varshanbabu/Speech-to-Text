# VoiceScript AI – Speech to Text Application

## Project Overview

VoiceScript AI is a web-based speech-to-text application developed
as part of a technical hiring assignment.

The application recognizes Hindi, English and mixed Hindi-English
speech and converts it into English text. It uses the open-source
Faster Whisper model for speech recognition without depending on
external speech recognition APIs.

The application also provides a dashboard to store, view, edit,
search and delete transcriptions using a MySQL database.

## Features

- Near-real-time speech-to-text conversion
- Automatic Hindi and English language detection
- Mixed Hindi-English speech recognition
- Hindi speech translation into English
- Microphone-based audio recording
- Live recording timer
- Save transcriptions to MySQL
- View, edit and delete saved transcriptions
- Search transcription history
- Copy and clear transcriptions
- Responsive and user-friendly interface

## Technology Stack

| Component | Technology |
|-----------|------------|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, FastAPI |
| Speech Recognition | Faster Whisper |
| AI Model | Whisper Base |
| Database | MySQL |
| ORM | SQLAlchemy |
| Database Connector | PyMySQL |
| Web Server | Uvicorn |
| Version Control | Git and GitHub |

## System Architecture

Microphone Input
       |
       v
Frontend (HTML, CSS, JavaScript)
       |
       v
FastAPI Backend
       |
       v
Faster Whisper Model
       |
       v
English Transcription
       |
       v
MySQL Database
       |
       v
Transcription History Dashboard

## Project Structure

```text
Speech-to-Text/
|
|-- backend/
|   |-- __init__.py
|   |-- main.py
|   |-- database.py
|   |-- models.py
|   |-- speech.py
|
|-- frontend/
|   |-- index.html
|   |-- style.css
|   |-- script.js
|
|-- .gitignore
|-- requirements.txt
|-- README.md
```

## How It Works

1. The user clicks the Start Recording button.
2. The browser captures audio using the microphone.
3. JavaScript divides the recorded audio into small chunks.
4. The audio chunks are sent to the FastAPI backend.
5. Faster Whisper processes the audio and detects the language.
6. The generated English text is displayed on the frontend.
7. The user can save the transcription to the MySQL database.
8. Saved transcriptions can be viewed, edited or deleted
   through the dashboard.







The application provides a simple interface for converting
speech into text and managing saved transcriptions efficiently.
