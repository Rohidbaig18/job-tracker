# Applied: job application tracker

A small web app that answers one question for a job seeker: **which applications need a follow-up today?**

Try it: https://rohidbaig18.github.io/job-tracker/

Each application is drawn as a line from the day you applied until today. The line turns yellow when a company has been quiet for too long.

## What it does

- Lists the applications that need a follow-up today
- Records every stage change with its date (applied, interview, offer, closed)
- Lets you add, edit, search, filter and delete, with undo
- Shows insights: how many got a reply, and how long a first reply usually takes
- Works on phones and with a keyboard

## Built with

Next.js 16 (App Router, static export), React 19, TypeScript in strict mode, Tailwind CSS 4 and Vitest.

## Run it

```bash
npm install
npm run dev        # start on http://localhost:3000
npm test           # run the tests
npm run typecheck  # check the types
npm run lint       # check the code style
npm run build      # create the static site in the out folder
```

## How the code is organised

| Folder | Job |
| --- | --- |
| `src/lib` | Plain TypeScript with no React: types, dates, stage changes, form checks, insights, saving |
| `src/components` | The parts you see on screen |
| `src/app` | The two pages and the shared layout |

## Limits

- There is no server and no login. Data is saved in one browser on one device.
- Clearing the browser data also deletes the applications.
- The example companies are invented.

## How it was made

This is a personal project, made with help from Claude Code. `LEARN.md` explains how each part works.
