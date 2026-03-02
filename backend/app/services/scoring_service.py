import re

# Common filler words
FILLER_WORDS = [
    "um", "uh", "like", "you know", "actually",
    "basically", "so", "kind of", "sort of", "I mean"
]

CONFIDENCE_WORDS = [
    "led", "managed", "built", "created",
    "developed", "improved", "achieved",
    "implemented", "designed"
]


def analyze_filler_words(text):
    text_lower = text.lower()
    count = 0
    found_words = []

    for word in FILLER_WORDS:
        occurrences = len(re.findall(rf"\b{word}\b", text_lower))
        if occurrences > 0:
            count += occurrences
            found_words.append(word)

    return count, found_words


def analyze_confidence(text):
    text_lower = text.lower()
    count = 0

    for word in CONFIDENCE_WORDS:
        count += text_lower.count(word)

    return count


def calculate_interview_score(text):
    word_count = len(text.split())

    filler_count, filler_words = analyze_filler_words(text)
    confidence_score = analyze_confidence(text)

    score = 0

    # Length scoring
    if word_count > 80:
        score += 30
    elif word_count > 40:
        score += 20
    else:
        score += 10

    # Penalize fillers
    score -= filler_count * 2

    # Reward confidence words
    score += confidence_score * 3

    # Normalize
    score = max(0, min(100, score))

    feedback = []

    if filler_count > 3:
        feedback.append("Try reducing filler words to sound more confident.")

    if confidence_score < 2:
        feedback.append("Use stronger action words like 'led', 'built', 'implemented'.")

    if word_count < 40:
        feedback.append("Your answer is too short. Add more details and examples.")

    if not feedback:
        feedback.append("Good structured answer. Keep refining clarity.")

    return {
        "score": score,
        "word_count": word_count,
        "filler_count": filler_count,
        "filler_words_detected": filler_words,
        "confidence_word_hits": confidence_score,
        "feedback": feedback
    }