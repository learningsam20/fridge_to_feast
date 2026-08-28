# Fridge to Feast — Zero-Waste AI Chef (PRD)

## Original Problem
Mobile-responsive React web app. Users upload/photograph a fridge photo, pick a Chef Persona
(Gordon Ramsay / Supportive Grandma / Tech Bro Nutritionist) and either get roasted or
receive a zero-waste recipe. Post-cook photo review scores the dish 1-10.

## Architecture
- Frontend: React 19 + Tailwind + shadcn UI + framer-motion + react-dropzone + sonner
- Backend: FastAPI proxy — POST /api/chef/analyze forwards image+prompt to OpenRouter
- Storage: localStorage only (`cookbook`, `openrouter_api_key`)
- LLM: OpenRouter `minimax/minimax-m3:free` (vision, no credit required); user can override via header

## User Persona
Home cooks with a "sad fridge" who want a laugh, a plan, and less food waste.

## Core Requirements
- 3 Chef Personas (fixed list) with distinct tone in prompts
- Dropzone + mobile camera capture (`accept=image/*`, `capture=environment`)
- JSON-mode strict schema for recipe (title, explainability, prep_time, calories, health_tip, dollars_saved, steps) and review (score, verdict, visual_feedback)
- Cookbook drawer with delete + re-open saved recipes
- Review modal that attaches score to saved cookbook entry
- Dark theme #0A0A0A with rose (roast) + emerald (success) accents
- Outfit + DM Sans typography, mobile-first max-w-lg container

## Implemented (2026-02-28)
- Backend proxy with fallback to server-side OpenRouter key
- All UI phases: upload, loading, roast card, recipe card, review modal, cookbook drawer
- LocalStorage persistence for history and (optional) user API key
- data-testid attributes on all interactive elements
- Testing subagent iteration 1: 100% pass (backend + frontend)

## Backlog (P1 / P2)
- P1: Ingredient tag chips extracted from image (show what AI detected)
- P1: Share-to-Instagram card export for a finished dish
- P1: Server-side rate limiting for the free key
- P2: Multiple language support for personas
- P2: Public "wall of shame" for the worst fridges (opt-in)
- P2: Streak counter for cooking days
