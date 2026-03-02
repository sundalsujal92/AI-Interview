import whisper
import tempfile
import os

# Load model once globally
model = whisper.load_model("tiny")

def transcribe_audio(file):
    """
    Takes uploaded audio file and returns:
    - Original transcript
    - Detected language
    - English translation (optional)
    """

    # Save uploaded file temporarily
    with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as temp_audio:
        temp_audio.write(file.file.read())
        temp_path = temp_audio.name

    try:
        # 🔥 Auto language detection
        result = model.transcribe(temp_path)

        original_text = result["text"]
        detected_language = result["language"]

        # 🌍 Translate to English (for NLP scoring later)
        translated_result = model.transcribe(temp_path, task="translate")
        english_text = translated_result["text"]

    finally:
        # Always delete temp file
        os.remove(temp_path)

    return {
        "original_text": original_text,
        "detected_language": detected_language,
        "english_translation": english_text
    }