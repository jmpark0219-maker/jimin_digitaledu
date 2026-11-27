import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MinusCircle,
  RotateCcw,
} from 'lucide-react';
import { BARISTA_NAME } from '../utils/orderFixLogic';
import type {
  ChatMessage,
  CriterionStatus,
  FeedbackResult,
} from '../types/orderFix';

interface FeedbackScreenProps {
  feedback: FeedbackResult;
  messages: ChatMessage[];
  onRetry: () => void;
}

function StatusBadge({ status }: { status: CriterionStatus }) {
  if (status === 'met') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 shrink-0">
        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
        <span>잘했어요</span>
      </span>
    );
  }
  if (status === 'partial') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 shrink-0">
        <AlertCircle className="w-4 h-4" aria-hidden="true" />
        <span>조금 더 보완</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 shrink-0">
      <MinusCircle className="w-4 h-4" aria-hidden="true" />
      <span>아직 미확인</span>
    </span>
  );
}

export function FeedbackScreen({
  feedback,
  messages,
  onRetry,
}: FeedbackScreenProps) {
  const [showTranscript, setShowTranscript] = useState(false);

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header Summary */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-7">
        <p className="text-xs sm:text-sm font-semibold text-emerald-800 mb-2">
          3단계 · 활동 후 피드백
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
          오늘의 카페 영어 연습 결과
        </h1>
        <p className="text-sm sm:text-base text-zinc-700 mt-3 leading-relaxed">
          {feedback.overallSummaryKo}
        </p>
      </section>

      {/* 3 Evaluation Criteria */}
      <section aria-label="핵심 목표 달성 평가" className="space-y-3">
        <h2 className="font-display text-lg font-bold text-zinc-900 px-1">
          핵심 목표 점검
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {feedback.criteria.map((criterion) => (
            <article
              key={criterion.id}
              className="rounded-2xl border border-zinc-200 bg-white p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <StatusBadge status={criterion.status} />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-zinc-900">
                  {criterion.titleKo}
                </h3>
                <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                  {criterion.commentKo}
                </p>
              </div>
              {criterion.evidenceQuote && (
                <div className="pt-3 border-t border-zinc-100">
                  <p className="text-xs text-zinc-500 mb-1">내가 사용한 문장</p>
                  <p className="text-xs sm:text-sm font-medium text-zinc-800">
                    “{criterion.evidenceQuote}”
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* Strengths */}
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-zinc-900 mb-3">
          잘한 점
        </h2>
        <ul className="space-y-2.5 text-sm sm:text-base text-zinc-800">
          {feedback.strengthsKo.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <CheckCircle2
                className="w-4 h-4 text-emerald-700 shrink-0 mt-1"
                aria-hidden="true"
              />
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Improvements: 내 표현 -> 더 자연스러운 표현 */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-zinc-900 px-1">
          더 자연스러운 표현으로 다듬기
        </h2>
        {feedback.improvements.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {feedback.improvements.map((item, idx) => (
              <article
                key={idx}
                className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-stretch gap-3">
                  <div className="rounded-xl bg-[#F3F4F0] border border-zinc-200/70 p-3.5">
                    <p className="text-xs font-semibold text-zinc-500 mb-1">
                      내 표현
                    </p>
                    <p className="text-sm sm:text-base font-medium text-zinc-800">
                      {item.original}
                    </p>
                  </div>

                  <div className="hidden sm:flex items-center justify-center text-zinc-400">
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </div>

                  <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5">
                    <p className="text-xs font-semibold text-emerald-800 mb-1">
                      더 자연스러운 표현
                    </p>
                    <p className="text-sm sm:text-base font-semibold text-zinc-900">
                      {item.improved}
                    </p>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  {item.reasonKo}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-600">
            내가 입력한 영어 문장이 이미 아주 자연스러워요! 다음 도전에서는
            더 다양한 표현도 시도해 보세요.
          </div>
        )}
      </section>

      {/* Collapsible Transcript */}
      <section className="rounded-2xl border border-zinc-200 bg-white">
        <button
          type="button"
          onClick={() => setShowTranscript((prev) => !prev)}
          aria-expanded={showTranscript}
          className="w-full min-h-[48px] px-5 py-3.5 flex items-center justify-between text-sm font-semibold text-zinc-800 hover:bg-zinc-50 rounded-2xl transition-colors cursor-pointer"
        >
          <span>방금 나눈 영어 대화 다시 보기 ({messages.length}개 말풍선)</span>
          {showTranscript ? (
            <ChevronUp className="w-4 h-4 text-zinc-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-zinc-500" aria-hidden="true" />
          )}
        </button>
        {showTranscript && (
          <div className="px-5 pb-5 pt-2 border-t border-zinc-100 space-y-2.5 text-sm">
            {messages.map((msg) => (
              <div key={msg.id} className="flex items-start gap-2.5">
                <span
                  className={`font-semibold shrink-0 w-20 ${
                    msg.role === 'student' ? 'text-emerald-800' : 'text-zinc-500'
                  }`}
                >
                  {msg.role === 'student' ? '나' : `점원 ${BARISTA_NAME}`}
                </span>
                <p className="text-zinc-800 leading-relaxed">{msg.text}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Retry CTA */}
      <div className="flex justify-center pt-2 pb-6">
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[48px] px-7 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>다시 도전하기</span>
        </button>
      </div>
    </main>
  );
}
