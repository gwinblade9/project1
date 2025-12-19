import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  Container, Row, Col, Card, Nav, Button, 
  Table, Badge, Form, Modal, Alert 
} from 'react-bootstrap';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

// Подкомпоненты админ-панели
import AdminDashboard from '../../components/admin/Dashboard';
import AdminFlights from '../../components/admin/Flights';
import AdminUsers from '../../components/admin/Users';
import AdminBookings from '../../components/admin/Bookings';
import AdminPromoCodes from '../../components/admin/PromoCodes';

const AdminPanel = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    totalFlights: 0,
    revenue: 0,
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const response = await api.get('/api/v1/admin/stats');
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <Container className="mt-5 text-center">
        <Alert variant="danger">
          У вас нет доступа к админ-панели
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid>
      <h1 className="my-4">Административная панель</h1>
      
      <Row>
        <Col md={3}>
          <Card>
            <Card.Body>
              <Nav className="flex-column">
                <Nav.Link as={Link} to="/admin" className={`mb-2 ${location.pathname === '/admin' ? 'active' : ''}`}>
                  📊 Панель управления
                </Nav.Link>
                <Nav.Link as={Link} to="/admin/flights" className={`mb-2 ${location.pathname.includes('/admin/flights') ? 'active' : ''}`}>
                  ✈️ Управление рейсами
                </Nav.Link>
                <Nav.Link as={Link} to="/admin/users" className={`mb-2 ${location.pathname.includes('/admin/users') ? 'active' : ''}`}>
                  👥 Пользователи
                </Nav.Link>
                <Nav.Link as={Link} to="/admin/bookings" className={`mb-2 ${location.pathname.includes('/admin/bookings') ? 'active' : ''}`}>
                  🎫 Бронирования
                </Nav.Link>
                <Nav.Link as={Link} to="/admin/promocodes" className={`mb-2 ${location.pathname.includes('/admin/promocodes') ? 'active' : ''}`}>
                  🏷️ Промокоды
                </Nav.Link>
              </Nav>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={9}>
          <Routes>
            <Route path="/" element={<AdminDashboard stats={stats} />} />
            <Route path="/flights/*" element={<AdminFlights />} />
            <Route path="/users" element={<AdminUsers />} />
            <Route path="/bookings" element={<AdminBookings />} />
            <Route path="/promocodes" element={<AdminPromoCodes />} />
          </Routes>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminPanel;