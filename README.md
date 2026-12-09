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

## Installation and Setup

### Prerequisites

- Python 3.11
- MySQL Server
- Git
- A modern web browser with microphone access

### 1. Clone the Repository

```bash
git clone https://github.com/Varshanbabu/Speech-to-Text.git
cd Speech-to-Text
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install Dependencies

```bash
python -m pip install -r requirements.txt
```

### 4. Configure the Database

Create a `.env` file in the root directory of the project.

Add the following environment variables:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=voicescript
```

Replace `your_mysql_password` with your actual MySQL password.

Ensure that the MySQL server is running.

The application automatically creates the required database
and table if they do not already exist.

### 5. Run the Application

```bash
python -m uvicorn backend.main:app --reload
```

### 6. Open the Application

Open the following URL in your browser:

http://localhost:8000

Allow microphone access when prompted.

Note: During the first transcription, the Whisper model is
downloaded automatically. This may take additional time and
requires an internet connection.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Check backend status |
| POST | /api/transcribe | Convert audio into text |
| POST | /api/transcriptions | Save transcription |
| GET | /api/transcriptions | Retrieve all transcriptions |
| GET | /api/transcriptions/{id} | Retrieve a transcription |
| PUT | /api/transcriptions/{id} | Update transcription |
| DELETE | /api/transcriptions/{id} | Delete transcription |

Interactive API documentation is available at:

http://localhost:8000/docs

## Database Structure

Database Name: `voicescript`

Table Name: `transcriptions`

| Column | Description |
|--------|-------------|
| id | Unique transcription ID |
| text | Generated transcription |
| created_at | Record creation timestamp |
| updated_at | Record modification timestamp |

## Challenges Faced

- Recognizing mixed Hindi and English speech accurately.
- Balancing transcription accuracy and processing speed.
- Handling microphone permissions and audio recording.
- Preventing repetitive or unwanted transcription output.
- Establishing cloud database connectivity during deployment.
- Configuring the application for cloud hosting.

## Deployment Status

The application has been successfully implemented and tested
in the local environment.

Deployment was attempted using Railway and Render. However,
deployment configuration and cloud database connectivity
issues prevented the completion of a stable cloud deployment
within the available timeframe.





The application provides a simple interface for converting
speech into text and managing saved transcriptions efficiently.
