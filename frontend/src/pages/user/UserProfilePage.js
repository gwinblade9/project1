import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Tab, Nav, Spinner, 
  Alert, Button, Badge 
} from 'react-bootstrap';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import BookingHistory from '../../components/user/BookingHistory';
import ProfileEditForm from '../../components/user/ProfileEditForm';

const UserProfilePage = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bookings');

  useEffect(() => {
    if (user) {
      fetchUserBookings();
    }
  }, [user]);

  const fetchUserBookings = async () => {
    try {
      const response = await api.get('/api/v1/bookings/my');
      setBookings(response.data.bookings);
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Вы уверены, что хотите отменить бронирование?')) {
      try {
        await api.delete(`/api/v1/bookings/${bookingId}`);
        alert('Бронирование успешно отменено');
        fetchUserBookings(); // Обновить список
      } catch (err) {
        alert('Ошибка при отмене бронирования: ' + err.response?.data?.message);
      }
    }
  };

  if (!user) {
    return (
      <Container className="text-center mt-5">
        <Alert variant="warning">
          Пожалуйста, войдите в систему для просмотра профиля
        </Alert>
      </Container>
    );
  }

  return (
    <Container>
      <h1 className="mb-4">Мой профиль</h1>
      
      <Row>
        <Col md={3}>
          <Card>
            <Card.Body className="text-center">
              <div className="mb-3">
                <div 
                  className="rounded-circle bg-primary d-inline-flex align-items-center justify-content-center"
                  style={{ width: '80px', height: '80px' }}
                >
                  <span className="text-white h4">
                    {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                  </span>
                </div>
              </div>
              <h5>{user.firstName} {user.lastName}</h5>
              <p className="text-muted">{user.email}</p>
              <Badge bg={user.role === 'admin' ? 'danger' : 'primary'}>
                {user.role === 'admin' ? 'Администратор' : 'Пользователь'}
              </Badge>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={9}>
          <Tab.Container activeKey={activeTab} onSelect={setActiveTab}>
            <Card>
              <Card.Header>
                <Nav variant="tabs" className="card-header-tabs">
                  <Nav.Item>
                    <Nav.Link eventKey="bookings">Мои бронирования</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="profile">Настройки профиля</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="promocodes">Мои промокоды</Nav.Link>
                  </Nav.Item>
                </Nav>
              </Card.Header>
              <Card.Body>
                <Tab.Content>
                  <Tab.Pane eventKey="bookings">
                    {loading ? (
                      <div className="text-center">
                        <Spinner animation="border" />
                      </div>
                    ) : (
                      <BookingHistory 
                        bookings={bookings} 
                        onCancel={handleCancelBooking}
                      />
                    )}
                  </Tab.Pane>
                  <Tab.Pane eventKey="profile">
                    <ProfileEditForm user={user} />
                  </Tab.Pane>
                  <Tab.Pane eventKey="promocodes">
                    <PromoCodesList />
                  </Tab.Pane>
                </Tab.Content>
              </Card.Body>
            </Card>
          </Tab.Container>
        </Col>
      </Row>
    </Container>
  );
};

const PromoCodesList = () => {
  const [promoCodes, setPromoCodes] = useState([]);

  useEffect(() => {
    fetchPromoCodes();
  }, []);

  const fetchPromoCodes = async () => {
    try {
      const response = await api.get('/api/v1/promo/my');
      setPromoCodes(response.data);
    } catch (err) {
      console.error('Error fetching promocodes:', err);
    }
  };

  return (
    <div>
      <h5>Доступные промокоды</h5>
      {promoCodes.length === 0 ? (
        <Alert variant="info">У вас нет доступных промокодов</Alert>
      ) : (
        promoCodes.map((promo) => (
          <Card key={promo.id} className="mb-2">
            <Card.Body>
              <Row>
                <Col md={6}>
                  <h6 className="mb-1">{promo.code}</h6>
                  <small className="text-muted">{promo.description}</small>
                </Col>
                <Col md={3} className="text-center">
                  <Badge bg="success">-{promo.discount}%</Badge>
                </Col>
                <Col md={3} className="text-end">
                  <small>Действует до: {new Date(promo.valid_until).toLocaleDateString()}</small>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        ))
      )}
    </div>
  );
};

export default UserProfilePage;