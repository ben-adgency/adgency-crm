import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { currentWeekStart, addWeeks } from "../src/lib/week";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clean slate for repeatable seeding.
  await prisma.task.deleteMany();
  await prisma.client.deleteMany();
  await prisma.member.deleteMany();

  const ben = await prisma.member.create({
    data: { name: "Bernhard", role: "ADMIN", color: "#0f172a", email: "bernhard@theadgency.com" },
  });
  const lena = await prisma.member.create({
    data: { name: "Lena (Strategist)", role: "STRATEGIST", color: "#0ea5e9" },
  });
  const max = await prisma.member.create({
    data: { name: "Max (Designer)", role: "DESIGNER", color: "#f59e0b" },
  });
  const mia = await prisma.member.create({
    data: { name: "Mia (Designer)", role: "DESIGNER", color: "#ec4899" },
  });

  const waterdrop = await prisma.client.create({
    data: { name: "Waterdrop", color: "#06b6d4" },
  });
  const acme = await prisma.client.create({
    data: { name: "Acme Co", color: "#8b5cf6" },
  });

  const thisWeek = currentWeekStart();
  const nextWeek = addWeeks(thisWeek, 1);

  await prisma.task.createMany({
    data: [
      {
        title: "Waterdrop — Instagram Story Set",
        clientId: waterdrop.id,
        type: "DESIGN",
        status: "IN_PROGRESS",
        assigneeId: max.id,
        reporterId: lena.id,
        weekStart: thisWeek,
        briefingUrl: "https://docs.example.com/briefing/waterdrop-stories",
        figmaUrl: "https://figma.com/file/example-waterdrop",
        position: 0,
      },
      {
        title: "Waterdrop — Landing Page Hero",
        clientId: waterdrop.id,
        type: "DESIGN",
        status: "TODO",
        assigneeId: mia.id,
        reporterId: lena.id,
        weekStart: thisWeek,
        position: 1,
      },
      {
        title: "Acme — Product Launch Carousel",
        clientId: acme.id,
        type: "DESIGN",
        status: "IN_REVIEW",
        assigneeId: max.id,
        reporterId: ben.id,
        weekStart: thisWeek,
        figmaUrl: "https://figma.com/file/example-acme-carousel",
        position: 2,
      },
      {
        title: "Acme — Newsletter Banner",
        clientId: acme.id,
        type: "DESIGN",
        status: "TODO",
        assigneeId: mia.id,
        reporterId: lena.id,
        weekStart: nextWeek,
        position: 0,
      },
      {
        title: "Waterdrop — Q3 Campaign Concept (unscheduled)",
        clientId: waterdrop.id,
        type: "DESIGN",
        status: "BACKLOG",
        reporterId: lena.id,
        position: 0,
      },
    ],
  });

  console.log("Seeded members, clients and tasks.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
