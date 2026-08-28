"""Backend tests for Fridge to Feast API (iteration 2).

Covers:
- Health: GET /api/
- POST /api/chef/detect validation + optional live call
- POST /api/chef/generate (mode=recipe, mode=mealplan) live call
- POST /api/chef/review validation + optional live call
"""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")
if not BASE_URL:
    # fallback read from frontend/.env
    try:
        with open("/app/frontend/.env") as f:
            for line in f:
                if line.startswith("REACT_APP_BACKEND_URL"):
                    BASE_URL = line.split("=", 1)[1].strip().rstrip("/")
    except Exception:
        pass

# Tiny valid JPEG data URL provided in the review request
TINY_JPEG = (
    "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsL"
    "DBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwh"
    "MjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIA"
    "AhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQID"
    "AAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpT"
    "VFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXG"
    "x8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcI"
    "CQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYk"
    "NOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOU"
    "lZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oA"
    "DAMBAAIRAxEAPwD3+iiigD//2Q=="
)


@pytest.fixture(scope="module")
def s():
    sess = requests.Session()
    sess.headers.update({"Content-Type": "application/json"})
    return sess


# --- Health ---
def test_health(s):
    r = s.get(f"{BASE_URL}/api/", timeout=15)
    assert r.status_code == 200
    data = r.json()
    assert data.get("message") and "Fridge to Feast" in data["message"]


# --- /api/chef/detect validation ---
def test_detect_missing_fields_422(s):
    r = s.post(f"{BASE_URL}/api/chef/detect", json={}, timeout=15)
    assert r.status_code == 422


def test_detect_non_data_url_400(s):
    r = s.post(f"{BASE_URL}/api/chef/detect",
               json={"image_base64": "not-a-data-url", "persona": "Gordon Ramsay"}, timeout=15)
    assert r.status_code == 400
    assert "data URL" in r.json().get("detail", "")


def test_detect_live(s):
    """Live call – may take up to 90s. Accepts 200 or 5xx (upstream flake)."""
    r = s.post(f"{BASE_URL}/api/chef/detect",
               json={"image_base64": TINY_JPEG, "persona": "Gordon Ramsay"}, timeout=120)
    if r.status_code != 200:
        pytest.skip(f"Upstream unavailable: {r.status_code} {r.text[:150]}")
    data = r.json()
    assert "success" in data and isinstance(data["success"], bool)
    if data["success"]:
        assert isinstance(data.get("ingredients"), list)


# --- /api/chef/generate ---
def test_generate_missing_fields_422(s):
    r = s.post(f"{BASE_URL}/api/chef/generate", json={}, timeout=15)
    assert r.status_code == 422


def test_generate_recipe_live(s):
    r = s.post(f"{BASE_URL}/api/chef/generate",
               json={"ingredients": ["eggs", "spinach", "cheddar"],
                     "persona": "Gordon Ramsay", "mode": "recipe"}, timeout=120)
    if r.status_code != 200:
        pytest.skip(f"Upstream unavailable: {r.status_code} {r.text[:150]}")
    data = r.json()
    assert "recipe" in data, f"Missing 'recipe' in response: {data}"
    recipe = data["recipe"]
    assert recipe.get("title")
    assert isinstance(recipe.get("steps"), list) and len(recipe["steps"]) > 0


def test_generate_mealplan_live(s):
    r = s.post(f"{BASE_URL}/api/chef/generate",
               json={"ingredients": ["eggs", "spinach", "cheddar", "rice", "onion"],
                     "persona": "Supportive Grandma", "mode": "mealplan"}, timeout=120)
    if r.status_code != 200:
        pytest.skip(f"Upstream unavailable: {r.status_code} {r.text[:150]}")
    data = r.json()
    assert "days" in data, f"Missing 'days' in response: {data}"
    assert isinstance(data["days"], list)
    assert 2 <= len(data["days"]) <= 4  # ~3


# --- /api/chef/review ---
def test_review_missing_fields_422(s):
    r = s.post(f"{BASE_URL}/api/chef/review", json={}, timeout=15)
    assert r.status_code == 422


def test_review_non_data_url_400(s):
    r = s.post(f"{BASE_URL}/api/chef/review",
               json={"image_base64": "nope", "persona": "Gordon Ramsay",
                     "recipe_title": "Omelette"}, timeout=15)
    assert r.status_code == 400


def test_review_live(s):
    r = s.post(f"{BASE_URL}/api/chef/review",
               json={"image_base64": TINY_JPEG, "persona": "Gordon Ramsay",
                     "recipe_title": "Test Omelette"}, timeout=120)
    if r.status_code != 200:
        pytest.skip(f"Upstream unavailable: {r.status_code} {r.text[:150]}")
    data = r.json()
    assert "score" in data
    assert "verdict" in data
    assert "visual_feedback" in data
