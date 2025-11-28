import React from 'react';
import { Moon, Sun, Monitor, Eye } from 'lucide-react';

export type Theme = 'light' | 'dark' | 'sepia' | 'amoled';

interface SettingsPanelProps {
    theme: Theme;
    onThemeChange: (theme: Theme) => void;
    fontSize: number;
    onFontSizeChange: (size: number) => void;
    lineHeight: number;
    onLineHeightChange: (height: number) => void;
    isDyslexic: boolean;
    onDyslexicChange: (isDyslexic: boolean) => void;
}

export default function SettingsPanel({
    theme,
    onThemeChange,
    fontSize,
    onFontSizeChange,
    lineHeight,
    onLineHeightChange,
    isDyslexic,
    onDyslexicChange
}: SettingsPanelProps) {
    return (
        <div className="settings-panel">
            <div className="setting-group">
                <h3>Theme</h3>
                <div className="theme-options">
                    <button
                        className={`theme-btn light ${theme === 'light' ? 'active' : ''}`}
                        onClick={() => onThemeChange('light')}
                        title="Light"
                    >
                        <Sun size={20} />
                    </button>
                    <button
                        className={`theme-btn sepia ${theme === 'sepia' ? 'active' : ''}`}
                        onClick={() => onThemeChange('sepia')}
                        title="Sepia"
                    >
                        <Eye size={20} />
                    </button>
                    <button
                        className={`theme-btn dark ${theme === 'dark' ? 'active' : ''}`}
                        onClick={() => onThemeChange('dark')}
                        title="Dark"
                    >
                        <Moon size={20} />
                    </button>
                    <button
                        className={`theme-btn amoled ${theme === 'amoled' ? 'active' : ''}`}
                        onClick={() => onThemeChange('amoled')}
                        title="AMOLED"
                    >
                        <Monitor size={20} />
                    </button>
                </div>
            </div>

            <div className="setting-group">
                <h3>Typography</h3>
                <div className="control-row">
                    <span>Font Size</span>
                    <div className="control-actions">
                        <button onClick={() => onFontSizeChange(Math.max(12, fontSize - 2))}>-</button>
                        <span className="value">{fontSize}px</span>
                        <button onClick={() => onFontSizeChange(Math.min(32, fontSize + 2))}>+</button>
                    </div>
                </div>
                <div className="control-row">
                    <span>Line Height</span>
                    <div className="control-actions">
                        <button onClick={() => onLineHeightChange(Math.max(1.0, lineHeight - 0.1))}>-</button>
                        <span className="value">{lineHeight.toFixed(1)}</span>
                        <button onClick={() => onLineHeightChange(Math.min(2.5, lineHeight + 0.1))}>+</button>
                    </div>
                </div>
            </div>

            <div className="setting-group">
                <h3>Accessibility</h3>
                <div className="control-row">
                    <span>Dyslexic Font</span>
                    <label className="switch">
                        <input
                            type="checkbox"
                            checked={isDyslexic}
                            onChange={(e) => onDyslexicChange(e.target.checked)}
                        />
                        <span className="slider round"></span>
                    </label>
                </div>
            </div>
        </div>
    );
}
