"use client";

import { Check } from "lucide-react";
import { CourseQuizQuestion } from "@/lib/course-curriculum";

interface LessonCheckpointCardProps {
  quiz: CourseQuizQuestion;
  selectedAnswer: string;
  onSelectAnswer: (id: string) => void;
  lessonUnlocked: boolean;
  loading: boolean;
  onOpenNext: () => void;
  onSubmitQuiz: () => void;
  onMintCertificate: () => void;
}

export function LessonCheckpointCard({
  quiz,
  selectedAnswer,
  onSelectAnswer,
  lessonUnlocked,
  loading,
  onOpenNext,
  onSubmitQuiz,
  onMintCertificate,
}: LessonCheckpointCardProps) {
  const correctOptionId = quiz.options.find((o) => o.isCorrect)?.id ?? "correct";

  return (
    <aside className="glass-card p-5 lg:self-start">
      <div className="border-b border-line pb-3">
        <h2 className="mt-tiny">Practice Check-In</h2>
      </div>

      {lessonUnlocked && (
        <div className="mt-4 rounded-xl border border-openGreen/35 bg-openGreen/10 p-3.5 text-[13px] text-ink">
          <div className="flex items-center gap-1.5 font-extrabold text-openGreen">
            <Check className="h-4 w-4 shrink-0" />
            <span>Next Lesson Unlocked</span>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            <button onClick={onOpenNext} className="mt-btn-sm w-full">
              Continue Course &rarr;
            </button>
            <button disabled={loading} onClick={onMintCertificate} className="mt-btn-amber min-h-[40px] w-full text-[13px]">
              Get Verified Certificate
            </button>
          </div>
        </div>
      )}

      <p className="mt-4 text-[14px] font-bold leading-[1.45] text-ink">{quiz.prompt}</p>

      <div className="mt-4 space-y-2.5 text-[13px]">
        {quiz.options.map((opt) => {
          const checked = selectedAnswer === opt.id;
          return (
            <label
              key={opt.id}
              className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                checked
                  ? "border-cobalt bg-iceTint/70"
                  : "border-line bg-white hover:border-cobalt/50"
              }`}
            >
              <input
                type="radio"
                name={quiz.id}
                value={opt.id}
                checked={checked}
                onChange={() => onSelectAnswer(opt.id)}
                className="mt-0.5 accent-cobalt"
              />
              <span className="font-medium text-ink">{opt.label}</span>
            </label>
          );
        })}
      </div>

      <button
        disabled={loading || selectedAnswer !== correctOptionId}
        onClick={onSubmitQuiz}
        className="mt-btn mt-5 w-full"
      >
        Submit &amp; Unlock Next
      </button>
    </aside>
  );
}
