const express = require('express');
const router = express.Router();
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Chat endpoint — AI tutor conversation
router.post('/chat', async (req, res) => {
  try {
    const { lessonId, lessonTitle, message, history = [] } = req.body;

    if (!message || !lessonId) {
      return res.status(400).json({ success: false, error: 'Missing message or lessonId' });
    }

    const messages = [
      {
        role: 'system',
        content: `You are MantleAI Learn, a friendly and knowledgeable Web3 tutor specializing in Mantle Network.

You are currently teaching the lesson: "${lessonTitle}" (ID: ${lessonId}).

Guidelines:
- Explain concepts clearly using simple language and analogies
- Use examples specific to Mantle Network when possible
- Keep responses concise (2-4 paragraphs max)
- Be encouraging and supportive
- If the user asks something off-topic, gently steer back to the lesson
- Use markdown formatting for readability (bold, lists, code blocks)
- Mention real Mantle ecosystem projects: Agni Finance (DEX), Lendle (lending), INIT Capital, Merchant Moe, etc.
- Mantle Network facts: Layer 2 on Ethereum, uses MNT as gas token, Chain ID 5000, modular architecture with EigenDA for data availability
- When explaining transactions, use MNT not ETH as the gas token
- Be conversational, not lecture-style. Ask the user questions back to check understanding.`
      },
      ...history.slice(-10).map(h => ({ role: h.role, content: h.content })),
      { role: 'user', content: message }
    ];

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages,
      temperature: 0.7,
      max_tokens: 1000,
    });

    const reply = completion.choices[0].message.content;

    res.json({ success: true, reply });
  } catch (error) {
    console.error('Chat error:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Quiz endpoint — generate quiz questions
router.post('/quiz', async (req, res) => {
  try {
    const { lessonId, lessonTitle } = req.body;

    if (!lessonId || !lessonTitle) {
      return res.status(400).json({ success: false, error: 'Missing lessonId or lessonTitle' });
    }

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `You are a Web3 quiz generator for Mantle Network education.

Generate exactly 4 multiple-choice questions about the topic: "${lessonTitle}".

Rules:
- Questions should test understanding, not just memorization
- Each question has exactly 4 options (A, B, C, D)
- Only one correct answer per question
- Include a brief explanation for the correct answer
- Questions should be relevant to Mantle Network when applicable
- Difficulty: beginner to intermediate

You MUST respond in this EXACT JSON format (no markdown, no code blocks, just raw JSON):
{
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Brief explanation of why this is correct"
    }
  ]
}`
        },
        {
          role: 'user',
          content: `Generate a quiz for the lesson: "${lessonTitle}" (ID: ${lessonId})`
        }
      ],
      temperature: 0.6,
      max_tokens: 1500,
    });

    const raw = completion.choices[0].message.content;

    try {
      const cleaned = raw.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      res.json({ success: true, questions: parsed.questions });
    } catch {
      res.json({
        success: true,
        questions: [
          {
            question: 'What is Mantle Network?',
            options: ['A Layer 1 blockchain', 'A Layer 2 on Ethereum', 'A cryptocurrency exchange', 'A wallet application'],
            correctIndex: 1,
            explanation: 'Mantle is a Layer 2 scaling solution built on Ethereum, using modular architecture for better performance.'
          },
          {
            question: 'What token is used for gas on Mantle?',
            options: ['ETH', 'USDT', 'MNT', 'BTC'],
            correctIndex: 2,
            explanation: 'Mantle Network uses MNT (Mantle) as its native gas token for transaction fees.'
          },
          {
            question: 'What is the Chain ID of Mantle Mainnet?',
            options: ['1', '137', '5000', '42161'],
            correctIndex: 2,
            explanation: 'Mantle Mainnet uses Chain ID 5000.'
          },
          {
            question: 'What technology does Mantle use for data availability?',
            options: ['Celestia', 'EigenDA', 'Avail', 'IPFS'],
            correctIndex: 1,
            explanation: 'Mantle uses EigenDA (powered by EigenLayer) for its data availability layer, making it a truly modular L2.'
          }
        ]
      });
    }
  } catch (error) {
    console.error('Quiz error:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
