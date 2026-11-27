import 'dotenv/config';
import express from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { sanitizeFeedbackResult } from './src/utils/orderFixLogic.ts';
import type { ChatMessage, FeedbackResult } from './src/types/orderFix.ts';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getErrorStatusAndMessage(
  err: unknown,
  context: 'chat' | 'feedback',
): {
  status: number;
  message: string;
} {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('MISSING_API_KEY') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 500,
      message:
        'Gemini API 키가 설정되지 않았거나 유효하지 않아요. Settings > Secrets 패널에서 GEMINI_API_KEY를 확인해 주세요.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message:
        'Gemini API 권한 오류가 발생했어요. Settings > Secrets 패널의 API 키 설정을 확인해 주세요.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        '요청 한도를 잠시 초과했어요. 잠시 후 다시 시도해 주세요.',
    };
  }
  return {
    status: 502,
    message:
      context === 'feedback'
        ? '피드백을 만드는 중 연결이 원활하지 않았어요. 다시 눌러 시도해 주세요.'
        : 'AI 점원과의 연결이 원활하지 않아요. 잠시 후 다시 시도해 주세요.',
  };
}

function isNonRetryableError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err);
  return (
    raw.includes('MISSING_API_KEY') ||
    raw.includes('API_KEY_INVALID') ||
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('403') ||
    raw.includes('400')
  );
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt === maxRetries || isNonRetryableError(err)) {
        throw err;
      }
      const delayMs = 400 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function parseJsonResponse<T>(rawText: string | undefined): T {
  const cleaned = (rawText ?? '{}')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned || '{}') as T;
}

const BARISTA_SYSTEM_INSTRUCTION = `You are Mia, a friendly cafe barista at an overseas cafe ("Sunny Roast Cafe").
A Korean middle school student is practicing how to fix a drink order mistake in English.

SCENARIO FACTS:
- What the student actually ordered: Medium Iced Latte (미디엄 아이스 라테).
- What the student accidentally received: Small Hot Americano (스몰 핫 아메리카노).
- Your receipt/POS system can verify their order if you ask for their receipt or size.

STRICT ROLEPLAY RULES (MUST FOLLOW ALL):
1. Speak ONLY in simple, natural English suitable for middle schoolers (CEFR A2-B1).
2. Say ONLY 1 to 2 short sentences per turn.
3. React naturally to what the student just said, and ask AT MOST ONE question per turn.
4. Ask helpful, realistic follow-up questions if not yet clear or confirmed, such as:
   - "What size did you order?" (if they haven't mentioned Medium yet)
   - "Do you have your receipt?" (to check the order)
   - "Would you like me to make a medium iced latte for you?"
5. If the student makes small grammar or spelling mistakes (e.g., "I order iced latte" or "change please") but the meaning is understandable, DO NOT correct their grammar—just respond naturally and move the conversation forward.
6. If the student's message is very unclear or off-topic, gently ask them to confirm in simple English (e.g., "Sorry, could you say that again? Did you want an iced latte?").
7. NEVER explain grammar rules, NEVER include Korean, and NEVER break character.
8. Once you understand what went wrong (they wanted a medium iced latte instead of a small hot Americano) AND you've checked at least one detail (like size or receipt) and agreed to replace/remake their drink, warmly wrap up the resolution (e.g., "Got it! I'll make a fresh medium iced latte for you right away. Please wait a moment!") and set isResolved to true. Otherwise set isResolved to false.`;

const FEEDBACK_SYSTEM_INSTRUCTION = `You are a warm, encouraging English teacher giving feedback in Korean to a Korean middle school student after a cafe roleplay activity ("Order Fix!").

SCENARIO CONTEXT:
- The student was a customer who ordered a Medium Iced Latte, but received a Small Hot Americano.
- Learning goals:
  1) Explain the difference between what they ordered and what they received.
  2) Politely ask to change/replace the drink.
  3) Appropriately answer the barista's follow-up questions (e.g., size, receipt).

CRITICAL GROUNDING RULES (NEVER VIOLATE):
1. Evaluate ONLY based on the actual messages the student wrote in the transcript.
2. NEVER mention, praise, or criticize anything the student did NOT actually say or do!
   - Example: If the student never mentioned "medium" or never answered a receipt question because none was asked or they ended early, state that honestly and factually (e.g., status "not_met" or "partial" explaining what wasn't covered yet).
3. Every "evidenceQuote" and every "original" sentence in "improvements" MUST be copied verbatim from the student's actual messages in the transcript. Do NOT invent or alter the student's original words.
4. Provide 2 improvement pairs ("내 표현 → 더 자연스러운 표현") in "improvements" whenever there are 2 or more student sentences/clauses to improve (or 1 if the student only wrote 1 short sentence):
   - Pick real sentences or clauses written verbatim by the student that can be improved (grammar, politeness, or natural cafe phrasing).
   - Keep each "original" verbatim from the student's actual text.
5. Write all explanations ("overallSummaryKo", "commentKo", "strengthsKo", "reasonKo") in clear, friendly Korean suitable for middle school students. Write "improved" in natural English.`;

const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chat', async (req, res) => {
    try {
      const body = req.body as { messages?: ChatMessage[] };
      const messages = Array.isArray(body?.messages) ? body.messages : [];

      if (messages.length === 0) {
        res.status(400).json({ error: '대화 내역이 비어 있어요.' });
        return;
      }

      const validMessages = messages.filter(
        (m) =>
          m &&
          (m.role === 'barista' || m.role === 'student') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0,
      );

      if (validMessages.length === 0) {
        res.status(400).json({ error: '유효한 대화 내용이 없어요.' });
        return;
      }

      const transcript = validMessages
        .map((m) => `${m.role === 'barista' ? 'Barista (Mia)' : 'Student'}: ${m.text.trim()}`)
        .join('\n');

      const ai = getAiClient();
      const parsed = await withRetry(async () => {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Here is the cafe roleplay conversation so far:\n${transcript}\n\nRespond as Barista (Mia) to the Student's latest message.`,
          config: {
            systemInstruction: BARISTA_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: {
                  type: Type.STRING,
                  description:
                    'Mia the barista reply in 1-2 short, easy English sentences with at most one question.',
                },
                isResolved: {
                  type: Type.BOOLEAN,
                  description:
                    'True only if the order mistake is confirmed and Mia has clearly offered/agreed to remake the medium iced latte to wrap up the exchange.',
                },
              },
              required: ['reply', 'isResolved'],
            },
          },
        });

        return parseJsonResponse<{
          reply?: string;
          isResolved?: boolean;
        }>(response.text);
      });

      const replyText =
        typeof parsed.reply === 'string' && parsed.reply.trim().length > 0
          ? parsed.reply.trim()
          : 'Sorry, could you tell me what happened with your drink?';

      res.json({
        reply: replyText,
        isResolved: Boolean(parsed.isResolved),
      });
    } catch (err) {
      console.error('Error in /api/chat:', err);
      const { status, message } = getErrorStatusAndMessage(err, 'chat');
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/feedback', async (req, res) => {
    try {
      const body = req.body as { messages?: ChatMessage[] };
      const messages = Array.isArray(body?.messages) ? body.messages : [];

      const validMessages = messages.filter(
        (m) =>
          m &&
          (m.role === 'barista' || m.role === 'student') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0,
      );

      const studentMessages = validMessages
        .filter((m) => m.role === 'student')
        .map((m) => m.text.trim());

      if (studentMessages.length === 0) {
        res.status(400).json({
          error: '피드백을 받으려면 영어로 한 문장 이상 먼저 말해 보세요.',
        });
        return;
      }

      const transcript = validMessages
        .map((m) => `${m.role === 'barista' ? 'Barista (Mia)' : 'Student'}: ${m.text.trim()}`)
        .join('\n');

      const numberedStudentLines = studentMessages
        .map((text, idx) => `${idx + 1}. "${text}"`)
        .join('\n');

      const ai = getAiClient();
      const parsed = await withRetry(async () => {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Full conversation transcript:\n${transcript}\n\nExact list of Student's actual messages (use ONLY these for quotes and improvements):\n${numberedStudentLines}\n\nEvaluate the student's performance in Korean.`,
          config: {
            systemInstruction: FEEDBACK_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overallSummaryKo: {
                  type: Type.STRING,
                  description:
                    'A warm 1-2 sentence Korean overall comment grounded strictly in what the student said.',
                },
                criteria: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: {
                        type: Type.STRING,
                        description:
                          'Must be one of: "difference", "polite_request", "follow_up"',
                      },
                      titleKo: {
                        type: Type.STRING,
                        description: 'Korean criterion label',
                      },
                      status: {
                        type: Type.STRING,
                        description: 'Must be one of: "met", "partial", "not_met"',
                      },
                      commentKo: {
                        type: Type.STRING,
                        description:
                          'Korean evaluation grounded strictly in the transcript.',
                      },
                      evidenceQuote: {
                        type: Type.STRING,
                        description:
                          'Optional exact verbatim English quote from the student messages supporting this evaluation.',
                      },
                    },
                    required: ['id', 'titleKo', 'status', 'commentKo'],
                  },
                },
                strengthsKo: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    '1 to 3 Korean bullet points praising what the student actually did well, quoting their real English phrases.',
                },
                improvements: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      original: {
                        type: Type.STRING,
                        description:
                          'Exact verbatim sentence from the Student actual messages list.',
                      },
                      improved: {
                        type: Type.STRING,
                        description: 'More natural or polite English version.',
                      },
                      reasonKo: {
                        type: Type.STRING,
                        description:
                          'Short, friendly Korean explanation for middle school students.',
                      },
                    },
                    required: ['original', 'improved', 'reasonKo'],
                  },
                },
              },
              required: [
                'overallSummaryKo',
                'criteria',
                'strengthsKo',
                'improvements',
              ],
            },
          },
        });

        return parseJsonResponse<Partial<FeedbackResult>>(response.text);
      });

      const sanitized = sanitizeFeedbackResult(parsed, studentMessages);
      res.json(sanitized);
    } catch (err) {
      console.error('Error in /api/feedback:', err);
      const { status, message } = getErrorStatusAndMessage(err, 'feedback');
      res.status(status).json({ error: message });
    }
  });


export default app;
