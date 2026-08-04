import { NextResponse } from "next/server";
import { mockApi } from "@/lib/mock-api";

export async function GET() {
  const data = await mockApi.getDashboard();
  return NextResponse.json(data);
}
