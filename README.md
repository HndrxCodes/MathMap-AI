<div align="center">

<img src="docs/img/logo.png" alt="MathMap, Diagnose and AI" width="260">

### Stop practicing what you already know. Find where the trouble really starts.

MathMap traces every math mistake back to its **root cause**, then helps you repair it, one skill at a time.

**[Open the app](https://app.mathmap-ai.web.id)** · **[Visit the landing page](https://mathmap-ai.web.id)** · [MIT License](LICENSE)

</div>

---

## The problem is rarely where it shows up

A student gets a Limits question wrong. So they practice more limits. They get those wrong too, and slowly decide that they are "just not a math person".

But look closer. The limit needed an expression to be factored first. Factoring needed a confident hand with algebra. And the algebra slipped on a minus sign that was never really understood, back in integer operations.

Mathematics is a tower. Each floor stands on the one below, and a crack near the ground shows up as a collapse near the top. A score of 60 cannot tell a student where that crack is. A longer set of the same questions cannot tell them either.

**MathMap was built to answer one question: where does your difficulty actually start?**

```mermaid
flowchart LR
    INT[Integer Operations] --> FRAC[Fractions and Decimals]
    INT --> ALG[Basic Algebra]
    FRAC --> ALG
    ALG --> FACT[Factoring]
    ALG --> COORD[Coordinate Geometry]
    ALG --> FUNC[Functions]
    COORD --> FUNC
    FACT --> LIM[Limits]
    FUNC --> LIM
```

<sub>A part of the prerequisite graph. The full map covers 15 topics.</sub>

## How MathMap helps

### 1. A short check that adapts to you

Choose **Find my root cause**. The questions are not a fixed list. Answer well and MathMap moves up to skills that build on what you just showed. Struggle, and it steps down to the prerequisites to look for the source. It stops when it has seen enough, after at most 24 questions.

There is also an honest way out: **I don't know**. Guessing hides the very gap you came to find.

### 2. Wrong answers that mean something

Each wrong option is tied to a specific mistake, such as adding numerators and denominators separately, or losing a minus sign in front of a bracket. MathMap keeps a catalogue of **121 such patterns**, each linked to the skill it comes from. So the result does not just say "incorrect". It says what probably happened, and where it began.

### 3. A map, not a mark

<p align="center">
  <img src="docs/img/d-result.webp" alt="Desktop diagnostic result with score, learning path and a Start here marker" width="100%">
</p>

You see which skills are strong, which need work, which were not tested, and one clear **Start here**. Nobody has to study everything again. They only need the right next step.

### 4. Lessons you can touch

Reading a rule is one thing. Moving a slider and watching the rule stay true is another. **Basic Algebra, Factoring, Quadratic Equations and Limits** have full lessons with interactive tools such as balance scales, area models and live graphs, plus worked examples, common mistakes and practice. The other topics have short lessons to get you moving.

<p align="center">
  <img src="docs/img/d-lesson.webp" alt="Desktop lesson with contents rail and an interactive widget" width="100%">
</p>

### 5. Practice that aims at your own mistakes

Practice sets lean toward the patterns you actually fell for and prefer questions you have not seen. When you finish, you see whether your level moved. History keeps the record, so progress stops being a feeling and becomes something you can look at.

<table>
  <tr>
    <td width="33%" align="center"><img src="docs/img/m-menu.webp" alt="Main menu on a phone" width="260"><br><sub>Pick what brings you here</sub></td>
    <td width="33%" align="center"><img src="docs/img/m-question.webp" alt="Adaptive question on a phone" width="260"><br><sub>One question at a time</sub></td>
    <td width="33%" align="center"><img src="docs/img/m-result.webp" alt="Diagnostic result on a phone" width="260"><br><sub>See where to begin</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/img/m-lesson.webp" alt="Factoring area model on a phone" width="260"><br><sub>Learn by moving things</sub></td>
    <td align="center"><img src="docs/img/m-exam.webp" alt="SNBT practice setup on a phone" width="260"><br><sub>Prepare for a test</sub></td>
    <td align="center"><img src="docs/img/m-navigator.webp" alt="Navigator chat on a phone" width="260"><br><sub>Ask what to do next</sub></td>
  </tr>
</table>

## Two AI helpers, with clear jobs

A diagnosis tells you where you are. Students still ask two very human questions: *"Why was I wrong?"* and *"What should I do now?"* MathMap answers each with its own helper.

### Tutor: "Why was I wrong?"

Open any question in your review and ask. The Tutor already knows the question, the option you chose, the mistake behind it and the worked solution. It explains **your** slip, not a generic textbook paragraph. Ask for a hint and it aims to give a hint, not the answer. It replies in English or Indonesian.

### Navigator: "What should I do now?"

*"I only have 10 minutes today."* *"Am I ready for Limits?"* Navigator is an AI agent that looks at your real data before it speaks. It decides which tools to use, builds a time-boxed plan and puts a button in front of you to start.

| Tool | What it does |
|---|---|
| `get_progress` | Reads your level per topic, recurring mistakes and daily study time |
| `check_readiness` | Lists weak or unchecked prerequisites for a target topic |
| `build_session_plan` | Fits a plan into the minutes you have today |
| `get_history` | Looks at recent tests and practice |
| `get_lesson` | Offers an **Open lesson** button |
| `propose_practice` | Offers a **Start practice** button |

The agent suggests and **you decide**. Its tools never change your results, and its actions are buttons that you tap.

> [!IMPORTANT]
> **AI explains. It does not grade.** Question banks, answer keys, scoring and the prerequisite graph are fixed data and code. During a test, no language model decides whether your answer is right.

## Preparing for SAT or SNBT

Choose **Prepare for a test**, pick the parts, the number of questions and the difficulty, then practice against a timer. SAT covers Algebra, Advanced Math, Problem-Solving and Data Analysis, and Geometry and Trigonometry. SNBT covers Quantitative Knowledge (PK) and Mathematical Reasoning (PM), with questions in Indonesian. For a school exam, you choose your own topics.

> [!WARNING]
> **These are not official questions.** MathMap's SAT and SNBT questions are original, written in the style of the real tests. They will not match the real exams exactly, and difficulty levels and ability estimates are not yet calibrated with real student data. Use MathMap to find and repair weak foundations, then confirm with official practice materials.

> [!NOTE]
> **Not covered yet:** SAT student-produced responses (grid-in), and SNBT complex multiple choice and short answers.

## Made for real study habits

- **Start without an account.** Use it as a guest. Sign in with Google only if you want your progress on every device.
- **Leave and come back.** A refresh does not throw away your place in a test or a lesson.
- **Phone first, desktop ready.** The desktop layout uses the extra space with a side rail and two-pane screens.
- **Small daily steps.** Set the minutes you really have, and plan around them.

## Under the hood

```mermaid
flowchart LR
    B[Browser: vanilla JS and KaTeX] --> A[FastAPI]
    A --> C[Question banks, scoring and prerequisite graph]
    A --> D[(PostgreSQL or SQLite)]
    A --> G[Rate and budget limits]
    G --> M[Nebius Token Factory: Tutor and Navigator]
```

| Layer | Choice |
|---|---|
| Frontend | Plain HTML, CSS and JavaScript in `public/`, no build step, KaTeX for math |
| Backend | FastAPI in `app/` |
| Data | PostgreSQL (Neon) in production, SQLite for local development |
| Accounts | Guest sessions in HttpOnly cookies, optional Google sign-in, ownership checks on student data |
| Models | NVIDIA Nemotron 3.5 Super through Nebius Token Factory, with a Qwen fallback |
| Hosting | Vercel |

**How a level is decided.** Mastery is `(correct + 1) / (total + 2)`, so two or three answers never claim more than they show. `0.70` or higher is **Strong**, `0.45` or higher is **Developing**, and below that is **Needs work**.

**What is in the banks.** 430 diagnostic questions, 227 topic questions, 157 SAT and 100 SNBT practice questions.

### Fair use limits

MathMap is free to try, and every AI reply costs real money. Limits keep it available for everyone. They apply to the AI features (Tutor, Navigator and AI-written lessons). **Tests, scoring, practice and the full lessons do not use your AI quota.**

| Limit | How it works |
|---|---|
| 5-hour window | Starts with your first AI message and resets 5 hours later. Tutor and Navigator each have their own |
| Daily | A second cap per helper, reset at 00:00 UTC (07:00 WIB) |
| Guests | 60% of the signed-in allowance by default |
| Burst and network | 8 requests per minute per student, 150 per hour per IP address |
| Whole app | A daily and monthly spending ceiling, with part of the daily amount reserved for signed-in users |

The app shows a usage meter, and a rejected message does not count against your quota. Common first questions to the Tutor are cached. All values can be changed with `RL_*` environment variables (see `app/ratelimit.py`).

### Run it yourself

```bash
pip install -r requirements.txt
python -m uvicorn app.main:app --port 8000
```

| Variable | Needed for |
|---|---|
| `NEBIUS_API_KEY` | Tutor and Navigator |
| `DATABASE_URL` | PostgreSQL. Leave empty to use SQLite |
| `SESSION_SECRET` | Required when using PostgreSQL |
| `GOOGLE_CLIENT_ID` | Google sign-in |

Tests run with `python -m pytest tests -q` (install `pytest` first). The full deployment guide is in [`DEPLOY.md`](DEPLOY.md) (Indonesian).

## Honest limits

MathMap is a young product, and a diagnosis from a few questions is a starting point, not a verdict.

- Full interactive lessons exist for 4 of the 15 topics so far.
- A wrong option points to a likely mistake. It cannot read what you were thinking.
- Difficulty levels are estimates until enough real students have answered.
- AI explanations can contain errors. Use **Report a problem** when something looks wrong.

## What's New on MathMap

Everything below was developed on the `further-improvement` branch.

| Area | What's new |
|---|---|
| **Diagnosis** | Adaptive root cause check that follows the prerequisite graph |
| | New question bank for all 15 topics, with a catalogue of mistake patterns |
| | **Master a topic** with its own questions, saved progress and 10-question practice |
| **Exam prep** | SAT practice with figures, checked against the official skill list |
| | SNBT practice (PK and PM) in Indonesian, replacing CSCA |
| | Choice of question count and difficulty, timer, ability estimate, result chart |
| | Sessions survive a refresh and can be resumed from History |
| **Lessons** | Short lessons for all 15 topics |
| | Full interactive lessons: Basic Algebra, Factoring, Quadratic Equations, Limits |
| | Resume where you stopped, and take a topic test straight from a lesson |
| **AI** | Tutor redesign with saved chats and follow-up questions |
| | Navigator redesign with chat history, pinned chats and action buttons |
| | One main model with retry and fallback, cached answers, shorter context |
| | **Report** for questions, lessons and AI answers |
| **Accounts and data** | Guest sessions and Google sign-in that keeps guest progress |
| | PostgreSQL database, deletable History, Terms and Privacy pages |
| | Ownership checks, rate limits and a spending budget |
| **Design** | New dark interface and consistent math typesetting |
| | Desktop layout with side rail, two-pane screens and collapsible question list |
| | Smoother, calmer motion and fewer page flickers |
| | Network notices, and a refresh keeps the current page |

---

<div align="center">

**Built Entirely on Mobile Phone**

</div>
