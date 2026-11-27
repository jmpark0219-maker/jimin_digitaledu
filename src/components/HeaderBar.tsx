import { RotateCcw } from 'lucide-react';
import type { AppStep } from '../types/orderFix';

interface HeaderBarProps {
  currentStep: AppStep;
  onStartChat: () => void;
  onReset: () => void;
}

const STEPS: Array<{ id: AppStep; label: string; shortLabel: string }> = [
  { id: 'scenario', label: '1. 상황 확인', shortLabel: '1.상황' },
  { id: 'chat', label: '2. 영어 대화', shortLabel: '2.대화' },
  { id: 'feedback', label: '3. 피드백', shortLabel: '3.결과' },
];

export function HeaderBar({
  currentStep,
  onStartChat,
  onReset,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="max-w-6xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-8">
        <span className="font-display text-base sm:text-xl font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0">
          Order Fix!
        </span>

        <nav
          aria-label="학습 단계"
          className="flex items-center gap-1.5 sm:gap-5 text-xs sm:text-sm"
        >
          {STEPS.map((step, index) => {
            const isActive = step.id === currentStep;
            return (
              <div key={step.id} className="flex items-center gap-1.5 sm:gap-5 shrink-0">
                <span
                  aria-current={isActive ? 'step' : undefined}
                  className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                    isActive
                      ? 'font-semibold text-emerald-800 border-b-2 border-emerald-700'
                      : 'font-medium text-zinc-400'
                  }`}
                >
                  <span className="sm:hidden">{step.shortLabel}</span>
                  <span className="hidden sm:inline">{step.label}</span>
                </span>
                {index < STEPS.length - 1 && (
                  <span aria-hidden="true" className="text-zinc-300 select-none">
                    ·
                  </span>
                )}
              </div>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          {currentStep === 'scenario' ? (
            <button
              type="button"
              onClick={onStartChat}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer"
            >
              대화 시작
            </button>
          ) : (
            <button
              type="button"
              onClick={onReset}
              className="min-h-[40px] px-3 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>처음으로</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
