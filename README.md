# Steady

**Not a quick fix. A way of life.**

Steady is a health, wellness and fitness app built around one idea: a steady, consistent lifestyle you can keep for life. It isn't about getting jacked or losing weight fast. It brings food, movement, sleep, your body and your health numbers together in one place, and rewards showing up.

Live at **https://steady.roveloper.com**

## What's in it

- **Getting started:** the app opens straight on Today with typical numbers. A "Set up your plan" card starts the guided setup: the ordinary profile sheets shown one after another (units, profile, work day, exercise, limits, eating style, goal), then a summary of the plan. It can be run again from Settings.
- **Today:** Kept short: Activity, Nutrition and Recovery rings with a one-line Steady status, a morning page on the first open of the day (sleep, how you feel, anything different about today) that lightly adapts the day, Skip today for sick or travel days, one piece of advice at a time (Steady noticed, or a single timely pointer), one agenda with a quick button per item (sleep, meals, water, session, steps, breaks), habits, and links to the weekly report and progress. A small banner celebrates a closed ring or a new milestone. A date bar lets you fill in earlier days.
- **Nutrition:** saved meals and a 30-day chart; calories, protein, fiber, carbs, fat and whole-food share; meals with recents, your own foods, "same as the day before" and an optional online search (Open Food Facts); ideas that match your eating style.
- **Activity:** your own routines and a 30-day chart; weekly active minutes and strength days, this week's plan, guided sessions with a rest timer, activity log, and an exercise library on its own page with easier and harder versions.
- **Plan:** three sections. *My plan* (phase, daily numbers, what the plan is built on, suggestions, recommendations), *Progress* (start to now, weight chart, measurements, health numbers such as blood pressure, cholesterol and blood sugar, consistency, milestones) and *Reports* (a weekly report with what went well, what may be behind how you felt, and changes you can accept or undo).
- **Knowledge base:** about 40 short, plain-language articles on food, movement, sleep, mind, health numbers and long life, each with a "for you" line and its source, plus the head-to-toe body guide.
- **Help center:** step-by-step instructions with screenshots for every part of the app, and common questions.
- **Search:** one box that finds foods, exercises, settings, reports and help, and answers questions from the knowledge base. If there's no verified answer, it says so.

## Where things live

```
index.html            page shell: header, tabs, sheet, script tags
css/app.css           all styles
js/data.js            foods, exercises, lessons, head-to-toe areas
js/kb.js              knowledge base articles, help center topics, FAQ, source links
js/core.js            dates, saved state, units, calorie and target math, plan generator
js/views.js           Today, Activity, Nutrition and Plan
js/more.js            sleep, the Recovery tab, saved meals, routines, app versions
js/sheets.js          bottom sheets: logging, workouts, settings, profile
js/body.js            weigh-ins, measurements, health numbers, monthly check-in
js/insights.js        weekly report, suggestions, live pointers
js/learn.js           knowledge base and help screens, search
js/boot.js            event wiring and start-up
help/                 screenshots used by the help center
icons/                app icons
sw.js                 cleanup only; offline caching is switched off for now
manifest.webmanifest  home-screen install
```

Static files, no build step, no dependencies. Scripts are plain (not modules) and load in the order above. Data is saved on the device (localStorage key `steady.v1`) with backup and restore in Settings. Optional accounts sync that same data through Supabase: `js/config.js` holds the project URL and publishable key (both public by design), `js/cloud.js` does sign-in and sync, and `supabase/schema.sql` is the one table and its row-level security. Phone reminders use Web Push: `push-sw.js` shows them (it caches nothing), `supabase/reminders.sql` adds the device table and the hourly schedule, and `supabase/functions/notify/index.ts` sends them. The private keys are never in this repo. `norm()` in `js/core.js` upgrades older saves.

Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000.

## Where the numbers come from

WHO guidelines on physical activity and sedentary behaviour (2020); Dietary Guidelines for Americans 2025–2030; National Academies Dietary Reference Intakes; the Mifflin-St Jeor equation; the 2025 AHA/ACC blood pressure guideline; ADA and CDC blood sugar ranges; NHLBI cholesterol ranges; The Lancet Public Health (2025) review of daily steps. Each knowledge base article names its source. Steady gives general guidance, not medical advice.

When guidance changes, update the article in `js/kb.js` and its source line together, and keep any matching number in `js/core.js` or `js/body.js` in step.

## Coming next

- Accounts and sync across devices (Supabase)
- Phone notifications for reminders
- Optional watch and ring connections (Google Health / Fitbit, Oura, Whoop, Withings, Garmin; Apple Health in a native wrapper)
- Barcode scanning and the USDA FoodData Central database

See [SETUP.md](SETUP.md) to put it online.
