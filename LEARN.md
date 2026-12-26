# Learn this project

Read this with the code open. Take about one hour for each part, and do the small tasks. After that you can explain the project in an interview in your own words.

## Part 1: the idea in 30 seconds

> "It is a job application tracker. It shows which applications need a follow-up today. I used Next.js and TypeScript. The data is saved in the browser, so there is no server. The main logic is separate from the screen, so it is easy to test."

## Part 2: follow one click

Press **Move to interview** and this happens:

1. `ApplicationRow.tsx` calls `dispatch({ type: "move", id, stage, on: today })`.
2. `dispatch` in `storage.ts` gives the current list and this action to `reduce`.
3. `reduce` in `applications.ts` returns a **new** list with one more event in `history`.
4. `save` writes the new list to `localStorage` and tells React that something changed.
5. `useSaved.ts` gives the new list to the screen, and React draws it again.

If you understand these five steps, you understand most of the app.

**Task:** open `storage.ts`, add `console.log(action)` inside `dispatch`, press some buttons and watch the browser console. Then remove it.

## Part 3: the TypeScript ideas

**Union type.** A stage can only be one of four words. A spelling mistake becomes an error before the app runs.

```ts
export const STAGES = ["applied", "interview", "offer", "closed"] as const;
export type Stage = (typeof STAGES)[number];
```

**Discriminated union.** In `applications.ts`, every `Action` has a `type`. Inside `case "move"`, TypeScript knows that `stage` and `on` exist. Inside `case "remove"`, it knows they do not.

**A list that is never empty.** `history: [StageEvent, ...StageEvent[]]` means "one event, then maybe more". So the first event always exists and we never need to check for it.

**`unknown` for saved data.** Text from `localStorage` could be old or broken. `parseSaved` treats it as `unknown` and checks it with `isApplication` before using it.

**Result type.** `readDraft` returns either `{ ok: true, draft }` or `{ ok: false, errors }`. You cannot use the draft without checking `ok` first.

**Task:** add a new stage called `"test"` to `STAGES`. Run `npm run typecheck` and read the errors. They show every place that needs a change. Then undo it.

## Part 4: the Next.js ideas

**Pages from folders.** `src/app/page.tsx` is `/`, and `src/app/insights/page.tsx` is `/insights`. `layout.tsx` wraps both.

**Server and Client Components.** Components are Server Components by default. `Tracker.tsx` starts with `"use client"` because it uses state, clicks and `localStorage`. The page files stay as Server Components, so they can export `metadata`.

**Static export.** `output: "export"` in `next.config.ts` creates plain HTML, CSS and JS files. Any free host can serve them.

**Hydration.** Next.js creates the HTML during the build, where there is no `localStorage`. If the first drawing in the browser were different from that HTML, React would report an error. So `useSaved` gives `null` at first, the page shows "Opening your applications…", and then the real data appears.

**Task:** add a page at `/about`. You need one new folder, one file, and one line in `NavLinks.tsx`.

## Part 5: questions an interviewer may ask

**Why Next.js and not only React?**
It gives pages from folders, ready HTML for each page, font loading and a build setup. For an app this small, React with Vite would also work. I chose Next.js to learn it.

**Why TypeScript?**
It finds mistakes before the app runs. For example, a wrong stage name is an error in the editor.

**Why is there no database?**
It is for one person, and the data is private. The limit is that you cannot see it on another device. To add that, I would replace `storage.ts` with calls to an API and add a login. The logic in `src/lib` would stay almost the same.

**Why `useSyncExternalStore` and not `useEffect`?**
The data lives outside React, in the browser. This hook is made for that. It handles the first load safely, and a change in one tab also shows in another tab.

**Why does the reducer return a new list?**
React compares the old and new values to see what changed. If I changed the old list directly, React could miss it. It also makes undo and testing simple.

**What do you test?**
Dates across months and leap years, stage changes, follow-up rules, form checks, insights, and broken saved data. I test the logic because mistakes there are hard to see on the screen.

**How is it accessible?**
Every field has a label. Errors are connected to their field, and the first wrong field gets focus. The form is a real `<dialog>`, so Escape closes it. Every button works with the keyboard.

**What was a bug you fixed?**
"Clear the examples" first deleted everything, including applications the user had added. Now it removes only the examples, and a test checks this.

**Did you use AI?**
Say the truth: "Yes, I built it with Claude Code. I studied the code and I can explain or change any part." Then show a change that you made yourself.

## Part 6: make it yours

Add at least one of these without AI. Then you have real work of your own to talk about.

1. **Easy:** show the total number of open applications on the Insights page.
2. **Medium:** add a "Sort by newest" choice to the list.
3. **Harder:** add a button that downloads all applications as a CSV file.
