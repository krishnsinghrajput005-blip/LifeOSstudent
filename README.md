# LifeOS Student - AI-First Daily Planner for Students

LifeOS Student is a modern, premium, Android-first productivity web application designed to help students plan their days through natural voice input. Instead of manually mapping out schedules, students speak or type their plans naturally, and the system automatically structures a full 24-hour day schedule.

The interface is styled as a responsive mobile application with high-fidelity glassmorphic visuals, fluid animations, custom dark-scrollbars, and radial trackers.

---

## 🌟 Core Features

- **🎤 Voice Input (Speech-to-Text):** Integrated with the Web Speech API to capture speech, convert it to text, and show suggestion shortcuts to quickly try out schedule concepts.
- **🤖 GPT-4o-Mini Scheduling Integration:** Feeds voice plans and student memory preferences directly to OpenAI to generate high-fidelity, customized timelines.
- **⚡ Zero-API Smart Local Parser:** If no API key is provided, the engine falls back to a sequential regex token matching scheduler that schedules wake up, breakfasts, classes, multiple study chunks, meal slots, and bedtimes.
- **📊 Interactive Timeline & Progress Dashboard:** 
  - Dynamic completion score tracking with an SVG radial completion tracker.
  - Interactive checkboxes to mark activities as completed.
  - Interactive categories: `college`, `study`, `break`, `sleep`, `meal`, `routine` with unique styled emojis and layouts.
- **💾 Profile & Settings Memory:** Save student information (class start/end, preferred sleep hours, daily goals, API credentials) locally or link it directly to Supabase.
- **🔄 LocalStorage Database Fallback:** Automatic switch to browser storage if Supabase credentials are not specified, providing zero-friction out-of-the-box operation.

---

## 🛠️ Tech Stack & Architecture

- **Frontend:** React 19, Vite, Javascript (ES6 modules).
- **Styling:** Vanilla CSS (premium dark glassmorphism, responsive container, radial layouts).
- **APIs & Services:**
  - **OpenAI API (GPT-4o-mini)** for scheduling.
  - **Supabase JS Client** for database/profile synchronization.
  - **Web Speech API** for voice-to-text recording.
- **Icons:** `lucide-react`

---

## 📂 Project Structure

```
├── public/                # Static assets
├── src/
│   ├── assets/            # CSS assets and images
│   ├── components/
│   │   ├── Dashboard.jsx  # SVG radial tracker and completion stats
│   │   ├── Timeline.jsx   # Drag-scrollable activity schedule timeline
│   │   ├── VoiceInput.jsx # Web Speech API & keyboard prompt input
│   │   └── SettingsMemory.jsx # API credentials & profile settings manager
│   ├── services/
│   │   ├── aiService.js   # GPT-4o-mini client & heuristic sequential scheduler
│   │   └── supabaseService.js # Supabase client wrapper & local storage sync
│   ├── App.jsx            # Main app container and logic coordinator
│   ├── index.css          # Design system, glassmorphism styles, layout rules
│   └── main.jsx           # App mounting point
├── index.html             # HTML page template (Outfit/Inter fonts configured)
├── package.json           # Scripts and dependency configurations
├── vite.config.js         # Vite configuration
└── .env.example           # Example environment file template
```

---

## 🧠 Smart Heuristic Local Parser (Zero-API Engine)

The local parser located in `src/services/aiService.js` resolves natural language schedules sequentially:
1. **Negation Scanner**: Looks for terms like `"no"`, `"off"`, `"don't have"` preceding the `"college"` keyword to prevent scheduling dummy class hours.
2. **Sequential Token Parsing**: Scans and parses routines (e.g. breakfast, dinner, sleep) chronologically. It uses a relative duration buffer, separating keyword definitions from subsequent numbers to avoid digit extraction collisions.
3. **Study Allocation**: Scans the input text for custom hours (e.g., `"DSA morning 4 hours"`, `"DBMS for one hour"`) and allocates them chronologically after waking up.
4. **Dynamic Meal Insertion**: Automatically inserts lunch or dinner buffer periods when study sessions cross typical meal thresholds (e.g., lunch at 2:30 PM).

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/krishnsinghrajput005-blip/LifeOSstudent.git
   cd LifeOSstudent
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up credentials (Optional):
   Create a `.env` file in the root folder or copy the example:
   ```bash
   cp .env.example .env
   ```
   Add your OpenAI API key or Supabase credentials (you can also configure the OpenAI API key dynamically inside the in-app settings panel).

### Running Locally
To compile and start the development server:
```bash
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your web browser.

### Building for Production
To compile and generate optimized client assets:
```bash
npm run build
```
The compiled output will be generated inside the `dist/` directory.
