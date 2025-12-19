import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Компоненты страниц
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import FlightSearchPage from './pages/flights/FlightSearchPage';
import FlightBookingPage from './pages/bookings/FlightBookingPage';
import UserProfilePage from './pages/user/UserProfilePage';
import AdminPanel from './pages/admin/AdminPanel';
import SupportPage from './pages/support/SupportPage';

function App() {
  return (
    <Router>
      <div className="App">
        <Header />
        <main className="container mt-4">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/flights/search" element={<FlightSearchPage />} />
            <Route path="/flights/:id/book" element={<FlightBookingPage />} />
            <Route path="/profile" element={<UserProfilePage />} />
            <Route path="/admin/*" element={<AdminPanel />} />
            <Route path="/support" element={<SupportPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
