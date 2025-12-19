import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Container, Card, Form, Button, Alert, Spinner, 
  Row, Col, ListGroup, Modal 
} from 'react-bootstrap';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PassengerForm from '../../components/bookings/PassengerForm';
import PaymentForm from '../../components/payment/PaymentForm';

const FlightBookingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    passengers: [{
      firstName: '',
      lastName: '',
      passportNumber: '',
      birthDate: '',
    }],
    contactEmail: user?.email || '',
    contactPhone: '',
    specialRequests: '',
    promoCode: '',
  });
  const [showPayment, setShowPayment] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState(0);

  useEffect(() => {
    fetchFlightDetails();
  }, [id]);

  const fetchFlightDetails = async () => {
    try {
      const response = await api.get(`/api/v1/flights/${id}`);
      setFlight(response.data);
    } catch (err) {
      console.error('Error fetching flight:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePassengerChange = (index, field, value) => {
    const updatedPassengers = [...bookingData.passengers];
    updatedPassengers[index][field] = value;
    setBookingData({
      ...bookingData,
      passengers: updatedPassengers,
    });
  };

  const addPassenger = () => {
    setBookingData({
      ...bookingData,
      passengers: [
        ...bookingData.passengers,
        { firstName: '', lastName: '', passportNumber: '', birthDate: '' }
      ],
    });
  };

  const removePassenger = (index) => {
    if (bookingData.passengers.length > 1) {
      const updatedPassengers = [...bookingData.passengers];
      updatedPassengers.splice(index, 1);
      setBookingData({
        ...bookingData,
        passengers: updatedPassengers,
      });
    }
  };

  const applyPromoCode = async () => {
    try {
      const response = await api.post('/api/v1/promo/validate', {
        code: bookingData.promoCode,
        flightId: id,
      });
      setPromoDiscount(response.data.discount);
      alert(`Промокод применен! Скидка: ${response.data.discount}%`);
    } catch (err) {
      alert(err.response?.data?.message || 'Неверный промокод');
    }
  };

  const calculateTotal = () => {
    if (!flight) return 0;
    const basePrice = parseFloat(flight.base_price);
    const total = basePrice * bookingData.passengers.length;
    return total - (total * promoDiscount / 100);
  };

  const handleBooking = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/flights/${id}/book` } });
      return;
    }

    setShowPayment(true);
  };

  const handlePaymentSuccess = async (paymentMethodId) => {
    try {
      const bookingPayload = {
        flightId: id,
        passengers: bookingData.passengers,
        contactEmail: bookingData.contactEmail,
        contactPhone: bookingData.contactPhone,
        specialRequests: bookingData.specialRequests,
        promoCode: bookingData.promoCode,
        paymentMethodId,
      };

      const response = await api.post('/api/v1/bookings', bookingPayload);
      
      alert('Бронирование успешно создано!');
      navigate(`/bookings/${response.data.bookingId}`);
    } catch (err) {
      alert('Ошибка при создании бронирования: ' + err.response?.data?.message);
    } finally {
      setShowPayment(false);
    }
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" />
      </Container>
    );
  }

  if (!flight) {
    return <Alert variant="danger">Рейс не найден</Alert>;
  }

  return (
    <Container>
      <h2 className="mb-4">Бронирование рейса</h2>
      
      <Row>
        <Col md={8}>
          <Card className="mb-4">
            <Card.Body>
              <h4>Информация о рейсе</h4>
              <ListGroup variant="flush">
                <ListGroup.Item>
                  <strong>Рейс:</strong> {flight.flight_number}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Маршрут:</strong> {flight.origin_iata} → {flight.destination_iata}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Вылет:</strong> {new Date(flight.scheduled_departure).toLocaleString()}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Прибытие:</strong> {new Date(flight.scheduled_arrival).toLocaleString()}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Авиакомпания:</strong> {flight.airline_name}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Самолет:</strong> {flight.aircraft_model}
                </ListGroup.Item>
              </ListGroup>
            </Card.Body>
          </Card>

          <Card className="mb-4">
            <Card.Body>
              <h4>Данные пассажиров</h4>
              {bookingData.passengers.map((passenger, index) => (
                <PassengerForm
                  key={index}
                  index={index}
                  passenger={passenger}
                  onChange={handlePassengerChange}
                  onRemove={() => removePassenger(index)}
                  isRemovable={bookingData.passengers.length > 1}
                />
              ))}
              <Button variant="outline-primary" onClick={addPassenger}>
                + Добавить пассажира
              </Button>
            </Card.Body>
          </Card>

          <Card className="mb-4">
            <Card.Body>
              <h4>Контактная информация</h4>
              <Form.Group className="mb-3">
                <Form.Label>Email для уведомлений</Form.Label>
                <Form.Control
                  type="email"
                  value={bookingData.contactEmail}
                  onChange={(e) => setBookingData({
                    ...bookingData,
                    contactEmail: e.target.value,
                  })}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Телефон</Form.Label>
                <Form.Control
                  type="tel"
                  value={bookingData.contactPhone}
                  onChange={(e) => setBookingData({
                    ...bookingData,
                    contactPhone: e.target.value,
                  })}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Особые пожелания</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={bookingData.specialRequests}
                  onChange={(e) => setBookingData({
                    ...bookingData,
                    specialRequests: e.target.value,
                  })}
                />
              </Form.Group>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="sticky-top" style={{ top: '20px' }}>
            <Card.Body>
              <h4>Стоимость</h4>
              <ListGroup variant="flush">
                <ListGroup.Item className="d-flex justify-content-between">
                  <span>Билеты ({bookingData.passengers.length} шт.)</span>
                  <span>${(flight.base_price * bookingData.passengers.length).toFixed(2)}</span>
                </ListGroup.Item>
                {promoDiscount > 0 && (
                  <ListGroup.Item className="d-flex justify-content-between text-success">
                    <span>Скидка по промокоду</span>
                    <span>-${((flight.base_price * bookingData.passengers.length * promoDiscount) / 100).toFixed(2)}</span>
                  </ListGroup.Item>
                )}
                <ListGroup.Item className="d-flex justify-content-between">
                  <span>Таксы и сборы</span>
                  <span>$25.00</span>
                </ListGroup.Item>
                <ListGroup.Item className="d-flex justify-content-between fw-bold">
                  <span>Итого</span>
                  <span>${(calculateTotal() + 25).toFixed(2)}</span>
                </ListGroup.Item>
              </ListGroup>

              <div className="mt-4">
                <Form.Group className="mb-3">
                  <Form.Label>Промокод</Form.Label>
                  <div className="d-flex">
                    <Form.Control
                      type="text"
                      value={bookingData.promoCode}
                      onChange={(e) => setBookingData({
                        ...bookingData,
                        promoCode: e.target.value,
                      })}
                      placeholder="Введите промокод"
                    />
                    <Button 
                      variant="outline-secondary" 
                      className="ms-2"
                      onClick={applyPromoCode}
                    >
                      Применить
                    </Button>
                  </div>
                </Form.Group>
              </div>

              <Button 
                variant="primary" 
                size="lg" 
                className="w-100"
                onClick={handleBooking}
                disabled={!user}
              >
                {user ? 'Перейти к оплате' : 'Войти для бронирования'}
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Modal show={showPayment} onHide={() => setShowPayment(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Оплата бронирования</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <PaymentForm
            amount={calculateTotal() + 25}
            onSuccess={handlePaymentSuccess}
            onCancel={() => setShowPayment(false)}
          />
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default FlightBookingPage;