import React from 'react';

interface DefinitionResult {
    synsetOffset: number;
    pos: string;
    lemma: string;
    synonyms: string[];
    gloss: string;
}

interface DefinitionPopupProps {
    word: string;
    definitions: DefinitionResult[];
    position: { x: number; y: number };
    onClose: () => void;
    isLoading: boolean;
}

export default function DefinitionPopup({
    word,
    definitions,
    position,
    onClose,
    isLoading
}: DefinitionPopupProps): JSX.Element {
    return (
        <div
            className="definition-popup"
            style={{
                position: 'fixed',
                top: position.y + 20,
                left: position.x,
                background: '#242424',
                border: '1px solid #444',
                borderRadius: '8px',
                padding: '15px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
                zIndex: 1000,
                maxWidth: '300px',
                maxHeight: '400px',
                overflowY: 'auto',
                color: '#e0e0e0'
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <h3 style={{ margin: 0, textTransform: 'capitalize', color: '#646cff' }}>{word}</h3>
                <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#888', cursor: 'pointer', fontSize: '16px' }}>×</button>
            </div>

            {isLoading ? (
                <p>Loading definition...</p>
            ) : definitions.length > 0 ? (
                <div>
                    {definitions.map((def, index) => (
                        <div key={index} style={{ marginBottom: '10px', borderBottom: '1px solid #333', paddingBottom: '10px' }}>
                            <span style={{ fontStyle: 'italic', color: '#888', fontSize: '0.9em' }}>({def.pos})</span>
                            <p style={{ margin: '5px 0' }}>{def.gloss}</p>
                            {def.synonyms.length > 0 && (
                                <p style={{ fontSize: '0.85em', color: '#aaa' }}>
                                    <strong>Synonyms:</strong> {def.synonyms.join(', ')}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <p>No definition found.</p>
            )}
        </div>
    );
}
