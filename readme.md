# Gemini Poker Coach

Welcome to the Gemini Poker Coach! This is an AI-powered application that acts as your personal, real-time poker expert. It analyzes your online poker game by viewing your screen through LiveKit and provides strategic advice using the powerful Google Gemini API. The advice is streamed directly to your screen, helping you make better decisions during intense tournament play.

![Gemini Poker Coach Screenshot](https://storage.googleapis.com/aistudio-project-assets/project-promo-images/poker-coach-demo.png)

## Features

- **Real-Time Analysis**: Captures frames from your screen share every few seconds for up-to-the-minute advice.
- **Expert Strategic Advice**: Leverages the Gemini API's advanced vision and reasoning capabilities to analyze the game state, your hand, and the board.
- **Streaming Responses**: Advice is streamed token-by-token, providing instant feedback without waiting for a full response.
- **Clear, Actionable Guidance**: Formats advice using Markdown for easy readability, covering game state, hand analysis, and clear strategic recommendations (e.g., fold, check, bet sizing).
- **Secure & Private**: Your screen data is streamed directly to the Gemini API for analysis and is not stored.
- **User-Friendly Interface**: A clean, modern UI built with React and Tailwind CSS makes it easy to control the session and read the coach's advice.

---

## Setup Instructions

To run this application, you need to obtain two sets of credentials.

### 1. Google Gemini API Key

The application requires a Google Gemini API key to analyze the screen frames.

1.  Visit the [Google AI Studio](https://aistudio.google.com/app/apikey) to create and obtain your API key.
2.  This application is designed to run in an environment where the API key is available as an environment variable named `API_KEY`. You must configure this in the environment where you serve the application.

**Important**: Do not hardcode your API key directly into the source code. The application is built to read it from `process.env.API_KEY`.

### 2. LiveKit Credentials

The application uses LiveKit to capture your screen. You will need access to a LiveKit server instance.

1.  **Server URL**: The WebSocket URL of your LiveKit server (e.g., `wss://your-project.livekit.cloud`).
2.  **Client Token**: A short-lived client token with permissions to publish a screen share track. You can generate this using the [LiveKit CLI](https://docs.livekit.io/cli/) or a server-side SDK.

Example using the LiveKit CLI:
```bash
livekit-cli create-token \
  --api-key "YOUR_API_KEY" \
  --api-secret "YOUR_API_SECRET" \
  --join \
  --room "poker-coaching-room" \
  --identity "poker-player" \
  --grant '{"video": {"canPublish": true, "canSubscribe": true, "room": "poker-coaching-room", "roomJoin": true}}'
```

---

## How to Use the Poker Coach

Once you have your credentials, using the application is simple.

1.  **Launch the App**: Open the `index.html` file in your browser.
2.  **Enter LiveKit Details**:
    -   In the **Session Control** panel, paste your LiveKit server URL into the **LiveKit URL** field.
    -   Paste your generated client token into the **Token** field.
3.  **Start the Session**:
    -   Click the **"Start Coaching"** button.
    -   Your browser will prompt you for screen sharing permission. **Choose the specific window or screen where your poker game is running.**
    -   Your screen share will appear in the preview area on the right.
4.  **Receive Coaching**:
    -   The application is now active. It will automatically capture a frame from your game every few seconds.
    -   The AI's strategic advice will stream into the **"Coach's Advice"** panel on the left. A spinner indicates when a new analysis is in progress.
5.  **Stop the Session**:
    -   When you're done, click the **"Stop Coaching"** button. This will end the screen share and disconnect you from the LiveKit session.

Good luck at the tables!

---

## Technical Stack

-   **Frontend**: React, TypeScript, Tailwind CSS
-   **Real-time Video**: LiveKit Client SDK
-   **AI/ML**: Google Gemini API (`@google/genai`)
