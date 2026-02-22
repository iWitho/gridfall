# Tactics Grid React

A strategy game similar to chess and Stratego, migrated from TypeScript/Next.js to React/JavaScript for easier development.

## Features

- Turn-based strategy gameplay
- Local multiplayer support
- AI opponent
- Online multiplayer (basic implementation)
- Card-based unit deployment
- Various unit types with unique abilities
- Spell system

## Tech Stack

- **Frontend**: React 18, JavaScript (ES6+)
- **Build Tool**: Webpack + Babel
- **Backend**: Node.js + Express
- **Real-time Communication**: Socket.IO
- **Styling**: CSS3

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

   This will start both the client (port 3000) and server (port 5000) concurrently.

### Available Scripts

- `npm start` - Start client in development mode
- `npm run dev` - Start both client and server in development mode
- `npm run dev:client` - Start only the client
- `npm run dev:server` - Start only the server
- `npm run build` - Build both client and server for production
- `npm run build:client` - Build only the client
- `npm run build:server` - Build only the server

## Project Structure

```
Gridfall/
├── client/                 # React frontend
│   ├── public/            # Static files
│   └── src/
│       ├── components/    # React components
│       │   ├── game/     # Game-specific components
│       │   └── ui/       # Reusable UI components
│       ├── hooks/        # Custom React hooks
│       ├── lib/          # Game logic and utilities
│       ├── services/     # API and multiplayer services
│       └── styles/       # CSS files
├── server/                # Node.js backend
│   └── src/
│       ├── handlers/     # Socket.IO event handlers
│       ├── managers/     # Game state managers
│       └── utils/        # Server utilities
├── package.json          # Project dependencies and scripts
├── webpack.config.cjs    # Webpack configuration
└── babel.config.cjs      # Babel configuration
```

## Game Rules (Basic)

1. **Deployment Phase**: Players deploy units from their hand onto their side of the board
2. **Attack Phase**: Players can move and attack with their units
3. **Win Condition**: Destroy the opponent's Captain/Pope to win
4. **Unit Types**: Various units with different stats, abilities, and movement patterns
5. **Spells**: Special cards that provide tactical advantages

## Development Notes

This project was migrated from TypeScript/Next.js to React/JavaScript to:
- Simplify the development workflow
- Remove TypeScript complexity for easier iteration
- Use a more familiar React + Express stack
- Maintain the core game mechanics while improving developer experience

## Future Enhancements

- [ ] Enhanced AI difficulty levels
- [ ] More spell cards and unit types
- [ ] Spectator mode for multiplayer games
- [ ] Game replay system
- [ ] Tournament bracket system
- [ ] Mobile responsive design improvements

## Contributing

This is a personal project migration. Feel free to fork and experiment!

## License

MIT License - feel free to use this code for learning or personal projects.