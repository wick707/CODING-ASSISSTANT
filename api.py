from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import requests
import os
from dotenv import load_dotenv

# Load .env file
load_dotenv()

app = FastAPI()

# Allow CORS for all origins (for frontend communication)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Replace with frontend domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Groq API info
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "llama3-70b-8192"

@app.post("/chat")
async def chat(request: Request):
    try:
        body = await request.json()
        prompt = body.get("prompt")

        if not prompt:
            return {"error": "Missing 'prompt' in request."}

        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": MODEL,
            "messages": [
                {"role": "system", "content": "You are a helpful coding assistant."},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.5,
            "max_tokens": 1024
        }

        response = requests.post(GROQ_API_URL, headers=headers, json=payload)
        if response.status_code == 200:
            data = response.json()
            return {
                "response": data['choices'][0]['message']['content']
            }
        else:
            return {
                "error": f"Groq API Error {response.status_code}",
                "details": response.text
            }

    except Exception as e:
        return {"error": "Server Error", "details": str(e)}
