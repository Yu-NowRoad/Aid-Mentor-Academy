import { NextRequest, NextResponse } from "next/server";

import { isLearningAuthError } from "@/lib/auth/session";
import { ensureUserProfile, getCurrentLearningUserId, getLearningSupabase } from "@/lib/learning/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      lessonId?: string;
      currentStepOrder?: number;
    };

    if (!body.lessonId || typeof body.currentStepOrder !== "number") {
      return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
    }

    const supabase = await getLearningSupabase();
    const userId = await getCurrentLearningUserId();
    await ensureUserProfile(userId);

    const { data, error } = await supabase.rpc("learning_update_progress", {
      lesson_id_param: body.lessonId,
      current_step_order_param: body.currentStepOrder,
    });

    if (error) {
      throw error;
    }

    return NextResponse.json(data);
  } catch (error) {
    if (isLearningAuthError(error)) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    throw error;
  }
}
