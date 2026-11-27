export type AppStep = 'scenario' | 'chat' | 'feedback';

export type HintLevel = 0 | 1 | 2 | 3;

export type ChatRole = 'barista' | 'student';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  timestamp: string;
}

export interface DrinkOrder {
  labelKo: string;
  nameEn: string;
  nameKo: string;
  sizeEn: string;
  sizeKo: string;
  tempEn: string;
  tempKo: string;
  imageUrl: string;
  imageAlt: string;
  kind: 'ordered' | 'received';
}

export interface HintContent {
  topicId: 'explain_mistake' | 'answer_size' | 'answer_receipt' | 'polite_closing';
  topicTitleKo: string;
  step1Korean: string;
  step2Expression: string;
  step3Example: string;
}

export type CriterionStatus = 'met' | 'partial' | 'not_met';

export interface FeedbackCriterion {
  id: 'difference' | 'polite_request' | 'follow_up';
  titleKo: string;
  status: CriterionStatus;
  commentKo: string;
  evidenceQuote?: string;
}

export interface FeedbackImprovement {
  original: string;
  improved: string;
  reasonKo: string;
}

export interface FeedbackResult {
  overallSummaryKo: string;
  criteria: FeedbackCriterion[];
  strengthsKo: string[];
  improvements: FeedbackImprovement[];
}

export interface ChatApiResponse {
  reply: string;
  isResolved: boolean;
}
