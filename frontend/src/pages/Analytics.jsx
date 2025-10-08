 // frontend/src/pages/Analytics.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Analytics = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ totalTests: 0, avgWpm: 0, avgAccuracy: 0, bestWpm: 0, totalTime: 0 });
  const [chartData, setChartData] = useState([]);
  const [recentTests, setRecentTests] = useState([]);
  const [timeRange, setTimeRange] = useState('7days');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    if (!userData.username) {
      navigate('/login');
      return;
    }
    setUser(userData);
    fetchAnalyticsData();
  }, [navigate, timeRange]);

  const fetchAnalyticsData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const [statsResponse, chartResponse, testsResponse] = await Promise.all([
        fetch(`/api/test/stats?timeRange=${timeRange}`, { headers: { 'Authorization': `Bearer ${token}` }}),
        fetch(`/api/test/chart-data?timeRange=${timeRange}`, { headers: { 'Authorization': `Bearer ${token}` }}),
        fetch('/api/test/recent?limit=10', { headers: { 'Authorization': `Bearer ${token}` }})
      ]);

      const [statsData, chartData, testsData] = await Promise.all([
        statsResponse.json(),
        chartResponse.json(),
        testsResponse.json()
      ]);

      setStats(statsData);
      setChartData(chartData);
      setRecentTests(testsData);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white flex items-center justify-center">
        <div className="text-xl text-gray-400">Loading your analytics...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white">
      {/* Header */}
      <header className="flex items-center justify-between p-6 bg-gray-800/80 backdrop-blur border-b border-gray-700">
        <button onClick={() => navigate('/')} className="bg-gray-700 hover:bg-yellow-500 hover:text-black px-4 py-2 rounded font-bold transition-colors">
          ← Back to Home
        </button>
        <h1 className="text-2xl font-bold text-yellow-500">Your Typing Analytics</h1>
        <select 
          value={timeRange} 
          onChange={(e) => setTimeRange(e.target.value)}
          className="bg-gray-700 border border-gray-600 rounded px-3 py-2 focus:border-yellow-500 outline-none"
        >
          <option value="7days">Last 7 Days</option>
          <option value="30days">Last 30 Days</option>
          <option value="90days">Last 90 Days</option>
          <option value="all">All Time</option>
        </select>
      </header>

      <div className="p-8 max-w-7xl mx-auto space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { icon: '🏆', value: stats.bestWpm, label: 'Best WPM' },
            { icon: '⚡', value: Math.round(stats.avgWpm), label: 'Average WPM' },
            { icon: '🎯', value: Math.round(stats.avgAccuracy) + '%', label: 'Average Accuracy' },
            { icon: '📝', value: stats.totalTests, label: 'Tests Taken' },
            { icon: '⏱️', value: formatTime(stats.totalTime), label: 'Total Time' }
          ].map((stat, index) => (
            <div key={index} className="bg-gray-800 p-6 rounded-xl border border-gray-700 hover:border-yellow-500 transition-colors">
              <div className="text-2xl mb-2">{stat.icon}</div>
              <div className="text-2xl font-bold text-yellow-500">{stat.value}</div>
              <div className="text-xs text-gray-400 uppercase">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="text-lg font-bold text-yellow-500 mb-4">WPM Progress</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" tickFormatter={formatDate} stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelFormatter={(label) => `Date: ${formatDate(label)}`}
                />
                <Line type="monotone" dataKey="wmp" stroke="#EAB308" strokeWidth={3} dot={{ fill: '#EAB308' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="text-lg font-bold text-yellow-500 mb-4">Accuracy Progress</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" tickFormatter={formatDate} stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelFormatter={(label) => `Date: ${formatDate(label)}`}
                />
                <Line type="monotone" dataKey="accuracy" stroke="#10B981" strokeWidth={3} dot={{ fill: '#10B981' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Tests */}
        <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
          <div className="p-6 border-b border-gray-700">
            <h3 className="text-lg font-bold text-yellow-500">Recent Test Results</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th className="text-left p-4 font-bold text-yellow-500">Date</th>
                  <th className="text-left p-4 font-bold text-yellow-500">WPM</th>
                  <th className="text-left p-4 font-bold text-yellow-500">Accuracy</th>
                  <th className="text-left p-4 font-bold text-yellow-500">Errors</th>
                  <th className="text-left p-4 font-bold text-yellow-500">Time</th>
                  <th className="text-left p-4 font-bold text-yellow-500">Difficulty</th>
                </tr>
              </thead>
              <tbody>
                {recentTests.map((test, index) => (
                  <tr key={index} className="border-b border-gray-700 hover:bg-gray-700/50">
                    <td className="p-4">{formatDate(test.createdAt)}</td>
                    <td className="p-4 font-bold text-yellow-500">{test.wpm}</td>
                    <td className="p-4 font-bold text-green-500">{test.accuracy}%</td>
                    <td className="p-4 font-bold text-red-500">{test.errors}</td>
                    <td className="p-4">{Math.round(test.time)}s</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                        test.difficulty === 'easy' ? 'bg-green-900/30 text-green-400' :
                        test.difficulty === 'medium' ? 'bg-yellow-900/30 text-yellow-400' :
                        'bg-red-900/30 text-red-400'
                      }`}>
                        {test.difficulty}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Improvement Tips */}
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
          <h3 className="text-lg font-bold text-yellow-500 mb-4">💡 Tips for Improvement</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: 'Focus on Accuracy', tip: 'Aim for 95%+ accuracy before increasing speed. Muscle memory is key.' },
              { title: 'Practice Daily', tip: 'Consistent 15-20 minute sessions beat long, infrequent practice.' },
              { title: 'Proper Posture', tip: 'Keep fingers on home row and use correct finger placement.' },
              { title: 'Don\'t Look Down', tip: 'Train yourself to type without looking at the keyboard.' }
            ].map((item, index) => (
              <div key={index} className="bg-gray-700 p-4 rounded-lg">
                <h4 className="font-bold text-yellow-500 mb-2">{item.title}</h4>
                <p className="text-sm text-gray-300">{item.tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;