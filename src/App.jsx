import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './components/HomePage';
import CarListing from './components/CarListing';
import CarDetail from './components/CarDetail';
import AboutPage from './components/AboutPage';
//import CarModel from './components/CarModel';
import Navbar from './components/Navbar';
import ComparePage from './components/ComparePage';
import CompareBar from './components/CompareBar';
import ShortlistPage from './components/ShortlistPage';
import { ShortlistProvider } from './lib/ShortlistContext';
import { CompareProvider } from './lib/CompareContext';
import './index.css';

function App() {
  return (
    <Router basename="/IndiWheels">
      <CompareProvider>
      <ShortlistProvider>
      <div className="bg-[#0b0b0e] min-h-screen">
      <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/cars" element={<CarListing />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/shortlist" element={<ShortlistPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/cardetail/:id" element={<CarDetail />} /> 
        </Routes>
      <CompareBar />
      </div>
      </ShortlistProvider>
      </CompareProvider>
    </Router>
  );
}

export default App;