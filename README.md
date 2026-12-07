# DayComic

[![DayComic cover: Little moments. Big stories.](https://raw.githubusercontent.com/juileegiramkar/daycomic/main/docs/images/daycomic-cover.jpg)](https://day-compass-planner.replit.app)

**[Open the live DayComic app](https://day-compass-planner.replit.app)**

**Your ordinary day, drawn like it matters.**

DayComic turns everyday plans into a shared, animated comic strip for a small crew of friends, partners, or family. Plan a workout, share a coffee break, celebrate a finished task, or explain a missed one with a dramatic plot twist.

Built as a digital gift for **2–4 people**, with a cozy Sunday-newspaper look: warm paper, bold ink borders, pastel scenes, and comic-book reaction stamps.

## Features

- **Instant demo:** launch **The Cozy Crew**, a ready-made four-person room featuring Sarah, Alex, Ben, and Chloe.
- **Shared crews:** create a room with a four-letter code or join an existing crew. Rooms allow up to four members.
- **Custom characters:** choose a name, skin tone, hairstyle, hair color, glasses, and outfit color.
- **Plain-text activities:** enter something like `7:30 AM - Leg day workout` or `Cooking pancakes`; the app chooses an illustrated scene automatically.
- **12 animated character states:** workout, cooking, eating, work, commute, party, chores, creative, sleep, pet, a default superhero mission, and the plot-twist pose.
- **Daily comic panels:** upcoming plans have sketch-style borders; completed activities become fully inked panels.
- **Plot twists:** add an excuse that appears in a comic speech bubble.
- **Reactions and banter:** stamp panels with `POW!`, `YUM!`, `RIP`, `ICONIC`, `HYPE`, or `SUS`, and leave comments.
- **Auto-Pun:** get a contextual pun starter for an activity.
- **Saved progress:** crews, characters, activities, reactions, and comments persist in PostgreSQL.
- **Shared updates:** the crew page refreshes every five seconds.
- **Responsive layout:** horizontally scrolling comic strips work on phones and laptops.

## Try the app

1. Open the running app.
2. Choose **Launch Demo Crew** to explore instantly, or **Create or Join a Crew** to start your own.
3. Choose your character and enter an activity.
4. Select **Draw it** to add a panel to your strip.
5. Mark it **Done**, add a **Plot Twist**, or open a panel to react and comment.
6. Share your crew code or invite link with your friends.

The **Switch Member** menu lets you try another crew member's perspective. Your active room and character are remembered in your browser.

## Technology

| Area | Stack |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| UI and motion | Radix UI, SVG scenes, CSS animations |
| Data fetching | TanStack Query with generated API hooks |
| Backend | Node.js, Express |
| Database | PostgreSQL, Drizzle ORM |
| API contract | OpenAPI, Orval code generation, Zod validation |
| Package management | pnpm workspaces |

## Project structure

```text
artifacts/
  daycomic/          Main web app
  api-server/        Express API
  mockup-sandbox/    Supporting component-preview workspace
lib/
  api-spec/          OpenAPI specification and code generation
  api-client-react/  Generated frontend API client and hooks
  api-zod/           Generated API validation schemas
  db/                PostgreSQL connection and Drizzle schema
scripts/             Workspace utility scripts
```

## Development

### Requirements

- Node.js 24
- pnpm
- A PostgreSQL database
- `DATABASE_URL` configured in your environment

Keep database credentials and other secrets out of Git. The repository contains application code, not a copy of the app's saved crew data.

### Install and prepare

```bash
git clone https://github.com/juileegiramkar/daycomic.git
cd daycomic
pnpm install
pnpm --filter @workspace/db run push
pnpm run typecheck
```

The schema push command is for your **development database**. Review schema changes before applying them to any database containing important data.

### Run in Replit

Use the configured DayComic web and API services. Their artifact configurations supply the ports and base path, and route `/api` requests to the backend.

The demo room, `COZY`, is created automatically when first requested. Its example panels are replenished when a new server day begins.

### Run outside Replit

With `DATABASE_URL` available in your shell, start the API and frontend in separate terminals:

```bash
# Terminal 1: API
PORT=8080 pnpm --filter @workspace/api-server run dev
```

```bash
# Terminal 2: frontend
PORT=22780 BASE_PATH=/ pnpm --filter @workspace/daycomic run dev
```

**A shared-origin reverse proxy is also required.** The frontend requests `/api` on its own origin; opening Vite directly does not route those requests to Express.

For example, if you have Caddy installed, this `Caddyfile` serves the complete app at `http://localhost:3000`:

```caddyfile
http://localhost:3000 {
    handle /api/* {
        reverse_proxy localhost:8080
    }
    handle {
        reverse_proxy localhost:22780
    }
}
```

Run `caddy run` from the directory containing that configuration, then open `http://localhost:3000`.

### Useful commands

```bash
# Check all workspace packages
pnpm run typecheck

# Regenerate API hooks and validation after changing OpenAPI
pnpm --filter @workspace/api-spec run codegen

# Build the backend
pnpm --filter @workspace/api-server run build

# Build the frontend outside the managed workflow
PORT=22780 BASE_PATH=/ pnpm --filter @workspace/daycomic run build
```

## Important behavior

- **Shared-room identity, not secure accounts:** members are selected locally and can be switched. A room code is an invitation mechanism, not strong access control. Do not use DayComic for sensitive information.
- **One shared daily edition:** the current edition follows the server's UTC calendar day. New activities use the crew's displayed date so different device time zones do not hide newly drawn panels.
- **Immediate feedback:** newly saved panels appear immediately, scroll into view, and remain after reloading.
- **No paid AI API required:** scene classification uses keyword rules, and Auto-Pun uses curated suggestions.

---

Made for sharing the little things—and making a comic out of them.
