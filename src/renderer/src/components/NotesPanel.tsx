import React, { useState } from 'react';
import { Highlight } from '../services/StorageService';
import { X, Trash2, Edit2, Save } from 'lucide-react';

interface NotesPanelProps {
    highlights: Highlight[];
    onClose: () => void;
    onDelete: (id: string) => void;
    onUpdateNote: (id: string, note: string) => void;
    onJumpTo: (page: number) => void;
}

export default function NotesPanel({ highlights, onClose, onDelete, onUpdateNote, onJumpTo }: NotesPanelProps) {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState('');

    const startEditing = (h: Highlight) => {
        setEditingId(h.id);
        setEditValue(h.note || '');
    };

    const saveNote = (id: string) => {
        onUpdateNote(id, editValue);
        setEditingId(null);
    };

    return (
        <div className="notes-panel">
            <div className="notes-header">
                <h2>Notes & Highlights</h2>
                <button className="icon-btn" onClick={onClose}>
                    <X size={20} />
                </button>
            </div>

            <div className="notes-list">
                {highlights.length === 0 ? (
                    <div className="empty-notes">
                        <p>No highlights yet.</p>
                        <small>Select text to add a highlight.</small>
                    </div>
                ) : (
                    highlights.map((h) => (
                        <div key={h.id} className="note-card">
                            <div className="note-meta">
                                <span className="note-page" onClick={() => onJumpTo(h.page)}>
                                    Page {h.page}
                                </span>
                                <span className="note-date">
                                    {new Date(h.createdAt).toLocaleDateString()}
                                </span>
                            </div>

                            <div className="note-highlight" style={{ borderLeftColor: h.color }}>
                                "{h.text}"
                            </div>

                            {editingId === h.id ? (
                                <div className="note-edit-area">
                                    <textarea
                                        value={editValue}
                                        onChange={(e) => setEditValue(e.target.value)}
                                        placeholder="Add a note..."
                                        autoFocus
                                    />
                                    <div className="note-actions">
                                        <button className="save-btn" onClick={() => saveNote(h.id)}>
                                            <Save size={14} /> Save
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="note-content">
                                    {h.note ? (
                                        <p>{h.note}</p>
                                    ) : (
                                        <span className="placeholder-text">No note added</span>
                                    )}
                                    <div className="note-actions">
                                        <button className="action-btn" onClick={() => startEditing(h)}>
                                            <Edit2 size={14} />
                                        </button>
                                        <button className="action-btn delete" onClick={() => onDelete(h.id)}>
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
