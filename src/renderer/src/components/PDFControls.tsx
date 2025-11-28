import React from 'react';

interface PDFControlsProps {
    currentPage: number;
    numPages: number;
    scale: number;
    onPageChange: (page: number) => void;
    onScaleChange: (scale: number) => void;
}

export default function PDFControls({
    currentPage,
    numPages,
    scale,
    onPageChange,
    onScaleChange
}: PDFControlsProps): JSX.Element {
    return (
        <div className="pdf-controls">
            <div className="page-controls">
                <button
                    onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                    disabled={currentPage <= 1}
                >
                    Previous
                </button>
                <span className="page-info">
                    Page {currentPage} / {numPages}
                </span>
                <button
                    onClick={() => onPageChange(Math.min(numPages, currentPage + 1))}
                    disabled={currentPage >= numPages}
                >
                    Next
                </button>
            </div>

            <div className="zoom-controls">
                <button onClick={() => onScaleChange(Math.max(0.5, scale - 0.1))}>
                    Zoom Out
                </button>
                <span className="zoom-info">{Math.round(scale * 100)}%</span>
                <button onClick={() => onScaleChange(Math.min(3, scale + 0.1))}>
                    Zoom In
                </button>
                <button onClick={() => onScaleChange(1)}>
                    Reset
                </button>
            </div>
        </div>
    );
}
