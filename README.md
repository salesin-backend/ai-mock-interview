<p align="center">
  <img src="https://socialify.git.ci/salesin-backend/ai-mock-interview/image?description=Enterprise-Grade%20AI%20Technical%20Interview%20Simulator%20with%20Vibe-Coding%20Detection&font=Inter&forks=1&issues=1&language=1&name=1&owner=1&pattern=Plus&pulls=1&stargazers=1&theme=Dark" alt="AI Mock Interview Platform" width="640" height="320" />
</p>

# 🎯 AI Mock Interview Platform

**Enterprise-Grade AI Technical Interview Simulator with Vibe-Coding Detection**

[![Next.js](https://img.shields.io/badge/Next.js-16.1-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![LangGraph.js](https://img.shields.io/badge/LangGraph.js-1.2-green?logo=langchain)](https://github.com/langchain-ai/langgraphjs)
[![Gemini 2.0 Flash](https://img.shields.io/badge/Gemini_2.0-Flash-orange?logo=google)](https://deepmind.google/technologies/gemini/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.2-cyan?logo=tailwindcss)](https://tailwindcss.com/)

---

## 🌎 Language / Dil
- [English (#-english)](#-english)
- [Türkçe (#-türkçe-özet)](#-türkçe-özet)

---

## 🇬🇧 English

### 🌟 Overview
AI Mock Interview is a next-generation technical interview simulator designed for the **2026 B2B recruitment landscape**. It focuses on measuring **AI Fluency (Vibe-Coding)** and **System Design** skills through advanced telemetry and multi-agent AI evaluation.

### 🚀 Key Features
- **Vibe-Coding IDE**: Real-time code editor with AI Copilot integration.
- **System Design Whiteboard**: Full-featured whiteboard powered by **Tldraw 4.4**.
- **Multi-Agent Evaluation**: 3 independent AI agents (Code Validator, Telemetry Analyst, Supervisor) working in parallel via **LangGraph.js**.
- **Anti-Vibe-Coding Detection**: Intelligent behavior tracking to detect if a candidate is blindly copying AI output.
- **Voice Interaction**: Built-in Speech-to-Text (STT) and Text-to-Speech (TTS) for hands-free simulation.
- **Credit-Based Monetization**: Integrated with **Paddle** for seamless payment processing.

### 🏗 Architecture
- **Frontend**: Next.js 16 (App Router), React 19, Tailwind 4.2.
- **AI Engine**: Google Gemini 2.0 Flash + Vercel AI SDK.
- **Orchestration**: LangGraph.js for parallel evaluation flows.
- **Database**: Supabase (PostgreSQL) with Row-Level Security (RLS).
- **Auth**: Clerk (Passwordless + OAuth).
- **Infrastructure**: Upstash Redis (Rate Limiting), Socket.io (WebRTC Signaling).

---

## 🇹🇷 Türkçe Özet

### 🌟 Genel Bakış
AI Mock Interview, yapay zeka destekli bir teknik mülakat simülatörüdür. Adayların **Vibe-Coding (AI Akıcılığı)** ve **System Design** becerilerini ölçerken, gelişmiş telemetri motoru ile "kör kopyalama" davranışlarını tespit eder.

### 🎯 Temel Özellikler
| Özellik | Açıklama |
|---|---|
| **Vibe-Coding IDE** | Kod editörü + AI Copilot ile teknik mülakat deneyimi |
| **System Design** | Tldraw tabanlı beyaz tahta ile sistem tasarımı |
| **Multi-Agent Değerlendirme** | 3 ajanın paralel çalıştığı LangGraph tabanlı analiz hattı |
| **Anti-Vibe Tespiti** | Adayın AI'dan kopyalama yapıp yapmadığını ölçen telemetri |
| **Sesli Etkileşim** | El kullanmadan mülakat için STT/TTS desteği |

---

## 📁 Project Structure / Proje Yapısı

```
ai-mock-interview/
├── src/
│   ├── app/                # Next.js App Router (Pages & API)
│   ├── components/         # UI Elements & Interview Components
│   ├── hooks/              # Custom Hooks (Telemetry, Voice, WebRTC)
│   ├── lib/                # Core Logic (AI Agents, Database, Security)
│   └── types/              # TypeScript Definitions
├── server/                 # Socket.io Signaling Server
└── supabase/               # Database Migrations & SQL Scripts
```

---

## 🚀 Getting Started / Kurulum

### Prerequisites
- Node.js 18+
- Supabase & Clerk Accounts
- Google AI API Key (Gemini)

### Installation Steps
1. **Clone & Install**:
   ```bash
   git clone https://github.com/salesin-backend/ai-mock-interview.git
   cd ai-mock-interview
   npm install
   ```
2. **Environment Variables**:
   ```bash
   cp .env.example .env.local
   # Fill in your keys (Clerk, Supabase, Gemini, etc.)
   ```
3. **Database Setup**:
   - Run the SQL scripts in `supabase/` folder on your Supabase SQL Editor.
4. **Run Dev Server**:
   ```bash
   npm run dev
   ```

---

## 🔒 Security & Privacy
- **PII Scrubber**: Automatically removes sensitive info before sending data to LLMs.
- **Rate Limiting**: Protected by Upstash Redis to prevent DDoS and API abuse.
- **Atomic Credits**: Credit deductions are processed via PostgreSQL RPC for race-condition prevention.

---

## 📄 License
This project is for private use. For commercial inquiries, please contact the repository owner.

---

<p align="center">
  <strong>Built with ❤️ using Next.js 16, LangGraph.js, and Gemini 2.0 Flash</strong>
</p>
