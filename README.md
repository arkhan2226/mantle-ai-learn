# MantleAI Learn — Interactive Web3 Tutor

An AI-powered interactive tutor that teaches Web3 and Mantle Network through conversational lessons and quizzes.

## Features

- **5 Learning Modules** — From blockchain basics to building on Mantle
- **AI Chat Tutor** — Learn through conversation with an AI that knows Mantle
- **Interactive Quizzes** — Test your knowledge with AI-generated questions
- **XP & Levels** — Track progress with a gamified experience
- **16 Lessons** — Covering wallets, smart contracts, DeFi, and development

## Tech Stack

- **Backend:** Node.js + Express + Groq SDK (LLaMA 3.3 70B)
- **Frontend:** Vanilla HTML/CSS/JS
- **AI Model:** llama-3.3-70b-versatile via Groq
- **Storage:** localStorage for progress persistence

## Setup

```bash
npm install
cp .env.example .env
# Add your GROQ_API_KEY to .env
npm start
```

Open http://localhost:3002

## Curriculum

1. **Blockchain & Mantle 101** — What is blockchain, Mantle Network, MNT token
2. **Wallets & Transactions** — MetaMask setup, connecting to Mantle, sending TX
3. **Smart Contracts** — Understanding, reading, and interacting with contracts
4. **DeFi on Mantle** — Swapping (Agni), lending (Lendle), liquidity
5. **Building on Mantle** — Dev tools, deploying contracts, security

## How It Works

1. Select a lesson from the sidebar
2. Chat with the AI tutor to learn the topic
3. Take a quiz to test your understanding
4. Score 75%+ to complete the lesson and earn XP
5. Level up from Novice to Mantle Master!

#WhenAIMeetsMantle #MantleNetwork
