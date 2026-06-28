# Sovereign Motors - Components Guide

This directory contains the modular React components that construct the Sovereign Motors 3D Showroom.

## 📂 Components Overview

### 1. [Navbar.jsx](file:///c:/Users/Krishan%20Singh/OneDrive/Desktop/project/src/components/Navbar.jsx)
- **Purpose**: App-wide header featuring brand logo, navigation links, and the Engine Sound toggle switch.
- **Interactivity**: Connects directly to the Web Audio engine setup to toggle the synthetic engine hum.

### 2. [ShowroomCanvas.jsx](file:///c:/Users/Krishan%20Singh/OneDrive/Desktop/project/src/components/ShowroomCanvas.jsx)
- **Purpose**: The 3D WebGL renderer powered by Three.js.
- **Features**:
  - Procedural car assembly (body, chassis, cabin, tires, wheels, headlights, taillights, gullwing doors).
  - Dynamic materials updating (e.g., custom paint, reflections, emissive neon highlights).
  - Orbit Controls for 360-degree rotation.
  - Responsive window resizing behavior.
- **Props**:
  - `carColor` (String, hex color code)
  - `headlightsOn` (Boolean)
  - `underglowOn` (Boolean)
  - `doorsOpen` (Boolean)
  - `scrollProgress` (Number)
  - `activeSection` (Number)

### 3. [HeroSection.jsx](file:///c:/Users/Krishan%20Singh/OneDrive/Desktop/project/src/components/HeroSection.jsx)
- **Purpose**: High-fidelity landing section displaying key specifications (such as top speed, acceleration, horsepower) and interactive call-to-actions.

### 4. [ConfiguratorPanel.jsx](file:///c:/Users/Krishan%20Singh/OneDrive/Desktop/project/src/components/ConfiguratorPanel.jsx)
- **Purpose**: Sidebar configuration panel containing controls to customize the vehicle in real-time.
- **Controls**:
  - Color palette selection (Classic Silver Arrow, Imperial Gold, Crimson Fire, Onyx Black, Sapphire Blue).
  - Gullwing doors toggle.
  - Headlight beams toggle.
  - Neon underglow toggle.

### 5. [DealershipShowcase.jsx](file:///c:/Users/Krishan%20Singh/OneDrive/Desktop/project/src/components/DealershipShowcase.jsx)
- **Purpose**: Grid/list of available hypercars (AMG SLS Coupe, Cyber-Cruiser, Crimson Phantom, Royal Monarch Limo). Selecting a card updates the active configuration, pricing models, and plays a short engine rev.

### 6. [DealSimulator.jsx](file:///c:/Users/Krishan%20Singh/OneDrive/Desktop/project/src/components/DealSimulator.jsx)
- **Purpose**: Auto financing and leasing simulator.
- **Calculations**: Computes estimated monthly payments using loan terms, interest rates, down payments, and lease residuals.

### 7. [VIPBooking.jsx](file:///c:/Users/Krishan%20Singh/OneDrive/Desktop/project/src/components/VIPBooking.jsx)
- **Purpose**: Reservation scheduling sheet with validations for client name, email address, and booking time/date, followed by a VIP confirmation dialog.
