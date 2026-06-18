# Implementation Plan - LifeOS Student

Build a modern, Android-first AI productivity application called **LifeOS Student** to help students plan their day using natural voice input.

## Architecture Decisions

- **Option A Chosen:** A high-fidelity React + Vite web application styled specifically as an Android mobile app (running in a mock mobile frame, with dark mode, premium fluid animations, and modern timeline). This uses the browser's Web Speech API for real-time speech-to-text and connects directly to OpenAI (GPT-4o-mini) and Supabase.
- **Fallbacks Enabled:** High-fidelity fallback logic is enabled. If OpenAI keys or Supabase configurations are missing, the application automatically handles scheduling locally via a smart regex-based sequence scanner and saves profile/schedules inside browser LocalStorage.

---

## Codebase Components

### Component 1: Frontend (React + Vite Web App styled as Android-first)

#### [index.html](file:///c:/Users/Krishan/Singh/OneDrive/Desktop/project/index.html)
Main HTML entry point, set up with Google Fonts (Outfit, Inter) and viewport settings optimized for mobile scaling.

#### [src/index.css](file:///c:/Users/Krishan/Singh/OneDrive/Desktop/project/src/index.css)
Core styling containing the design system tokens: dark mode theme, colors (deep slates, violet accents, smooth gradients), card styles, custom scrollbars, and animations.

#### [src/App.jsx](file:///c:/Users/Krishan/Singh/OneDrive/Desktop/project/src/App.jsx)
Main container displaying the Android device frame, dashboard, voice input controller, schedule timeline, and task manager.

#### [src/components/Dashboard.jsx](file:///c:/Users/Krishan/Singh/OneDrive/Desktop/project/src/components/Dashboard.jsx)
Shows today's completion score card (with radial/circular progress), completed vs. remaining tasks, and personal daily goal overview.

#### [src/components/Timeline.jsx](file:///c:/Users/Krishan/Singh/OneDrive/Desktop/project/src/components/Timeline.jsx)
A premium vertical timeline displaying the generated day plan: study sessions, breaks, college hours, meals, and sleep, with checkable status.

#### [src/components/VoiceInput.jsx](file:///c:/Users/Krishan/Singh/OneDrive/Desktop/project/src/components/VoiceInput.jsx)
A large, pulse-animating microphone button that triggers the browser's Web Speech API, captures voice input, displays real-time transcript preview, and triggers AI analysis.

#### [src/components/SettingsMemory.jsx](file:///c:/Users/Krishan/Singh/OneDrive/Desktop/project/src/components/SettingsMemory.jsx)
A configuration card to edit user details: Name, College Timings, Preferred Study Hours, Preferred Sleep Time, and Daily Goals, stored in Supabase/LocalStorage.

#### [src/services/aiService.js](file:///c:/Users/Krishan/Singh/OneDrive/Desktop/project/src/services/aiService.js)
OpenAI integration handler. Combines User Memory with the natural language transcription to construct a structured prompt, requesting a JSON timetable with start/end times, activity types, and descriptions.

#### [src/services/supabaseService.js](file:///c:/Users/Krishan/Singh/OneDrive/Desktop/project/src/services/supabaseService.js)
Supabase client integration. Stores/retrieves user profile, schedule list, and completed task states.

---

## Verification Plan

### Automated/Tool Verification
- Run compilation checks (`npm run build`).
- Verify in browser: load application, record mock speech inputs, view generated timeline, check task completion, and check updates to daily score.

### Manual Verification
- Verify that dark mode, timeline layout, and mic button animations feel responsive and high-fidelity.
- Test fallback behavior (LocalStorage) when Supabase or OpenAI keys are missing.
