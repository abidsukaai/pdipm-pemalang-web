import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "pdipm-pemalang-web",
    timestamp: new Date().toISOString(),
  });
}