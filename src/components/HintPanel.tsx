import { ChevronRight, Lightbulb, Sparkles, X } from 'lucide-react';
import type { HintContent, HintLevel } from '../types/orderFix';

interface HintPanelProps {
  hint: HintContent;
  hintLevel: HintLevel;
  onAdvanceHint: () => void;
  onCloseHint: () => void;
  onUseExample: (example: string) => void;
}

export function HintPanel({
  hint,
  hintLevel,
  onAdvanceHint,
  onCloseHint,
  onUseExample,
}: HintPanelProps) {
  if (hintLevel === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-zinc-500">말하기 도우미</p>
            <p className="text-sm font-medium text-zinc-800 mt-0.5">
              영어로 뭐라고 말할지 막히나요?
            </p>
          </div>
          <button
            type="button"
            onClick={onAdvanceHint}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          >
            <Lightbulb className="w-4 h-4" aria-hidden="true" />
            <span>힌트 보기</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="단계별 말하기 힌트"
      className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Lightbulb className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-bold text-zinc-900 truncate">
            {hint.topicTitleKo}
          </h3>
        </div>
        <button
          type="button"
          onClick={onCloseHint}
          aria-label="힌트 닫기"
          className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-amber-100/80 text-zinc-600 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-2.5 text-sm">
        <div className="rounded-lg bg-white border border-amber-200/70 p-3">
          <p className="text-xs font-semibold text-amber-900 mb-1">
            1단계 · 말할 내용 안내
          </p>
          <p className="text-zinc-800">{hint.step1Korean}</p>
        </div>

        {hintLevel >= 2 && (
          <div className="rounded-lg bg-white border border-amber-200/70 p-3">
            <p className="text-xs font-semibold text-amber-900 mb-1">
              2단계 · 핵심 영어 표현
            </p>
            <p className="font-display font-semibold text-zinc-900">
              {hint.step2Expression}
            </p>
          </div>
        )}

        {hintLevel >= 3 && (
          <div className="rounded-lg bg-white border border-amber-200/70 p-3 space-y-2">
            <p className="text-xs font-semibold text-amber-900">
              3단계 · 완성 문장 예시
            </p>
            <p className="font-display font-medium text-zinc-900 leading-relaxed">
              “{hint.step3Example}”
            </p>
            <button
              type="button"
              onClick={() => onUseExample(hint.step3Example)}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>입력창에 채우기</span>
            </button>
          </div>
        )}
      </div>

      {hintLevel < 3 && (
        <button
          type="button"
          onClick={onAdvanceHint}
          className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
        >
          <span>
            {hintLevel === 1 ? '2단계: 핵심 영어 표현 보기' : '3단계: 완성 문장 예시 보기'}
          </span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
