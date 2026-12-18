# Steady

**Not a quick fix. A way of life.**

Steady is a health, diet and fitness app built for a balanced lifestyle you can keep for life. It tracks food, water, steps, sleep, sitting, workouts and weigh-ins, builds a personal weekly plan, and rewards consistency with a Steady status (Inconsistent, Getting there, Good, Excellent, Steady).

Live at **https://steady.roveloper.com**

## What's in it

- **Today:** Move, Nourish and Rest rings, Steady status (day, week, month), morning readiness check-in, daily tiles, today's guided session, a 2-minute lesson, a breathing break and habits.
- **Diet:** calories, protein, fiber, carbs, fat and whole-food share; meals with recents and "same as yesterday"; suggestions; balanced plate; weekly chart.
- **Fitness:** weekly active minutes and strength days, guided sessions with a rest timer, activity log, and a 48-exercise library with easier and harder versions.
- **Plan:** a 12-week journey, weekly check-in with adaptive calorie target, daily numbers, weekly plan, consistency, milestones, progress chart, the head-to-toe guide and personal recommendations.

Targets come from the WHO physical activity guidelines, the Dietary Guidelines for Americans 2025–2030, National Academies water and pregnancy guidance, and the Mifflin-St Jeor equation.

## How it runs

Static files, no build step. Data is saved on the device (localStorage) with backup and restore in Settings. `sw.js` makes it work offline, and `manifest.webmanifest` lets it be added to a phone's home screen.

Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000.

## Coming next

- Accounts and sync across devices (Supabase)
- Reminders and push notifications
- Optional watch and ring connections (Google Health / Fitbit, Oura, Whoop, Withings, Garmin; Apple Health in a native wrapper)
- Barcode scanning (Open Food Facts) and the USDA FoodData Central database

See [SETUP.md](SETUP.md) to put it online.
