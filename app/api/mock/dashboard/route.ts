import { NextResponse } from "next/server";
import { mockApi } from "@/lib/mock-api";
import { hydrateMockDbFromMongo } from "@/lib/mock-db/persist";

export async function GET() {
  await hydrateMockDbFromMongo();
  const data = await mockApi.getDashboard();
  return NextResponse.json(data);
}
