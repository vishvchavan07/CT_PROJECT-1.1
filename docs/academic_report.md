# Academic Report: AI-Powered Smart Banking Assistant

## 1. Abstract
The "AI-Powered Smart Banking Assistant" is a highly contextual, modern fintech web application designed to handle customer inquiries dynamically. Unlike traditional rule-based chatbots, this system leverages advanced Natural Language Processing (NLP) to understand user intent, execute semantic proximity searches over localized knowledge bases, and utilize Large Language Models (LLMs) to synthesize human-like, personalized responses. This architecture ensures significant reductions in customer support bottlenecks while increasing accessibility to financial data.

## 2. Problem Statement
Modern banking customers experience friction when seeking rapid answers to domain-specific questions such as loan eligibility, account fees, or card maintenance. Standard chatbots rely on rigid keyword-matching constraints that fail to process nuances in human variation. There is a pressing need for a decentralized, lightweight assistant that intelligently balances fast data retrieval with conversational artificial intelligence.

## 3. Proposed Solution
This project implements a hybrid **Semantic Search + Generative AI pipeline**.
1. **Keyword/Heuristic Layer**: Rapidly triages user intent.
2. **Semantic Proximity Layer**: Computes mathematical cosine-similarity between the user's vectorized query and the localized dataset vectors.
3. **Generative Processing Layer**: Extracts context and synthesizes conversational, formatted, and logically sound responses, maintaining context of past conversational turns.

## 4. System Architecture
The application runs on a Client-Server decoupled architecture:
- **Client**: A React application handling state-management, user interface, Voice APIs, and rendering analytics in real-time.
- **Server**: A Node.js/Express abstraction layer processing business logic.
- **Inference Layer**: External hooks into Google Gemini API (1.5/2.5 Flash) for high-performance generative reasoning and advanced semantic embeddings.

## 5. Technology Stack
- **Frontend**: Vite.js, React.js, Tailwind CSS (Glassmorphism & Responsive Design).
- **Backend**: Node.js, Express.js.
- **AI Models & Utilities**:
  - `gemini-embedding-2` (State-of-the-art Semantic Embedding).
  - `gemini-2.5-flash` (Conversational Reasoning & Generative Logic).
- **APIs**: Web Speech API (Voice-to-Text functionality).

## 6. Working Flow
1. **Intake**: User inputs text or voice; frontend records conversation history and appends user identifiers.
2. **Intent & Vectorization**: Backend identifies broad intent categories and embeds the query into semantic vector space.
3. **Thresholding**: 
   - If similarity `> 0.75`, exact FAQ data is passed to the generation logic.
   - If `score < 0.75`, the system provides contextual fallback logic to mitigate hallucinations.
4. **Context Injection**: The LLM constructs a response based on the localized constraints, formatting parameters (e.g. Hinglish mode), and temporal dialog history.
5. **Streaming**: The polished payload, including confidence scores and detected intent, is resolved back to the UI.

## 7. Key Features
- **Conversational Memory**: Aware of up to 3 previous dialog turns.
- **Multilingual Sub-Routine**: Supports seamless toggling to Hinglish (Hindi/English mix).
- **Inference Telemetry**: Exposes confidence ratings and exact categorized intent to clients.
- **Accessibility Integration**: Built-in Microphone Speech-to-Text capabilities.
- **Premium User Experience**: Responsive layout constructed via CSS Glassmorphism effects.

## 8. Screenshots
*[Placeholder: Insert Web Dashboard View]*
*[Placeholder: Insert Mobile Chat Interface]*
*[Placeholder: Insert Backend Logs Trace View]*

## 9. Future Scope
The foundational nature of the pipeline allows for straightforward scalability. Future integrations could involve authenticated hooks to live SQL databases to fetch real-time user balances, replacing the static vector base with an operational `pgvector` store for instantaneous, dynamic synchronization of thousands of data points without developer intervention.
