import { useState, useEffect } from 'react';
import { StorageService, Book } from '../services/StorageService';
import { Plus, BookOpen, Trash2, Clock, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { pdfjs } from 'react-pdf';

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

export default function Library(): JSX.Element {
    const [books, setBooks] = useState<Book[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hoveredBook, setHoveredBook] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        loadBooks();
    }, []);

    async function loadBooks() {
        setIsLoading(true);
        const loadedBooks = await StorageService.getBooks();
        setBooks(loadedBooks);
        setIsLoading(false);
    }

    async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        if (file) {
            setIsLoading(true);
            try {
                const newBook = await StorageService.addBook(file);
                setBooks(prev => [newBook, ...prev]);
            } catch (error) {
                console.error("Failed to add book:", error);
            } finally {
                setIsLoading(false);
            }
        }
    }

    async function handleDelete(id: string, e: React.MouseEvent) {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this book?')) {
            await StorageService.deleteBook(id);
            setBooks(prev => prev.filter(b => b.id !== id));
        }
    }

    return (
        <div className="library-container">
            <header className="library-header">
                <h1>My Library</h1>
                <label className="add-book-btn">
                    <Plus size={20} />
                    <span>Add Book</span>
                    <input type="file" accept=".pdf" onChange={handleFileUpload} hidden />
                </label>
            </header>

            {isLoading ? (
                <div className="loading">Loading library...</div>
            ) : (
                <div className="books-grid">
                    {books.length === 0 ? (
                        <div className="empty-state">
                            <BookOpen size={48} opacity={0.5} />
                            <p>No books yet. Add one to start reading!</p>
                        </div>
                    ) : (
                        books.map((book, index) => (
                            <div
                                key={book.id || index}
                                className="book-card-wrapper"
                                onMouseEnter={() => setHoveredBook(book.id)}
                                onMouseLeave={() => setHoveredBook(null)}
                            >
                                <motion.div
                                    className="book-card"
                                    whileHover={{ y: -5 }}
                                    onClick={() => navigate(`/read/${book.id}`)}
                                >
                                    <div className="book-cover">
                                        {book.cover ? (
                                            <img src={book.cover} alt={book.title} />
                                        ) : (
                                            <div className="placeholder-cover" style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#333', color: '#666' }}>
                                                <BookOpen size={48} />
                                            </div>
                                        )}

                                        {/* Preview Overlay */}
                                        <div className={`book-preview-overlay ${hoveredBook === book.id ? 'visible' : ''}`} style={{ opacity: hoveredBook === book.id ? 1 : 0 }}>
                                            <div className="preview-content">
                                                <Eye size={32} />
                                                <span className="preview-btn">Continue Reading</span>
                                                {book.progress && (
                                                    <span className="preview-page">Page {book.progress.page}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="book-info">
                                        <div>
                                            <h3>{book.title}</h3>
                                            {book.lastRead && (
                                                <div className="last-read">
                                                    <Clock size={12} />
                                                    <span>{new Date(book.lastRead).toLocaleDateString()}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Progress Bar */}
                                        {book.progress && (
                                            <div style={{ marginTop: '10px', width: '100%', height: '4px', background: 'rgba(0,0,0,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                                                <div style={{
                                                    width: `${(book.progress.page / (book.totalPages || 1)) * 100}%`,
                                                    height: '100%',
                                                    background: 'var(--primary-color)'
                                                }} />
                                            </div>
                                        )}

                                        <button
                                            className="delete-btn"
                                            onClick={(e) => handleDelete(book.id, e)}
                                            title="Delete Book"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
