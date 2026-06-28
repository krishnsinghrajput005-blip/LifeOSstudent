# Sovereign Motors — Imperial 3D Showroom

A premium, interactive, real-time 3D vehicle configurator, dealership simulator, and VIP reservation system. Built with **React 19, Vite, Three.js (WebGL)**, and styled with high-fidelity custom dark glassmorphic CSS, the showroom is designed as a responsive, luxurious web experience.

---

## 🌟 Core Features

- **🏎️ Dynamic 3D Hypercar Configurator:**
  - Powered by a custom vanilla Three.js WebGL scene (`ShowroomCanvas`).
  - Interactive orbital mouse-drag controls allowing 360-degree rotation.
  - Live paint customization with reflections and emissive highlights (Classic Silver Arrow, Imperial Gold, Crimson Fire, Onyx Black, Sapphire Blue).
  - Real-time headlight toggling, neon underglow effects, and smooth gullwing doors animation.
- **🔊 Zero-Network Web Audio Engine Synthesizer:**
  - Generates deep V12 engine rumbles directly in the browser using Web Audio oscillators.
  - Modulates frequency and cylinder firing vibration simulation (8Hz LFO).
  - Dynamic pitch changes on scrolling (accelerating hum) and model selection (revving engine).
- **📊 Interactive Financial Deal Simulator:**
  - Real-time calculator supporting both Lease and Loan financing structures.
  - Interactive sliders to customize down payments, contract terms (24 to 72 months), and annual interest rates.
  - Auto-calculates estimated monthly payments using standard auto-finance equations.
- **🏷️ Curated Hypercar Showcase:**
  - Explore models with customized specs (MSRP, top speed, acceleration, horsepower) including the *SLS Coupe*, *Cyber-Cruiser*, *Crimson Phantom*, and *Royal Monarch Limo*.
- **📅 VIP Booking & Reservation Portal:**
  - Premium booking form with client name, email validation, and appointment datetime scheduler.
  - Triggers interactive celebration rev sounds on booking completion.

---

## 📂 Project Structure

```
├── public/                 # Static assets (favicons, etc.)
├── src/
│   ├── assets/             # Images and local SVGs
│   ├── components/         # Modular React components
│   │   ├── ConfiguratorPanel.jsx  # Paint, lights, gullwing doors sliders
│   │   ├── DealershipShowcase.jsx # Hypercar model selection cards
│   │   ├── DealSimulator.jsx      # Financial calculator and payment estimates
│   │   ├── HeroSection.jsx        # Luxury heading, entry CTA, and stats
│   │   ├── Navbar.jsx             # Top branding navigation
│   │   ├── ShowroomCanvas.jsx     # WebGL rendering, shaders, lights, and orbit controls
│   │   └── VIPBooking.jsx         # Contact, appointment scheduler, and VIP confirmations
│   ├── App.jsx             # Core entry point, Web Audio setup, and global state coordinator
│   ├── index.css           # Premium glassmorphic design system and styling tokens
│   └── main.jsx            # React root mount script
├── index.html              # HTML structure with preloaded google fonts (Outfit, Inter)
├── package.json            # Vite, React, and Three.js configurations
└── vite.config.js          # Vite build pipeline plugins
```

---

## 🚀 Getting Started

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/krishnsinghrajput005-blip/LifeOSstudent.git
   cd LifeOSstudent
   ```

2. **Install project dependencies:**
   ```bash
   npm install
   ```

3. **Run the local development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Navigate to [http://localhost:5173/](http://localhost:5173/) to interact with the application.

---

## 🛠️ Technology Stack

- **Framework:** React 19
- **Build Tool:** Vite 8
- **Rendering Engine:** WebGL via Three.js (procedural geometry and studio lights)
- **Audio synthesis:** Web Audio API (oscillators, LFOs, filter, gain nodes)
- **Icons:** Lucide React
