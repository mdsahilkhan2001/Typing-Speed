// frontend/src/pages/Home.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TypingBox from '../components/TypingBox';

const Home = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [testText, setTestText] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [showResults, setShowResults] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const sampleTexts = {
    easy: "The quick brown fox jumps over the lazy dog. This is a simple test to check your typing speed and accuracy. Keep practicing to improve your skills.",
    medium: "In a hole in the ground there lived a hobbit. Not a nasty, dirty, wet hole, filled with the ends of worms and an oozy smell, nor yet a dry, bare, sandy hole with nothing in it to sit down on or to eat.",
    hard: "The simultaneous implementation of multithreaded algorithms requires careful consideration of synchronization mechanisms, deadlock prevention, and optimal resource allocation strategies to ensure maximum throughput and minimal latency."
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      setUser(userData);
    }
    setTestText(sampleTexts[difficulty]);
  }, [difficulty]);

  const handleTestComplete = async (result) => {
    setLastResult(result);
    setShowResults(true);
    
    if (user) {
      try {
        await fetch('/api/test/save-result', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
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
    const words = [
      'the', 'quick', 'brown', 'fox', 'jumps', 'over', 'lazy', 'dog', 'and', 'you', 
      'can', 'type', 'this', 'test', 'with', 'some', 'random', 'words', 'to', 'practice', 
      'your', 'typing', 'speed', 'accuracy', 'keyboard', 'fingers', 'muscle', 'memory',
      'improvement', 'daily', 'exercise', 'focus', 'concentrate', 'better', 'faster'
    ];
    const wordCount = difficulty === 'easy' ? 20 : difficulty === 'medium' ? 35 : 50;
    const randomText = Array.from({ length: wordCount }, () => 
      words[Math.floor(Math.random() * words.length)]
    ).join(' ');
    setTestText(randomText);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white">
      {/* Header */}
      <header className="flex justify-between items-center p-6 bg-gray-800/80 backdrop-blur border-b border-gray-700">
        <div>
          <h1 className="text-3xl font-bold text-yellow-500">Sahi TypeSpeed</h1>
          <span className="text-gray-400 text-sm">Test your typing skills</span>
        </div>
        
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-gray-300">Welcome, {user.username}!</span>
              <button 
                onClick={() => navigate('/analytics')} 
                className="bg-yellow-500 text-black px-4 py-2 rounded-lg font-bold hover:bg-yellow-400 transition-colors"
              >
                Analytics
              </button>
              <button 
                onClick={handleLogout}
                className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-red-500 transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-3">
              <button 
                onClick={() => navigate('/login')} 
                className="border border-yellow-500 text-yellow-500 px-4 py-2 rounded-lg font-bold hover:bg-yellow-500 hover:text-black transition-colors"
              >
                Login
              </button>
              <button 
                onClick={() => navigate('/register')} 
                className="bg-yellow-500 text-black px-4 py-2 rounded-lg font-bold hover:bg-yellow-400 transition-colors"
              >
                Register
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="p-8 max-w-6xl mx-auto">
        {/* Game Mode Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <button 
            onClick={() => navigate('/single-player')} 
            className="bg-gray-800/50 border-2 border-gray-700 rounded-xl p-8 text-center hover:border-yellow-500 hover:-translate-y-2 transition-all duration-300 group"
          >
            <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">⚡</div>
            <div className="text-xl font-bold text-yellow-500 mb-2">Single Player</div>
            <div className="text-gray-400">Practice alone and improve your skills</div>
          </button>
          
          <button 
            onClick={() => navigate('/multiplayer')} 
            className={`bg-gray-800/50 border-2 border-gray-700 rounded-xl p-8 text-center transition-all duration-300 group ${
              user ? 'hover:border-yellow-500 hover:-translate-y-2' : 'opacity-50 cursor-not-allowed'
            }`}
            disabled={!user}
          >
            <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">👥</div>
            <div className="text-xl font-bold text-yellow-500 mb-2">Play with Friends</div>
            <div className="text-gray-400">
              {user ? 'Race against friends in real-time' : 'Login required to play with friends'}
            </div>
          </button>
        </div>

        {/* Quick Test Settings */}
        <div className="flex justify-center items-center gap-6 mb-8 p-6 bg-gray-800/50 rounded-xl backdrop-blur">
          <div className="flex items-center gap-3">
            <label className="text-yellow-500 font-bold text-lg">Difficulty:</label>
            <select 
              value={difficulty} 
              onChange={(e) => setDifficulty(e.target.value)}
              className="bg-gray-700 text-white border border-gray-600 rounded-lg px-4 py-2 focus:border-yellow-500 outline-none transition-colors"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          
          <button 
            onClick={generateRandomText} 
            className="bg-yellow-500 text-black px-6 py-2 rounded-lg font-bold hover:bg-yellow-400 transition-colors"
          >
            Random Text
          </button>

          <div className="text-gray-400 text-sm">
            Words: ~{difficulty === 'easy' ? '20' : difficulty === 'medium' ? '35' : '50'}
          </div>
        </div>

        {/* Quick Test Section */}
        <div className="mb-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-yellow-500 mb-2">Quick Typing Test</h2>
            <p className="text-gray-400">Test your typing speed right here on the homepage</p>
          </div>

          {!showResults ? (
            <TypingBox 
              testText={testText} 
              onComplete={handleTestComplete}
            />
          ) : (
            <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
              <div className="bg-gray-800 p-8 rounded-xl max-w-lg w-full border border-gray-700">
                <h2 className="text-2xl font-bold text-yellow-500 mb-6 text-center">Test Complete! 🎉</h2>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="text-center p-4 bg-gray-700 rounded-lg">
                    <div className="text-xs text-gray-400 uppercase font-bold mb-1">WPM</div>
                    <div className="text-3xl text-yellow-500 font-bold">{lastResult?.wpm}</div>
                  </div>
                  <div className="text-center p-4 bg-gray-700 rounded-lg">
                    <div className="text-xs text-gray-400 uppercase font-bold mb-1">Accuracy</div>
                    <div className="text-3xl text-green-500 font-bold">{lastResult?.accuracy}%</div>
                  </div>
                  <div className="text-center p-4 bg-gray-700 rounded-lg">
                    <div className="text-xs text-gray-400 uppercase font-bold mb-1">Errors</div>
                    <div className="text-3xl text-red-500 font-bold">{lastResult?.errors}</div>
                  </div>
                  <div className="text-center p-4 bg-gray-700 rounded-lg">
                    <div className="text-xs text-gray-400 uppercase font-bold mb-1">Time</div>
                    <div className="text-3xl text-blue-500 font-bold">{Math.round(lastResult?.time)}s</div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={startNewTest} 
                    className="flex-1 bg-yellow-500 text-black py-3 rounded-lg font-bold hover:bg-yellow-400 transition-colors"
                  >
                    Try Again
                  </button>
                  {user && (
                    <button 
                      onClick={() => navigate('/analytics')} 
                      className="flex-1 border border-yellow-500 text-yellow-500 py-3 rounded-lg font-bold hover:bg-yellow-500 hover:text-black transition-colors"
                    >
                      View Analytics
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800/30 p-6 rounded-xl border border-gray-700">
            <div className="text-2xl mb-3">📊</div>
            <h3 className="text-lg font-bold text-yellow-500 mb-2">Track Progress</h3>
            <p className="text-gray-400 text-sm">
              {user ? 'View detailed analytics of your typing performance' : 'Sign up to track your progress over time'}
            </p>
          </div>
          
          <div className="bg-gray-800/30 p-6 rounded-xl border border-gray-700">
            <div className="text-2xl mb-3">🏆</div>
            <h3 className="text-lg font-bold text-yellow-500 mb-2">Compete</h3>
            <p className="text-gray-400 text-sm">
              Race against friends in real-time multiplayer typing competitions
            </p>
          </div>
          
          <div className="bg-gray-800/30 p-6 rounded-xl border border-gray-700">
            <div className="text-2xl mb-3">🎯</div>
            <h3 className="text-lg font-bold text-yellow-500 mb-2">Improve</h3>
            <p className="text-gray-400 text-sm">
              Practice with different difficulty levels and random text generation
            </p>
          </div>
        </div>

        {user && (
          <div className="mt-8 text-center p-6 bg-gray-800/30 rounded-xl border border-gray-700">
            <h3 className="text-lg font-bold text-yellow-500 mb-2">Welcome back, {user.username}! 👋</h3>
            <p className="text-gray-400 mb-4">Ready to improve your typing skills today?</p>
            <div className="flex justify-center gap-4">
              <button 
                onClick={() => navigate('/single-player')}
                className="bg-yellow-500 text-black px-6 py-2 rounded-lg font-bold hover:bg-yellow-400 transition-colors"
              >
                Start Practice
              </button>
              <button 
                onClick={() => navigate('/multiplayer')}
                className="border border-yellow-500 text-yellow-500 px-6 py-2 rounded-lg font-bold hover:bg-yellow-500 hover:text-black transition-colors"
              >
                Play with Friends
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;