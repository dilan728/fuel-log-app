import { db } from "@/lib/db";
import { goals } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [row] = await db.select().from(goals).where(eq(goals.userId, userId));
  return NextResponse.json(row ?? { calories: 2000, protein: 150 });
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { calories, protein } = await req.json();

  const [row] = await db
    .insert(goals)
    .values({ userId, calories, protein })
    .onConflictDoUpdate({ target: goals.userId, set: { calories, protein, updatedAt: new Date() } })
    .returning();

  return NextResponse.json(row);
}
