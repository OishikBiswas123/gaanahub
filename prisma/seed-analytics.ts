import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const libsql = new PrismaLibSql({ url: "file:./dev.db" });
const prisma = new PrismaClient({ adapter: libsql });

const MONTHS = [
  "2026-03", "2026-04", "2026-05", "2026-06", "2026-07", "2026-08",
];

async function main() {
  const tracks = await prisma.track.findMany();

  if (tracks.length === 0) {
    console.log("No tracks found. Upload a track first, then re-run this seed.");
    return;
  }

  let count = 0;
  for (const track of tracks) {
    for (const month of MONTHS) {
      const existing = await prisma.trackAnalytics.findUnique({
        where: { trackId_month: { trackId: track.id, month } },
      });
      if (existing) continue;

      const streams = Math.floor(2000 + Math.random() * 30000);
      const downloads = Math.floor(streams * 0.08);
      const likes = Math.floor(streams * 0.04);
      const saves = Math.floor(streams * 0.03);
      const revenue = Math.round(streams * (0.3 + Math.random() * 0.4) * 100) / 100;

      await prisma.trackAnalytics.create({
        data: { trackId: track.id, month, streams, downloads, likes, saves, revenue },
      });
      count++;
    }
  }

  await prisma.platformSettings.upsert({
    where: { key: "payout_threshold" },
    update: { value: "2000" },
    create: { key: "payout_threshold", value: "2000" },
  });

  console.log(`Seeded ${count} analytics records. Payout threshold set to ₹2000.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());