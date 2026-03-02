from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.models.speech_to_text import transcribe_audio
from app.services.scoring_service import calculate_interview_score

app = FastAPI(title="Interview AI Coach")

# Allow frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "Interview AI Coach Backend Running 🚀"
    }


@app.post("/analyze")
async def analyze_interview(audio: UploadFile = File(...)):
    """
    Analyze uploaded interview audio:
    - Auto-detect language
    - Return original transcript
    - Translate to English
    - Perform NLP scoring
    """

    if not audio:
        raise HTTPException(status_code=400, detail="Audio file is required")

    # Step 1: Transcription
    result = transcribe_audio(audio)

    # Step 2: NLP Scoring on English translation
    scoring_result = calculate_interview_score(result["english_translation"])

    return {
        "original_transcript": result["original_text"],
        "detected_language": result["detected_language"],
        "english_translation": result["english_translation"],
        "interview_analysis": scoring_result,
        "message": "Interview Analysis Complete 🚀"
    }