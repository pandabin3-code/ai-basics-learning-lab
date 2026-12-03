import React from 'react';
import { GraduationCap } from 'lucide-react';

interface TeacherTipProps {
  visible: boolean;
  questionPrompt: string;
  answerGuide: string;
  caution?: string;
}

export const TeacherTip: React.FC<TeacherTipProps> = ({
  visible,
  questionPrompt,
  answerGuide,
  caution,
}) => {
  if (!visible) return null;

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50/90 p-4 text-amber-950 shadow-xs no-print">
      <div className="flex items-center gap-2 mb-2">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-200/80 text-amber-950 text-xs font-bold">
          <GraduationCap className="w-3.5 h-3.5" />
          교사용 수업 가이드
        </span>
      </div>
      <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
        <p>
          <strong className="text-amber-900">핵심 발문:</strong> {questionPrompt}
        </p>
        <p>
          <strong className="text-amber-900">예시 답안·핵심 포인트:</strong> {answerGuide}
        </p>
        {caution && (
          <p className="text-amber-800">
            <strong>지도 유의점:</strong> {caution}
          </p>
        )}
      </div>
    </div>
  );
};
