import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import GameManager from './components/game/GameManager.js';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<GameManager />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;