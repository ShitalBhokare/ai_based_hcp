# 🏥 AI-First CRM — HCP Interaction System

> An intelligent CRM system for Life Sciences field representatives to log, manage, and analyze Healthcare Professional (HCP) interactions — powered by a LangGraph AI agent, Groq LLM, FastAPI, and React.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Running the Full Application](#running-the-full-application)
- [LangGraph Agent & Tools](#langgraph-agent--tools)
- [API Reference](#api-reference)
- [Features](#features)
- [Database Schema](#database-schema)

---

## Overview

The HCP Interaction System is an AI-first CRM module designed for pharmaceutical field representatives. It allows users to log HCP interactions in two ways:

- **Structured Form** — Fill in a rich UI form with fields for HCP name, interaction type, date, attendees, topics, materials, samples, sentiment, outcomes, and follow-up actions.
- **Conversational Chat Interface** — Describe the interaction in plain English to the AI Assistant, which uses a LangGraph agent to extract structured data and log it automatically.

The system leverages:

- **Groq** (`gemma2-9b-it`) as the LLM backbone
- **LangGraph** for stateful, tool-calling agent orchestration
- **Whisper** for optional voice-to-text transcription
- **PostgreSQL** for persistent interaction storage

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        React Frontend                        │
│                                                             │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │  Log Form   │  │  AI Chat     │  │  History / Edit / │  │
│  │  (Redux)    │  │  Assistant   │  │  Delete Tabs      │  │
│  └──────┬──────┘  └──────┬───────┘  └────────┬──────────┘  │
└─────────┼────────────────┼───────────────────┼─────────────┘
          │  Axios (REST)  │                   │
          ▼                ▼                   ▼
┌─────────────────────────────────────────────────────────────┐
│                      FastAPI Backend                         │
│                                                             │
│  ┌──────────────────┐     ┌─────────────────────────────┐   │
│  │ Interaction APIs │     │     Chat / Agent Router     │   │
│  │ POST / GET / PUT │     │   POST /api/v1/chat         │   │
│  │ DELETE           │     └──────────────┬──────────────┘   │
│  └────────┬─────────┘                    │                  │
│           │                              ▼                  │
│           │               ┌─────────────────────────────┐   │
│           │               │     LangGraph Agent          │   │
│           │               │                             │   │
│           │               │  ┌──────────────────────┐   │   │
│           │               │  │  Tool 1: log         │   │   │
│           │               │  │  Tool 2: edit        │   │   │
│           │               │  │  Tool 3: get         │   │   │
│           │               │  │  Tool 4: summarize   │   │   │
│           │               │  │  Tool 5: entities    │   │   │
│           │               │  └──────────────────────┘   │   │
│           │               │                             │   │
│           │               │  LLM: Groq gemma2-9b-it     │   │
│           │               └──────────────┬──────────────┘   │
│           │                              │                  │
└───────────┼──────────────────────────────┼──────────────────┘
            │                              │
            ▼                              ▼
┌───────────────────────────────────────────────────────────┐
│                    PostgreSQL Database                      │
│                   interactions table                        │
└───────────────────────────────────────────────────────────┘
```

---

## Tech Stack

### Frontend

| Technology      | Purpose                 |
| --------------- | ----------------------- |
| React 18        | UI framework            |
| Redux Toolkit   | Global state management |
| Axios           | HTTP client             |
| Lucide React    | Icon library            |
| React Hot Toast | Notifications           |
| Vite            | Build tool & dev server |
| CSS Variables   | Theming system          |
| Google Inter    | Typography              |

### Backend

| Technology         | Purpose                     |
| ------------------ | --------------------------- |
| FastAPI            | REST API framework          |
| SQLAlchemy (Async) | ORM & database layer        |
| asyncpg            | Async PostgreSQL driver     |
| LangGraph          | Agent orchestration graph   |
| LangChain          | LLM tooling & abstractions  |
| langchain-groq     | Groq LLM integration        |
| Pydantic v2        | Request/response validation |
| faster-whisper     | Local voice transcription   |
| uv                 | Python dependency manager   |
| uuid6              | UUID v7 primary keys        |

### Infrastructure

| Technology | Purpose                        |
| ---------- | ------------------------------ |
| PostgreSQL | Primary database               |
| Groq API   | LLM inference (`gemma2-9b-it`) |

---

## Project Structure

```
repo/
│
├── backend/
│   ├── alembic/                             # Database migration management
│   │   ├── env.py                           # Alembic environment config
│   │   ├── script.py.mako                   # Migration template
│   │   └── versions/
│   │       ├── 37ce806f5e1b_added_the_interaction_model.py
│   │       └── a1125493b561_added_nullable_true.py
│   │
│   ├── alembic.ini                          # Alembic configuration file
│   ├── docker-compose.yml                   # PostgreSQL Docker setup
│   ├── pyproject.toml                       # Python project metadata & deps
│   ├── uv.lock                              # uv lockfile (do not edit manually)
│   ├── README.md                            # This file
│   │
│   └── src/
│       ├── main.py                          # FastAPI app entry point, router registration
│       │
│       ├── agents/
│       │   ├── chat_agent.py                # Agent invocation handler
│       │   ├── graph.py                     # LangGraph StateGraph definition
│       │   ├── prompts.py                   # HCP agent system prompt
│       │   ├── state.py                     # AgentState TypedDict
│       │   └── tools.py                     # 5 LangGraph tools (direct DB access)
│       │
│       ├── configs/
│       │   ├── llm_client.py                # Groq LLM (gemma2-9b-it) initialisation
│       │   ├── session.py                   # AsyncSession factory & get_database dep
│       │   └── settings.py                  # Pydantic settings / env var loader
│       │
│       ├── models/
│       │   ├── base_model.py                # SQLAlchemy declarative base (RootModel)
│       │   └── interaction_model.py         # Interaction ORM table definition
│       │
│       ├── repository/
│       │   ├── models.py                    # Repository-layer model helpers
│       │   └── routes/
│       │       └── v1/
│       │           └── routes.py            # Versioned route aggregator
│       │
│       ├── routes/
│       │   ├── interaction.py               # CRUD routes (POST/GET/PUT/DELETE)
│       │   └── chats.py                     # AI agent chat route
│       │
│       ├── schemas/
│       │   ├── hcp_interactions.py          # Pydantic schemas with date/time validators
│       │   └── chats.py                     # Chat request/response schemas
│       │
│       ├── services/
│       │   └── interactions_service.py      # Business logic (POST/GET/PUT/DELETE)
│       │
│       └── utils/
│           └── generators.py                # parse_datetime / parse_time helpers
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    ├── .env                                 # VITE_API_BASE_URL
    │
    └── src/
        ├── main.jsx                         # React entry point
        ├── App.jsx                          # Root component + Toaster
        │
        ├── styles/
        │   └── globals.css                  # CSS variables + base styles
        │
        ├── store/
        │   ├── index.js                     # Redux store
        │   └── slices/
        │       ├── interactionSlice.js      # Form state, materials, samples
        │       ├── chatSlice.js             # Chat messages, typing state
        │       └── historySlice.js          # Fetched interactions, selected row
        │
        ├── services/
        │   └── api.js                       # All Axios API calls
        │
        ├── pages/
        │   ├── LogInteractionPage.jsx       # Two-column layout + tab bar
        │   └── LogInteractionPage.css
        │
        └── components/
            ├── LogInteractionForm/          # Left panel structured form
            ├── AIAssistant/                 # Right panel AI chat
            ├── HistoryTab/                  # Table + view modal + edit button
            ├── EditTab/                     # Pre-filled edit form
            └── DeleteTab/                   # Table with confirm-delete flow
```

---

## Prerequisites

Ensure the following are installed before setup:

| Tool       | Version | Install                |
| ---------- | ------- | ---------------------- |
| Node.js    | v18+    | https://nodejs.org     |
| npm        | v9+     | Comes with Node        |
| Python     | 3.10+   | https://python.org     |
| uv         | latest  | `pip install uv`       |
| PostgreSQL | 14+     | https://postgresql.org |

---

## Environment Variables

### Backend — `backend/.env`

```env
# Groq LLM API key — get from https://console.groq.com
GROQ_API_KEY=your_groq_api_key_here

# PostgreSQL connection string (async)
DATABASE_URL=postgresql+asyncpg://username:password@localhost:5432/hcp_crm
```

### Frontend — `frontend/.env`

```env
# Base URL of your FastAPI backend
VITE_API_BASE_URL=http://localhost:7070
```

---

## Backend Setup

```bash
# 1. Navigate to backend
cd backend

# 2. Install dependencies using uv (reads from pyproject.toml)
uv sync

# 3. Create the .env file and fill in your values
cp .env.example .env
# Then edit .env with your GROQ_API_KEY and DATABASE_URL

# 4. Start PostgreSQL via Docker
docker-compose up -d

# 5. Delete the versions folder data of alembic

# 6. Run the database migrations
uv run alembic revision --autogenerate -m "init"

# 7. Run database migrations
uv run alembic upgrade head

# 8. Start the backend server
uv run uvicorn src.main:app --reload --host 0.0.0.0 --port 7070
```

Backend runs at: `http://localhost:7070`
Interactive API docs: `http://localhost:7070/docs`

---

## Frontend Setup

```bash
# 1. Navigate to frontend
cd frontend

# 2. Install dependencies
npm install

# 3. Create the .env file
echo "VITE_API_BASE_URL=http://localhost:7070" > .env

# 4. Start the development server
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## Running the Full Application

Open two terminals:

**Terminal 1 — Backend:**

```bash
cd backend
uv run uvicorn src.main:app --reload
```

**Terminal 2 — Frontend:**

```bash
cd frontend
npm run dev
```

Then open `http://localhost:5173` in your browser.

---

## LangGraph Agent & Tools

The AI Assistant is powered by a **LangGraph ReAct agent** — a stateful graph where the LLM reasons, selects tools, executes them, and loops until it produces a final response.

### Agent Flow

```
User Message
     │
     ▼
[START] ──► [agent_node]  ◄──────────────────┐
                │                             │
      tool_calls present?                     │
          ┌─────┴──────┐                      │
         YES           NO                     │
          │             │                     │
          ▼             ▼                     │
     [tools node]     [END]                   │
          │                                   │
          └───────────────────────────────────┘
           (loops back after each tool result)
```

### Tool Definitions

| #   | Tool                    | Description                                                                                                                                                                                              |
| --- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `log_interaction`       | Extracts structured data from natural language and writes a new `Interaction` row directly to PostgreSQL. Uses the LLM to infer fields like sentiment, topics, and follow-ups from conversational input. |
| 2   | `edit_interaction`      | Fetches an existing interaction by UUID and applies partial updates. Only fields explicitly provided are overwritten — blank values preserve existing DB data.                                           |
| 3   | `get_interactions`      | Retrieves all interactions or a single record by UUID from the database. Returns JSON-formatted interaction data for the agent to reason over.                                                           |
| 4   | `summarize_interaction` | Sends raw interaction notes to the LLM and returns a clean 3–5 sentence professional summary. Called before `log_interaction` when input is verbose.                                                     |
| 5   | `extract_entities`      | Prompts the LLM to extract structured clinical/commercial entities from notes: products, diseases, competitors, drug names, and HCP objections. Returns a JSON object.                                   |

### Example Agent Prompt

```
Met Dr. Priya Sharma today. Discussed OncoBoost Phase III results.
Shared brochure and clinical PDF. Distributed 2 samples of OncoBoost 10mg.
She was positive but raised pricing concerns. Follow up with report next week.
```

The agent will:

1. Call `summarize_interaction` → clean summary
2. Call `extract_entities` → `{ products: ["OncoBoost"], diseases: [], ... }`
3. Call `log_interaction` → writes to DB with all extracted fields

---

## API Reference

Base URL: `http://localhost:8000`

### Interactions

| Method   | Endpoint                                               | Description                        |
| -------- | ------------------------------------------------------ | ---------------------------------- |
| `POST`   | `/v1/interaction/user/interaction`                     | Create a new interaction           |
| `GET`    | `/v1/interaction/user/interactions`                    | Get all interactions               |
| `GET`    | `/v1/interaction/user/interaction?interaction_id={id}` | Get single interaction             |
| `PUT`    | `/v1/interaction/user/interaction`                     | Update an interaction              |
| `DELETE` | `/v1/interaction/user/interaction`                     | Delete an interaction (ID in body) |

### AI Agent

| Method | Endpoint                    | Description                     |
| ------ | --------------------------- | ------------------------------- |
| `POST` | `/v1/interaction/user/chat` | Send message to LangGraph agent |

### Transcription

| Method | Endpoint             | Description                                   |
| ------ | -------------------- | --------------------------------------------- |
| `POST` | `/api/v1/transcribe` | Upload audio blob, returns Whisper transcript |

### Request / Response Examples

**POST `/v1/interaction/user/interaction`**

```json
{
  "hcp_name": "Dr. Priya Sharma",
  "interaction_type": "Meeting",
  "interaction_date": "2026-03-14",
  "interaction_time": "16:47",
  "attendees": "Sales Rep, Dr. Sharma",
  "topics": "OncoBoost Phase III efficacy",
  "materials": "Clinical brochure",
  "samples": "OncoBoost 10mg x2",
  "sentiment": "Positive",
  "outcomes": "HCP interested, pricing concern raised",
  "followup": "Send follow-up report by next week",
  "summary": "",
  "entities": ""
}
```

**POST `/v1/interaction/user/chat`**

```json
{
  "message": "Met Dr. Sharma today, discussed OncoBoost, positive sentiment",
  "history": [
    { "role": "user", "content": "previous message" },
    { "role": "assistant", "content": "previous reply" }
  ]
}
```

---

## Features

### Log Interaction Form

- HCP name, interaction type (Meeting / Call / Visit / Email / Conference)
- Date and time pickers
- Attendees input
- Topics discussed textarea with mic button
- Materials Shared — tag-based manager with search/add
- Samples Distributed — name + quantity manager
- HCP Sentiment selector — Positive / Neutral / Negative pill buttons
- Outcomes and Follow-up textareas
- AI Suggested Follow-ups — clickable chips populated by the agent
- Form resets fully after successful submission

### AI Chat Assistant

- Right-panel conversational interface
- Full message history sent with each request (multi-turn context)
- Typing indicator with animated dots
- Tool call names surfaced in response (`tool_calls_made`)
- Syncs extracted form fields back to the Log form via Redux

### History Tab

- Paginated table of all logged interactions
- Columns: HCP Name, Type, Date, Sentiment
- 👁️ **View** — full detail modal with all fields
- ✏️ **Edit** — loads record into Edit tab, pre-fills all fields

### Edit Tab

- Pre-filled from selected interaction
- Handles both `"YYYY-MM-DDTHH:MM:SS"` and `"YYYY-MM-DD HH:MM:SS"` date formats
- Clears after successful save

### Delete Tab

- Lists all interactions
- Two-step confirm (`Delete` → `Sure? / Cancel`) to prevent accidents
- Removes row from Redux state immediately after deletion

---

## Database Schema

```sql
CREATE TABLE interactions (
    interaction_id    UUID PRIMARY KEY DEFAULT uuid7(),
    hcp_name          VARCHAR(255) NOT NULL,
    interaction_type  VARCHAR(100),
    interaction_date  TIMESTAMP,
    interaction_time  TIME,
    attendees         TEXT,
    topics            TEXT,
    materials         TEXT,
    samples           TEXT,
    sentiment         VARCHAR(50),
    outcomes          TEXT,
    followup          TEXT,
    summary           TEXT,
    entities          TEXT,
    created_at        TIMESTAMP DEFAULT now(),
    updated_at        TIMESTAMP DEFAULT now()
);
```

---

## License

MIT — free to use, modify, and distribute.
