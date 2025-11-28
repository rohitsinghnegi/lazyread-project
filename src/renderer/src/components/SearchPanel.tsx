import { useState } from 'react';
import { X, Search, ChevronUp, ChevronDown, Loader } from 'lucide-react';

export interface SearchResult {
    page: number;
    match: string;
    index: number; // Index within the page text
}

interface SearchPanelProps {
    onClose: () => void;
    onSearch: (query: string) => Promise<SearchResult[]>;
    onResultClick: (result: SearchResult) => void;
}

export default function SearchPanel({ onClose, onSearch, onResultClick }: SearchPanelProps) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(-1);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!query.trim()) return;

        setIsSearching(true);
        setHasSearched(true);
        setResults([]);
        setCurrentIndex(-1);

        try {
            const found = await onSearch(query);
            setResults(found);
            if (found.length > 0) {
                setCurrentIndex(0);
                onResultClick(found[0]);
            }
        } catch (error) {
            console.error('Search failed:', error);
        } finally {
            setIsSearching(false);
        }
    };

    const nextResult = () => {
        if (results.length === 0) return;
        const next = (currentIndex + 1) % results.length;
        setCurrentIndex(next);
        onResultClick(results[next]);
    };

    const prevResult = () => {
        if (results.length === 0) return;
        const prev = (currentIndex - 1 + results.length) % results.length;
        setCurrentIndex(prev);
        onResultClick(results[prev]);
    };

    return (
        <div className="search-panel">
            <div className="search-header">
                <form onSubmit={handleSearch} className="search-form">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Find in document..."
                        autoFocus
                    />
                    <button type="submit" disabled={isSearching || !query.trim()}>
                        {isSearching ? <Loader className="spin" size={16} /> : <Search size={16} />}
                    </button>
                </form>
                <div className="search-nav">
                    <button onClick={prevResult} disabled={results.length === 0}>
                        <ChevronUp size={18} />
                    </button>
                    <button onClick={nextResult} disabled={results.length === 0}>
                        <ChevronDown size={18} />
                    </button>
                    <button onClick={onClose} className="close-search">
                        <X size={18} />
                    </button>
                </div>
            </div>

            <div className="search-status">
                {isSearching ? (
                    <span>Searching...</span>
                ) : hasSearched ? (
                    <span>
                        {results.length === 0 ? 'No matches found' : `${currentIndex + 1} of ${results.length} matches`}
                    </span>
                ) : null}
            </div>

            <div className="search-results-list">
                {results.map((result, idx) => (
                    <div
                        key={`${result.page}-${idx}`}
                        className={`search-result-item ${idx === currentIndex ? 'active' : ''}`}
                        onClick={() => {
                            setCurrentIndex(idx);
                            onResultClick(result);
                        }}
                    >
                        <span className="result-page">Page {result.page}</span>
                        <p className="result-text">...{result.match}...</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
