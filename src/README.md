# Sovereign Motors - Source Directory

This directory contains the core application entry point, styling, React components, and assets.

## 📂 Directory Layout

- **[assets/](file:///c:/Users/Krishan%20Singh/OneDrive/Desktop/project/src/assets/)**: Local static assets, logos, and images.
- **[components/](file:///c:/Users/Krishan%20Singh/OneDrive/Desktop/project/src/components/)**: React elements (three.js canvas, pricing simulators, configure controllers, and booking forms).
- **[services/](file:///c:/Users/Krishan%20Singh/OneDrive/Desktop/project/src/services/)**: Reserved for external API wrappers and endpoints.
- **[App.jsx](file:///c:/Users/Krishan%20Singh/OneDrive/Desktop/project/src/App.jsx)**: Main layout and state hub. Handles:
  - Scroll monitoring for scroll-driven animations and pitch shifts.
  - Custom browser Web Audio synthesis (engine hums, revs, and scrolling speed changes).
  - Syncing state between model selection, pricing configurators, and booking.
- **[index.css](file:///c:/Users/Krishan%20Singh/OneDrive/Desktop/project/src/index.css)**: Core design system rules. Styled with a premium glassmorphic dark theme, layout containers, and performance-tuned CSS animations.
- **[main.jsx](file:///c:/Users/Krishan%20Singh/OneDrive/Desktop/project/src/main.jsx)**: App mounting entry point.
