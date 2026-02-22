import React, { useEffect, useRef } from 'react';

function GameLog({ log }) {
  const logRef = useRef(null);
  
  useEffect(() => {
    // Auto-scroll to bottom when new log entries are added
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [log]);
  
  return (
    <div className="game-log" ref={logRef}>
      <h4>Game Log</h4>
      <div className="log-entries">
        {log.length === 0 ? (
          <p className="log-empty">No actions yet...</p>
        ) : (
          log.map((entry, index) => (
            <p key={index} className="log-entry">
              <span className="log-turn">Turn {Math.floor(index / 2) + 1}:</span> {entry}
            </p>
          ))
        )}
      </div>
    </div>
  );
}

export default GameLog;