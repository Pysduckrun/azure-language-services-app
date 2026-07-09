# Azure AI Language Services App — Interactive Studio 🌐🔒📝

A full-stack, modular web application built with **Python Flask** and **Azure AI Language Services** (`azure-ai-textanalytics`). The application provides a stunning, interactive chalkboard and letter-sealing UI where users enter text, choose an Azure AI operation, watch a 3D envelope closing & laser scanning animation, and view real-time processed results on an official report card.

---

## 🌟 Supported Features

1. **🌐 Language Detection (`POST /detect-language`)**
   - Accurately detects the primary language of input text (e.g., `"Bonjour tout le monde"` → `French (99% confidence)`).
2. **🔒 PII Redaction (`POST /redact-pii`)**
   - Automatically detects and redacts Personally Identifiable Information (PII) such as names, phone numbers, and email addresses (`"My name is John. Phone: 9876543210"` → `"My name is ****. Phone: *********"`).
3. **📝 Abstractive / Extractive Summarization (`POST /summarize`)**
   - Condenses long articles or paragraphs into concise summaries using Azure Cognitive Services.
4. **⭐ Review Analysis & Grading (`POST /analyze`)**
   - Extracts sentiment (`positive`, `negative`, `mixed`, `neutral`), key phrases (`<mark>` highlights), and named entities (`Organization`, `Location`, `Person`).

---

## 📁 Project Architecture

Following strict separation of concerns between backend routing, Azure API service encapsulation, and static frontend assets:

```text
azure2/
│
├── api/
│   ├── app.py                   # Flask server entry point & REST API routes
│   ├── requirements.txt         # Python package dependencies
│   ├── .env.example             # Template for required environment variables
│   ├── services/
│   │   ├── __init__.py
│   │   └── azure_language.py    # Encapsulated Azure AI Language service & SDK client
│   └── __init__.py
│
├── src/
│   ├── index.html               # Main interactive envelope UI
│   ├── style.css                # Modular CSS design system & 3D animations
│   └── script.js                # Fetch API client & state machine controller
│
├── .env                         # Local API secrets (git-ignored)
├── .gitignore                   # Git ignore rules
└── README.md                    # Project documentation
```

---

## 🚀 Setup & Installation Instructions

### 1. Create and Activate a Virtual Environment

Open your terminal in the root folder (`azure2`) and run:

```bash
# Create virtual environment
python -m venv venv

# Activate on Windows (PowerShell/CMD)
venv\Scripts\activate

# Activate on macOS / Linux
source venv/bin/activate
```

### 2. Install Python Dependencies

Install Flask, Azure AI Text Analytics SDK, and `python-dotenv`:

```bash
pip install -r api/requirements.txt
```

### 3. Configure Azure API Credentials

1. Copy or edit the `.env` file at the root of the project:
   ```env
   AZURE_LANGUAGE_KEY=your_actual_azure_api_key_here
   AZURE_LANGUAGE_ENDPOINT=https://your-resource-name.cognitiveservices.azure.com/
   ```
2. **Note on Safe Fallback:** If you run the app before configuring your real API key, `services/azure_language.py` automatically detects unconfigured credentials and returns clean simulation/mock outputs so you can test and demonstrate the interactive UI and endpoints immediately!

---

## ▶️ Running the Application

Start the Flask server:

```bash
python api/app.py
```

Or using the `flask` CLI:

```bash
flask --app api/app.py run --port 5000
```

Once running, open your web browser and navigate to:
👉 **http://127.0.0.1:5000**

---

## 📡 REST API Endpoint Specifications

All endpoints expect `application/json` payloads and return structured JSON responses.

### 1. `POST /detect-language`
- **Request:** `{"text": "Bonjour tout le monde"}`
- **Response:**
  ```json
  {
    "language": "French",
    "iso6391Name": "fr",
    "confidenceScore": 0.99,
    "formattedOutput": "Language:\nFrench\n\nConfidence:\n99%"
  }
  ```

### 2. `POST /redact-pii`
- **Request:** `{"text": "My name is John. Phone: 9876543210 Email: john@gmail.com"}`
- **Response:**
  ```json
  {
    "redactedText": "My name is ****. Phone: ********** Email: **********",
    "originalText": "My name is John. Phone: 9876543210 Email: john@gmail.com",
    "entitiesDetected": ["Person", "Phone Number", "Email"]
  }
  ```

### 3. `POST /summarize`
- **Request:** `{"text": "A long paragraph or article..."}`
- **Response:**
  ```json
  {
    "summary": "Concise summary of the text...",
    "originalLength": 1250,
    "summaryLength": 140
  }
  ```

### 4. `POST /analyze` (Review Grading)
- **Request:** `{"text": "The battery is incredible but the camera crashes constantly."}`
- **Response:**
  ```json
  {
    "sentiment": "mixed",
    "confidenceScores": {"positive": 0.48, "neutral": 0.08, "negative": 0.44},
    "keyPhrases": ["battery", "camera", "crashes"],
    "entities": [{"text": "Windows 11", "category": "Product"}]
  }
  ```

---

## 🔒 Security & Best Practices
- **No API Keys in Frontend:** The browser (`src/script.js`) never sees or stores API keys. All credentials stay securely on the Flask server using `os.environ` loaded via `python-dotenv`.
- **Modular Service Layer:** All Azure API interaction is isolated inside `api/services/azure_language.py`, keeping `app.py` clean and focused on HTTP routing.
