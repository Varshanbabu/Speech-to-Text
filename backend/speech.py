from faster_whisper import WhisperModel
from faster_whisper.audio import decode_audio
from threading import Lock
import re

model = None
model_lock = Lock()


def transcribe_audio(file_path, language=None):

    global model

    with model_lock:

        if model is None:

            model = WhisperModel(
                "base",
                device="cpu",
                compute_type="int8",
                cpu_threads=4,
                num_workers=1
            )

        # Decode audio file into a NumPy array
        audio = decode_audio(
            file_path,
            sampling_rate=16000
        )

        # Ignore empty audio
        if audio.size == 0:

            return {
                "text": "",
                "language": None
            }

        # Automatically detect spoken language
        detected_language, probability, languages = (
            model.detect_language(
                audio=audio,
                vad_filter=True
            )
        )

        # Compare Hindi and English probabilities
        probabilities = dict(languages)

        hindi_score = probabilities.get("hi", 0)
        english_score = probabilities.get("en", 0)

        selected_language = (
            "hi" if hindi_score > english_score else "en"
        )

        # Convert speech into English text
        segments, info = model.transcribe(
            audio,
            language=selected_language,
            task="translate",
            beam_size=3,
            temperature=0.0,
            vad_filter=True,
            condition_on_previous_text=False,
            repetition_penalty=1.1,
            compression_ratio_threshold=2.4,
            no_speech_threshold=0.6,
            log_prob_threshold=-1.0
        )

        results = []

        for segment in segments:

            if segment.compression_ratio > 2.4:
                continue

            if (
                segment.no_speech_prob > 0.6
                and segment.avg_logprob < -1.0
            ):
                continue

            text = segment.text.strip()

            # Reduce excessive repetitions
            text = re.sub(
                r"(.{1,8}?)\1{4,}",
                r"\1",
                text
            )

            if text:
                results.append(text)

        return {
            "text": " ".join(results),
            "language": selected_language
        }