from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import Optional, Literal
import httpx


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

app = FastAPI()
api_router = APIRouter(prefix="/api")


class AnalyzeRequest(BaseModel):
    api_key: Optional[str] = Field(default=None)
    system_prompt: str = Field(..., min_length=1)
    image_base64: str = Field(..., min_length=1)
    model: str = Field(default="minimax/minimax-m3:free")
    user_text: str = Field(default="Analyze this image and return the JSON.")


class AnalyzeResponse(BaseModel):
    content: dict
    model: str


OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"


@api_router.get("/")
async def root():
    return {"message": "Fridge to Feast API is live"}


@api_router.post("/chef/analyze", response_model=AnalyzeResponse)
async def chef_analyze(payload: AnalyzeRequest):
    """Proxy request to OpenRouter with a vision-capable model.

    Returns the parsed JSON content from the model. The frontend supplies the
    user's OpenRouter API key so no server-side key is stored.
    """
    if not payload.image_base64.startswith("data:image"):
        raise HTTPException(status_code=400, detail="image_base64 must be a data URL")

    api_key = (payload.api_key or "").strip() or os.environ.get("OPENROUTER_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(status_code=401, detail="No OpenRouter API key configured")

    body = {
        "model": payload.model,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": payload.system_prompt},
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": payload.user_text},
                    {"type": "image_url", "image_url": {"url": payload.image_base64}},
                ],
            },
        ],
    }

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://fridge-to-feast.app",
        "X-Title": "Fridge to Feast",
    }

    try:
        async with httpx.AsyncClient(timeout=90.0) as client:
            resp = await client.post(OPENROUTER_URL, json=body, headers=headers)
    except httpx.HTTPError as e:
        logger.exception("OpenRouter call failed")
        raise HTTPException(status_code=502, detail=f"Upstream error: {e}")

    if resp.status_code != 200:
        logger.warning("OpenRouter non-200 %s: %s", resp.status_code, resp.text[:500])
        raise HTTPException(status_code=resp.status_code, detail=resp.text[:500])

    data = resp.json()
    try:
        raw_content = data["choices"][0]["message"]["content"]
    except (KeyError, IndexError):
        raise HTTPException(status_code=502, detail="Unexpected OpenRouter response shape")

    import json as _json
    if isinstance(raw_content, str):
        # Some models wrap JSON in code fences; strip them
        cleaned = raw_content.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.strip("`")
            if cleaned.lower().startswith("json"):
                cleaned = cleaned[4:].strip()
        try:
            parsed = _json.loads(cleaned)
        except _json.JSONDecodeError:
            # Attempt to find first { ... } block
            start = cleaned.find("{")
            end = cleaned.rfind("}")
            if start != -1 and end != -1 and end > start:
                try:
                    parsed = _json.loads(cleaned[start : end + 1])
                except _json.JSONDecodeError as e:
                    raise HTTPException(status_code=502, detail=f"Model returned invalid JSON: {e}")
            else:
                raise HTTPException(status_code=502, detail="Model returned non-JSON content")
    elif isinstance(raw_content, dict):
        parsed = raw_content
    else:
        raise HTTPException(status_code=502, detail="Unexpected content type from model")

    return AnalyzeResponse(content=parsed, model=payload.model)


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
)
logger = logging.getLogger(__name__)
