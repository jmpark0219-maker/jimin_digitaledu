import type {
  AppStep,
  ChatMessage,
  CriterionStatus,
  DrinkOrder,
  FeedbackCriterion,
  FeedbackImprovement,
  FeedbackResult,
  HintContent,
} from '../types/orderFix.ts';

export const BARISTA_NAME = 'Mia';
export const BARISTA_AVATAR_URL = '/src/assets/images/cafe_barista_avatar_1795746526576.jpg';

export const ORDERED_DRINK: DrinkOrder = {
  labelKo: '내가 주문한 음료',
  nameEn: 'Medium Iced Latte',
  nameKo: '미디엄 아이스 라테',
  sizeEn: 'Medium',
  sizeKo: '미디엄',
  tempEn: 'Iced',
  tempKo: '아이스',
  imageUrl: '/src/assets/images/cafe_iced_latte_1795746525422.jpg',
  imageAlt: '얼음이 담긴 투명한 컵의 미디엄 아이스 라테',
  kind: 'ordered',
};

export const RECEIVED_DRINK: DrinkOrder = {
  labelKo: '실제로 받은 음료',
  nameEn: 'Small Hot Americano',
  nameKo: '스몰 핫 아메리카노',
  sizeEn: 'Small',
  sizeKo: '스몰',
  tempEn: 'Hot',
  tempKo: '핫',
  imageUrl: '/src/assets/images/cafe_hot_americano_1795746526148.jpg',
  imageAlt: '김이 모락모락 나는 작은 종이컵의 스몰 핫 아메리카노',
  kind: 'received',
};

export const LEARNING_GOALS: string[] = [
  '내가 주문한 음료와 실제로 받은 음료의 차이를 영어로 설명하기',
  '정중한 표현을 사용해 음료 교환을 요청하기',
  '사이즈, 영수증 등 점원의 추가 질문에 알맞게 답하기',
];

export const INITIAL_BARISTA_MESSAGE =
  'Hi there! Here is your drink. Is everything okay with your order?';

export function createInitialMessages(): ChatMessage[] {
  return [
    {
      id: 'barista-init-1',
      role: 'barista',
      text: INITIAL_BARISTA_MESSAGE,
      timestamp: formatTimeNow(),
    },
  ];
}

export function formatTimeNow(): string {
  const now = new Date();
  return now.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function canFinishConversation(messages: ChatMessage[]): boolean {
  return messages.some(
    (msg) => msg.role === 'student' && msg.text.trim().length > 0,
  );
}

export function parseAutostartParam(search: string): AppStep {
  const params = new URLSearchParams(search);
  return params.get('autostart') === '1' ? 'chat' : 'scenario';
}

export function getContextualHint(
  messages: ChatMessage[],
  isResolved: boolean,
): HintContent {
  if (isResolved) {
    return {
      topicId: 'polite_closing',
      topicTitleKo: '감사 인사하고 마무리하기',
      step1Korean: '새 음료를 만들어 주는 점원에게 고마움을 표현해 보세요.',
      step2Expression: 'Thank you so much for … / Have a …',
      step3Example: 'Thank you so much! Have a nice day.',
    };
  }

  const studentTurns = messages.filter(
    (m) => m.role === 'student' && m.text.trim().length > 0,
  );
  const lastBarista = [...messages]
    .reverse()
    .find((m) => m.role === 'barista');
  const lastBaristaLower = (lastBarista?.text ?? '').toLowerCase();

  if (studentTurns.length > 0) {
    if (
      lastBaristaLower.includes('receipt') ||
      lastBaristaLower.includes('order number')
    ) {
      return {
        topicId: 'answer_receipt',
        topicTitleKo: '영수증 질문에 답하기',
        step1Korean: '영수증이 있다고 말하고, 주문한 음료 정보를 알려 주세요.',
        step2Expression: 'Yes, here is my … / It says …',
        step3Example: 'Yes, here is my receipt. It says a medium iced latte.',
      };
    }

    if (
      lastBaristaLower.includes('size') ||
      lastBaristaLower.includes('medium') ||
      lastBaristaLower.includes('small') ||
      lastBaristaLower.includes('large')
    ) {
      return {
        topicId: 'answer_size',
        topicTitleKo: '사이즈 질문에 답하기',
        step1Korean: '내가 주문한 사이즈가 미디엄(Medium)이라고 말해 보세요.',
        step2Expression: 'I ordered a … size.',
        step3Example: 'I ordered a medium size, please.',
      };
    }
  }

  return {
    topicId: 'explain_mistake',
    topicTitleKo: '주문과 다른 점 설명하고 교환 요청하기',
    step1Korean: '주문한 음료와 받은 음료를 비교해 보세요.',
    step2Expression: 'I ordered …, but I got …',
    step3Example:
      'I ordered an iced latte, but I got a hot Americano. Could you change it, please?',
  };
}

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/\s+/g, ' ').trim();
}

export function isGroundedInStudentMessages(
  quote: string,
  studentMessages: string[],
): boolean {
  const cleanQuote = normalizeText(quote).replace(/^["'“”]+|["'“”]+$/g, '');
  if (cleanQuote.length < 2) return false;
  return studentMessages.some((msg) => {
    const cleanMsg = normalizeText(msg);
    return (
      cleanMsg === cleanQuote ||
      cleanMsg.includes(cleanQuote) ||
      cleanQuote.includes(cleanMsg)
    );
  });
}

const DEFAULT_CRITERIA_META: Array<{
  id: FeedbackCriterion['id'];
  titleKo: string;
}> = [
  { id: 'difference', titleKo: '주문과 다른 점을 설명했는가?' },
  { id: 'polite_request', titleKo: '정중하게 교환을 요청했는가?' },
  { id: 'follow_up', titleKo: '점원의 질문에 적절하게 답했는가?' },
];

function isValidStatus(status: unknown): status is CriterionStatus {
  return status === 'met' || status === 'partial' || status === 'not_met';
}

export function sanitizeFeedbackResult(
  raw: Partial<FeedbackResult> | null | undefined,
  studentMessages: string[],
): FeedbackResult {
  const cleanStudentMessages = studentMessages
    .map((m) => m.trim())
    .filter((m) => m.length > 0);

  const rawCriteria = Array.isArray(raw?.criteria) ? raw.criteria : [];
  const criteria: FeedbackCriterion[] = DEFAULT_CRITERIA_META.map((meta) => {
    const matched = rawCriteria.find((c) => c?.id === meta.id);
    const status: CriterionStatus = isValidStatus(matched?.status)
      ? matched.status
      : 'not_met';
    const commentKo =
      typeof matched?.commentKo === 'string' && matched.commentKo.trim().length > 0
        ? matched.commentKo.trim()
        : '대화 내용을 바탕으로 확인한 결과예요.';
    const evidenceQuote =
      typeof matched?.evidenceQuote === 'string' &&
      isGroundedInStudentMessages(matched.evidenceQuote, cleanStudentMessages)
        ? matched.evidenceQuote.trim()
        : undefined;

    return {
      id: meta.id,
      titleKo: meta.titleKo,
      status,
      commentKo,
      ...(evidenceQuote ? { evidenceQuote } : {}),
    };
  });

  const strengthsKo = Array.isArray(raw?.strengthsKo)
    ? raw.strengthsKo
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .slice(0, 3)
    : [];

  if (strengthsKo.length === 0 && cleanStudentMessages.length > 0) {
    strengthsKo.push(
      `"${cleanStudentMessages[0]}"라고 말하며 영어로 대화를 시작한 점이 좋아요.`,
    );
  }

  const rawImprovements = Array.isArray(raw?.improvements)
    ? raw.improvements
    : [];
  const improvements: FeedbackImprovement[] = [];

  for (const item of rawImprovements) {
    if (
      item &&
      typeof item.original === 'string' &&
      typeof item.improved === 'string' &&
      typeof item.reasonKo === 'string' &&
      item.original.trim().length > 0 &&
      item.improved.trim().length > 0 &&
      isGroundedInStudentMessages(item.original, cleanStudentMessages)
    ) {
      improvements.push({
        original: item.original.trim(),
        improved: item.improved.trim(),
        reasonKo: item.reasonKo.trim() || '더 자연스럽고 정중한 카페 영어 표현이에요.',
      });
    }
    if (improvements.length >= 2) break;
  }

  const overallSummaryKo =
    typeof raw?.overallSummaryKo === 'string' &&
    raw.overallSummaryKo.trim().length > 0
      ? raw.overallSummaryKo.trim()
      : '카페 점원과 영어로 대화하며 주문 문제를 해결하려 노력했어요!';

  return {
    overallSummaryKo,
    criteria,
    strengthsKo,
    improvements,
  };
}
