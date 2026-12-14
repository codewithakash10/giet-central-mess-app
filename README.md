# GIET University Central Mess — Mobile Web App (PWA)

Digital version of the **GIET University, Gunupur, Odisha** Central Mess Menu (**December - 2026**, **W.E.F. 01.12.2026**).

**Live App:** https://giet-mess-app-production.up.railway.app

## Features
- **Live Meal Status & Countdown Timer:** Shows whether Breakfast, Lunch, Snacks/Tea, or Dinner is **Serving Now** (with progress bar and closing countdown) or **Next Meal** (with countdown to opening).
- **Sunday & Holiday Timings:** Automatically applies Sunday timings (`Breakfast: 8:00 AM – 9:30 AM`, `Lunch: 12:30 PM – 2:30 PM`), plus a manual **Holiday Timing** toggle for weekday holidays.
- **Today & 7-Day Full Week Views:** Quick day-switcher strip, full weekly schedule, and instant dish search.
- **Veg / Non-Veg Filter:** Filters dishes and splits dual options (e.g. `Chicken Kasa / Mushroom Masala`) cleanly.
- **Student Account & Google Sign-In:** Supports Google Identity Services (with your OAuth Web Client ID) plus quick local student profiles to save your default diet preference.
- **Installable Offline App (PWA):** Includes `manifest.json` and `sw.js` service worker for offline access and mobile Home Screen installation.

## Run Locally
```powershell
npm start
```
Then open `http://localhost:4173`.
