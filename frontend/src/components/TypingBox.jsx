 // frontend/src/components/TypingBox.jsx
import { useState, useEffect, useRef } from 'react';

const TypingBox = ({ testText, onProgress, onComplete, isMultiplayer = false }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [isActive, setIsActive] = useState(false);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [errors, setErrors] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (isActive && startTime) {
      const interval = setInterval(() => {
        const timeElapsed = (Date.now() - startTime) / 60000;
        const wordsTyped = currentIndex / 5;
        const currentWpm = Math.round(wordsTyped / timeElapsed) || 0;
        const currentAccuracy = Math.round(((currentIndex - errors) / currentIndex) * 100) || 100;
        
        setWpm(currentWpm);
        setAccuracy(currentAccuracy);
        
        onProgress?.({ wpm: currentWpm, accuracy: currentAccuracy, progress: (currentIndex / testText.length) * 100 });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isActive, startTime, currentIndex, errors, testText.length, onProgress]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    
    if (!isActive && value.length > 0) {
      setIsActive(true);
      setStartTime(Date.now());
    }

    if (value.length > testText.length) return;

    setUserInput(value);
    setCurrentIndex(value.length);

    let errorCount = 0;
    for (let i = 0; i < value.length; i++) {
      if (value[i] !== testText[i]) errorCount++;
    }
    setErrors(errorCount);

    if (value.length === testText.length) {
      setIsActive(false);
      const finalTime = (Date.now() - startTime) / 60000;
      const finalWpm = Math.round((testText.length / 5) / finalTime);
      const finalAccuracy = Math.round(((value.length - errorCount) / value.length) * 100);
      
      onComplete?.({
        wpm: finalWpm,
        accuracy: finalAccuracy,
        time: finalTime * 60,
        errors: errorCount
      });
    }
  };

  const resetTest = () => {
    setCurrentIndex(0);
    setUserInput('');
    setStartTime(null);
    setIsActive(false);
    setWpm(0);
    setAccuracy(100);
    setErrors(0);
    inputRef.current?.focus();
  };

  const renderText = () => {
    return testText.split('').map((char, index) => {
      let className = 'relative ';
      
      if (index < currentIndex) {
        className += userInput[index] === char ? 'text-white bg-yellow-500/20 ' : 'text-white bg-red-500/30 rounded-sm ';
      } else if (index === currentIndex) {
        className += 'bg-yellow-500 text-black animate-pulse ';
      } else {
        className += 'text-gray-500 ';
      }

      return (
        <span key={index} className={className}>
          {char}
        </span>
      );
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-900 rounded-xl shadow-2xl">
      {/* Stats */}
      <div className="flex justify-center gap-8 mb-8 p-6 bg-gray-800 rounded-lg">
        <div className="text-center">
          <div className="text-xs text-gray-400 uppercase font-bold mb-1">WPM</div>
          <div className="text-2xl text-yellow-500 font-bold">{wpm}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400 uppercase font-bold mb-1">Accuracy</div>
          <div className="text-2xl text-yellow-500 font-bold">{accuracy}%</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400 uppercase font-bold mb-1">Errors</div>
          <div className="text-2xl text-yellow-500 font-bold">{errors}</div>
        </div>
      </div>

      {/* Text Display */}
      <div className="text-xl leading-relaxed mb-6 p-8 bg-gray-800 rounded-lg font-mono text-gray-500 min-h-48 select-none">
        {renderText()}
      </div>

      {/* Input */}
      <input
        ref={inputRef}
        type="text"
        value={userInput}
        onChange={handleInputChange}
        className="w-full p-4 text-lg bg-gray-700 border-2 border-gray-600 rounded-lg text-white outline-none focus:border-yellow-500 font-mono mb-6"
        placeholder={isActive ? "" : "Start typing to begin..."}
        disabled={currentIndex === testText.length}
      />

      {/* Controls */}
      <div className="flex justify-between items-center">
        <button
          onClick={resetTest}
          className="bg-yellow-500 text-black px-6 py-3 rounded-lg font-bold hover:bg-yellow-400 transition-all hover:-translate-y-1"
        >
          Reset Test
        </button>
        <div className="text-gray-400">
          Progress: {Math.round((currentIndex / testText.length) * 100)}%
        </div>
      </div>
    </div>
  );
};

export default TypingBox;