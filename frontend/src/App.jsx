import { useState, useEffect } from 'react';
import axios from 'axios';
import LiveAttacksTable from './components/LiveAttacksTable';
import ReplayViewer from './components/ReplayViewer';
import { Shield } from 'lucide-react';

function App() {
  const [selectedIp, setSelectedIp] = useState(null);
  const [replaySteps, setReplaySteps] = useState([]);

  // Fetch replay when IP is selected
  // Fetch replay when IP is selected (with polling)
  useEffect(() => {
    if (!selectedIp) return;

    const fetchReplay = () => {
      axios.get(`http://localhost:8080/api/replay/timeline?ip=${selectedIp}`)
        .then(res => setReplaySteps(res.data))
        .catch(err => console.error(err));
    };

    fetchReplay(); // Initial fetch
    const interval = setInterval(fetchReplay, 2000); // Poll every 2s

    return () => clearInterval(interval);
  }, [selectedIp]);

  const handleSelectIp = (ip) => {
    setSelectedIp(ip);
    // Smooth scroll to top to see details panel on mobile/small screens
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen p-6 grid grid-rows-[auto_1fr] gap-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <header className="glass-header px-6 py-4 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/20 rounded-lg">
            <Shield className="text-primary w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              SecurityWatch
            </h1>
            <p className="text-xs text-gray-400">Intelligent Web Attack Detection System</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            System Online
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full overflow-hidden">
        {/* Left: Live Traffic */}
        <section className="h-full">
          <LiveAttacksTable onSelectIp={handleSelectIp} selectedIp={selectedIp} />
        </section>

        {/* Right: Forensic Replay */}
        <section className="h-full min-h-[500px]">
          <ReplayViewer ip={selectedIp} steps={replaySteps} />
        </section>
      </main>
    </div>
  );
}

export default App;
