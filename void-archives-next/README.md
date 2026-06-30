# Void Archives (Next.js + shadcn edition)

This is the React/Next.js rebuild of Void Archives, styled with shadcn/ui
components (nova style, mauve base color, large radius, Lora + Playfair
Display fonts, Phosphor icons — matching your saved shadcn preset).

Same features as before: chat with a local open-source AI, upload files
with instructions, the AI completes tasks (asking for more info if it
needs it), everything saves to a local database, and finished tasks
export as PDF reports.

The Express backend has been retired — everything now lives in one
Next.js app: the UI **and** the API routes (`app/api/...`) run from a
single `npm run dev`.

---

## 1. Install prerequisites

### Node.js
Download the **LTS** version from https://nodejs.org and install it.
Restart your terminal afterward, then confirm with:
```bash
node --version
npm --version
```

### Ollama (the open-source AI model runner)
1. Download from https://ollama.com/download and install it.
2. In a terminal, run:
   ```bash
   ollama pull llama3.1
   ```
   This downloads the AI model (~4.7GB, one-time, works offline after).
3. Leave Ollama running in the background.

> Want a model better at code tasks? Run `ollama pull qwen2.5-coder` and
> set `OLLAMA_MODEL=qwen2.5-coder` in `.env.local`.

---

## 2. Set up this project

Open a terminal **inside this folder** (the one with `package.json`).

```bash
npm install
```

Then copy the example env file:
```bash
cp .env.local.example .env.local
```
(On Windows in PowerShell: `copy .env.local.example .env.local`)

Then start the dev server:
```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

### Windows note on `better-sqlite3`
This package compiles a small native component on first install. If
`npm install` fails specifically on `better-sqlite3`, install the free
"Desktop development with C++" workload from Visual Studio Build Tools
(https://visualstudio.microsoft.com/visual-cpp-build-tools/), then run
`npm install` again. One-time setup, same as any native Node package.

---

## About the shadcn setup

You asked to run:
```bash
npx shadcn@latest init --preset b4sXSHVnxS --template next
```

That preset is tied to your personal shadcn.com account session, so I
couldn't run it directly in my sandbox (no login available there). I
inspected what it resolves to and configured this project to match it
exactly by hand:

| Setting | Value |
|---|---|
| Style | nova |
| Base color | mauve |
| Radius | large |
| Icon library | Phosphor |
| Font (body) | Lora |
| Font (heading) | Playfair Display |
| Theme | mauve, dark-mode default |

**If you want to confirm or adjust the theme yourself**, you can run
your exact command in this project folder once Node is installed:
```bash
npx shadcn@latest init --preset b4sXSHVnxS --template next
```
Since you're logged into shadcn.com in your own browser, this will work
on your machine where it couldn't in mine. It may prompt to overwrite
`components.json` and the CSS variables — say yes if you want it to
take over from my manual setup (the result should look the same).

To add more shadcn components later (e.g. a Dialog, Toast, or Tabs):
```bash
npx shadcn@latest add dialog
```
This drops the component source directly into `components/ui/`, same
as the ones already here (button, card, input, separator, scroll-area).

---

## 3. How to use it

1. Click **Create Tasks** in the sidebar to start a new archive.
2. Type a message in the chat box and hit send — it goes to your local
   AI and the reply appears in the thread.
3. Click the paperclip (or **Upload File** in the sidebar) to upload a
   file and describe what to do with it — this creates a task.
4. The app tries to complete the task automatically:
   - If the AI needs more details, the Task Status panel shows a
     question — type your answer and send.
   - Once done, you'll see the result and a **Download PDF report**
     link.
5. Past archives live in **Prompt History** (clickable, reopens that
   conversation) and finished tasks live in **Saved Tasks: Done**
   (clickable, reopens that task's PDF).
6. Everything is stored in `db/archives.db` — close the app, reopen it
   later, your archives are still there.

---

## Folder structure

```
void-archives-next/
├── app/
│   ├── page.tsx                  # Main UI (client component, wires everything together)
│   ├── layout.tsx                # Root layout: fonts, dark mode
│   ├── globals.css               # Theme tokens (mauve/nova) + Tailwind
│   └── api/
│       ├── conversations/
│       │   ├── route.ts                      # list / create conversations
│       │   └── [id]/
│       │       ├── messages/route.ts          # chat history + send message
│       │       ├── tasks/route.ts             # list / create tasks
│       │       └── files/route.ts             # file upload -> creates a task
│       └── tasks/
│           └── [taskId]/
│               ├── complete/route.ts          # task completion loop (done / needs_more_info)
│               └── pdf/route.ts               # PDF download
├── components/
│   ├── ui/                       # shadcn components (button, card, input, separator, scroll-area)
│   └── void-archives/            # app-specific components
│       ├── sidebar.tsx           # Create/Edit Tasks, Prompt History, Saved Tasks, Upload/PDF
│       ├── top-bar.tsx           # Logo + YouTube/Portfolio links
│       ├── tasks-overview.tsx    # Ongoing / Upcoming tasks panel
│       ├── chat-window.tsx       # Message bubbles
│       ├── task-panel.tsx        # Task status + "needs more info" loop
│       ├── composer.tsx          # Message input + file attach
│       └── infinity-logo.tsx     # The infinity logo mark
├── lib/
│   ├── utils.ts                  # shadcn's cn() helper
│   └── server/
│       ├── db.ts                 # SQLite reads/writes
│       ├── ollama.ts             # Talks to the local AI model
│       └── pdf.ts                # Generates PDF reports
├── db/archives.db                # SQLite database (auto-created on first run)
├── uploads/                      # Uploaded files + generated PDFs
├── components.json               # shadcn config
├── package.json
└── .env.local                    # Your local settings (copy from .env.local.example)
```

## Swapping the AI model later
Edit `OLLAMA_MODEL` in `.env.local` — no code changes needed, as long
as you've run `ollama pull <model-name>` first.

## Links in the UI
The YouTube and Portfolio links live in `components/void-archives/sidebar.tsx`
and `components/void-archives/top-bar.tsx` as constants at the top of
each file (`YOUTUBE_URL`, `PORTFOLIO_URL`) if you ever need to change them.
