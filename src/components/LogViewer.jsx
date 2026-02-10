import { useEffect, useRef } from 'react';
import { Virtuoso } from 'react-virtuoso';

function LogViewer({ logs, autoScroll }) {
    const virtuosoRef = useRef(null);

    const getLevelColor = (level) => {
        switch (level) {
            case 'V': return '#bbbbbb';
            case 'D': return '#29b6f6';
            case 'I': return '#66bb6a';
            case 'W': return '#ffa726';
            case 'E': return '#ef5350';
            case 'A': return '#ba68c8';
            default: return '#cccccc';
        }
    };

    return (
        <div style={{ height: '100%', width: '100%' }}>
            <Virtuoso
                ref={virtuosoRef}
                data={logs}
                followOutput={autoScroll ? 'smooth' : false}
                itemContent={(index, log) => {
                    // If it was a parsed log
                    if (typeof log === 'object' && log.timestamp) {
                        const color = getLevelColor(log.level);
                        return (
                            <div className="log-entry" style={{ display: 'flex', gap: '8px', color: color, padding: '2px 0', fontFamily: 'monospace', fontSize: '13px' }}>
                                <span style={{ minWidth: '130px', color: '#888', flexShrink: 0 }}>{log.timestamp}</span>
                                <span style={{ minWidth: '50px', flexShrink: 0 }}>{log.pid}</span>
                                <span style={{ minWidth: '50px', flexShrink: 0 }}>{log.tid}</span>
                                <span style={{ minWidth: '20px', fontWeight: 'bold', flexShrink: 0 }}>{log.level}</span>
                                <span style={{ minWidth: '120px', fontWeight: 'bold', flexShrink: 0 }}>{log.tag}:</span>
                                <span style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{log.message}</span>
                            </div>
                        )
                    }
                    // Fallback
                    return (
                        <div className="log-entry" style={{ padding: '2px 0', fontFamily: 'monospace', fontSize: '13px' }}>
                            <span className="log-line">{log.raw || log}</span>
                        </div>
                    )
                }}
            />
        </div>
    );
}

export default LogViewer;
