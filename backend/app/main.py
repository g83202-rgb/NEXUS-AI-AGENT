
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field

load_dotenv()

APP_NAME = os.getenv("APP_NAME", "NEXUS AI AGENT")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.ai_model = None

    if GEMINI_API_KEY and GEMINI_API_KEY != "PASTE_YOUR_GEMINI_API_KEY_HERE":
        app.state.ai_model = ChatGoogleGenerativeAI(
    model=GEMINI_MODEL,
    google_api_key=GEMINI_API_KEY,
)

    yield


app = FastAPI(
    title=APP_NAME,
    description="Personal autonomous AI agent backend",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=10000)


class ChatResponse(BaseModel):
    reply: str
    model: str
    status: str


@app.get("/")
async def root():
    return {
        "application": APP_NAME,
        "status": "running",
        "version": "0.1.0",
    }


@app.get("/api/health")
async def health():
    return {
        "status": "healthy",
        "ai_configured": app.state.ai_model is not None,
        "model": GEMINI_MODEL,
    }


@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    model = app.state.ai_model

    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is not configured. Check backend/.env",
        )

    try:
        response = await model.ainvoke(request.message)

        return ChatResponse(
            reply=(
    "\n".join(
        block["text"]
        for block in response.content
        if isinstance(block, dict) and block.get("type") == "text"
    )
    if isinstance(response.content, list)
    else str(response.content)
),
            model=GEMINI_MODEL,
            status="success",
        )

    except Exception as exc:
        print(f"AI provider error: {exc}")
        raise HTTPException(
            status_code=502,
            detail="The AI provider request failed. Check backend server logs.",
        )
