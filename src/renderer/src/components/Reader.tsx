import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StorageService, Book, Highlight } from '../services/StorageService';
import PDFViewer from './PDFViewer';
import AutoScrollControls from './AutoScrollControls';
import PDFControls from './PDFControls';
import SettingsPanel, { Theme } from './SettingsPanel';
import DictionaryPopup from './DictionaryPopup';
import NotesPanel from './NotesPanel';
import SearchPanel, { SearchResult } from './SearchPanel';
import AIPanel from './AIPanel';
import { ArrowLeft, Settings, BookOpen, Search, Sparkles, Volume2, VolumeX, Palette, Eye, EyeOff } from 'lucide-react';

export default function Reader(): JSX.Element {
    const { bookId } = useParams();
    const navigate = useNavigate();
    const [book, setBook] = useState<Book | null>(null);
    const [file, setFile] = useState<File | null>(null);

    // Reader State
    const [isScrolling, setIsScrolling] = useState<boolean>(false);
    const [scrollSpeed, setScrollSpeed] = useState<number>(10); // Pixels per tick (legacy)
    const [wpm, setWpm] = useState<number>(200); // Words Per Minute
    const [useWpm, setUseWpm] = useState<boolean>(true);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [numPages, setNumPages] = useState<number>(0);
    const [scale, setScale] = useState<number>(1.0);
    const [focusMode, setFocusMode] = useState(false);

    // Settings State
    const [showSettings, setShowSettings] = useState(false);
    const [showNotes, setShowNotes] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const [showAI, setShowAI] = useState(false);
    const [theme, setTheme] = useState<Theme>('dark');
    const [fontSize, setFontSize] = useState(16);
    const [lineHeight, setLineHeight] = useState(1.5);
    const [isDyslexic, setIsDyslexic] = useState(false);

    // TTS State
    const [isReading, setIsReading] = useState(false);
    const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

    // Dictionary & Highlight State
    const [selectedWord, setSelectedWord] = useState<string>('');
    const [selectedText, setSelectedText] = useState<string>('');
    const [selectionRange, setSelectionRange] = useState<Range | null>(null);
    const [popupPosition, setPopupPosition] = useState<{ x: number; y: number } | null>(null);
    const [showHighlightMenu, setShowHighlightMenu] = useState(false);

    const scrollIntervalRef = useRef<number | null>(null);
    const pdfContainerRef = useRef<HTMLDivElement | null>(null);
    const pdfDocumentRef = useRef<any>(null);

    // Apply theme and font to body
    useEffect(() => {
        document.body.setAttribute('data-theme', theme);
        document.body.setAttribute('data-dyslexic', isDyslexic.toString());
    }, [theme, isDyslexic]);

    // Load settings on mount
    useEffect(() => {
        async function loadSettings() {
            const settings = await StorageService.getSettings();
            if (settings) {
                setTheme(settings.theme || 'dark');
                setFontSize(settings.fontSize || 16);
                setLineHeight(settings.lineHeight || 1.5);
                setIsDyslexic(settings.isDyslexic || false);
                if (settings.wpm) setWpm(settings.wpm);
            }
        }
        loadSettings();
    }, []);

    // Save settings when changed
    useEffect(() => {
        StorageService.saveSettings({ theme, fontSize, lineHeight, isDyslexic, wpm });
    }, [theme, fontSize, lineHeight, isDyslexic, wpm]);

    useEffect(() => {
        if (bookId) {
            loadBook(bookId);
        }
    }, [bookId]);

    // Handle Text Selection
    useEffect(() => {
        const handleSelection = () => {
            const selection = window.getSelection();
            if (selection && selection.toString().trim().length > 0) {
                const text = selection.toString().trim();
                const range = selection.getRangeAt(0);
                const rect = range.getBoundingClientRect();

                setSelectionRange(range);
                setSelectedText(text);
                setPopupPosition({
                    x: rect.left + rect.width / 2,
                    y: rect.bottom
                });

                if (text.split(/\s+/).length <= 3) {
                    setSelectedWord(text);
                } else {
                    setSelectedWord('');
                }
                setShowHighlightMenu(true);
            }
        };

        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (!target.closest('.dictionary-popup') && !target.closest('.highlight-menu') && !target.closest('.ai-panel')) {
                const selection = window.getSelection();
                if (!selection || selection.toString().trim().length === 0) {
                    setSelectedWord('');
                    setSelectionRange(null);
                    setPopupPosition(null);
                    setShowHighlightMenu(false);
                }
            }
        };

        document.addEventListener('mouseup', handleSelection);
        document.addEventListener('mousedown', handleClick);

        return () => {
            document.removeEventListener('mouseup', handleSelection);
            document.removeEventListener('mousedown', handleClick);
        };
    }, []);

    // TTS Logic
    const handleToggleRead = async () => {
        if (isReading) {
            window.speechSynthesis.cancel();
            setIsReading(false);
            return;
        }

        if (!pdfDocumentRef.current) return;

        try {
            const page = await pdfDocumentRef.current.getPage(currentPage);
            const textContent = await page.getTextContent();
            const text = textContent.items.map((item: any) => item.str).join(' ');

            if (text) {
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.onend = () => setIsReading(false);
                speechRef.current = utterance;
                window.speechSynthesis.speak(utterance);
                setIsReading(true);
            }
        } catch (error) {
            console.error('TTS Error:', error);
        }
    };

    // Stop reading on unmount
    useEffect(() => {
        return () => {
            window.speechSynthesis.cancel();
        };
    }, []);

    const handleHighlight = async (color: string) => {
        if (!bookId || !selectionRange) return;

        const highlight: Highlight = {
            id: crypto.randomUUID(),
            text: selectionRange.toString(),
            color,
            page: currentPage,
            rects: [],
            createdAt: Date.now()
        };

        await StorageService.addHighlight(bookId, highlight);

        const updatedBook = await StorageService.getBook(bookId);
        if (updatedBook) setBook(updatedBook);

        setShowHighlightMenu(false);
        window.getSelection()?.removeAllRanges();
    };

    const handleDeleteHighlight = async (id: string) => {
        if (bookId) {
            await StorageService.removeHighlight(bookId, id);
            const updatedBook = await StorageService.getBook(bookId);
            if (updatedBook) setBook(updatedBook);
        }
    };

    const handleUpdateNote = async (id: string, note: string) => {
        if (bookId) {
            await StorageService.updateHighlight(bookId, id, note);
            const updatedBook = await StorageService.getBook(bookId);
            if (updatedBook) setBook(updatedBook);
        }
    };

    const handleJumpToPage = (page: number) => {
        setCurrentPage(page);
    };

    const [showHeader, setShowHeader] = useState(true);
    const [showDrawer, setShowDrawer] = useState(false);
    const lastScrollY = useRef(0);

    // Auto-hide Header Logic
    useEffect(() => {
        const handleScroll = () => {
            if (!pdfContainerRef.current) return;
            const currentScrollY = pdfContainerRef.current.scrollTop;

            if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
                setShowHeader(false);
            } else {
                setShowHeader(true);
            }
            lastScrollY.current = currentScrollY;
        };

        const handleWheel = (e: WheelEvent) => {
            if (e.ctrlKey) {
                e.preventDefault();
                const delta = e.deltaY * -0.01;
                setScale(prevScale => Math.min(Math.max(0.5, prevScale + delta), 3.0));
            }
        };

        const container = pdfContainerRef.current;
        if (container) {
            container.addEventListener('scroll', handleScroll);
            container.addEventListener('wheel', handleWheel, { passive: false });
        }
        return () => {
            if (container) {
                container.removeEventListener('scroll', handleScroll);
                container.removeEventListener('wheel', handleWheel);
            }
        };
    }, []);

    const handleDocumentLoad = (pdf: any) => {
        pdfDocumentRef.current = pdf;
        setNumPages(pdf.numPages);
        if (bookId) {
            StorageService.updateTotalPages(bookId, pdf.numPages);
        }
    };

    const handleSearch = async (query: string): Promise<SearchResult[]> => {
        if (!pdfDocumentRef.current) return [];
        const pdf = pdfDocumentRef.current;
        const results: SearchResult[] = [];
        const q = query.toLowerCase();

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const text = textContent.items.map((item: any) => item.str).join(' ');

            let startIndex = 0;
            while (true) {
                const index = text.toLowerCase().indexOf(q, startIndex);
                if (index === -1) break;

                const start = Math.max(0, index - 20);
                const end = Math.min(text.length, index + query.length + 20);
                const match = text.substring(start, end);

                results.push({
                    page: i,
                    match,
                    index
                });

                startIndex = index + 1;
            }
        }
        return results;
    };

    const handleSearchResultClick = (result: SearchResult) => {
        setCurrentPage(result.page);
    };

    async function loadBook(id: string) {
        const loadedBook = await StorageService.getBook(id);
        if (loadedBook) {
            setBook(loadedBook);
            const file = new File([loadedBook.fileData], loadedBook.title + '.pdf', { type: 'application/pdf' });
            setFile(file);

            if (loadedBook.progress) {
                setCurrentPage(loadedBook.progress.page);
                setScale(loadedBook.progress.scale);
            }
        }
    }

    useEffect(() => {
        if (bookId && book) {
            const saveProgress = async () => {
                await StorageService.updateProgress(bookId, currentPage, scale);
            };
            const timeout = setTimeout(saveProgress, 1000);
            return () => clearTimeout(timeout);
        }
        return undefined;
    }, [currentPage, scale, bookId]);

    // Auto-scroll Logic
    useEffect(() => {
        if (isScrolling && pdfContainerRef.current) {
            let lastTime = performance.now();
            let accumulatedScroll = 0;

            const scroll = (currentTime: number): void => {
                if (!isScrolling || !pdfContainerRef.current) return;

                const deltaTime = currentTime - lastTime;
                lastTime = currentTime;

                let pixelsPerSecond = 0;

                if (useWpm) {
                    const pixelsPerWord = 1.8;
                    const wordsPerSecond = wpm / 60;
                    pixelsPerSecond = wordsPerSecond * pixelsPerWord * (scale || 1);
                } else {
                    pixelsPerSecond = scrollSpeed * 5;
                }

                const pixelsToScroll = (pixelsPerSecond * deltaTime) / 1000;
                accumulatedScroll += pixelsToScroll;

                if (accumulatedScroll >= 1) {
                    const pixels = Math.floor(accumulatedScroll);
                    pdfContainerRef.current.scrollBy(0, pixels);
                    accumulatedScroll -= pixels;
                }

                scrollIntervalRef.current = requestAnimationFrame(scroll);
            };
            scrollIntervalRef.current = requestAnimationFrame(scroll);
        } else {
            if (scrollIntervalRef.current) {
                cancelAnimationFrame(scrollIntervalRef.current);
            }
        }
        return () => {
            if (scrollIntervalRef.current) {
                cancelAnimationFrame(scrollIntervalRef.current);
            }
        };
    }, [isScrolling, scrollSpeed, wpm, useWpm, scale]);

    const cycleTheme = () => {
        const themes: Theme[] = ['light', 'sepia', 'dark', 'amoled'];
        const currentIndex = themes.indexOf(theme);
        const nextIndex = (currentIndex + 1) % themes.length;
        setTheme(themes[nextIndex]);
    };

    if (!book || !file) {
        return <div className="loading">Loading book...</div>;
    }

    return (
        <div className={`reader-container ${focusMode ? 'focus-mode' : ''}`} style={{ fontSize: `${fontSize}px`, lineHeight: lineHeight }}>
            {/* Auto-hide Header */}
            <header className={`reader-header ${showHeader && !focusMode ? 'visible' : 'hidden'}`}>
                <button className="back-btn" onClick={() => navigate('/')}>
                    <ArrowLeft size={20} />
                    <span>Library</span>
                </button>
                <h1>{book.title}</h1>
                <div style={{ width: '100px' }}></div> {/* Spacer for balance */}
            </header>

            {/* Floating Toolbar (Top Right) */}
            {!focusMode && (
                <div className="floating-toolbar">
                    <button
                        className="neu-btn"
                        onClick={() => setFocusMode(!focusMode)}
                        title="Focus Mode"
                    >
                        <Eye size={20} />
                    </button>
                    <button
                        className="neu-btn"
                        onClick={cycleTheme}
                        title={`Theme: ${theme}`}
                    >
                        <Palette size={20} />
                    </button>
                    <button
                        className={`neu-btn ${isReading ? 'active' : ''}`}
                        onClick={handleToggleRead}
                        title={isReading ? "Stop Reading" : "Read Page"}
                    >
                        {isReading ? <VolumeX size={20} /> : <Volume2 size={20} />}
                    </button>
                    <button
                        className={`neu-btn ${showAI ? 'active' : ''}`}
                        onClick={() => {
                            setShowAI(!showAI);
                            setShowSearch(false);
                            setShowNotes(false);
                            setShowSettings(false);
                        }}
                        title="AI Assistant"
                    >
                        <Sparkles size={20} />
                    </button>
                    <button
                        className={`neu-btn ${showSearch ? 'active' : ''}`}
                        onClick={() => {
                            setShowSearch(!showSearch);
                            setShowAI(false);
                            setShowNotes(false);
                            setShowSettings(false);
                        }}
                        title="Search"
                    >
                        <Search size={20} />
                    </button>
                    <button
                        className={`neu-btn ${showNotes ? 'active' : ''}`}
                        onClick={() => {
                            setShowNotes(!showNotes);
                            setShowAI(false);
                            setShowSearch(false);
                            setShowSettings(false);
                        }}
                        title="Notes"
                    >
                        <BookOpen size={20} />
                    </button>
                    <button
                        className={`neu-btn ${showSettings ? 'active' : ''}`}
                        onClick={() => {
                            setShowSettings(!showSettings);
                            setShowAI(false);
                            setShowNotes(false);
                            setShowSearch(false);
                        }}
                        title="Settings"
                    >
                        <Settings size={20} />
                    </button>
                </div>
            )}

            {showSettings && (
                <SettingsPanel
                    theme={theme}
                    onThemeChange={setTheme}
                    fontSize={fontSize}
                    onFontSizeChange={setFontSize}
                    lineHeight={lineHeight}
                    onLineHeightChange={setLineHeight}
                    isDyslexic={isDyslexic}
                    onDyslexicChange={setIsDyslexic}
                />
            )}

            {showNotes && book && (
                <NotesPanel
                    highlights={book.highlights || []}
                    onClose={() => setShowNotes(false)}
                    onDelete={handleDeleteHighlight}
                    onUpdateNote={handleUpdateNote}
                    onJumpTo={handleJumpToPage}
                />
            )}

            {showSearch && (
                <SearchPanel
                    onClose={() => setShowSearch(false)}
                    onSearch={handleSearch}
                    onResultClick={handleSearchResultClick}
                />
            )}

            {showAI && (
                <AIPanel
                    onClose={() => setShowAI(false)}
                    selectedText={selectedText}
                />
            )}

            {/* Highlight Menu */}
            {showHighlightMenu && popupPosition && (
                <div
                    className="highlight-menu"
                    style={{
                        top: popupPosition.y + 10,
                        left: popupPosition.x - 100,
                        position: 'fixed',
                        zIndex: 1000,
                        background: 'var(--surface-color)',
                        padding: '8px',
                        borderRadius: '8px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                        display: 'flex',
                        gap: '8px',
                        border: '1px solid var(--border-color)'
                    }}
                >
                    <button className="color-btn" style={{ background: '#ffeb3b' }} onClick={() => handleHighlight('#ffeb3b')} />
                    <button className="color-btn" style={{ background: '#80d8ff' }} onClick={() => handleHighlight('#80d8ff')} />
                    <button className="color-btn" style={{ background: '#ccff90' }} onClick={() => handleHighlight('#ccff90')} />
                    <button className="color-btn" style={{ background: '#ff8a80' }} onClick={() => handleHighlight('#ff8a80')} />
                </div>
            )}

            {selectedWord && popupPosition && (
                <DictionaryPopup
                    word={selectedWord}
                    position={popupPosition}
                    onClose={() => {
                        setSelectedWord('');
                        setPopupPosition(null);
                    }}
                />
            )}

            <div className="pdf-container" ref={pdfContainerRef}>
                <PDFViewer
                    file={file}
                    scale={scale}
                    currentPage={currentPage}
                    onPageChange={setNumPages}
                    onCurrentPageUpdate={setCurrentPage}
                    onDocumentLoad={handleDocumentLoad}
                    containerRef={pdfContainerRef}
                />
            </div>

            {/* Floating Exit Focus Mode Button */}
            {focusMode && (
                <button
                    className="floating-exit-btn"
                    onClick={() => setFocusMode(false)}
                    title="Exit Focus Mode"
                >
                    <EyeOff size={24} />
                </button>
            )}

            {/* Bottom Drawer Trigger */}
            {!focusMode && (
                <div style={{ position: 'fixed', bottom: '30px', left: '50%', transform: 'translateX(-50%)', zIndex: 1000 }}>
                    <button
                        className="neu-btn"
                        onClick={() => setShowDrawer(!showDrawer)}
                        style={{ padding: '12px 24px', borderRadius: '30px' }}
                    >
                        {showDrawer ? 'Hide Controls' : 'Show Controls'}
                    </button>
                </div>
            )}

            {/* Bottom Drawer */}
            <div className={`bottom-drawer ${showDrawer ? 'open' : ''}`}>
                <div className="drawer-handle" onClick={() => setShowDrawer(false)}></div>
                <div className="drawer-content">
                    {numPages > 0 && (
                        <PDFControls
                            currentPage={currentPage}
                            numPages={numPages}
                            scale={scale}
                            onPageChange={setCurrentPage}
                            onScaleChange={setScale}
                        />
                    )}
                </div>
            </div>

            {!focusMode && (
                <AutoScrollControls
                    isScrolling={isScrolling}
                    speed={scrollSpeed}
                    wpm={wpm}
                    useWpm={useWpm}
                    onToggle={() => setIsScrolling(!isScrolling)}
                    onSpeedChange={setScrollSpeed}
                    onWpmChange={setWpm}
                    onUseWpmChange={setUseWpm}
                />
            )}
        </div>
    );
}
