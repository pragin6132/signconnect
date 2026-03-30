from flask import Flask, render_template, request, jsonify
import os
import spacy
import re

app = Flask(__name__)

# Load model - ensure you have run: python -m spacy download en_core_web_sm
try:
    nlp = spacy.load("en_core_web_sm")
except:
    import spacy.cli
    spacy.cli.download("en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

VIDEO_DIR = os.path.join(app.root_path, "static", "videos")

def normalize(text: str):
    """Cleans strings for file matching."""
    text = text.strip().upper()
    text = re.sub(r"[^A-Z0-9\s_]", "", text) # Remove punctuation
    return text

def preprocess(text: str):
    """Splits sentence into a list of lemmatized words."""
    doc = nlp(text)
    words = []
    for token in doc:
        # Filter out noise
        if token.is_punct or token.is_space:
            continue
        
        # Use Lemma (base form), but fallback to text if lemma is weird
        word = token.lemma_.upper() if token.lemma_ else token.text.upper()
        words.append(word.strip())
    return words

def find_video(word):
    word = normalize(word)
    if not word:
        return None

    # Option 1: WORD.mp4
    p1 = os.path.join(VIDEO_DIR, f"{word}.mp4")
    if os.path.exists(p1):
        return f"/static/videos/{word}.mp4"

    # Option 2: WORD_WITH_UNDERSCORES.mp4
    word_underscore = word.replace(' ', '_')
    p2 = os.path.join(VIDEO_DIR, f"{word_underscore}.mp4")
    if os.path.exists(p2):
        return f"/static/videos/{word_underscore}.mp4"

    return None

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/nlp", methods=["POST"])
def nlp_api():
    data = request.get_json()
    text = data.get("text", "")
    
    # Get individual words
    words = preprocess(text)
    
    result = []
    for w in words:
        video_path = find_video(w)
        result.append({
            "word": w,
            "video": video_path
        })

    return jsonify({"signs": result})
print(preprocess("what"))

if __name__ == "__main__":
    app.run(debug=True)