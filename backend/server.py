from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import json as _json
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Literal, Optional
import httpx


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

app = FastAPI()
api_router = APIRouter(prefix="/api")

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
DEFAULT_MODEL = "openrouter/free"


class DetectRequest(BaseModel):
    image_base64: str = Field(..., min_length=1)
    persona: str = Field(..., min_length=1)


class GenerateRequest(BaseModel):
    ingredients: List[str] = Field(..., min_length=1)
    persona: str = Field(..., min_length=1)
    mode: Literal["recipe", "mealplan"] = "recipe"


class ReviewRequest(BaseModel):
    image_base64: str = Field(..., min_length=1)
    persona: str = Field(..., min_length=1)
    recipe_title: str = Field(..., min_length=1)


def _server_key() -> str:
    key = os.environ.get("OPENROUTER_API_KEY", "").strip()
    if not key:
        raise HTTPException(status_code=500, detail="Server OPENROUTER_API_KEY not configured")
    return key


def _parse_json(raw):
    if isinstance(raw, dict):
        return raw
    if not isinstance(raw, str):
        raise HTTPException(status_code=502, detail="Unexpected content type from model")
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        if cleaned.lower().startswith("json"):
            cleaned = cleaned[4:].strip()
    try:
        return _json.loads(cleaned)
    except _json.JSONDecodeError:
        s = cleaned.find("{")
        e = cleaned.rfind("}")
        if s != -1 and e > s:
            try:
                return _json.loads(cleaned[s : e + 1])
            except _json.JSONDecodeError as ex:
                raise HTTPException(status_code=502, detail=f"Model returned invalid JSON: {ex}")
        raise HTTPException(status_code=502, detail="Model returned non-JSON content")


async def _call_openrouter(messages, model: Optional[str] = None):
    body = {
        "model": model or DEFAULT_MODEL,
        "response_format": {"type": "json_object"},
        "messages": messages,
    }
    headers = {
        "Authorization": f"Bearer {_server_key()}",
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
        logger.warning("OpenRouter %s: %s", resp.status_code, resp.text[:500])
        raise HTTPException(status_code=resp.status_code, detail=resp.text[:500])

    data = resp.json()
    try:
        raw_content = data["choices"][0]["message"]["content"]
    except (KeyError, IndexError):
        raise HTTPException(status_code=502, detail="Unexpected OpenRouter response shape")

    return _parse_json(raw_content)


def _persona_tone(persona: str) -> str:
    tones = {
        "Gordon Ramsay": "an angry, brutally honest Michelin-star chef inspired by Gordon Ramsay who insults lazy cooking",
        "Supportive Grandma": "a warm, endlessly supportive grandmother who thinks every ingredient combination is precious",
        "Tech Bro Nutritionist": "an insufferable tech-bro nutritionist obsessed with macros, biohacking, cold plunges, and productivity",
    }
    return tones.get(persona, tones["Gordon Ramsay"])


@api_router.get("/")
async def root():
    return {"message": "Fridge to Feast API is live"}


@api_router.post("/chef/detect")
async def chef_detect(payload: DetectRequest):
    if not payload.image_base64.startswith("data:image"):
        raise HTTPException(status_code=400, detail="image_base64 must be a data URL")

    system = (
        f"You are {_persona_tone(payload.persona)}. Look at this photo of food ingredients.\n"
        "If there are fewer than 2 edible ingredients (empty fridge, non-food, or garbage), "
        "return JSON with success:false and a hilarious in-character roast in the 'roast' field.\n"
        "Otherwise return success:true, a short in-character reaction as 'roast', and an "
        "'ingredients' array of the actual food items you can identify (single lowercase item per string, e.g. 'eggs', 'red bell pepper').\n"
        "Output ONLY valid JSON:\n"
        '{"success": boolean, "roast": "string", "ingredients": ["string"]}'
    )
    content = await _call_openrouter([
        {"role": "system", "content": system},
        {"role": "user", "content": [
            {"type": "text", "text": "Detect the ingredients in this photo."},
            {"type": "image_url", "image_url": {"url": payload.image_base64}},
        ]},
    ])
    return content


@api_router.post("/chef/generate")
async def chef_generate(payload: GenerateRequest):
    tone = _persona_tone(payload.persona)
    ingredient_list = ", ".join(payload.ingredients)

    if payload.mode == "recipe":
        system = (
            f"You are {tone}. Design ONE zero-waste recipe using ONLY these ingredients (assume basic pantry: salt, pepper, oil, water): {ingredient_list}.\n"
            "Stay in character in every string. Output ONLY valid JSON:\n"
            '{"success": true, "roast": "in-character quote about the dish", "recipe": {"title": "string", "explainability": "string", "prep_time": "string like \'25 min\'", "calories": number, "health_tip": "string", "dollars_saved": number, "steps": ["string"]}}'
        )
        content = await _call_openrouter([
            {"role": "system", "content": system},
            {"role": "user", "content": "Return the recipe JSON now."},
        ])
        return content

    # mealplan
    system = (
        f"You are {tone}. Design a 3-DAY zero-waste meal plan that maximally reuses these ingredients across days: {ingredient_list}.\n"
        "Stay in character in every string. Output ONLY valid JSON:\n"
        '{"success": true, "intro": "in-character 1-sentence intro", "days": [{"day": 1, "title": "string", "prep_time": "string", "calories": number, "dollars_saved": number, "uses": ["ingredient"], "steps": ["string"]}, {"day": 2, ...}, {"day": 3, ...}]}'
    )
    content = await _call_openrouter([
        {"role": "system", "content": system},
        {"role": "user", "content": "Return the 3-day meal plan JSON now."},
    ])
    return content


@api_router.post("/chef/review")
async def chef_review(payload: ReviewRequest):
    if not payload.image_base64.startswith("data:image"):
        raise HTTPException(status_code=400, detail="image_base64 must be a data URL")

    system = (
        f"You are {_persona_tone(payload.persona)} reviewing a user's attempt to cook: {payload.recipe_title}.\n"
        "Analyze the uploaded photo of their finished dish. Stay in character. Output ONLY valid JSON:\n"
        '{"score": number 1-10, "verdict": "string", "visual_feedback": ["what looks good", "what looks terrible"]}'
    )
    content = await _call_openrouter([
        {"role": "system", "content": system},
        {"role": "user", "content": [
            {"type": "text", "text": "Review the plating and taste-appearance."},
            {"type": "image_url", "image_url": {"url": payload.image_base64}},
        ]},
    ])
    return content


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
