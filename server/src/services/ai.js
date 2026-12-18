// AI helper features using the Claude API (@anthropic-ai/sdk).
// Turned on when ANTHROPIC_API_KEY is set in server/.env (or AI_ENABLED=true when the machine is
// signed in with `ant auth login`). Without it the AI buttons are hidden and these routes return 503.
import fs from 'node:fs/promises';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import ApiError from '../utils/ApiError.js';
import { UPLOAD_DIR } from '../middleware/upload.js';

export const AI_MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';

export function aiEnabled() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.AI_ENABLED === 'true');
}

let client;
function getClient() {
  // Reads ANTHROPIC_API_KEY (and ANTHROPIC_BASE_URL, if set) from the environment
  client ??= new Anthropic({ timeout: 5 * 60 * 1000, maxRetries: 2 });
  return client;
}

function toApiError(err) {
  if (err instanceof Anthropic.AuthenticationError) {
    return new ApiError(503, 'AI is not available: the server API key is invalid');
  }
  if (err instanceof Anthropic.RateLimitError) {
    return new ApiError(429, 'The AI is busy right now, please try again in a minute');
  }
  if (err instanceof Anthropic.BadRequestError) {
    console.error('AI request rejected:', err.message);
    return new ApiError(400, 'The AI could not process this request');
  }
  if (err instanceof Anthropic.APIError) {
    console.error('AI request failed:', err.status, err.message);
    return new ApiError(502, 'The AI service is not responding, please try again later');
  }
  return err;
}

// One request to Claude. Returns the text of the reply.
async function ask({ system, content, effort = 'medium', format, maxTokens = 16000 }) {
  if (!aiEnabled()) throw new ApiError(503, 'AI features are not set up on this server');

  let message;
  try {
    message = await getClient().beta.messages.create({
      model: AI_MODEL,
      max_tokens: maxTokens,
      // If the model declines for policy reasons, the API retries on a recommended fallback model
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
      messages: [{ role: 'user', content }],
      output_config: format ? { effort, format } : { effort },
    });
  } catch (err) {
    throw toApiError(err);
  }

  if (message.stop_reason === 'refusal') {
    throw new ApiError(422, 'The AI could not help with this request');
  }
  const text = message.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
    .trim();
  if (!text) throw new ApiError(502, 'The AI returned an empty reply, please try again');
  return { text, truncated: message.stop_reason === 'max_tokens' };
}

const STUDY_SYSTEM = `You are the AI study helper of ITStudyHub, a study platform for Indian IT students (BCA, MCA, B.Tech, B.Sc IT).
Write clear, correct explanations a college student can follow. Use GitHub-flavoured Markdown: short paragraphs, lists and headings where they help, and fenced code blocks with a language name for any code. Keep a friendly teacher's tone. If the question is ambiguous, state the most likely reading and answer that. If something is not clear from the input, say so instead of guessing.`;

// (a) Answer a student's doubt
export async function answerDoubt({ title, body, subject, tags }) {
  const context = [subject && `Subject: ${subject}`, tags?.length && `Tags: ${tags.join(', ')}`]
    .filter(Boolean)
    .join('\n');
  const { text } = await ask({
    system: STUDY_SYSTEM,
    content: `A student posted this doubt on the discussion forum. Answer it directly, explain the reasoning, and add a small example when it helps. Aim for an answer that fits on one screen unless the question needs more.

${context}
<doubt_title>${title}</doubt_title>
<doubt_body>
${body}
</doubt_body>`,
  });
  return text;
}

const SUMMARY_TYPES = {
  '.pdf': 'pdf',
  '.txt': 'text',
  '.png': 'image',
  '.jpg': 'image',
  '.jpeg': 'image',
};

export function canSummarize(resource) {
  if (resource.hasContent) return true;
  const ext = path.extname(resource.file?.filename || '').toLowerCase();
  return Boolean(SUMMARY_TYPES[ext]);
}

// (b) Summarize an uploaded file (PDF, text or image of notes)
export async function summarizeResource(resource) {
  const filename = resource.file?.filename;
  const ext = path.extname(filename || '').toLowerCase();
  const kind = filename ? SUMMARY_TYPES[ext] : resource.content ? 'notes' : undefined;
  if (!kind) throw new ApiError(400, 'AI summary works for PDF, TXT and image files and written notes only');

  const data =
    kind === 'notes'
      ? null
      : await fs.readFile(path.join(UPLOAD_DIR, filename)).catch(() => {
          throw new ApiError(404, 'The file of this resource is missing on the server');
        });

  let source;
  if (kind === 'notes') {
    source = { type: 'document', source: { type: 'text', media_type: 'text/plain', data: resource.content } };
  } else if (kind === 'pdf') {
    source = { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: data.toString('base64') } };
  } else if (kind === 'text') {
    source = { type: 'document', source: { type: 'text', media_type: 'text/plain', data: data.toString('utf8') } };
  } else {
    const mediaType = ext === '.png' ? 'image/png' : 'image/jpeg';
    source = { type: 'image', source: { type: 'base64', media_type: mediaType, data: data.toString('base64') } };
  }

  const { text, truncated } = await ask({
    system: STUDY_SYSTEM,
    content: [
      source,
      {
        type: 'text',
        text: `This is the study material "${resource.title}"${resource.type === 'paper' ? ' (a question paper)' : ''}.
${
  resource.type === 'paper'
    ? 'List the main topics the paper covers, which topics carry the most marks, and the kinds of questions asked, so a student knows what to prepare.'
    : 'Summarize it for revision: start with a two-line overview, then the key concepts as bullet points, important definitions or formulas, and finish with 3 to 5 likely exam questions.'
}
Keep it under 500 words.`,
      },
    ],
  });
  return truncated ? `${text}\n\n_(Summary was cut short.)_` : text;
}

// (c) Generate quiz questions. Uses structured output so the reply is always JSON in this shape.
const QUIZ_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    description: { type: 'string' },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correctAnswer: { type: 'integer', description: 'Index of the correct option, 0 = first' },
          explanation: { type: 'string' },
        },
        required: ['question', 'options', 'correctAnswer', 'explanation'],
        additionalProperties: false,
      },
    },
  },
  required: ['title', 'description', 'questions'],
  additionalProperties: false,
};

export async function generateQuiz({ topic, subject, count, difficulty }) {
  const { text, truncated } = await ask({
    system: `You write multiple-choice questions for Indian university IT exams (BCA, MCA, B.Tech). Questions must be factually correct, unambiguous, and have exactly one correct option.`,
    content: `Write ${count} ${difficulty} multiple-choice questions on: ${topic}${subject ? ` (subject: ${subject})` : ''}.
Rules:
- exactly 4 options per question, all plausible, no "all of the above"
- correctAnswer is the index (0-3) of the right option; vary its position across questions
- explanation: one or two sentences on why the answer is right
- title: a short quiz title; description: one sentence`,
    format: { type: 'json_schema', schema: QUIZ_SCHEMA },
  });
  if (truncated) throw new ApiError(502, 'The AI reply was cut short, try fewer questions');

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ApiError(502, 'The AI returned an invalid quiz, please try again');
  }

  // The schema cannot express "4 options" or "index in range", so check here
  const questions = (data.questions || [])
    .filter(
      (q) =>
        typeof q.question === 'string' &&
        q.question.trim() &&
        Array.isArray(q.options) &&
        q.options.length >= 2 &&
        q.options.length <= 6 &&
        q.options.every((o) => typeof o === 'string' && o.trim()) &&
        Number.isInteger(q.correctAnswer) &&
        q.correctAnswer >= 0 &&
        q.correctAnswer < q.options.length
    )
    .slice(0, count)
    .map((q) => ({
      question: q.question.trim().slice(0, 1000),
      options: q.options.map((o) => o.trim().slice(0, 300)),
      correctAnswer: q.correctAnswer,
      explanation: String(q.explanation || '').trim().slice(0, 1000),
    }));
  if (!questions.length) throw new ApiError(502, 'The AI did not return usable questions, please try again');

  return {
    title: String(data.title || topic).trim().slice(0, 150),
    description: String(data.description || '').trim().slice(0, 1000),
    questions,
  };
}
