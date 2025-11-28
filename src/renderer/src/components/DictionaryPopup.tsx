import React, { useEffect, useState } from 'react';
import { X, Volume2, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Definition {
    synsetOffset: number;
    pos: string;
    lemma: string;
    synonyms: string[];
    gloss: string;
}

interface DictionaryPopupProps {
    word: string;
    position: { x: number; y: number } | null;
    onClose: () => void;
}

export default function DictionaryPopup({ word, position, onClose }: DictionaryPopupProps): JSX.Element | null {
    const [definitions, setDefinitions] = useState<Definition[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (word) {
            fetchDefinition(word);
        }
    }, [word]);

    async function fetchDefinition(term: string) {
        setLoading(true);
        setError(null);
        try {
            // @ts-ignore
            if (window.api && window.api.getDefinition) {
                // @ts-ignore
                const results = await window.api.getDefinition(term);
                if (results && results.length > 0) {
                    setDefinitions(results);
                } else {
                    setError('No definition found.');
                }
            } else {
                // Mock for browser testing
                console.warn('window.api not found, using mock definition');
                setDefinitions([{
                    synsetOffset: 123,
                    pos: 'n',
                    lemma: term,
                    synonyms: ['example', 'test'],
                    gloss: 'This is a mock definition for browser testing purposes.'
                }]);
            }
        } catch (err) {
            console.error(err);
            setError('Failed to load definition.');
        } finally {
            setLoading(false);
        }
    }

    if (!position) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="dictionary-popup"
                style={{
                    top: position.y + 20,
                    left: Math.min(position.x, window.innerWidth - 320) // Prevent overflow
                }}
            >
                <div className="popup-header">
                    <h3>{word}</h3>
                    <div className="popup-actions">
                        <button className="neu-btn" onClick={() => {
                            const utterance = new SpeechSynthesisUtterance(word);
                            window.speechSynthesis.speak(utterance);
                        }} title="Pronounce">
                            <Volume2 size={16} />
                        </button>
                        <button className="neu-btn" onClick={onClose} title="Close">
                            <X size={16} />
                        </button>
                    </div>
                </div>

                <div className="popup-content">
                    {loading ? (
                        <div className="loading-state">
                            <Loader size={20} className="spin" />
                            <span>Looking up...</span>
                        </div>
                    ) : error ? (
                        <div className="error-state">{error}</div>
                    ) : (
                        <div className="definitions-list">
                            {definitions.map((def, index) => (
                                <div key={index} className="definition-item">
                                    <span className="pos-tag">{def.pos}</span>
                                    <p>{def.gloss}</p>
                                    {def.synonyms.length > 0 && (
                                        <div className="synonyms">
                                            <strong>Synonyms:</strong> {def.synonyms.slice(0, 5).join(', ')}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
