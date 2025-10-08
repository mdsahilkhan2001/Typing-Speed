// frontend/src/pages/SinglePlayer.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TypingBox from '../components/TypingBox';

const SinglePlayer = () => {
  const navigate = useNavigate();
  const [testText, setTestText] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [showResults, setShowResults] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const sampleTexts = {
    easy: "The quick brown fox jumps over the lazy dog. This is a simple test to check your typing speed and accuracy. Keep practicing to improve your skills every day.",
    medium: "In a hole in the ground there lived a hobbit. Not a nasty, dirty, wet hole, filled with the ends of worms and an oozy smell, nor yet a dry, bare, sandy hole with nothing in it to sit down on or to eat.",
    hard: "The simultaneous implementation of multithreaded algorithms requires careful consideration of synchronization mechanisms, deadlock prevention, and optimal resource allocation strategies to ensure maximum throughput and minimal latency in distributed systems."
  };

  useEffect(() => {
    setTestText(sampleTexts[difficulty]);
  }, [difficulty]);

  const handleTestComplete = async (result) => {
    setLastResult(result);
    setShowResults(true);
    
    // Save result if user is logged in
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await fetch('/api/test/save-result', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ ...result, difficulty })
        });
      } catch (error) {
        console.error('Failed to save result:', error);
      }
    }
  };

  const startNewTest = () => {
    setShowResults(false);
    setTestText(sampleTexts[difficulty]);
  };

  const generateRandomText = () => {
    const words = ['the', 'quick', 'brown', 'fox', 'jumps', 'over', 'lazy', 'dog', 'and', 'you', 'can', 'type', 'this', 'test', 'with', 'some', 'random', 'words', 'to', 'practice', 'your', 'typing', 'speed'];
    const wordCount = difficulty === 'easy' ? 25 : difficulty === 'medium' ? 40 : 60;
    const randomText = Array.from({ length: wordCount }, () => words[Math.floor(Math.random() * words.length)]).join(' ');
    setTestText(randomText);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white">
      <header className="flex items-center justify-between p-6 bg-gray-800/80 backdrop-blur border-b border-gray-700">
        <button onClick={() => navigate('/')} className="bg-gray-700 hover:bg-yellow-500 hover:text-black px-4 py-2 rounded font-bold transition-colors">
          ← Back to Home
        </button>
        <h1 className="text-2xl font-bold text-yellow-500">Single Player</h1>
        <div></div>
      </header>

      <main className="p-8 max-w-6xl mx-auto">
        {/* Settings */}
        <div className="flex justify-center items-center gap-6 mb-8 p-4 bg-gray-800 rounded-lg">
          <div className="flex items-center gap-2">
            <label className="text-yellow-500 font-bold">Difficulty:</label>
            <select 
              value={difficulty} 
              onChange={(e) => setDifficulty(e.target.value)}
              className="bg-gray-700 text-white border border-gray-600 rounded px-3 py-1 focus:border-yellow-500 outline-none"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          
          <button 
            onClick={generateRandomText} 
            className="bg-yellow-500 text-black px-4 py-2 rounded font-bold hover:bg-yellow-400"
          >
            Random Text
          </button>
        </div>

        {/* Typing Test */}
        {!showResults ? (
          <TypingBox testText={testText} onComplete={handleTestComplete} />
        ) : (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
            <div className="bg-gray-800 p-8 rounded-xl max-w-md w-full mx-4">
              <h2 className="text-2xl font-bold text-yellow-500 mb-6 text-center">Test Complete!</h2>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="text-center p-4 bg-gray-700 rounded">
                  <div className="text-xs text-gray-400 uppercase mb-1">WPM</div>
                  <div className="text-2xl text-yellow-500 font-bold">{lastResult?.wpm}</div>
                </div>
                <div className="text-center p-4 bg-gray-700 rounded">
                  <div className="text-xs text-gray-400 uppercase mb-1">Accuracy</div>
                  <div className="text-2xl text-yellow-500 font-bold">{lastResult?.accuracy}%</div>
                </div>
                <div className="text-center p-4 bg-gray-700 rounded">
                  <div className="text-xs text-gray-400 uppercase mb-1">Errors</div>
                  <div className="text-2xl text-yellow-500 font-bold">{lastResult?.errors}</div>
                </div>
                <div className="text-center p-4 bg-gray-700 rounded">
                  <div className="text-xs text-gray-400 uppercase mb-1">Time</div>
                  <div className="text-2xl text-yellow-500 font-bold">{Math.round(lastResult?.time)}s</div>
                </div>
              </div>
              <button onClick={startNewTest} className="w-full bg-yellow-500 text-black py-3 rounded font-bold hover:bg-yellow-400">
                Try Again
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default SinglePlayer;