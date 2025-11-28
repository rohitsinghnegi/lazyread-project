import { useState, useEffect, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import DefinitionPopup from './DefinitionPopup';

// Set worker source to the file in public folder
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

interface PDFViewerProps {
    file: File | string | null;
    scale: number;
    currentPage: number;
    onPageChange: (numPages: number) => void;
    onCurrentPageUpdate: (page: number) => void;
    onDocumentLoad?: (pdf: any) => void;
    containerRef: React.RefObject<HTMLDivElement>;
}

export default function PDFViewer({ file, scale, currentPage, onPageChange, onCurrentPageUpdate, onDocumentLoad, containerRef }: PDFViewerProps): JSX.Element {
    const [numPages, setNumPages] = useState<number>(0);
    const [popupData, setPopupData] = useState<{
        word: string;
        position: { x: number; y: number };
        definitions: any[];
        isLoading: boolean;
    } | null>(null);
    const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

    function onDocumentLoadSuccess(pdf: any): void {
        setNumPages(pdf.numPages);
        onPageChange(pdf.numPages);
        if (onDocumentLoad) {
            onDocumentLoad(pdf);
        }
        pageRefs.current = new Array(pdf.numPages).fill(null);
    }

    // Scroll to specific page when currentPage changes from navigation controls
    useEffect(() => {
        if (pageRefs.current[currentPage - 1] && containerRef.current) {
            const pageElement = pageRefs.current[currentPage - 1];
            if (pageElement) {
                pageElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    }, [currentPage, containerRef]);

    // Track which page is currently visible based on scroll position
    useEffect(() => {
        const container = containerRef.current;
        if (!container || numPages === 0) return;

        const handleScroll = () => {
            const containerRect = container.getBoundingClientRect();
            const containerMidpoint = containerRect.top + containerRect.height / 2;

            for (let i = 0; i < pageRefs.current.length; i++) {
                const pageElement = pageRefs.current[i];
                if (pageElement) {
                    const pageRect = pageElement.getBoundingClientRect();
                    if (pageRect.top <= containerMidpoint && pageRect.bottom >= containerMidpoint) {
                        onCurrentPageUpdate(i + 1);
                        break;
                    }
                }
            }
        };

        container.addEventListener('scroll', handleScroll);
        return () => container.removeEventListener('scroll', handleScroll);
    }, [numPages, containerRef, onCurrentPageUpdate]);

    async function handleTextSelection(): Promise<void> {
        const selection = window.getSelection();
        if (selection && selection.toString().trim().length > 0) {
            const text = selection.toString().trim();
            if (text.split(' ').length > 3) return;

            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();

            setPopupData({
                word: text,
                position: { x: rect.left, y: rect.bottom },
                definitions: [],
                isLoading: true
            });

            try {
                if (!window.api) {
                    console.error('Electron API not available. Please restart the application.');
                    setPopupData((prev) => prev ? { ...prev, isLoading: false } : null);
                    return;
                }
                const definitions = await window.api.getDefinition(text);
                setPopupData((prev) => prev ? { ...prev, definitions, isLoading: false } : null);
            } catch (error) {
                console.error(error);
                setPopupData((prev) => prev ? { ...prev, isLoading: false } : null);
            }
        }
    }

    return (
        <div className="pdf-viewer" onMouseUp={handleTextSelection}>
            <Document file={file} onLoadSuccess={onDocumentLoadSuccess}>
                {Array.from(new Array(numPages), (_el, index) => (
                    <div
                        key={`page_${index + 1}`}
                        ref={(el) => (pageRefs.current[index] = el)}
                        className="pdf-page"
                    >
                        <Page
                            pageNumber={index + 1}
                            scale={scale}
                            renderTextLayer={true}
                            renderAnnotationLayer={true}
                        />
                    </div>
                ))}
            </Document>
            {popupData && (
                <DefinitionPopup
                    word={popupData.word}
                    definitions={popupData.definitions}
                    position={popupData.position}
                    isLoading={popupData.isLoading}
                    onClose={() => setPopupData(null)}
                />
            )}
        </div>
    );
}
