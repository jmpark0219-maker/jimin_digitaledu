import { ArrowRight, MessageSquare } from 'lucide-react';
import {
  LEARNING_GOALS,
  ORDERED_DRINK,
  RECEIVED_DRINK,
} from '../utils/orderFixLogic';
import { OrderCard } from './OrderCard';

interface ScenarioScreenProps {
  onStartChat: () => void;
}

export function ScenarioScreen({ onStartChat }: ScenarioScreenProps) {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <section className="max-w-3xl mb-6 sm:mb-7">
        <p className="text-xs sm:text-sm font-semibold text-emerald-800 mb-1.5">
          해외 카페 영어 역할극 · 1단계 상황 확인
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight leading-snug text-balance">
          어라, 내가 주문한 음료가 아니에요!
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 mt-2 leading-relaxed">
          해외 카페에서 음료를 받았는데 주문과 다른 음료가 나왔어요. 아래 두
          카드를 비교해 보고, AI 점원에게 영어로 상황을 설명해 교환을
          요청해 보세요.
        </p>
      </section>

      <section
        aria-label="주문 음료와 실제 받은 음료 비교"
        className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch mb-6 sm:mb-7"
      >
        <OrderCard order={ORDERED_DRINK} />
        <OrderCard order={RECEIVED_DRINK} />
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-[#F3F4F0] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-3">
          <h2 className="font-display text-base sm:text-lg font-bold text-zinc-900">
            이번 연습의 학습 목표
          </h2>
          <ol className="space-y-2 text-sm text-zinc-700">
            {LEARNING_GOALS.map((goal, idx) => (
              <li key={goal} className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-semibold text-emerald-800 mt-0.5 tabular-nums">
                  0{idx + 1}.
                </span>
                <span>{goal}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3">
          <button
            type="button"
            onClick={onStartChat}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            <span>점원에게 말 걸기</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <p className="text-xs text-zinc-500 text-center lg:text-right">
            막히면 대화 중에 언제든 힌트를 볼 수 있어요
          </p>
        </div>
      </section>
    </main>
  );
}
