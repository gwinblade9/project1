import React, { useState, useEffect } from 'react';
import { Form, Row, Col, Button, Card, Spinner, Alert } from 'react-bootstrap';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import FlightList from '../../components/flights/FlightList';
import api from '../../services/api';

const FlightSearchPage = () => {
  const [airports, setAirports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [flights, setFlights] = useState([]);
  const [error, setError] = useState('');

  const [searchParams, setSearchParams] = useState({
    origin: '',
    destination: '',
    date: new Date(),
    passengers: 1,
    class: 'economy',
  });

  useEffect(() => {
    fetchAirports();
  }, []);

  const fetchAirports = async () => {
    try {
      const response = await api.get('/api/v1/airports');
      setAirports(response.data);
    } catch (err) {
      console.error('Error fetching airports:', err);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const formattedDate = searchParams.date.toISOString().split('T')[0];
      const response = await api.get('/api/v1/flights/search', {
        params: {
          origin: searchParams.origin,
          destination: searchParams.destination,
          date: formattedDate,
        },
      });
      setFlights(response.data.flights);
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка поиска рейсов');
      setFlights([]);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setSearchParams({
      ...searchParams,
      [field]: value,
    });
  };

  return (
    <div>
      <Card className="mb-4">
        <Card.Body>
          <h3 className="mb-4">🔍 Поиск рейсов</h3>
          <Form onSubmit={handleSearch}>
            <Row className="g-3">
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Откуда</Form.Label>
                  <Form.Select
                    value={searchParams.origin}
                    onChange={(e) => handleChange('origin', e.target.value)}
                    required
                  >
                    <option value="">Выберите аэропорт</option>
                    {airports.map((airport) => (
                      <option key={airport.id} value={airport.code}>
                        {airport.name} ({airport.code})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Куда</Form.Label>
                  <Form.Select
                    value={searchParams.destination}
                    onChange={(e) => handleChange('destination', e.target.value)}
                    required
                  >
                    <option value="">Выберите аэропорт</option>
                    {airports.map((airport) => (
                      <option key={airport.id} value={airport.code}>
                        {airport.name} ({airport.code})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Дата вылета</Form.Label>
                  <DatePicker
                    selected={searchParams.date}
                    onChange={(date) => handleChange('date', date)}
                    className="form-control"
                    minDate={new Date()}
                    dateFormat="dd.MM.yyyy"
                  />
                </Form.Group>
              </Col>
              
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Пассажиры</Form.Label>
                  <Form.Select
                    value={searchParams.passengers}
                    onChange={(e) => handleChange('passengers', parseInt(e.target.value))}
                  >
                    {[1, 2, 3, 4, 5, 6].map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'пассажир' : num < 5 ? 'пассажира' : 'пассажиров'}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Класс</Form.Label>
                  <Form.Select
                    value={searchParams.class}
                    onChange={(e) => handleChange('class', e.target.value)}
                  >
                    <option value="economy">Эконом</option>
                    <option value="business">Бизнес</option>
                    <option value="first">Первый</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={12} className="text-center mt-3">
                <Button 
                  type="submit" 
                  variant="primary" 
                  size="lg"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Поиск...
                    </>
                  ) : (
                    'Найти рейсы'
                  )}
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {error && <Alert variant="danger">{error}</Alert>}
      
      <FlightList 
        flights={flights} 
        passengers={searchParams.passengers}
        flightClass={searchParams.class}
      />
    </div>
  );
};

export default FlightSearchPage;