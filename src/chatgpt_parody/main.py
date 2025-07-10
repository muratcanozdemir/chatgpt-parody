from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from models import query_model

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

# In-memory chat history per user (resets on restart)
chat_sessions = {}

class ChatRequest(BaseModel):
    model: str
    messages: list  # The messages for the current session (from frontend)
    api_key: str = None
    system_prompt: str = ""
    temperature: float = 0.5
    username: str = None

@app.post("/chat")
def chat(req: ChatRequest):
    if not req.username:
        return {"reply": "[Error: No username specified]"}
    # Store this session (just to show we could)
    chat_sessions.setdefault(req.username, []).extend(req.messages[len(chat_sessions.get(req.username, [])):])
    # Only send the last X messages to "LLM" for context
    window = chat_sessions[req.username][-8:]  # keep last 8 for "context"
    reply = query_model(
        req.model,
        window,
        req.api_key,
        req.system_prompt,
        req.temperature,
    )
    return {"reply": reply}
