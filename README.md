# 🌌 PromptCraft // Premium AI Prompt Engineering IDE

PromptCraft is a state-of-the-art, web-based integrated development environment (IDE) designed specifically for prompt engineers, developers, and AI enthusiasts. It enables users to craft, template, test, and save structured prompts with dynamic variable compiling and direct live execution against Google's Gemini models—all through a beautiful, zero-dependency browser dashboard.

Perfect for hosting on GitHub Pages with complete client-side security and data privacy.

---

## ✨ Key Features

### ⏱️ Dynamic Variable Extraction
- **Live Regex Parsing:** As you type, the engine automatically extracts tokens wrapped in double curly braces (e.g., `{{variable_name}}`).
- **Dynamic Form Generation:** Automatically populates custom form fields for each parsed variable, allowing you to fill out variables in real-time.

### 👁️ Real-time Compiled Preview
- **Interactive Highlighter:** Provides a live-updating compiled output of your final prompt text.
- **Visual Color-Coding:** Unfilled variables are highlighted in soft crimson (`{{variable}}`), while filled variables glow in cybernetic cyan, keeping you aware of compile readiness.

### 📂 Client-Side Library Manager
- **Autosave Engine:** Debounced local updates automatically save your templates as you type, complete with a dynamic save-state indicator.
- **Local Persistence:** All templates, customized tags, and variable states are preserved inside browser `localStorage`.
- **Search & Tag Filter:** Instantly filter your template deck by title or tags using the live search bar.
- **Backup Suite:** Export your entire prompt collection as a structured JSON file or import backups instantly.

### ⚡ Integrated AI Terminal Simulator
- **Live Gemini API Integration:** Seamless client-side queries against `gemini-2.5-flash` or `gemini-2.5-pro` using your own API Key (stored securely in `localStorage`).
- **Dual-Mode Simulator:** Don't have a Gemini API key yet? Toggle Simulation Mode on to run a high-fidelity mock reasoning stream with custom responses matching your prompt content.
- **Custom System Instructions:** Supply a global persona or prompt guiding model behavior directly from the API Config Modal.

---

## 🎨 Premium Visual Aesthetics
- **Glassmorphism Design Tokens:** Transparent frosted card structures built using `backdrop-filter: blur()`, slate backgrounds, and fine accent borders.
- **Ambient Lighting Glares:** Floating indigo and cyan radial glows set in the background to present a high-tech developer experience.
- **Micro-Animations:** Fluid slide-in toasts, pulsing runtime status dots, and smooth list-hover transitions.
- **Custom Interactive Toggles:** Clean custom CSS toggle switches for simulator state controls.

---

## 🚀 Quick Start & Local Execution

### Run Locally
PromptCraft has **zero dependencies**, compilation steps, or runtime package managers. It runs directly in the browser:

1. Clone this repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/prompt-craft.git
   ```
2. Navigate to the project directory:
   ```bash
   cd prompt-craft
   ```
3. Open `index.html` in any browser:
   * Double-click the file in your system Explorer.
   * Or run a simple local Python server:
     ```bash
     python -m http.server 8000
     ```
     Then open `http://localhost:8000` in your web browser.

### Deploying to GitHub Pages
Because the application is completely static and front-end only, you can host it for free on GitHub Pages:
1. Push this folder to a GitHub repository.
2. In the repository settings, navigate to **Pages**.
3. Under Build and deployment, choose the branch (e.g. `main` or `master`) and select the `/` (root) folder, then click **Save**.
4. Your application will be live at `https://YOUR_USERNAME.github.io/prompt-craft/`.

---

## 📂 File Architecture
```text
prompt-craft/
├── index.html   # Main semantic layout, icons, settings modal
├── style.css    # Typography, glassmorphic layout grid, variables, keyframe animations
├── app.js       # Auto-saves, variable parsers, API client, markdown parser, simulators
└── README.md    # Portfolio documentation
```

---

## 🛠️ Built With
- **HTML5** & **CSS3** (Custom Properties, Flexbox, Grid, Backdrops)
- **Vanilla JavaScript** (ES6+, Fetch API, LocalStorage API, RegExp Engine)
- **Google Fonts** (Outfit, Inter, Fira Code)
