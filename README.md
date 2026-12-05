# Shotorko (সতর্ক)

Shotorko helps a family watch a dengue patient at home and know when to go to hospital.

In Bangladesh, many dengue deaths happen soon after the patient reaches hospital, because they arrive late. The most dangerous days, roughly days 3 to 7 of illness, often begin just as the fever comes down, and families read that as recovery. Shotorko asks for a short check-in, shows one clear status, and says plainly when it is time to go to hospital.

Built for Aethermind 2026 (BRAC University Computer Club), Medical and Healthcare track, UN SDG target 3.3.

## Screenshots

| Today | Check-in | History | Go to hospital | Doctor summary |
|---|---|---|---|---|
| ![Today](docs/screenshots/today.png) | ![Check-in](docs/screenshots/check-in.png) | ![History](docs/screenshots/history.png) | ![Go to hospital](docs/screenshots/go-to-hospital.png) | ![Doctor summary](docs/screenshots/doctor-summary.png) |

Doctor portal:

![Doctor portal](docs/screenshots/doctor-portal.png)

## What it does

- **Today**: day of illness, phase, one status (Stable, Watch closely, Go to hospital now), one next action and the next check-in time.
- **Check-in**: temperature (°F by default, °C available), warning signs, urine, fluids, other symptoms and optional platelet and hematocrit values.
- **History**: the illness timeline, with fever readings plotted against the days of illness and the critical window marked.
- **Go to hospital**: shown when a warning sign is logged, with call buttons for 999 and 16263 at the top.
- **Doctor summary**: one page of all readings to show or print.
- **Patient details**: name, age group, fever start date and known conditions.
- **Voice check-in (prototype)**: plays one sample Bangla answer and fills in the form. Real speech recognition is built in the 11–20 December build phase.

**Doctor portal** (sign in with the demo account shown on the sign-in page):

- **Your patients**: every patient ranked by risk, Go to hospital now first, with the main reason and last check-in.
- **Patient detail**: illness timeline, all check-ins, why the status is what it is, confirm a hospital referral, call the family, and send a note the family sees on their Today screen.

Bangla is the default language; English is a full alternative.

## How to run

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

The app runs on sample data from a mock service, so no backend is needed. Add `?fail=1` to the address (before the `#`) to see the error states.

## Project structure

```
src/
  app/            routes, providers, app shell, offline support
  features/
    access/       welcome screen and doctor sign-in
    doctor/       doctor portal: patient list and patient detail
    patient/      patient details
    check-in/     daily check-in form
    today/        status panel and next action
    history/      illness timeline and check-in list
    escalation/   go-to-hospital screen
    summary/      doctor summary
  shared/
    ui/           buttons, icons, status, loading and error states
    lib/          formatting, units, dates, language, role
    readings/     illness timeline and check-in table, used by family and doctor screens
    api/          typed service interface, mock implementation, sample data
  config/         clinical-rules.ts, constants
  i18n/           bn.json, en.json
```

## Clinical sources

All warning-sign logic is in `src/config/clinical-rules.ts`, and every rule has a unit test. Rules cite:

- WHO (2009). Dengue: guidelines for diagnosis, treatment, prevention and control.
- CDC. Dengue: clinical presentation and warning signs, guidance for healthcare providers.
- DGHS Bangladesh. National guideline for clinical management of dengue.

The logic leans towards escalation: missing or old data never reads as Stable.

## Known limitations

- Sample data only. The real backend is built during the Aethermind build phase (11–20 December).
- Doctor sign-in is a mock with one demo account. Real accounts and access control come with the backend.
- The voice check-in is a prototype that plays a fixed sample answer.
- The rule-to-source mapping still needs review by a doctor.
- Offline support uses a simple service worker; screens are cached after they are first opened, except Today, Check-in and Go to hospital, which ship in the main bundle.
- The main bundle is about 180 KB gzipped.

## Shotorko does not diagnose

Shotorko does not diagnose and does not replace a doctor.

## AI and third-party tools

### AI tool

- An AI coding assistant helped us write and debug the code, write the text in the app, and fix issues. The team set the requirements and reviewed and tested each change before committing it.
- The app itself does not call any AI API yet. Bangla speech recognition and blood-report reading are planned for the build phase (11–20 December).

### Third-party tools

| Tool | What we use it for | License |
|---|---|---|
| React 19 | User interface | MIT |
| TypeScript | Typed JavaScript | Apache 2.0 |
| Vite | Development server and build | MIT |
| Tailwind CSS 4 | Styling | MIT |
| React Router 7 | Screens and navigation | MIT |
| TanStack Query | Loading and saving data | MIT |
| React Hook Form + Zod | Forms and input checks | MIT |
| i18next + react-i18next | Bangla and English text | MIT |
| date-fns | Dates in Bangla and English | MIT |
| Fontsource: Anek Bangla, Anek Latin | Fonts | SIL Open Font License |
| Vitest + Testing Library + jsdom | Automated tests | MIT |
| ESLint + typescript-eslint | Code checks | MIT |
| GitHub | Code hosting | Service |
| Vercel | Hosting the live prototype | Service |

The exact versions are listed in `package.json`. All names and readings in the app are sample data.

## Team

- Shanel Akhter, BRAC University (Computer Science)
- Taiyeeb Rahman Nabil, North South University (CSE)

## License

MIT. See `LICENSE`.
