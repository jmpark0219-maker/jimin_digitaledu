import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canFinishConversation,
  getContextualHint,
  parseAutostartParam,
  sanitizeFeedbackResult,
} from './orderFixLogic.ts';
import type { ChatMessage } from '../types/orderFix.ts';

function msg(role: 'barista' | 'student', text: string, id = '1'): ChatMessage {
  return { id, role, text, timestamp: '10:00' };
}

test('canFinishConversation requires at least one non-empty student message', () => {
  assert.equal(canFinishConversation([msg('barista', 'Hi there!')]), false);
  assert.equal(
    canFinishConversation([msg('barista', 'Hi!'), msg('student', '   ')]),
    false,
  );
  assert.equal(
    canFinishConversation([
      msg('barista', 'Hi!'),
      msg('student', 'I ordered an iced latte.'),
    ]),
    true,
  );
});

test('parseAutostartParam jumps to chat only when autostart=1', () => {
  assert.equal(parseAutostartParam(''), 'scenario');
  assert.equal(parseAutostartParam('?autostart=0'), 'scenario');
  assert.equal(parseAutostartParam('?autostart=1'), 'chat');
});

test('getContextualHint shows mistake explanation hint initially and switches for size/receipt/closing', () => {
  const initialHint = getContextualHint(
    [msg('barista', 'Hi there! Is everything okay with your order?')],
    false,
  );
  assert.equal(initialHint.topicId, 'explain_mistake');
  assert.equal(initialHint.step1Korean, '주문한 음료와 받은 음료를 비교해 보세요.');
  assert.equal(initialHint.step2Expression, 'I ordered …, but I got …');
  assert.match(initialHint.step3Example, /iced latte/i);

  const sizeHint = getContextualHint(
    [
      msg('barista', 'Hi there!'),
      msg('student', 'I ordered an iced latte, not an Americano.'),
      msg('barista', 'Oh, sorry about that! What size did you order?'),
    ],
    false,
  );
  assert.equal(sizeHint.topicId, 'answer_size');
  assert.match(sizeHint.step3Example, /medium/i);

  const receiptHint = getContextualHint(
    [
      msg('barista', 'Hi there!'),
      msg('student', 'I got the wrong drink.'),
      msg('barista', 'No problem. Do you have your receipt?'),
    ],
    false,
  );
  assert.equal(receiptHint.topicId, 'answer_receipt');
  assert.match(receiptHint.step3Example, /receipt/i);

  const closingHint = getContextualHint(
    [
      msg('barista', 'I will make your medium iced latte right away!'),
      msg('student', 'Okay!'),
    ],
    true,
  );
  assert.equal(closingHint.topicId, 'polite_closing');
});

test('sanitizeFeedbackResult keeps grounded quotes and strips hallucinated quotes', () => {
  const studentMessages = [
    'I order iced latte, but this is americano.',
    'Change please.',
  ];

  const sanitized = sanitizeFeedbackResult(
    {
      overallSummaryKo: '용기 있게 잘 말했어요!',
      criteria: [
        {
          id: 'difference',
          titleKo: 'wrong title ignored',
          status: 'met',
          commentKo: '라테와 아메리카노의 차이를 설명했어요.',
          evidenceQuote: 'I order iced latte, but this is americano.',
        },
        {
          id: 'polite_request',
          titleKo: 'polite',
          status: 'partial',
          commentKo: '교환을 요청했지만 조금 더 정중한 표현을 쓰면 좋아요.',
          evidenceQuote: 'Could you possibly exchange this beverage?', // hallucinated
        },
        {
          id: 'follow_up',
          titleKo: 'follow up',
          status: 'not_met',
          commentKo: '점원의 추가 질문 전에 대화가 종료되었어요.',
        },
      ],
      strengthsKo: ['주문한 음료와 받은 음료의 차이를 정확히 짚었어요.'],
      improvements: [
        {
          original: 'I order iced latte, but this is americano.',
          improved: 'I ordered an iced latte, but I got a hot Americano.',
          reasonKo: '과거 시제 ordered와 got을 쓰면 훨씬 자연스러워요.',
        },
        {
          original: 'I never said this sentence at all.',
          improved: 'Fake improved sentence.',
          reasonKo: 'Should be filtered out.',
        },
        {
          original: 'Change please.',
          improved: 'Could you change it, please?',
          reasonKo: 'Could you ~, please?를 쓰면 정중하게 들려요.',
        },
      ],
    },
    studentMessages,
  );

  assert.equal(sanitized.criteria.length, 3);
  assert.equal(sanitized.criteria[0].titleKo, '주문과 다른 점을 설명했는가?');
  assert.equal(
    sanitized.criteria[0].evidenceQuote,
    'I order iced latte, but this is americano.',
  );
  assert.equal(sanitized.criteria[1].evidenceQuote, undefined);
  assert.equal(sanitized.improvements.length, 2);
  assert.equal(
    sanitized.improvements[0].original,
    'I order iced latte, but this is americano.',
  );
  assert.equal(sanitized.improvements[1].original, 'Change please.');
});
