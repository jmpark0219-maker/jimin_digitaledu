import { useState } from 'react';
import { ChatScreen } from './components/ChatScreen';
import { FeedbackScreen } from './components/FeedbackScreen';
import { HeaderBar } from './components/HeaderBar';
import { ScenarioScreen } from './components/ScenarioScreen';
import type {
  AppStep,
  ChatApiResponse,
  ChatMessage,
  FeedbackResult,
  HintLevel,
} from './types/orderFix';
import {
  createInitialMessages,
  formatTimeNow,
  parseAutostartParam,
} from './utils/orderFixLogic';

export default function App() {
  const [step, setStep] = useState<AppStep>(() =>
    parseAutostartParam(window.location.search),
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    createInitialMessages(),
  );
  const [hintLevel, setHintLevel] = useState<HintLevel>(0);
  const [isResolved, setIsResolved] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleStartChat = () => {
    setErrorMessage(null);
    setStep('chat');
  };

  const handleReset = () => {
    setMessages(createInitialMessages());
    setHintLevel(0);
    setIsResolved(false);
    setIsSending(false);
    setIsGeneratingFeedback(false);
    setFeedback(null);
    setErrorMessage(null);
    setStep('scenario');
  };

  const handleAdvanceHint = () => {
    setHintLevel((prev) => (prev < 3 ? ((prev + 1) as HintLevel) : 3));
  };

  const handleCloseHint = () => {
    setHintLevel(0);
  };

  const handleSendMessage = async (text: string) => {
    const studentMessage: ChatMessage = {
      id: `student-${Date.now()}`,
      role: 'student',
      text,
      timestamp: formatTimeNow(),
    };

    const nextMessages = [...messages, studentMessage];
    setMessages(nextMessages);
    setHintLevel(0);
    setErrorMessage(null);
    setIsSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = (await response.json()) as Partial<ChatApiResponse> & {
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error || 'AI 점원의 응답을 불러오지 못했어요. 다시 시도해 주세요.',
        );
      }

      const baristaReply: ChatMessage = {
        id: `barista-${Date.now()}`,
        role: 'barista',
        text: data.reply,
        timestamp: formatTimeNow(),
      };

      setMessages((prev) => [...prev, baristaReply]);
      if (data.isResolved) {
        setIsResolved(true);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : '네트워크 오류가 발생했어요. 다시 시도해 주세요.';
      setErrorMessage(msg);
    } finally {
      setIsSending(false);
    }
  };

  const handleEndConversation = async () => {
    setErrorMessage(null);
    setIsGeneratingFeedback(true);

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
      });

      const data = (await response.json()) as FeedbackResult & {
        error?: string;
      };

      if (!response.ok || !data.criteria) {
        throw new Error(
          data.error || '피드백을 생성하지 못했어요. 다시 시도해 주세요.',
        );
      }

      setFeedback(data);
      setStep('feedback');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : '피드백 생성 중 오류가 발생했어요.';
      setErrorMessage(msg);
    } finally {
      setIsGeneratingFeedback(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-zinc-900 flex flex-col">
      <HeaderBar
        currentStep={step}
        onStartChat={handleStartChat}
        onReset={handleReset}
      />

      <div className="flex-1">
        {step === 'scenario' && (
          <ScenarioScreen onStartChat={handleStartChat} />
        )}

        {step === 'chat' && (
          <ChatScreen
            messages={messages}
            hintLevel={hintLevel}
            isResolved={isResolved}
            isSending={isSending}
            isGeneratingFeedback={isGeneratingFeedback}
            errorMessage={errorMessage}
            onSendMessage={handleSendMessage}
            onAdvanceHint={handleAdvanceHint}
            onCloseHint={handleCloseHint}
            onEndConversation={handleEndConversation}
            onClearError={() => setErrorMessage(null)}
          />
        )}

        {step === 'feedback' && feedback && (
          <FeedbackScreen
            feedback={feedback}
            messages={messages}
            onRetry={handleReset}
          />
        )}
      </div>
    </div>
  );
}
