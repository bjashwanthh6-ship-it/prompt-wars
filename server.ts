import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.');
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

const SYSTEM_RULES = `You are TryPath, a practical, warm career mentor for Indian students who have just finished Class 10 (CBSE, ICSE, or State Boards).
Strict truthfulness & tone rules:
- Use clear, encouraging, everyday English suitable for a 15-16 year old Indian student.
- Ground stream advice in realistic Indian Class 11-12 subject combinations (Science PCM, Science PCB, Commerce with/without Maths or Applied Maths, Humanities/Arts with Economics/Psychology/Political Science/Design, etc.).
- NEVER invent fake college rankings, fake entrance deadlines, fake dates, fake partner institutions, fake user statistics, or fake testimonials.
- Keep beginner "Try" tasks completely doable in 15-25 minutes using pen, paper, or a basic browser with zero paid tools.`;

const tryTaskSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: 'Short action-oriented title for the 15-25 minute beginner task.' },
    durationMinutes: { type: Type.INTEGER, description: 'Estimated duration in minutes, between 15 and 25.' },
    scenario: { type: Type.STRING, description: 'Short Indian real-world scenario setting up the task.' },
    instructions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 concise step-by-step instructions.',
    },
    deliverablePrompt: { type: Type.STRING, description: 'What the student should write or submit in the response box.' },
    reflectionPrompt: { type: Type.STRING, description: 'One reflective question about how the task felt.' },
  },
  required: ['title', 'durationMinutes', 'scenario', 'instructions', 'deliverablePrompt', 'reflectionPrompt'],
};

const careerMatchSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING, description: 'Stable lowercase slug id like ux-researcher or brand-strategist.' },
    title: { type: Type.STRING, description: 'Career title, clear and specific.' },
    tagline: { type: Type.STRING, description: 'One concise line describing what this person actually does day to day.' },
    fitLabel: { type: Type.STRING, description: 'Qualitative fit tier such as Top Match, Strong Match, or Explore Match.' },
    whyItFits: { type: Type.STRING, description: '2 sentences explaining why this matches the student answers or ratings.' },
    whatChangedNote: { type: Type.STRING, description: 'Short note explaining how task ratings shifted or confirmed this match.' },
    recommendedStream: { type: Type.STRING, description: 'Class 11-12 stream fit, e.g. Humanities with Economics or Commerce with Applied Maths.' },
    tryTask: tryTaskSchema,
  },
  required: ['id', 'title', 'tagline', 'fitLabel', 'whyItFits', 'recommendedStream', 'tryTask'],
};

async function generateStructuredJson<T>(contents: string, responseSchema: Record<string, unknown>): Promise<T> {
  const ai = getGeminiClient();
  let lastError: unknown;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction: SYSTEM_RULES,
          responseMimeType: 'application/json',
          responseSchema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const text = (response.text ?? '').trim();
      if (!text) {
        throw new Error('Gemini returned an empty response. Please try again.');
      }
      return JSON.parse(text) as T;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isNonRetryable =
        msg.includes('GEMINI_API_KEY') ||
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('400');
      if (isNonRetryable || attempt === 2) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 700 * Math.pow(2, attempt)));
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Failed to generate Gemini response.');
}

function handleApiError(res: Response, err: unknown): void {
  const message = err instanceof Error ? err.message : 'Unexpected server error while calling Gemini.';
  const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
  res.status(status).json({ error: message });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/discover', async (req: Request, res: Response) => {
    try {
      const { interview } = req.body ?? {};
      if (!interview || typeof interview !== 'object') {
        res.status(400).json({ error: 'Interview answers are required.' });
        return;
      }

      const prompt = `A Class 10 passout student in India just completed their onboarding interview:
- Favorite Class 10 subjects: ${(interview.favoriteSubjects || []).join(', ') || 'Not specified'}
- What gives them energy on weekends: ${interview.weekendEnergy || 'Not specified'}
- Preferred problem-solving style: ${interview.problemStyle || 'Not specified'}
- Preferred work setting: ${interview.workSetting || 'Not specified'}
- Curiosity areas: ${(interview.curiosityTopics || []).join(', ') || 'Not specified'}
- Comfort with numbers & math: ${interview.comfortWithNumbers || 'Not specified'}
- Student's own note: ${interview.extraNote || 'None'}

Generate exactly 3 diverse, realistic career matches with specific reasons grounded in their answers, plus a 15-25 minute hands-on beginner Try task for each career match.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          introMessage: { type: Type.STRING, description: 'Warm 1-2 sentence greeting summarizing their curiosity profile.' },
          matches: {
            type: Type.ARRAY,
            items: careerMatchSchema,
            description: 'Exactly 3 career matches ordered from strongest to exploratory.',
          },
        },
        required: ['introMessage', 'matches'],
      };

      const data = await generateStructuredJson<{ introMessage: string; matches: unknown[] }>(prompt, schema);
      res.json(data);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/rematch', async (req: Request, res: Response) => {
    try {
      const { interview, previousMatches, taskAttempts } = req.body ?? {};
      if (!Array.isArray(previousMatches) || !taskAttempts) {
        res.status(400).json({ error: 'Previous matches and task ratings are required.' });
        return;
      }

      const attemptSummary = Object.values(taskAttempts).map((a: unknown) => {
        const attempt = a as {
          careerTitle: string;
          enjoymentRating: number;
          difficultyRating: number;
          submissionText: string;
          reflectionNote: string;
        };
        return `- Career: ${attempt.careerTitle}
  Enjoyment (1-5): ${attempt.enjoymentRating}
  Difficulty (1-5): ${attempt.difficultyRating}
  Submission excerpt: ${(attempt.submissionText || '').slice(0, 240)}
  Reflection: ${attempt.reflectionNote || 'None'}`;
      }).join('\n');

      const prompt = `Re-evaluate and update this Class 10 student's 3 career matches after they tried hands-on beginner tasks and rated Enjoyment (1=disliked, 5=loved) and Difficulty (1=very easy, 5=very hard).

Original interview profile:
- Favorite subjects: ${(interview?.favoriteSubjects || []).join(', ') || 'Not specified'}
- Weekend energy: ${interview?.weekendEnergy || 'Not specified'}
- Problem style: ${interview?.problemStyle || 'Not specified'}
- Comfort with numbers: ${interview?.comfortWithNumbers || 'Not specified'}

Previous 3 matches:
${previousMatches.map((m: { id: string; title: string; fitLabel: string }) => `- ${m.title} (${m.id}) [${m.fitLabel}]`).join('\n')}

Task submissions and ratings:
${attemptSummary}

Rules for updating matches:
1. Respond directly to the enjoyment and difficulty ratings!
   - Careers rated high on enjoyment (4-5) should rise in priority (e.g. become Top Match) with specific praise referencing what they did.
   - Careers rated low on enjoyment (1-2) or overwhelmingly frustrating (difficulty 5 with low enjoyment) MUST be replaced by a better-aligned adjacent career OR demoted below stronger alternatives, with an explicit explanation in whatChangedNote.
   - Even if ratings confirm the top match, refine the 3rd exploratory match or re-order the list based on the signals so the student clearly sees how trying tasks sharpens their matches.
2. Preserve the exact id for any career that stays in the top 3; generate a clean new lowercase slug id for any newly introduced career.
3. Return exactly 3 matches and a clear shiftSummary explaining what changed and why.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          shiftSummary: {
            type: Type.STRING,
            description: '2 clear sentences explaining how the student enjoyment and difficulty ratings changed or sharpened the 3 matches.',
          },
          matches: {
            type: Type.ARRAY,
            items: careerMatchSchema,
            description: 'Exactly 3 updated career matches.',
          },
        },
        required: ['shiftSummary', 'matches'],
      };

      const data = await generateStructuredJson<{ shiftSummary: string; matches: unknown[] }>(prompt, schema);
      res.json(data);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/path', async (req: Request, res: Response) => {
    try {
      const { interview, matches, taskAttempts } = req.body ?? {};
      if (!Array.isArray(matches) || matches.length === 0) {
        res.status(400).json({ error: 'Career matches are required to build My Path.' });
        return;
      }

      const attemptsInfo = Object.values(taskAttempts || {}).map((a: unknown) => {
        const item = a as { careerTitle: string; enjoymentRating: number; difficultyRating: number };
        return `${item.careerTitle}: enjoyment ${item.enjoymentRating}/5, difficulty ${item.difficultyRating}/5`;
      }).join('; ');

      const prompt = `Build a practical Class 11-12 stream plan, roadmap milestones, and a safe backup path for this Indian student who just finished Class 10.

Current top 3 career matches:
${matches.map((m: { title: string; fitLabel: string; recommendedStream: string }) => `- ${m.title} (${m.fitLabel}, suggested stream: ${m.recommendedStream})`).join('\n')}

Task ratings so far: ${attemptsInfo || 'Not rated yet'}
Comfort with numbers: ${interview?.comfortWithNumbers || 'Moderate'}
Favorite subjects: ${(interview?.favoriteSubjects || []).join(', ') || 'General'}

Do NOT invent college names, cutoff scores, or admission calendar deadlines. Focus on CBSE/ICSE/State Board subject combinations, practical skill-building milestones across Class 11, Class 12, and After Class 12, and a realistic Backup Path.`;

      const streamOptionSchema = {
        type: Type.OBJECT,
        properties: {
          streamName: { type: Type.STRING },
          subjects: { type: Type.ARRAY, items: { type: Type.STRING } },
          whyItWorks: { type: Type.STRING },
          watchOutFor: { type: Type.STRING },
          keepsOpen: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['streamName', 'subjects', 'whyItWorks', 'watchOutFor', 'keepsOpen'],
      };

      const schema = {
        type: Type.OBJECT,
        properties: {
          primaryStream: streamOptionSchema,
          alternativeStreams: {
            type: Type.ARRAY,
            items: streamOptionSchema,
            description: 'Exactly 2 alternative stream combinations.',
          },
          roadmapMilestones: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                phase: { type: Type.STRING, description: 'e.g. Class 11 Foundation, Class 12 Direction, After Class 12' },
                focusTitle: { type: Type.STRING },
                keyActions: { type: Type.ARRAY, items: { type: Type.STRING } },
                skillToBuild: { type: Type.STRING },
              },
              required: ['phase', 'focusTitle', 'keyActions', 'skillToBuild'],
            },
            description: '3 sequential milestones.',
          },
          backupPath: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              streamChoice: { type: Type.STRING },
              whySafe: { type: Type.STRING },
              transitionTip: { type: Type.STRING },
            },
            required: ['title', 'streamChoice', 'whySafe', 'transitionTip'],
          },
        },
        required: ['primaryStream', 'alternativeStreams', 'roadmapMilestones', 'backupPath'],
      };

      const data = await generateStructuredJson(prompt, schema);
      res.json(data);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/week', async (req: Request, res: Response) => {
    try {
      const { matches, myPath } = req.body ?? {};
      if (!Array.isArray(matches) || matches.length === 0) {
        res.status(400).json({ error: 'Career matches are required to generate weekly actions.' });
        return;
      }

      const prompt = `Create a gentle, realistic 3-action plan for THIS WEEK for an Indian student who just finished Class 10.
Top matches: ${matches.map((m: { title: string }) => m.title).join(', ')}
Primary stream direction: ${myPath?.primaryStream?.streamName || 'Exploring streams'}

Each of the 3 actions should take 20-40 minutes, need no paid subscriptions, and help the student explore their top match or stream subjects practically this week.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          weekTheme: { type: Type.STRING, description: 'Short 4-6 word weekly theme.' },
          actions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                estimatedMinutes: { type: Type.INTEGER },
                linkedCareer: { type: Type.STRING },
              },
              required: ['id', 'title', 'description', 'estimatedMinutes', 'linkedCareer'],
            },
            description: 'Exactly 3 weekly actions.',
          },
        },
        required: ['weekTheme', 'actions'],
      };

      const data = await generateStructuredJson<{ weekTheme: string; actions: Array<Record<string, unknown>> }>(prompt, schema);
      const actionsWithStatus = (data.actions || []).slice(0, 3).map((a, idx) => ({
        ...a,
        id: String(a.id || `week-action-${idx + 1}`),
        status: 'pending',
      }));
      res.json({ weekTheme: data.weekTheme, actions: actionsWithStatus });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/revise-week', async (req: Request, res: Response) => {
    try {
      const { currentWeekTheme, actions, missedReason } = req.body ?? {};
      if (!Array.isArray(actions) || actions.length === 0) {
        res.status(400).json({ error: 'Current weekly actions are required to revise the plan.' });
        return;
      }

      const actionLines = actions.map((a: { title: string; status: string; estimatedMinutes: number; linkedCareer: string }) =>
        `- ${a.title} (${a.estimatedMinutes} min, ${a.linkedCareer}) -> status: ${a.status}`
      ).join('\n');

      const prompt = `A Class 10 student missed one or more of this week's career exploration actions.
Current week theme: ${currentWeekTheme || 'Weekly exploration'}
Current actions:
${actionLines}
Optional note from student: ${missedReason || 'Schedule got busy this week.'}

Generate a calm, zero-guilt revised plan for approval. Keep already-completed tasks intact if helpful or replace/shrink the missed ones into smaller 10-20 minute doable wins so the student does not fall behind.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          reason: { type: Type.STRING, description: 'Short explanation of how the plan was adjusted.' },
          encouragement: { type: Type.STRING, description: 'Warm, non-judgmental 1-sentence note.' },
          proposedTheme: { type: Type.STRING },
          proposedActions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                estimatedMinutes: { type: Type.INTEGER },
                linkedCareer: { type: Type.STRING },
                status: { type: Type.STRING, description: 'completed if already finished, otherwise pending.' },
              },
              required: ['id', 'title', 'description', 'estimatedMinutes', 'linkedCareer', 'status'],
            },
            description: 'Exactly 3 adjusted actions.',
          },
        },
        required: ['reason', 'encouragement', 'proposedTheme', 'proposedActions'],
      };

      const data = await generateStructuredJson<{
        reason: string;
        encouragement: string;
        proposedTheme: string;
        proposedActions: Array<Record<string, unknown>>;
      }>(prompt, schema);

      const normalizedActions = (data.proposedActions || []).slice(0, 3).map((a, idx) => ({
        ...a,
        id: String(a.id || `revised-action-${idx + 1}`),
        status: a.status === 'completed' ? 'completed' : 'pending',
      }));

      res.json({
        reason: data.reason,
        encouragement: data.encouragement,
        proposedTheme: data.proposedTheme,
        proposedActions: normalizedActions,
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`TryPath server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
