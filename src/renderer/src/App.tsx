import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Library from './components/Library';
import Reader from './components/Reader';

function App(): JSX.Element {
    return (
        <Router>
            <div className="app-container">
                <Routes>
                    <Route path="/" element={<Library />} />
                    <Route path="/read/:bookId" element={<Reader />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;
