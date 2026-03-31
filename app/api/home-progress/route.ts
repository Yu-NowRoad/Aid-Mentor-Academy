import { NextResponse } from "next/server";

import { isLearningAuthError } from "@/lib/auth/session";
import { getHomeProgress } from "@/lib/learning/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getHomeProgress();
    return NextResponse.json(data);
  } catch (error) {
    if (isLearningAuthError(error)) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    throw error;
  }
}
