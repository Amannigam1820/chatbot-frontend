# AI Loan Advisor Chatbot — Frontend

A React 19 + Vite single-page app that collects a loan profile, calls the backend recommendation API, displays ranked product cards, and renders AI advisor replies in a chat-style UI.

---

## Table of Contents

1. [System Architecture](#system-architecture)
2. [Data Flow](#data-flow)
3. [Messaging & Prompt Interaction Strategy](#messaging--prompt-interaction-strategy)
4. [Folder Structure](#folder-structure)
5. [Prerequisites](#prerequisites)
6. [How to Run (Step by Step)](#how-to-run-step-by-step)
7. [Configuration](#configuration)
8. [UI Overview](#ui-overview)
9. [API Integration](#api-integration)
10. [Assumptions](#assumptions)
11. [Test Cases](#test-cases)
12. [Troubleshooting](#troubleshooting)
13. [Scripts Reference](#scripts-reference)
14. [Future Improvements](#future-improvements)

---

## System Architecture

The frontend is a **client-only SPA**. All business logic (eligibility, EMI, LLM) runs on the backend; the UI validates input locally, sends HTTP requests, and presents results.

```mermaid
flowchart TB
    subgraph Browser
        App["App.jsx"]
        Theme["ThemeProvider — light/dark"]
        Dash["Dashboard.jsx"]
        Form["LoanForm"]
        Chat["ChatWindow"]
        Hook["useChat hook"]
        API["api.js — axios"]
        Parser["chatContent.js — plain text parser"]
    end

    subgraph Backend["Backend API :3000"]
        Health["GET /api/health"]
        ChatAPI["POST /api/chat"]
    end

    App --> Theme --> Dash
    Dash --> Form
    Dash --> Chat
    Dash --> Hook
    Hook --> API
    Chat --> Hook
    Chat --> Parser
    API --> ChatAPI
    API -.-> Health
```

### Layer responsibilities

| Layer | Role |
|-------|------|
| **Pages** | `Dashboard` — layout, form state, wires chat + form |
| **Hooks** | `useChat` — message list, API calls, recommendations state |
| **Services** | `api.js` — axios client, auth header, error normalization |
| **Components** | Form, chat, cards, loading, disclaimer, theme header |
| **Utils** | Validation, INR formatters, chat text parsing, constants |
| **Styles** | CSS modules per component + `global.css` design tokens |

### Tech stack

| Technology | Purpose |
|------------|---------|
| **React 19** | UI components and hooks |
| **Vite 8** | Dev server, HMR, production build |
| **Axios** | HTTP client to backend |
| **Framer Motion** | Panel and message animations |
| **react-icons** | UI icons |
| **CSS Modules** | Scoped component styles |

---

## Data Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as LoanForm
    participant D as Dashboard
    participant H as useChat
    participant A as api.js
    participant B as Backend

    U->>F: Fill profile + Get Recommendations
    F->>D: onSubmit (validated)
    D->>H: getRecommendations(profile)
    H->>H: Add user message (fixed prompt text)
    H->>A: POST /chat
    A->>B: JSON + Bearer demo-user
    B-->>A: recommendations, calculations, aiResponse
    A-->>H: data
    H->>H: Merge recs + calcs, append assistant message
    H-->>D: Update recommendations + messages
    D-->>U: Cards + chat bubbles

    U->>D: Follow-up in ChatWindow
    D->>H: sendFollowUp(profile, message)
    H->>A: POST /chat (same profile + user message)
    B-->>H: aiResponse (+ optional LLM section)
    H-->>U: New assistant bubble (parsed plain text)
```

### State model (`useChat`)

| State | Description |
|-------|-------------|
| `messages` | Chat history (welcome + user + assistant + errors) |
| `recommendations` | Top products merged with EMI fields from `calculations` |
| `calculations` | Raw calculation array from API |
| `loading` | Request in flight |
| `error` | Last API/validation error string |
| `hasSubmitted` | At least one successful recommendation request |

Messages are **not persisted** — refresh clears chat except theme preference in `localStorage`.

---

## Messaging & Prompt Interaction Strategy

The frontend does **not** call the LLM directly. It shapes **what text is sent to the backend** as the `message` field, which drives backend prompt behavior (see [backend README](../../backend/README.md#prompt-strategy)).

### 1. Initial recommendation request

When the user clicks **Get Recommendations**, `useChat.getRecommendations()` always sends this fixed `message`:

```
Please analyze my profile and recommend the best loan options with EMI comparisons.
```

This matches the backend’s `isInitialRecommendationRequest()` patterns (`recommend`, `analyze my profile`, etc.), so the API typically returns the **deterministic structured advisor text** without an extra LLM call.

### 2. Follow-up questions

After the first successful submission, the chat input is enabled. User text is sent unchanged as `message` on each `POST /api/chat`, along with the **current form values** as the profile (loan amount, income, tenure, etc.).

Examples that trigger backend LLM + `ADDITIONAL GUIDANCE`:

- “What if I increase tenure to 48 months?”
- “Which option has the lowest total interest?”

### 3. Display strategy for AI text

Backend returns **plain text** (`aiResponse`). The frontend does not render markdown raw; it uses `parseChatContent()` in `chatContent.js` to:

- Strip leftover `**bold**`, `# headers`, tables (`|`)
- Detect section headings (`YOUR PROFILE`, `RECOMMENDED LOAN OPTIONS`)
- Build **product cards** from numbered lines (`1. Secured Loan`) and detail lines
- Render lists and paragraphs in `ChatMessage.jsx`

This pairs with the backend’s plain-text prompt rules and `responseFormatter.js`.

### 4. Recommendations vs chat

| Source | UI location |
|--------|-------------|
| `recommendations` + merged `calculations` | `RecommendationCard` grid above messages |
| `aiResponse` | Assistant bubble in chat (parsed) |

Cards show EMI, interest, repayment, fit score; chat carries the narrative comparison and disclaimer.

### 5. Disclaimers

- **Footer** — static `Disclaimer` component (always visible)
- **Chat** — backend appends the approval disclaimer to `aiResponse`; parser shows it as normal paragraph text

---

## Folder Structure

```
frontend/frontend/
├── public/                    # Static assets (if any)
├── src/
│   ├── components/
│   │   ├── AnimatedCounter.jsx
│   │   ├── BackgroundDecor.jsx
│   │   ├── ChatMessage.jsx      # Parses & renders assistant text
│   │   ├── ChatWindow.jsx       # Messages + cards + follow-up input
│   │   ├── Disclaimer.jsx
│   │   ├── EmptyState.jsx
│   │   ├── ErrorBoundary.jsx
│   │   ├── Header.jsx             # Theme toggle
│   │   ├── LoadingIndicator.jsx
│   │   ├── LoanForm.jsx
│   │   ├── RecommendationCard.jsx
│   │   └── SkeletonCard.jsx
│   ├── hooks/
│   │   └── useChat.js
│   ├── pages/
│   │   └── Dashboard.jsx
│   ├── providers/
│   │   └── ThemeProvider.jsx
│   ├── services/
│   │   └── api.js
│   ├── styles/
│   │   └── global.css
│   ├── utils/
│   │   ├── chatContent.js
│   │   ├── constants.js
│   │   ├── formatters.js
│   │   └── validation.js
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

---

## Prerequisites

| Requirement | Notes |
|-------------|--------|
| **Node.js 18+** | Required for Vite and React 19 |
| **npm** | Package manager |
| **Backend running** | API at `http://localhost:3000` (see [backend README](../../backend/README.md)) |
| **Modern browser** | Chrome, Edge, Firefox, Safari |

---

## How to Run (Step by Step)

### 1. Start the backend first

The frontend depends on the API. From the repo:

```bash
cd backend
npm install
cp .env.example .env   # optional: set LLM_API_TOKEN for follow-up AI
npm run dev
```

Confirm: `http://localhost:3000/api/health` returns healthy.

### 2. Open the frontend directory

```bash
cd frontend/frontend
```

Windows PowerShell:

```powershell
cd G:\chatbot\frontend\frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Vite prints a local URL, typically:

```
http://localhost:5173
```

Open that URL in your browser.

### 5. Use the application

1. Enter loan amount, monthly income, optional existing EMI, and tenure (months).
2. Choose employment type, risk profile, and purpose.
3. Click **Get Recommendations**.
4. Review **Loan Recommendations** cards and the advisor message in chat.
5. Ask follow-up questions in the input (enabled after first successful submit).

### 6. Production build (optional)

```bash
npm run build
npm run preview
```

`preview` serves the built app from `dist/` (default port often `4173`). You still need the backend running and CORS allowing your preview origin.

### 7. Lint (optional)

```bash
npm run lint
```

---

## Configuration

There is no `.env` file in the frontend today. Settings are in code:

| Setting | Location | Default |
|---------|----------|---------|
| API base URL | `src/services/api.js` | `http://localhost:3000/api` |
| Auth token | `src/services/api.js` | `Bearer demo-user` |
| Request timeout | `src/services/api.js` | `60000` ms |
| Dev server port | Vite default | `5173` |
| Theme storage | `ThemeProvider` | `localStorage` key `loan-advisor-theme` |

To point at another backend host, change `baseURL` in `api.js` or add Vite env support (e.g. `VITE_API_BASE_URL`) in a future update.

---

## UI Overview

### Layout (`Dashboard`)

| Region | Component | Behavior |
|--------|-----------|----------|
| Left panel | `LoanForm` | Profile inputs + submit |
| Right panel | `ChatWindow` | Recommendation cards + chat + input |
| Footer | `Disclaimer` | Regulatory notice |
| Background | `BackgroundDecor` | Decorative gradients |
| Top | `Header` | Branding + light/dark toggle |

### Form fields

| Field | Maps to API | Validation |
|-------|-------------|------------|
| Loan Amount | `loanAmount` | Required, > 0 |
| Monthly Income | `monthlyIncome` | Required, > 0 |
| Existing EMI | `existingEMI` | Optional, ≥ 0 (empty → 0) |
| Tenure | `tenure` | Required integer, 1–360 months |
| Employment | `employmentType` | `salaried`, `self-employed`, `business-owner` |
| Risk Profile | `riskProfile` | `low`, `medium`, `high` |
| Purpose | `purpose` | See `PURPOSE_OPTIONS` in `constants.js` |

### Loading & empty states

- Skeleton cards while first request loads
- “No eligible products” when `recommendations` is empty after submit
- Chat input disabled until form is valid and first submission succeeded
- API errors shown in form alert + assistant error bubble

---

## API Integration

### Endpoints used

| Method | Path | Used by |
|--------|------|---------|
| `POST` | `/api/chat` | `sendChatRequest()` — all recommendations and chat |
| `GET` | `/api/health` | `checkHealth()` — exported, not wired in UI yet |

### Request payload (from `useChat.submitChat`)

```json
{
  "loanAmount": 500000,
  "monthlyIncome": 75000,
  "existingEMI": 0,
  "tenure": 36,
  "employmentType": "salaried",
  "riskProfile": "low",
  "purpose": "general",
  "message": "Please analyze my profile and recommend the best loan options with EMI comparisons."
}
```

### Response fields consumed

| Field | Frontend use |
|-------|----------------|
| `recommendations` | Merged with `calculations` → `RecommendationCard` |
| `calculations` | EMI / interest / repayment on cards |
| `aiResponse` | Assistant chat message |
| `success` | Implicit via HTTP 200 |

`rejected` and `tenureComparisons` are returned by the API but not shown in dedicated UI today (content may appear inside `aiResponse` text).

### Error handling

`api.js` interceptor normalizes errors:

| Condition | User-facing message |
|-----------|---------------------|
| Backend `error` / `message` | From response body |
| Timeout (`ECONNABORTED`) | “Request timed out…” |
| Network error | “Unable to reach the server…” |
| Validation `details[]` | Joined in `useChat` and shown in chat |

---

## Assumptions

### Product & UX

- Users understand amounts are in **INR**.
- One profile form drives every chat turn; changing the form and sending again re-runs analysis with new numbers.
- **Get Recommendations** must be clicked before follow-up chat is enabled.
- Recommendations are **informational**, not loan applications.

### Technical

- Backend is available at **`http://localhost:3000`** with CORS open (default backend config).
- Mock auth token **`demo-user`** matches backend `auth.js`.
- No routing library — single `Dashboard` page only.
- No global state library — React `useState` + `useChat` only.
- Chat history is **in-memory** (lost on refresh).
- Purpose dropdown is a **subset** of backend purposes (e.g. `student` employment and some purposes are backend-only).
- “Vehicle” purpose sends `general` to the API (same value as “Personal”).

### AI / content

- Assistant replies are **plain text** structured for `parseChatContent` (headings, numbered products, dash bullets).
- Long LLM responses may take up to **60 seconds** (axios timeout).
- Initial message wording is fixed to align with backend fast path (no LLM on first load when eligible products exist).

---

## Test Cases

No automated `npm test` suite is configured. Use these **manual** checks with backend + frontend dev servers running.

### Setup & connectivity

| ID | Test | Steps | Expected |
|----|------|-------|----------|
| F-01 | Dev server | `npm run dev` | App loads at `localhost:5173` without console crash |
| F-02 | Backend down | Stop backend, submit form | Network error in form + chat bubble |
| F-03 | Backend up | Start backend, submit valid form | Cards and assistant message appear |

### Form validation (client-side)

| ID | Test | Input | Expected |
|----|------|-------|----------|
| F-04 | Empty submit | Click submit with empty fields | Inline errors; no API call |
| F-05 | Invalid loan | `loanAmount: 0` | Error on loan amount |
| F-06 | Invalid tenure | `tenure: 0` or `400` | Error (max 360) |
| F-07 | Negative EMI | `existingEMI: -100` | Error on existing EMI |
| F-08 | Clear field error | Fix invalid field | Error clears on change |

### Recommendation flow

| ID | Profile | Expected |
|----|---------|----------|
| F-09 | ₹5L loan, ₹75k income, 36 mo, salaried, low, general | ≥1 recommendation card; top card has “Recommended” badge |
| F-10 | Very high loan / low income | “No eligible products” + advisor text in chat |
| F-11 | Loading UX | Slow network / backend | “Analyzing…” on button, skeleton cards, loading dots in chat |

### Chat & messaging

| ID | Test | Expected |
|----|------|----------|
| F-12 | Input before submit | Chat input disabled with placeholder hint |
| F-13 | Follow-up after submit | Type question → user bubble + new assistant reply |
| F-14 | Empty follow-up | Send disabled when input empty |
| F-15 | Section parsing | Initial response shows headings like YOUR PROFILE, product blocks |
| F-16 | User message | User bubbles right-aligned; assistant left with icon |

### UI & accessibility

| ID | Test | Expected |
|----|------|----------|
| F-17 | Theme toggle | Header switches light/dark; persists after refresh |
| F-18 | Expand card | “View details” shows description and reasons |
| F-19 | Scroll | New messages scroll into view |
| F-20 | Disclaimer | Footer disclaimer always visible |

### Build

| ID | Test | Expected |
|----|------|----------|
| F-21 | `npm run build` | Completes without error; `dist/` created |
| F-22 | `npm run preview` | Built app loads and can call API if backend running |

### Suggested test profile (copy into form)

| Field | Value |
|-------|-------|
| Loan Amount | `500000` |
| Monthly Income | `75000` |
| Existing EMI | `10000` |
| Tenure | `36` |
| Employment | Salaried |
| Risk | Low |
| Purpose | Personal |

---

## Troubleshooting

| Problem | Likely cause | Fix |
|---------|--------------|-----|
| “Unable to reach the server” | Backend not running or wrong URL | Start `npm run dev` in `backend/`; check `api.js` base URL |
| CORS error in browser console | Backend CORS blocked origin | Backend uses open CORS by default — ensure you use latest backend |
| Chat input stays disabled | No successful first submit | Complete valid form and click Get Recommendations |
| Empty recommendation cards | Profile ineligible | Adjust amount, income, tenure per backend rules |
| Request timed out | LLM slow or backend hang | Retry; check `LLM_API_TOKEN` on backend for follow-ups |
| Styling broken after clone | Missing install | Run `npm install` in `frontend/frontend` |
| Wrong port | Another app on 5173 | Vite will offer next port in terminal — use that URL |

---

## Scripts Reference

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve production build locally |
| `npm run lint` | Run ESLint on project files |

---

## Future Improvements

- [ ] `VITE_API_BASE_URL` environment variable for API host
- [ ] Display `rejected` products and `tenureComparisons` in dedicated UI
- [ ] Wire `checkHealth()` to show backend status in header
- [ ] Align purpose/employment options 100% with backend enums
- [ ] Persist chat history (sessionStorage or backend)
- [ ] Automated tests (Vitest + React Testing Library, Playwright E2E)
- [ ] Route split for admin or product catalog view
- [ ] Accessible live region announcements for new messages

---

## Related Documentation

- **Backend API, eligibility, LLM prompts:** [`../../backend/README.md`](../../backend/README.md)
