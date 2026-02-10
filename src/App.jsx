import { useState, useEffect, useMemo } from "react";
import "./App.css";
import { startLogcat, stopLogcat, onLogMessage, getDevices } from "./lib/adb";
import { parseLogLine } from "./lib/logParser";
import LogViewer from "./components/LogViewer";
import FilterBar from "./components/FilterBar";
import { save } from '@tauri-apps/plugin-dialog';
import { writeTextFile } from '@tauri-apps/plugin-fs';

function App() {
  const [logs, setLogs] = useState([]);
  const [isLogging, setIsLogging] = useState(false);
  const [error, setError] = useState(null);
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [autoScroll, setAutoScroll] = useState(true);

  const [filter, setFilter] = useState({
    search: "",
    level: "",
    tag: "",
    pid: ""
  });

  // Maximum logs to keep in memory
  const MAX_LOGS = 10000;

  useEffect(() => {
    // Return saved filter from localstorage if any
    const saved = localStorage.getItem("sergios-log-filter");
    if (saved) {
      try {
        setFilter(JSON.parse(saved));
      } catch (e) { }
    }

    // Fetch devices on mount
    loadDevices();

    let unlisten;

    const setupListener = async () => {
      unlisten = await onLogMessage((msg) => {
        const parsed = parseLogLine(msg);
        setLogs((prevLogs) => {
          const newLogs = [...prevLogs, parsed];
          if (newLogs.length > MAX_LOGS) {
            return newLogs.slice(newLogs.length - MAX_LOGS);
          }
          return newLogs;
        });
      });
    };

    setupListener();

    return () => {
      if (unlisten) unlisten();
    };
  }, []);

  // Persist filters
  useEffect(() => {
    localStorage.setItem("sergios-log-filter", JSON.stringify(filter));
  }, [filter]);

  const loadDevices = async () => {
    try {
      const devs = await getDevices();
      setDevices(devs);
      if (devs.length > 0 && !selectedDevice) {
        setSelectedDevice(devs[0].id);
      }
    } catch (e) {
      console.error("Failed to load devices", e);
    }
  };

  const handleStart = async () => {
    try {
      setError(null);
      await startLogcat(selectedDevice);
      setIsLogging(true);
    } catch (err) {
      console.error(err);
      setError(err.toString());
    }
  };

  const handleStop = async () => {
    try {
      await stopLogcat();
      setIsLogging(false);
    } catch (err) {
      console.error(err);
      setError(err.toString());
    }
  };

  const handleClear = () => {
    setLogs([]);
  };

  const handleSave = async () => {
    try {
      const path = await save({
        filters: [{
          name: 'Log Files',
          extensions: ['log', 'txt']
        }]
      });

      if (!path) return;

      // Convert logs to string
      const content = filteredLogs.map(l => {
        if (l.timestamp) {
          return `${l.timestamp} ${l.pid} ${l.tid} ${l.level} ${l.tag}: ${l.message}`;
        }
        return l.raw || l;
      }).join('\n');

      await writeTextFile(path, content);
    } catch (err) {
      console.error(err);
      setError("Failed to save: " + err.toString());
    }
  };

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      if (!log.timestamp) {
        const searchLower = filter.search.toLowerCase();
        return !filter.search || (log.raw || "").toLowerCase().includes(searchLower);
      }

      if (filter.level && log.level !== filter.level) return false;
      if (filter.tag && !log.tag.toLowerCase().includes(filter.tag.toLowerCase())) return false;
      if (filter.pid && log.pid !== filter.pid) return false;

      if (filter.search) {
        const searchLower = filter.search.toLowerCase();
        return (
          log.message?.toLowerCase().includes(searchLower) ||
          log.tag?.toLowerCase().includes(searchLower) ||
          (log.raw || "").toLowerCase().includes(searchLower)
        );
      }

      return true;
    });
  }, [logs, filter]);

  return (
    <div className="container">
      <header>
        <h1>Sergios Magic Wand</h1>

        <div className="device-selector" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <select
            value={selectedDevice || ""}
            onChange={(e) => setSelectedDevice(e.target.value)}
            disabled={isLogging}
            className="device-dropdown"
          >
            {devices.length === 0 && <option value="">No devices found</option>}
            {devices.map(d => (
              <option key={d.id} value={d.id}>{d.id} ({d.state})</option>
            ))}
          </select>
          <button onClick={loadDevices} disabled={isLogging} title="Refresh Devices">↻</button>
        </div>

        <div className="controls">
          {!isLogging ? (
            <button onClick={handleStart} style={{ borderColor: 'green' }} disabled={!selectedDevice}>Start</button>
          ) : (
            <button onClick={handleStop} style={{ borderColor: 'red' }}>Stop</button>
          )}
          <button onClick={handleClear}>Clear</button>
          <button onClick={handleSave}>Save</button>
          <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem' }}>
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
            />
            Auto-Scroll
          </label>
        </div>
      </header>

      <FilterBar filter={filter} onFilterChange={setFilter} />

      {error && <div className="error-banner">Error: {error}</div>}

      <div className="log-content">
        <LogViewer logs={filteredLogs} autoScroll={autoScroll} />
      </div>
    </div>
  );
}

export default App;
