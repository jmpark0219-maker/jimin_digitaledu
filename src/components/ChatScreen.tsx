import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Flag,
  Lightbulb,
  Loader2,
  Send,
  User,
} from 'lucide-react';
import {
  BARISTA_AVATAR_URL,
  BARISTA_NAME,
  ORDERED_DRINK,
  RECEIVED_DRINK,
  canFinishConversation,
  getContextualHint,
} from '../utils/orderFixLogic';
import type { ChatMessage, HintLevel } from '../types/orderFix';
import { HintPanel } from './HintPanel';
import { OrderCard } from './OrderCard';

interface ChatScreenProps {
  messages: ChatMessage[];
  hintLevel: HintLevel;
  isResolved: boolean;
  isSending: boolean;
  isGeneratingFeedback: boolean;
  errorMessage: string | null;
  onSendMessage: (text: string) => void;
  onAdvanceHint: () => void;
  onCloseHint: () => void;
  onEndConversation: () => void;
  onClearError: () => void;
}

export function ChatScreen({
  messages,
  hintLevel,
  isResolved,
  isSending,
  isGeneratingFeedback,
  errorMessage,
  onSendMessage,
  onAdvanceHint,
  onCloseHint,
  onEndConversation,
  onClearError,
}: ChatScreenProps) {
  const [inputText, setInputText] = useState('');
  const [avatarError, setAvatarError] = useState(false);
  const [showMobileOrders, setShowMobileOrders] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const hint = getContextualHint(messages, isResolved);
  const canEnd = canFinishConversation(messages);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isSending || isGeneratingFeedback) return;
    setInputText('');
    onSendMessage(trimmed);
  };

  const handleUseExample = (example: string) => {
    setInputText(example);
    inputRef.current?.focus();
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
      <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-5 items-start">
        {/* Desktop Sidebar: Barista + Order Cards + Hint */}
        <aside className="hidden lg:flex flex-col gap-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-full overflow-hidden bg-emerald-50 border border-zinc-200 shrink-0 flex items-center justify-center">
              {!avatarError ? (
                <img
                  src={BARISTA_AVATAR_URL}
                  alt="카페 점원 Mia"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-6 h-6 text-emerald-700" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-emerald-800">AI 카페 점원</p>
              <h2 className="font-display text-lg font-bold text-zinc-900">
                {BARISTA_NAME}
              </h2>
              <p className="text-xs text-zinc-500">
                영어로 1~2문장씩 답해요
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-zinc-500 px-1">
              주문 비교 메모
            </h3>
            <OrderCard order={ORDERED_DRINK} compact />
            <OrderCard order={RECEIVED_DRINK} compact />
          </div>

          <HintPanel
            hint={hint}
            hintLevel={hintLevel}
            onAdvanceHint={onAdvanceHint}
            onCloseHint={onCloseHint}
            onUseExample={handleUseExample}
          />
        </aside>

        {/* Main Chat Area */}
        <section
          aria-label="점원과의 영어 대화창"
          className="rounded-2xl border border-zinc-200 bg-white flex flex-col min-h-[calc(100dvh-7.5rem)] lg:min-h-[620px] lg:max-h-[calc(100dvh-7.5rem)]"
        >
          {/* Mobile Compact Order Bar */}
          <div className="lg:hidden border-b border-zinc-200 bg-[#F3F4F0]/80 px-4 py-2.5 rounded-t-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs text-zinc-700 truncate">
                <span className="font-semibold text-emerald-800">주문:</span>{' '}
                Medium Iced Latte
                <span aria-hidden="true" className="mx-1.5 text-zinc-400">
                  /
                </span>
                <span className="font-semibold text-amber-800">받음:</span>{' '}
                Small Hot Americano
              </div>
              <button
                type="button"
                onClick={() => setShowMobileOrders((prev) => !prev)}
                aria-expanded={showMobileOrders}
                className="min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-semibold text-zinc-700 hover:bg-zinc-200/60 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>카드</span>
                {showMobileOrders ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
            {showMobileOrders && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3 pb-1">
                <OrderCard order={ORDERED_DRINK} compact />
                <OrderCard order={RECEIVED_DRINK} compact />
              </div>
            )}
          </div>

          {/* Chat Header */}
          <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="lg:hidden w-9 h-9 rounded-full overflow-hidden border border-zinc-200 shrink-0 bg-emerald-50 flex items-center justify-center">
                {!avatarError ? (
                  <img
                    src={BARISTA_AVATAR_URL}
                    alt="카페 점원 Mia"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold text-zinc-900 truncate">
                  Sunny Roast Cafe · 점원 {BARISTA_NAME}
                </h1>
                <p className="text-xs text-zinc-500">
                  영어로 주문 실수를 설명하고 교환을 요청해 보세요
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onEndConversation}
              disabled={!canEnd || isSending || isGeneratingFeedback}
              title={
                canEnd
                  ? '대화를 마치고 피드백 보기'
                  : '먼저 영어로 한 문장 이상 말해 보세요'
              }
              className="min-h-[40px] px-3.5 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 disabled:opacity-45 disabled:cursor-not-allowed text-zinc-800 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              {isGeneratingFeedback ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Flag className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              )}
              <span>{isGeneratingFeedback ? '피드백 생성 중...' : '대화 종료'}</span>
            </button>
          </div>

          {/* Messages Stream */}
          <div
            className="flex-1 overflow-y-auto px-4 sm:px-5 py-5 space-y-4 bg-[#FAF9F6]/60"
            aria-live="polite"
          >
            {messages.map((message) => {
              const isStudent = message.role === 'student';
              return (
                <div
                  key={message.id}
                  className={`flex flex-col ${
                    isStudent ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1 px-1 text-xs text-zinc-500">
                    <span className="font-semibold">
                      {isStudent ? '나 (손님)' : `점원 ${BARISTA_NAME}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{message.timestamp}</span>
                  </div>
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm sm:text-[15px] leading-relaxed ${
                      isStudent
                        ? 'bg-emerald-700 text-white rounded-br-sm'
                        : 'bg-white border border-zinc-200 text-zinc-900 rounded-bl-sm'
                    }`}
                  >
                    {message.text}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex flex-col items-start">
                <span className="text-xs font-semibold text-zinc-500 mb-1 px-1">
                  점원 {BARISTA_NAME}
                </span>
                <div className="rounded-2xl rounded-bl-sm bg-white border border-zinc-200 px-4 py-3 text-sm text-zinc-500 inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-700" aria-hidden="true" />
                  <span>Mia is replying...</span>
                </div>
              </div>
            )}

            {isResolved && !isSending && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-xs sm:text-sm font-medium text-emerald-900">
                  주문 교환이 잘 해결되었어요! 오른쪽 위의{' '}
                  <strong>대화 종료</strong> 버튼을 눌러 피드백을 확인해 보세요.
                </p>
                <button
                  type="button"
                  onClick={onEndConversation}
                  disabled={isGeneratingFeedback}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  피드백 보러 가기
                </button>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Mobile Hint Drawer */}
          {hintLevel > 0 && (
            <div className="lg:hidden px-4 py-3 border-t border-zinc-200 bg-white">
              <HintPanel
                hint={hint}
                hintLevel={hintLevel}
                onAdvanceHint={onAdvanceHint}
                onCloseHint={onCloseHint}
                onUseExample={handleUseExample}
              />
            </div>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="mx-4 mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm text-red-800"
            >
              <span>{errorMessage}</span>
              <button
                type="button"
                onClick={onClearError}
                className="text-xs font-semibold underline shrink-0 cursor-pointer"
              >
                닫기
              </button>
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 sm:p-4 border-t border-zinc-200 bg-white rounded-b-2xl flex items-center gap-2"
          >
            <button
              type="button"
              onClick={onAdvanceHint}
              aria-label="힌트 보기"
              className="lg:hidden min-h-[44px] px-3 py-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4" aria-hidden="true" />
              <span>힌트</span>
            </button>

            <label htmlFor="student-chat-input" className="sr-only">
              영어 문장 입력
            </label>
            <input
              ref={inputRef}
              id="student-chat-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="영어로 점원에게 말해 보세요..."
              disabled={isSending || isGeneratingFeedback}
              autoComplete="off"
              className="flex-1 min-w-0 min-h-[44px] px-4 py-2.5 rounded-xl border border-zinc-200 bg-[#FAF9F6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 text-sm sm:text-base text-zinc-900 placeholder:text-zinc-400"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isSending || isGeneratingFeedback}
              aria-label="메시지 보내기"
              className="min-h-[44px] px-4 sm:px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">보내기</span>
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
