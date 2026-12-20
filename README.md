# SignConnect AI – Speech to Sign Language Translator

A web application that converts speech or text input into sign-language visual output to support more accessible communication.

## 🌐 Live Demo

[Open SignConnect AI](https://signconnect-ixz7.onrender.com)

## Overview

SignConnect AI uses speech recognition and natural-language processing to identify meaningful words from user input and map them to corresponding sign-language visual assets.

## Features

- Speech-to-text input using a Speech Recognition API
- Text input for sign-language translation
- NLP processing with spaCy
- Stop-word removal and lemmatization
- Keyword extraction and sign-asset mapping
- Sign-language output using GIF assets
- Browser-based user interface

## Technology Stack

- **Backend:** Python, Flask
- **Frontend:** JavaScript, Tailwind CSS
- **NLP:** spaCy
- **Speech input:** Speech Recognition API
- **Visual output:** Sign-language GIF assets

## Workflow

```text
Speech or Text Input
        |
        v
Speech-to-Text (audio input)
        |
        v
NLP Processing with spaCy
        |
        v
Stop-word Removal and Lemmatization
        |
        v
Keyword Extraction
        |
        v
Sign Asset Mapping
        |
        v
Sign-language GIF Output
```

## Run Locally

1. Clone the repository:

```bash
git clone https://github.com/pragin6132/signconnect.git
cd signconnect
```

2. Install the dependencies listed in the project's requirements file.

3. Start the Flask application:

```bash
python app.py
```

4. Open the local URL shown in the terminal.

## Project Purpose

The project explores how speech recognition and NLP can help convert everyday communication into visual sign-language representations.

## Author

**Pragin Barath**  
[GitHub Profile](https://github.com/pragin6132)

> Note: SignConnect is a demonstration project. The available sign output depends on the sign assets and vocabulary included in the application; it is not a complete or certified sign-language interpreter.
