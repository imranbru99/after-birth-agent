import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { CLINICIAN_LINE } from "../src/lib/constants";
import { noteHasCrisisPhrase } from "../src/lib/crisis";
import { MS_DAY, formatSleep, utcToday, wholeDaysSince } from "../src/lib/format";
import { enqueueDayNumber, processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

const prisma = new PrismaClient();

const posts = [
  {
    slug: "one-date-is-the-whole-count",
    title: "One date is the whole count",
    excerpt: "Fourth Week keeps a single count-from date on the account. The day number is the whole days from that date to the log.",
    publishedAt: new Date("2026-01-08T10:00:00.000Z"),
    content: `You open Count-from date and pick a day. That day is the start of the arithmetic. Fourth Week does not look up a record and decide the day for you. A birth day, a homecoming, or any other day you want at the top of the ledger is stored the same way.

The account holds one date. Saving again replaces it. The old logs stay. Each of them gets a DAY_NUMBER job so the filed integers can be written again from the new date. Until that job runs, the previous day number remains on the row, and the day page says the dates now yield a different figure.

Day 0 would be the count-from date itself. A log before that date is refused. The software is counting forward from the day you typed.

The day number is a count of whole days, not a health judgment. Fourth Week does not diagnose and does not give medical advice.`,
  },
  {
    slug: "mood-score-and-sleep-hours",
    title: "A mood score and sleep hours, stored as typed",
    excerpt: "Each log keeps a score from 0 to 10 and sleep hours with one decimal place. The score is not named.",
    publishedAt: new Date("2026-01-20T10:00:00.000Z"),
    content: `A log asks for three things and an optional note. The mood score is a whole number from 0 to 10. Sleep hours run from 0.0 to 24.0 with at most one decimal. The calendar day is the day the log belongs to, and it cannot be later than today.

Seven hours is stored as 7.0. Four and a half hours is stored as 4.5. A second decimal is refused because the ledger promises one place. The upper bound is a form limit. It is not a target and it is not a comment on the night.

Two logs may share a calendar day. They do not overwrite each other. Each keeps its own score, its own hours, and, after filing, its own clinician line. The sample ledger uses that shape on purpose.

The day number is a count of whole days, not a health judgment. Fourth Week does not diagnose and does not give medical advice.`,
  },
  {
    slug: "what-day-number-writes",
    title: "What DAY_NUMBER writes",
    excerpt: "The job files the whole days since the count-from date. Scores 0, 1, and 2 also file a clinician line.",
    publishedAt: new Date("2026-02-02T10:00:00.000Z"),
    content: `Saving a log does not itself write the day number. It queues DAY_NUMBER for that log. When the queue runs, and dayEnabled is on, the job subtracts the count-from date from the log date and stores the whole days.

If the count-from date is 14 days before the log, the filed number is 14. That is the sample. One of those logs has mood 2 and 4.5 hours of sleep, so the same row also stores the sentence Contact your clinician. The other log has mood 7 and 7.0 hours of sleep. Its clinician line is absent. Both rows carry day 14.

The sentence is filed text. It appears for scores 0, 1, and 2 and for no other score. Fourth Week does not add a reason under the sentence.

The day number is a count of whole days, not a health judgment. Fourth Week does not diagnose and does not give medical advice.`,
  },
  {
    slug: "when-day-enabled-is-off",
    title: "When dayEnabled is off, the job skips",
    excerpt: "The flag is an office switch. Off means DAY_NUMBER finishes without changing a filed day number.",
    publishedAt: new Date("2026-02-16T10:00:00.000Z"),
    content: `dayEnabled lives with the other install settings. An admin can clear it. Staff with settings permission can change it too. A household account can see whether filing is on, and cannot flip the flag.

When the flag is on, a due DAY_NUMBER job writes the day number and, when the score calls for it, the clinician line. When the flag is off, the same job still leaves the queue, and the result says it skipped. The stored day number and clinician line are left as they were. Logs you saved in the meantime stay in the ledger.

Turn the flag on again and run the queue if you want a new filing. The job reads the log and the count-from date that exist at that moment.

The day number is a count of whole days, not a health judgment. Skipping a job is a software state, not a comment on the numbers waiting in the log.`,
  },
  {
    slug: "notes-the-ledger-does-not-keep",
    title: "Notes the ledger does not keep",
    excerpt: "Ordinary notes are stored. A note that contains a held phrase is not stored, and the screen shows three lines only.",
    publishedAt: new Date("2026-03-02T10:00:00.000Z"),
    content: `A note on a log is optional. It can say what the hour was like in ordinary words: a window, a lamp, a short walk. Those notes are saved with the mood score and the sleep hours. They are not read for advice.

If the note contains kill myself, suicide, want to die, or end my life, Fourth Week does not store the note and does not store that log from the submission. The screen shows only three lines:

You matter.

Contact local emergency services.

US 988.

Nothing else is added on that screen. The phrases are a storage rule. The ledger does not expand them.

The day number is a count of whole days, not a health judgment. Fourth Week does not diagnose and does not give medical advice.`,
  },
  {
    slug: "a-csv-you-can-keep",
    title: "A CSV you can keep",
    excerpt: "Export writes logs and filed day numbers as comma-separated text, including the clinician line and a statement column.",
    publishedAt: new Date("2026-03-18T10:00:00.000Z"),
    content: `The export page offers two downloads. The logs file has the calendar day, the mood score, sleep hours to one decimal, the note, the day number if it has been filed, the clinician line, and the account email. The day-number file keeps the rows that already have a filed integer.

Both files carry a statement column: the day number is a count of whole days, not a health judgment, and Fourth Week does not diagnose and does not give medical advice. That sentence travels with the numbers so a spreadsheet does not look like a verdict.

Household accounts download their own rows. Roles with export permission can download every ledger on the install. There is no email step and no checkout. You save the file and decide who sees it.

The day number is a count of whole days, not a health judgment. Fourth Week does not diagnose and does not give medical advice.`,
  },
];

const seedNotes = ["Sat by the window after lunch.", "Read two pages and turned the lamp off."];

async function main() {
  for (const note of seedNotes) {
    if (noteHasCrisisPhrase(note)) throw new Error("Seed notes must stay ordinary.");
  }

  await prisma.rolePermission.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.job.deleteMany();
  await prisma.dayLog.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();

  const permissionRows = await Promise.all(
    PERMISSIONS.map((permission) =>
      prisma.permission.create({
        data: { key: permission.key, name: permission.name, description: permission.description },
      }),
    ),
  );
  const byKey = new Map(permissionRows.map((row) => [row.key, row.id]));

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Runs the install, including roles and account deletion. Sees every ledger and the DAY_NUMBER queue.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Works the desk and the office. Cannot edit roles or delete users. Those server actions refuse a staff session.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Keeps a personal ledger: one count-from date, logs, filed day numbers, and a CSV of their own rows.",
    },
  });

  async function grant(roleId: string, keys: string[]) {
    await prisma.rolePermission.createMany({
      data: keys.map((key) => ({ roleId, permissionId: byKey.get(key)! })),
    });
  }

  await grant(
    adminRole.id,
    PERMISSIONS.map((permission) => permission.key),
  );
  await grant(
    staffRole.id,
    PERMISSIONS.map((permission) => permission.key).filter((key) => !STAFF_EXCLUDED.includes(key)),
  );
  await grant(userRole.id, [...USER_PERMISSIONS]);

  const password = {
    admin: await bcrypt.hash("Admin12345!", 10),
    staff: await bcrypt.hash("Staff12345!", 10),
    user: await bcrypt.hash("User12345!", 10),
  };

  const today = utcToday();
  const countFrom = new Date(today.getTime() - 14 * MS_DAY);
  if (wholeDaysSince(countFrom, today) !== 14) {
    throw new Error("Seed count-from date is not 14 whole days before today.");
  }

  await prisma.user.create({
    data: {
      name: "June Harlow",
      email: "admin@fourthweek.test",
      passwordHash: password.admin,
      phone: "555-0140",
      address: "1 Office Yard",
      roleId: adminRole.id,
      notifyOnDay: false,
    },
  });
  await prisma.user.create({
    data: {
      name: "Ellis Ward",
      email: "staff@fourthweek.test",
      passwordHash: password.staff,
      phone: "555-0144",
      address: "4 Desk Row",
      roleId: staffRole.id,
      notifyOnDay: false,
    },
  });
  const mara = await prisma.user.create({
    data: {
      name: "Mara Quinn",
      email: "user@fourthweek.test",
      passwordHash: password.user,
      phone: "555-0114",
      address: "14 Blush Court",
      roleId: userRole.id,
      notifyOnDay: true,
      countFrom,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Fourth Week" },
      { key: "supportEmail", value: "hello@fourthweek.test" },
      { key: "ledgerName", value: "Day ledger" },
      { key: "dayEnabled", value: "true" },
    ],
  });

  const quiet = await prisma.dayLog.create({
    data: {
      userId: mara.id,
      moodScore: 2,
      sleepHours: 4.5,
      loggedOn: today,
      note: seedNotes[0],
      createdAt: new Date(today.getTime() + 8 * 60 * 60 * 1000),
    },
  });
  const steady = await prisma.dayLog.create({
    data: {
      userId: mara.id,
      moodScore: 7,
      sleepHours: 7.0,
      loggedOn: today,
      note: seedNotes[1],
      createdAt: new Date(today.getTime() + 21 * 60 * 60 * 1000),
    },
  });

  await enqueueDayNumber(mara.id, quiet.id);
  await enqueueDayNumber(mara.id, steady.id);
  const summary = await processDueJobs();

  const low = await prisma.dayLog.findFirst({
    where: { id: quiet.id, moodScore: 2, dayNumber: 14, clinicianLine: CLINICIAN_LINE },
  });
  const calm = await prisma.dayLog.findFirst({
    where: { id: steady.id, moodScore: 7, dayNumber: 14, clinicianLine: "" },
  });
  if (!low || formatSleep(low.sleepHours) !== "4.5" || low.dayNumber !== 14) {
    throw new Error("Seed failed to file day 14 with the clinician line on mood 2 and 4.5 hours.");
  }
  if (!calm || formatSleep(calm.sleepHours) !== "7.0" || calm.clinicianLine !== "") {
    throw new Error("Seed failed to file day 14 without a clinician line on mood 7 and 7.0 hours.");
  }
  if (wholeDaysSince(countFrom, low.loggedOn) !== 14 || wholeDaysSince(countFrom, calm.loggedOn) !== 14) {
    throw new Error("Filed day number is not 14 whole days from the count-from date.");
  }

  await prisma.blogPost.createMany({
    data: posts.map((post) => ({ ...post, published: true, authorName: "Fourth Week desk" })),
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Mara Quinn",
        role: "Household ledger",
        quote: "I typed one date. Fourteen days later the ledger filed 14. The mood 2 row carries the clinician line. The mood 7 row does not.",
        sortOrder: 1,
      },
      {
        name: "Ellis Ward",
        role: "Desk staff",
        quote: "I can open the ledgers and run the queue. I still cannot delete an account or change a role. The server refuses those actions.",
        sortOrder: 2,
      },
      {
        name: "June Harlow",
        role: "Install admin",
        quote: "When I turn dayEnabled off, the job skips and the stored day numbers stay as they were. Turning it on writes them again from the logs.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Household",
        price: "$0",
        period: "this install",
        description: "A personal ledger for one count-from date, mood scores, and sleep hours. No checkout on this copy.",
        features: "One count-from date\nLogs and filed day numbers\nCSV of your own rows",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Desk",
        price: "$16",
        period: "month, list price",
        description: "Staff can read ledgers and run DAY_NUMBER. This install does not take payment.",
        features: "Every ledger\nJob queue\nAudit trail\nNo role edits and no user deletion",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Office",
        price: "$36",
        period: "month, list price",
        description: "Admin tools for accounts, roles, the journal, and the dayEnabled flag. No checkout.",
        features: "Roles and account deletion\nJournal, quotes, and plans\ndayEnabled switch\nMedia path register",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Blush ground",
        path: "/media/blush-ground.svg",
        mime: "image/svg+xml",
        note: "Blush ground with a navy rule.",
      },
      {
        name: "Navy numeral",
        path: "/media/navy-numeral.svg",
        mime: "image/svg+xml",
        note: "Day number 14 in navy on blush ground.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Priya Sen",
      email: "priya@example.com",
      subject: "What the day number stores",
      message: "Does the filed number tell me whether a day was fine, or is it only the whole days since the date I typed?",
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: mara.id,
      action: "seed.ready",
      entity: "DayLog",
      entityId: low.id,
      detail: `Seeded day ${low.dayNumber} with mood 2 sleep 4.5 and clinician line, plus mood 7 sleep 7.0 without it. Jobs processed ${summary.processed}.`,
    },
  });

  console.log(
    `Seeded count-from ${countFrom.toISOString().slice(0, 10)} and log day ${today.toISOString().slice(0, 10)}. Day ${low.dayNumber}. Mood 2 sleep ${formatSleep(low.sleepHours)} line present. Mood 7 sleep ${formatSleep(calm.sleepHours)} line absent. Jobs processed ${summary.processed}.`,
  );
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
