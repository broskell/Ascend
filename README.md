# Ascend — Personal AI Life OS

A premium, minimal, AI-powered personal life management application. Your second brain for fitness, nutrition, sleep, habits, tasks, journaling, and personal growth.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Expo SDK 53 + React Native 0.79 |
| **Language** | TypeScript 5.8 (strict mode) |
| **Navigation** | expo‑router (file‑based) |
| **Styling** | NativeWind 4.1 + Tailwind CSS 3.4 |
| **Database** | expo‑sqlite + Drizzle ORM |
| **State** | Zustand (UI) + Drizzle (persistence) |
| **Animations** | react‑native‑reanimated |
| **AI** | Context Engine + Rule Engine + Deterministic Coach |
| **Build** | EAS Build (Android APK / AAB) |

---

## Architecture

```
Repositories  (20 repo objects – fitness / health / life)
     ↓
Services      (Fitness, Health, Dashboard)
     ↓
Engines       (Context, Rules, Memory, Analytics,
               Correlation, Recommendation, Predictive, Reports)
     ↓
Screens       (25 expo‑router screens)
```

### Engine Layer

```
src/engine/
├── context/         # Intent classifier → context builder → prompt assembler
├── rules/           # 4 deterministic rules (sleep, protein, plateau, skip)
├── memory/          # Auto‑learning preferences with confidence scoring
├── analytics/       # Trends, correlations, streaks, PR detection
├── correlation/     # 4 correlation discoveries
├── recommendation/  # 6 explainable recommendation checks
├── predictive/      # Weight, goal, habit projections
├── reports/         # Weekly + monthly report generators
├── notifications/   # Smart contextual notifications
├── jobs/            # Background job scheduler (16 registered jobs)
└── flags/           # 15 feature flags for experimental modules
```

---

## Database

**30 tables** with UUID primary keys, foreign keys with cascade deletes, and 14 targeted indices.

### Core Tables
`user_profile`, `exercises`, `workouts`, `workout_exercises`, `exercise_sets`, `foods`, `meals`, `meal_foods`, `sleep_logs`, `check_ins`, `measurements`

### Life Tables
`habits`, `habit_logs`, `tasks`, `journal_entries`, `goals`, `goal_progress`, `photos`

### AI Tables
`achievements`, `user_achievements`, `coach_messages`, `notifications`, `weekly_assessments`, `monthly_reviews`

### System Tables
`rule_logs`, `memory_entries`, `job_logs`, `feature_flags`, `analytics_cache`

---

## Navigation Map

```
Root
├── (auth)/index      → Biometric lock screen
├── (onboarding)/index → 7‑step onboarding flow
├── (app)/(tabs)/
│   ├── index          → Home Dashboard
│   ├── fitness        → Workout Split + History + PRs
│   ├── nutrition      → Meals + Macros + Water + Food Search
│   ├── progress       → Weight + Measurements + Stats
│   └── coach          → AI Coach Chat
└── (stacks)/
    ├── workout/active  → Active Workout Session
    ├── more            → More Hub (12 links)
    ├── timeline        → Today Timeline
    ├── journal         → Markdown Journal
    ├── goals           → Goals with progress tracking
    ├── tasks           → Todo lists with priorities
    ├── habits          → Habit tracker with streaks
    ├── photos          → Progress photos
    ├── assessments/weekly → Weekly Assessment
    ├── settings        → Full settings panel
    ├── backup          → Backup & Export
    ├── privacy         → Privacy controls
    └── flags           → Feature flags management
```

---

## Features by Phase

### Phase 1 — Core Foundation
- 5 bottom tabs (Home, Fitness, Nutrition, Progress, Coach)
- Biometric lock + PIN fallback
- Dashboard with readiness score
- Basic log entry (sleep, meals, check‑ins)
- Feature flags system
- Background job scheduler
- AES‑encrypted backup export

### Phase 2 — Fitness & Nutrition
- **Workouts:** 7‑day push/pull/legs/upper/arms split, active session with rest timer, set tracking (reps/weight/RPE/warmup), PR detection (1RM estimation), history, workout stats, streak tracking
- **Pre‑workout check:** Sleep/meal/water toggles, mood/energy/motivation/soreness sliders, private encrypted section
- **Nutrition:** 7 meal types, food library (20 seeded + custom), macro auto‑calculation, water tracker, food search, protein alternatives
- **Sleep:** Bed/wake time, auto‑duration, quality rating, weekly analysis, sleep debt
- **Daily check‑ins:** Morning (mood/energy/soreness) and Night (workout/meals/protein/water/supplements)
- **Habits:** 10 default + custom, toggle completion, consistency tracking
- **Tasks:** Priority levels, 5 categories, CRUD
- **Journal:** Markdown entries, mood, tags, search
- **Goals:** 8 categories, progress tracking

### Phase 2.5 — Production QA
- 22 bugs fixed (critical to low severity)
- `Math.random()` in correlation engine → replaced with real DB queries
- N+1 query in PR detection → refactored to batch fetches (45K → 3 calls)
- Meal‑per‑food logic bug → one meal, many food associations
- Water persistence → saved to `check_ins` table
- Loading/error states added to all screens
- 14 database indices added

### Phase 3 — AI Intelligence
- **Context Engine:** 7‑intent classifier, context builder, prompt assembler
- **Coach Chat:** Deterministic responses based on real data — never fabricates
- **Correlation Engine:** Sleep vs workout volume, protein vs weight, consistency vs progress, mood vs energy
- **Recommendation Engine:** 6 checks with explainability (reason + metrics + confidence)
- **Predictive Engine:** Weight 30‑day projection, goal completion, habit consistency
- **Memory Engine:** Auto‑learns preferences (workout time, top foods, sleep patterns, supplements)
- **Weekly/Monthly Reports:** Auto‑generated with nutrition, workout, sleep, habit reviews
- **Smart Notifications:** 5 fixed reminders + contextual gap alerts

### Phase 4 — Production Polish
- **Onboarding:** 7‑step flow with Reanimated transitions
- **Today Timeline:** Chronological view of all daily activities
- **Complete Settings:** Notification toggles, one‑tap backup, full reset
- **Release:** EAS config, app icons, splash screen, keystore

---

## AI Coach Capabilities

The AI Coach responds using **only the user's tracked data**. It never fabricates or gives generic advice.

Example interactions:
- *"You slept only 5h. Your recovery will be compromised — consider a lighter workout today."*
- *"You've consumed 72g protein — 28g short of your 100g target. Try eggs, paneer, or soy chunks."*
- *"Your weight trend is up 0.3kg/week. At this rate, you'll reach your goal of 75kg in ~10 weeks."*

Every recommendation includes:
- **Reason** — which metrics triggered it
- **Metrics used** — specific numbers
- **Confidence** — 0‑1 score

Safety rules: never diagnoses diseases, never recommends unsafe diets, never replaces medical advice.

---

## Privacy

- **Biometric lock** (Face ID / Fingerprint) + PIN fallback
- **Auto‑lock** after inactivity (configurable: 30s‑10min)
- **App switcher hiding** via expo‑blur
- **Encrypted SQLite** database at rest
- **Column‑level encryption** for sensitive fields
- **AES‑encrypted backup exports**
- **Hidden sections** requiring re‑authentication
- **No analytics, no tracking, no network requests** for user data

---

## Tests

29 automated test cases across 5 files:
- `tests/readiness.test.ts` — Readiness score calculation (5 cases)
- `tests/macros.test.ts` — BMR, TDEE, macro splits (5 cases)
- `tests/rules.test.ts` — Rule engine triggers (7 cases)
- `tests/analytics.test.ts` — Trends, streaks, correlations (7 cases)
- `tests/dates.test.ts` — Date utilities (5 cases)

---

## Getting Started

### Prerequisites
- Node.js v24+
- Expo CLI (`npm install -g expo-cli`)
- EAS CLI (`npm install -g eas-cli`)

### Development

```bash
# Install dependencies
npm install

# Start dev server
npm start

# Run TypeScript check
npx tsc --noEmit

# Run tests
npx jest --passWithNoTests
```

### Build

```bash
# Preview APK
npx eas build --platform android --profile preview --non-interactive

# Production AAB
npx eas build --platform android --profile production --non-interactive
```

### Environment Variables

Set `NODE_ENV=development` before running `npm install` to include devDependencies (TypeScript, Jest, Drizzle Kit).

---

## Project Stats

| Metric | Count |
|---|---|
| Source files (TypeScript) | 58 |
| Screen files (TSX) | 25 |
| Database tables | 30 |
| DB indices | 14 |
| Repositories | 20 |
| Engine modules | 22 files / 7 engine systems |
| Shared UI components | 6 |
| Navigation routes | 22 |
| AI intents | 7 |
| Rule engine rules | 4 |
| Test cases | 29 |
| Feature flags | 15 |
| Registered jobs | 16 |

---

## License

Private — all rights reserved.
