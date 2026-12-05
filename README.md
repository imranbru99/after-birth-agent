# Fourth Week

Fourth Week is a local day ledger. A person enters one date, the day they choose to count from. Each log stores a mood score from 0 to 10 and sleep hours to one decimal. The DAY_NUMBER job files the whole days since that date. When the mood score is 0, 1, or 2, the same filing stores the sentence Contact your clinician. Other scores leave that line absent.

The day number is a count of whole days, not a health judgment. Fourth Week does not diagnose and does not give medical advice.

If a note contains kill myself, suicide, want to die, or end my life, the note is not stored. The screen shows only: You matter. Contact local emergency services. US 988.

The page is blush ground with the day number in navy. A control switches dark and light ground in the browser.

Website: https://imrandev.bd

## Features

- **The household desk.** Set the one date. Add a log with a mood score and sleep hours. Read the filed day number, the calendar, and notices when a filing changes. Download your own rows as CSV. The guide on the desk restates the filing rule in plain language.
- **DAY_NUMBER.** Saving a log queues a job. When the queue runs, and dayEnabled is on, the job writes the whole days between the count-from date and the log date. If the mood score is 0, 1, or 2, it also writes Contact your clinician. Other scores leave that line absent.
- **The office.** Admins manage accounts, roles, the journal, quotes, plans, and the dayEnabled flag. Staff can work the ledgers and run the queue. Staff server actions refuse role edits and user deletion.
- **What it does.** A count-from date, logs, a day-number job, a CSV, and an office for the people who run the install.

## Stack

Next.js 15 App Router, TypeScript, Tailwind, ESLint, Prisma with SQLite at `prisma/dev.db`, bcryptjs password hashes, and jose HS256 sessions in an httpOnly cookie. Middleware guards the desk, the office, and the CSV routes. Roles are ADMIN, STAFF, and USER. Staff server actions refuse role edits and user deletion.

There is no Redis, email sender, checkout, upload, or live model. The job queue is a database table. Run it with `npm run jobs` or the office button.

## Setup

```bash
cd apps/after-birth-agent
copy .env.example .env
npx prisma migrate dev
npm run db:seed
npm run jobs
npm run build
npm run dev
```

`dayEnabled` defaults to on. Turn it off in Office, Settings, and the next DAY_NUMBER job skips without changing a filed day number or clinician line.

## Seed

The count-from date is 14 days before the seed run, using that run current date so the gap is exact. One log has mood 2 and 4.5 hours of sleep, so the day number is 14 and the clinician line is present. One log has mood 7 and 7.0 hours of sleep on the same day number, and the clinician line is absent. Both notes are ordinary.

## Logins

- admin@fourthweek.test / Admin12345!
- staff@fourthweek.test / Staff12345!
- user@fourthweek.test / User12345!

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
