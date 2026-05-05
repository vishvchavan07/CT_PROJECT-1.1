import os
import asyncio
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

from rag_pipeline import setup_rag_pipeline

app = FastAPI(title="FinAssist – Indian Banking RAG API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str
    userName: str = None


pipeline = None


@app.on_event("startup")
async def startup_event():
    # Background initialization so the server starts instantly
    asyncio.create_task(initialize_pipeline())

async def initialize_pipeline():
    global pipeline
    print("🚀  Starting Neural Core background initialization...")
    try:
        pipeline = await setup_rag_pipeline()
        print("✅  Neural Core ready.")
    except Exception as e:
        print(f"❌  Core init error: {e}")


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "pipeline_ready": pipeline is not None,
    }


from fastapi.responses import StreamingResponse

@app.post("/chat")
async def chat(request: ChatRequest):
    if pipeline is None:
        return {"response": "Neural Core is still initializing. Please wait a few seconds..."}

    async def generate():
        async for chunk in pipeline.query(request.message):
            yield chunk

    return StreamingResponse(generate(), media_type="text/plain")
