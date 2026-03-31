import { NextRequest, NextResponse } from "next/server";

import { isLearningAuthError } from "@/lib/auth/session";
import {
  ensureUserProfile,
  getCurrentLearningUserId,
  getLearningSupabase,
} from "@/lib/learning/supabase";
import { SubmitResult } from "@/types/learning";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      lessonId?: string;
      questionId?: string;
      selectedChoiceId?: string;
      currentStepOrder?: number;
    };

    if (!body.lessonId || !body.questionId || !body.selectedChoiceId) {
      return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
    }

    const supabase = await getLearningSupabase();
    const userId = await getCurrentLearningUserId();
    await ensureUserProfile(userId);

    const { data, error } = await supabase.rpc("submit_learning_question", {
      lesson_id_param: body.lessonId,
      question_id_param: body.questionId,
      selected_choice_id_param: body.selectedChoiceId,
      current_step_order_param: body.currentStepOrder ?? 1,
    });

    if (error) {
      if (error.message.includes("Question not found")) {
        return NextResponse.json({ message: "Question not found" }, { status: 404 });
      }

      if (error.message.includes("Choice not found")) {
        return NextResponse.json({ message: "Choice not found" }, { status: 404 });
      }

      throw error;
    }

    return NextResponse.json(data as SubmitResult);
  } catch (error) {
    if (isLearningAuthError(error)) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    throw error;
  }
}
