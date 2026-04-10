# 🤟 EchoSign

![EchoSign Banner](https://img.shields.io/badge/Status-Beta-success?style=for-the-badge)
![Tech Stack: React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Tech Stack: Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)
![Tech Stack: Gemini AI](https://img.shields.io/badge/Gemini_AI-4285F4?style=for-the-badge&logo=google&logoColor=white)

**EchoSign** is a full-stack, real-time AI sign language interpreter web application. It uses your device's webcam to track hand gestures, translates them into sequential tokens, uses Google's Gemini AI to infer natural English sentences, and speaks the results aloud using Text-to-Speech (TTS).

---

## ✨ Features

- 📸 **Real-Time Hand Tracking:** Utilizes **MediaPipe HandLandmarker** to detect 21 3D geometric hand landmarks at 30 FPS.
- 🧮 **On-device Gesture Classification:** Uses the **Fingerpose** heuristic rule-based classifier to map hand landmarks to ASL gestures without server latency.
- 🤖 **Contextual AI Translation:** Connects gesture sequences to the **Gemini 2.0 Flash API**.  "HELLO", "THANK YOU" becomes "Hello there, thank you so much!"
- 🔊 **Text-to-Speech (TTS):** Automatically speaks the translated sentences aloud via the browser's Web Speech API.
- 🎨 **Premium UI:** Dark glassmorphism interface built from scratch with standard CSS. 
- 🪟 **Sliding Window Algorithm:** Includes a gesture buffer that filters out camera noise and requires frames to be "stable" before registering a gesture. 

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite
- **Computer Vision:** `@mediapipe/tasks-vision`
- **Gesture Heuristics:** `fingerpose`
- **AI/LLM Backend:** Gemini API (`@google/generative-ai`)
- **Styling:** Vanilla CSS Custom Properties (No styling frameworks)

## 📋 Supported Gestures
Currently, the demo is rigged to detect 10 standard single-handed gestures:
`HELLO` 👋 | `YES` 👍 | `NO` 👎 | `THANK YOU` ✌️ | `PLEASE` ☝️ | `SORRY` ✊ | `I LOVE YOU` 🤟 | `HELP` 🤚 | `GOOD` 👍 | `BAD` 👇

---

## 🚀 How to Run Locally

### 1. Prerequisites
- Node.js (v18+)
- A Google Gemini API Key. Get one for free at [Google AI Studio](https://aistudio.google.com/).

### 2. Setup
Clone the repository, then install the dependencies:
```bash
git clone https://github.com/your-username/EchoSign.git
cd EchoSign
npm install
```

### 3. Environment Variables
Create a `.env` file in the root directory:
```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Run the Development Servers
Because of how the API routes are proxy-managed, you need to run both the Vite frontend and the mock API backend server locally.

Open **Terminal 1**:
```bash
npm run dev
```

Open **Terminal 2**:
```bash
npm run dev:api
```

Visit `http://localhost:5173` in your browser. **Remember to allow camera permissions!**

---

## 🌩️ Deployment (Vercel)
This app is ready to be deployed on Vercel out-of-the-box (`vercel.json` already defines the serverless functions).
1. Connect your GitHub repository to Vercel.
2. In the Vercel project settings, add the `GEMINI_API_KEY` to the Environment Variables.
3. Deploy! Vercel will automatically convert `api/translate.js` into a serverless function endpoint.

---

## 💡 How it Works Under the Hood
1. **Camera Feed:** The video is drawn onto a hidden HTML `<video>` element, and overlayed with a `<canvas>` that draws the MediaPipe skeletal node results.
2. **Detection:** Fingerpose calculates the "curl" and "direction" of all five fingers. This data is compared against predefined `GestureDescriptions`.
3. **Buffering Pipeline:** To prevent stuttering or accidental gesture overlap, an aggregator waits for a specific gesture to hold majority dominance over a brief time window (`gestureBuffer.js`). 
4. **LLM Formatting:** Once a 2.5-second pause occurs without new gestures, the accumulated gesture tokens are dispatched to the Gemini API (`sentenceBuilder.js`) with an explicit system prompt directing it to insert correct semantics and missing syntax.
