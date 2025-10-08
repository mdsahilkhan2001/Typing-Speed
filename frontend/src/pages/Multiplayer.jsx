       import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import TypingBox from '../components/TypingBox';

const Multiplayer = () => {
  const navigate = useNavigate();
  const [socket, setSocket] = useState(null);
  const [roomCode, setRoomCode] = useState('');
  const [isInRoom, setIsInRoom] = useState(false);
  const [username, setUsername] = useState('');
  const [players, setPlayers] = useState([]);
  const [gameState, setGameState] = useState('waiting'); // waiting, playing, finished
  const [testText, setTestText] = useState('');
  const [messages, setMessages] = useState([]);
  const [isHost, setIsHost] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Get user info
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    if (!userData.username) {
      navigate('/login');
      return;
    }
    setUsername(userData.username);

    // Initialize socket connection
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    // Socket event listeners
    newSocket.on('connect', () => {
      console.log('Connected to server');
    });

    newSocket.on('message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    newSocket.on('playersUpdate', (updatedPlayers) => {
      setPlayers(updatedPlayers);
    });

    newSocket.on('progressUpdate', ({ username: playerName, wpm, accuracy }) => {
      setPlayers(prev => prev.map(player => 
        player.username === playerName 
          ? { ...player, wpm, accuracy }
          : player
      ));
    });

    newSocket.on('testFinished', ({ username: playerName, wpm, accuracy }) => {
      setPlayers(prev => prev.map(player => 
        player.username === playerName 
          ? { ...player, wpm, accuracy, finished: true }
          : player
      ));
    });

    newSocket.on('gameStarted', ({ text, players: roomPlayers }) => {
      setTestText(text);
      setPlayers(roomPlayers);
      setGameState('playing');
    });

    newSocket.on('gameFinished', ({ results }) => {
      setPlayers(results);
      setGameState('finished');
    });

    newSocket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      setError('Failed to connect to server');
    });

    return () => newSocket.close();
  }, [navigate]);

  const generateRoomCode = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomCode(code);
  };

  const createRoom = async () => {
    if (!roomCode || !username) return;
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/room/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ roomCode, username })
      });

      const data = await response.json();

      if (response.ok) {
        socket.emit('joinRoom', { roomCode, username });
        setIsInRoom(true);
        setIsHost(true);
        setPlayers([{ username, wpm: 0, accuracy: 100, finished: false, isHost: true }]);
        setMessages([`Room ${roomCode} created successfully`]);
      } else {
        setError(data.message || 'Failed to create room');
      }
    } catch (error) {
      console.error('Failed to create room:', error);
      setError('Failed to create room. Make sure the server is running.');
    }
  };

  const joinRoom = async () => {
    if (!roomCode || !username) return;
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/room/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ roomCode, username })
      });

      const data = await response.json();

      if (response.ok) {
        socket.emit('joinRoom', { roomCode, username });
        setIsInRoom(true);
        setIsHost(false);
        setPlayers(data.players || []);
        setGameState(data.gameState || 'waiting');
        setMessages([`Joined room ${roomCode} successfully`]);
      } else {
        setError(data.message || 'Failed to join room');
      }
    } catch (error) {
      console.error('Failed to join room:', error);
      setError('Failed to join room. Make sure the server is running.');
    }
  };

  const startGame = async () => {
    if (!isHost) return;
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/room/start-game', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ roomCode })
      });

      const data = await response.json();

      if (response.ok) {
        socket.emit('gameStarted', { roomCode, text: data.testText, players });
      } else {
        setError(data.message || 'Failed to start game');
      }
    } catch (error) {
      console.error('Failed to start game:', error);
      setError('Failed to start game');
    }
  };

  const handleTypingProgress = (progress) => {
    socket.emit('typingProgress', {
      roomCode,
      username,
      wpm: progress.wpm,
      accuracy: progress.accuracy
    });
  };

  const handleTestComplete = (result) => {
    socket.emit('finishTest', {
      roomCode,
      username,
      wpm: result.wpm,
      accuracy: result.accuracy
    });
  };

  const leaveRoom = () => {
    setIsInRoom(false);
    setGameState('waiting');
    setPlayers([]);
    setMessages([]);
    setRoomCode('');
    setIsHost(false);
    setError('');
  };

  const playAgain = () => {
    setGameState('waiting');
    setTestText('');
    setPlayers(prev => prev.map(player => ({
      ...player,
      wpm: 0,
      accuracy: 100,
      finished: false
    })));
  };

  if (!isInRoom) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-8">
        <div className="multiplayer-header mb-8">
          <button 
            onClick={() => navigate('/')} 
            className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded mb-4"
          >
            ← Back to Home
          </button>
          <h1 className="text-4xl font-bold text-center">Play with Friends</h1>
        </div>

        {error && (
          <div className="bg-red-600 text-white p-3 rounded mb-4 max-w-md mx-auto">
            {error}
          </div>
        )}

        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
          <div className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-2xl font-bold mb-4">Create Room</h2>
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter room code"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  className="flex-1 p-3 bg-gray-700 rounded text-white"
                />
                <button 
                  onClick={generateRoomCode}
                  className="bg-yellow-600 hover:bg-yellow-500 px-4 py-3 rounded"
                >
                  Generate
                </button>
              </div>
              <button 
                onClick={createRoom} 
                disabled={!roomCode}
                className="w-full bg-green-600 hover:bg-green-500 disabled:bg-gray-600 p-3 rounded font-bold"
              >
                Create Room
              </button>
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-2xl font-bold mb-4">Join Room</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Enter room code"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="w-full p-3 bg-gray-700 rounded text-white"
              />
              <button 
                onClick={joinRoom} 
                disabled={!roomCode}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 p-3 rounded font-bold"
              >
                Join Room
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="multiplayer-header mb-8">
        <button 
          onClick={leaveRoom}
          className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded mb-4"
        >
          ← Leave Room
        </button>
        <h1 className="text-4xl font-bold text-center">Room: {roomCode}</h1>
      </div>

      {error && (
        <div className="bg-red-600 text-white p-3 rounded mb-4 max-w-md mx-auto">
          {error}
        </div>
      )}

      <div className="max-w-6xl mx-auto grid lg:grid-cols-4 gap-6">
        {/* Players Sidebar */}
        <div className="lg:col-span-1 bg-gray-800 p-4 rounded-lg">
          <h3 className="text-xl font-bold mb-4">Players ({players.length})</h3>
          <div className="space-y-3">
            {players.map((player, index) => (
              <div 
                key={index} 
                className={`p-3 rounded ${player.finished ? 'bg-green-700' : 'bg-gray-700'}`}
              >
                <div className="font-bold">
                  {player.username} 
                  {player.isHost && <span className="text-yellow-400 text-sm"> (Host)</span>}
                </div>
                <div className="text-sm text-gray-300">
                  <div>WPM: {player.wpm}</div>
                  <div>Acc: {player.accuracy}%</div>
                </div>
                {player.finished && (
                  <div className="text-green-400 text-sm">✓ Finished</div>
                )}
              </div>
            ))}
          </div>

          {gameState === 'waiting' && isHost && (
            <button 
              onClick={startGame}
              className="w-full bg-green-600 hover:bg-green-500 p-3 rounded font-bold mt-4"
            >
              Start Game
            </button>
          )}

          <div className="mt-6">
            <h4 className="font-bold mb-2">Messages</h4>
            <div className="bg-gray-700 rounded p-2 max-h-32 overflow-y-auto">
              {messages.slice(-5).map((message, index) => (
                <div key={index} className="text-sm text-gray-300 mb-1">
                  {message}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Typing Area */}
        <div className="lg:col-span-3">
          {gameState === 'waiting' && (
            <div className="text-center py-20">
              <h2 className="text-3xl font-bold mb-4">Waiting for game to start...</h2>
              <p className="text-gray-400">
                {isHost ? "Click 'Start Game' when everyone is ready!" : "Waiting for host to start the game..."}
              </p>
            </div>
          )}

          {gameState === 'playing' && (
            <TypingBox
              testText={testText}
              onProgress={handleTypingProgress}
              onComplete={handleTestComplete}
              isMultiplayer={true}
            />
          )}

          {gameState === 'finished' && (
            <div className="text-center py-8">
              <h2 className="text-3xl font-bold mb-6">Race Complete! 🏁</h2>
              <div className="bg-gray-800 rounded-lg p-6 mb-6">
                <h3 className="text-xl font-bold mb-4">Final Results</h3>
                {players
                  .sort((a, b) => b.wpm - a.wpm)
                  .map((player, index) => (
                    <div 
                      key={index} 
                      className={`flex justify-between items-center p-3 rounded mb-2 ${
                        index === 0 ? 'bg-yellow-600' : 'bg-gray-700'
                      }`}
                    >
                      <span className="font-bold">
                        #{index + 1} {player.username}
                        {index === 0 && <span className="ml-2">👑</span>}
                      </span>
                      <span>
                        {player.wpm} WPM | {player.accuracy}% Acc
                      </span>
                    </div>
                  ))}
              </div>
              {isHost && (
                <button 
                  onClick={playAgain}
                  className="bg-green-600 hover:bg-green-500 px-6 py-3 rounded font-bold"
                >
                  Play Again
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Multiplayer;