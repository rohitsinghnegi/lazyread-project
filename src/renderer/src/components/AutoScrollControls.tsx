import React from 'react';
import { Play, Pause, Gauge, Settings2 } from 'lucide-react';

interface AutoScrollControlsProps {
    isScrolling: boolean;
    speed: number;
    wpm: number;
    useWpm: boolean;
    onToggle: () => void;
    onSpeedChange: (speed: number) => void;
    onWpmChange: (wpm: number) => void;
    onUseWpmChange: (useWpm: boolean) => void;
}

export default function AutoScrollControls({
    isScrolling,
    speed,
    wpm,
    useWpm,
    onToggle,
    onSpeedChange,
    onWpmChange,
    onUseWpmChange
}: AutoScrollControlsProps): JSX.Element {
    return (
        <div className="auto-scroll-controls">
            <div className="scroll-header">
                <span className="label">Auto Scroll</span>
                <button
                    onClick={onToggle}
                    className={`neu-btn ${isScrolling ? 'active' : ''}`}
                    title={isScrolling ? "Stop Auto-scroll" : "Start Auto-scroll"}
                    style={{ width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                    {isScrolling ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" style={{ marginLeft: '2px' }} />}
                </button>
            </div>

            <div className="scroll-settings">
                <div className="mode-toggle-neu">
                    <button
                        className={`mode-btn ${useWpm ? 'active' : ''}`}
                        onClick={() => onUseWpmChange(true)}
                    >
                        WPM
                    </button>
                    <button
                        className={`mode-btn ${!useWpm ? 'active' : ''}`}
                        onClick={() => onUseWpmChange(false)}
                    >
                        Manual
                    </button>
                </div>

                {useWpm ? (
                    <div className="control-group-neu">
                        <Gauge size={18} className="icon" />
                        <input
                            type="number"
                            min="50"
                            max="1000"
                            step="10"
                            value={wpm}
                            onChange={(e) => onWpmChange(Number(e.target.value))}
                            className="neu-input"
                        />
                        <span className="unit">wpm</span>
                    </div>
                ) : (
                    <div className="control-group-neu">
                        <Settings2 size={18} className="icon" />
                        <input
                            type="range"
                            min="1"
                            max="100"
                            value={speed}
                            onChange={(e) => onSpeedChange(Number(e.target.value))}
                            className="neu-slider"
                        />
                        <span className="unit">{speed}%</span>
                    </div>
                )}
            </div>
        </div>
    );
}
