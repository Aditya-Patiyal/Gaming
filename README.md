# 🎮 Game Hub

A beautiful collection of three classic games with modern, polished UIs.

## 🎯 Games Included

### 1. ♚ Chess
- **Type:** Strategy
- **Mode:** Player vs Player
- **Features:**
  - Full chess rules implementation
  - Move validation and legal move highlighting
  - Castling, en passant, and pawn promotion
  - Move history tracking
  - Player timers
  - Take back move functionality
  - Checkmate and stalemate detection
  - Beautiful dark-themed UI

### 2. 🧠 Color Memory
- **Type:** Memory/Brain Training
- **Mode:** Single Player
- **Features:**
  - Simon Says style gameplay
  - Three difficulty levels (Relaxed, Normal, Blazing)
  - Progressive difficulty as you advance
  - High score tracking (saved locally)
  - Vibrant color animations
  - Score and level tracking
  - Beautiful particle effects

### 3. ✕○ Tic Tac Toe
- **Type:** Classic
- **Modes:** Player vs Player, Player vs AI
- **Features:**
  - Neon-styled UI with smooth animations
  - AI opponent with three difficulty levels (Easy, Medium, Hard)
  - Score tracking across rounds
  - Win line animations
  - Modern gradient effects
  - Responsive design

## 🚀 Getting Started

1. Open `index.html` in your web browser
2. Select a game from the home page
3. Enjoy playing!

## 🎨 Features

- **Modern UI/UX:** Beautiful gradients, animations, and effects
- **Responsive Design:** Works on desktop and mobile devices
- **Easy Navigation:** Return to home page from any game
- **No Dependencies:** Pure HTML, CSS, and JavaScript
- **Local Storage:** High scores and preferences saved locally

## 📁 Project Structure

```
Games/
├── index.html          # Home page
├── styles.css          # Home page styles
├── script.js           # Home page navigation
├── README.md           # This file
├── chess/
│   ├── chess.html
│   ├── chess.css
│   └── chess.js
├── colormem/
│   ├── colormemory.html
│   ├── colormemory.css
│   └── colormemory.js
└── tictactoe/
    ├── tictactoe.html
    ├── tictactoe.css
    └── tictactoe.js
```

## 🧪 Tests

```bash
node --test tests/
```

Needs Node 22+ and Google Chrome or Chromium (set `CHROME_PATH` if it is not found; without a browser the tests are skipped). No npm install: the tests serve the folder and drive the real game pages in headless Chrome. They cover chess move generation on 7 standard positions (20, 48, 14, 6, 6, 41, 46 moves), en passant, castling through check, checkmate, stalemate and insufficient material; the tic-tac-toe AI never losing in all 569 games; two-player wins, draws and taken cells; and Color Memory scoring (1, 5, 14) and best score.

## 🎮 Keyboard Shortcuts

On the home page, press:
- `1` - Launch Chess
- `2` - Launch Color Memory
- `3` - Launch Tic Tac Toe

## 🌐 Browser Compatibility

Works best on modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## 📝 Notes

- All games are self-contained and can be played offline
- High scores are stored in browser's local storage
- No server or internet connection required

Enjoy playing! 🎉

## 📄 License

[MIT](LICENSE) © 2026 Aditya Patiyal
