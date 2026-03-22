# 🎮 Tic-Tac-Toe: Power Surge ⚡

> A cyberpunk-themed, ability-enhanced Tic-Tac-Toe game built with pure HTML5, CSS3, and Vanilla JavaScript.

![Tic-Tac-Toe: Power Surge](https://img.shields.io/badge/Version-1.0.0-a855f7?style=for-the-badge&labelColor=0a0a0a)
![License](https://img.shields.io/badge/License-MIT-00f0ff?style=for-the-badge&labelColor=0a0a0a)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

---

## ✨ Features

### 🕹️ Game Modes
- **Multiplayer** — Play locally with a friend
- **VS Computer** — Challenge a medium-difficulty AI opponent

### ⚡ Energy & Abilities System
Every turn grants **+1 Energy** (max 10). Spend energy on powerful special abilities:

| Ability | Cost | Effect |
|---------|------|--------|
| ⚡ **Overwrite** | 3 Energy | Replace an opponent's piece with your own |
| 🛡️ **Lockdown** | 2 Energy | Shield your piece from Overwrite and Void |
| 🌀 **The Void** | 4 Energy | Erase an entire row or column |

### 🎨 Customization
- **Custom Player Names** — Enter your callsign before battle
- **Color Selection** — Choose your piece color with live glow previews

### 🤖 AI Opponent
The CPU uses a medium-difficulty strategy:
- Wins if it can complete a line
- Blocks the human from winning
- Uses **Overwrite** to win when possible
- Uses **Lockdown** to protect key pieces
- Prefers center → corners → edges

### 🎆 Visual Effects
- Cyberpunk/Synth-wave aesthetic with a deep dark background
- Neon glow effects on pieces and grid lines
- Smooth animations for piece placement, overwrite, void, and wins
- Scanline overlay and glassmorphism UI elements

---

## 🚀 Live Demo

**[▶ Play Now on Vercel](https://tic-tac-toe-power-surge.vercel.app)**

---

## 🛠️ Tech Stack

| Technology | Usage |
|------------|-------|
| **HTML5** | Game structure, semantic markup |
| **CSS3** | Cyberpunk theme, CSS Grid, animations, custom properties |
| **Vanilla JS** | Game logic, AI, energy system, ability mechanics |
| **Google Fonts** | Orbitron (titles), Rajdhani (body text) |

---

## 📁 Project Structure

```
tic-tac-toe-power-surge/
├── index.html      # Game structure + setup screen
├── style.css       # Synth-wave theme + dynamic color system
├── script.js       # Game logic, AI, abilities, setup flow
├── README.md       # This file
└── LICENSE         # MIT License
```

---

## 🏃 Running Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/tahsinulmohsin/tic-tac-toe-power-surge.git
   cd tic-tac-toe-power-surge
   ```

2. **Open in browser:**
   Simply open `index.html` in any modern web browser. No build tools or dependencies required!

   Or use a local server:
   ```bash
   npx http-server . -p 8080
   ```

---

## 🚢 Deployment

This project is deployed on **Vercel** as a static site.

### Deploy Your Own
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/tahsinulmohsin/tic-tac-toe-power-surge)

Or deploy manually:
```bash
npm i -g vercel
vercel --prod
```

---

## 📋 Version History

### v1.0.0 (2026-03-22)
- ✅ Core 3×3 Tic-Tac-Toe with win/draw detection
- ✅ Energy system (+1 per turn, max 10)
- ✅ Three special abilities: Overwrite, Lockdown, The Void
- ✅ Cyberpunk/Synth-wave visual theme
- ✅ Single-player mode with AI opponent
- ✅ Player name customization
- ✅ Piece color customization with live preview
- ✅ Responsive design
- ✅ Deployed on Vercel

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with ⚡ by <a href="https://github.com/tahsinulmohsin">tahsinulmohsin</a>
</p>
