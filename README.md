# Warp Session

A focus timer where completing a session "warps" your spaceship to a new planet.

Pick a duration, hit Engage Warp, and watch the stars fly past while you focus. When the timer completes, you're rewarded with a procedurally generated planet — unique name, type, and description. Every completed session gets logged in your Galaxy Log.

This was a fun weekend project. Nothing serious, just an excuse to build something with Rails 8 and Hotwire that felt more like a toy than a tool.

## Run it

```
bin/setup
bin/dev
```

Open `http://localhost:3000`.

## Stack

Ruby on Rails 8, SQLite, Tailwind CSS, Hotwire (Turbo + Stimulus). No external APIs, no auth, no over-engineering.
