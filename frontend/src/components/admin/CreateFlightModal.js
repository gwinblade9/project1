import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Alert } from 'react-bootstrap';
import DatePicker from 'react-datepicker';
import api from '../../services/api';

const CreateFlightModal = ({ show, onHide, onSuccess }) => {
  const [airports, setAirports] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [aircrafts, setAircrafts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [flightData, setFlightData] = useState({
    flight_number: '',
    route_id: '',
    aircraft_id: '',
    scheduled_departure: new Date(),
    scheduled_arrival: new Date(Date.now() + 2 * 60 * 60 * 1000), // +2 часа
    actual_departure: null,
    actual_arrival: null,
    status: 'scheduled',
    gate: '',
  });

  useEffect(() => {
    if (show) {
      fetchDependencies();
    }
  }, [show]);

  const fetchDependencies = async () => {
    try {
      const [airportsRes, airlinesRes, aircraftsRes] = await Promise.all([
        api.get('/api/v1/airports'),
        api.get('/api/v1/airlines'),
        api.get('/api/v1/aircrafts'),
      ]);
      
      setAirports(airportsRes.data);
      setAirlines(airlinesRes.data);
      setAircrafts(aircraftsRes.data);
    } catch (err) {
      console.error('Error fetching dependencies:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/api/v1/admin/flights', flightData);
      onSuccess();
      onHide();
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка создания рейса');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFlightData({
      ...flightData,
      [field]: value,
    });
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Создание нового рейса</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Номер рейса</Form.Label>
                <Form.Control
                  type="text"
                  value={flightData.flight_number}
                  onChange={(e) => handleChange('flight_number', e.target.value)}
                  placeholder="Например: SU-1234"
                  required
                />
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group>
                <Form.Label>Авиакомпания</Form.Label>
                <Form.Select
                  value={flightData.airline_id}
                  onChange={(e) => handleChange('airline_id', e.target.value)}
                  required
                >
                  <option value="">Выберите авиакомпанию</option>
                  {airlines.map((airline) => (
                    <option key={airline.id} value={airline.id}>
                      {airline.name} ({airline.code})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group>
                <Form.Label>Аэропорт отправления</Form.Label>
                <Form.Select
                  value={flightData.origin_airport_id}
                  onChange={(e) => handleChange('origin_airport_id', e.target.value)}
                  required
                >
                  <option value="">Выберите аэропорт</option>
                  {airports.map((airport) => (
                    <option key={airport.id} value={airport.id}>
                      {airport.name} ({airport.iata_code})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group>
                <Form.Label>Аэропорт прибытия</Form.Label>
                <Form.Select
                  value={flightData.destination_airport_id}
                  onChange={(e) => handleChange('destination_airport_id', e.target.value)}
                  required
                >
                  <option value="">Выберите аэропорт</option>
                  {airports.map((airport) => (
                    <option key={airport.id} value={airport.id}>
                      {airport.name} ({airport.iata_code})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group>
                <Form.Label>Самолет</Form.Label>
                <Form.Select
                  value={flightData.aircraft_id}
                  onChange={(e) => handleChange('aircraft_id', e.target.value)}
                  required
                >
                  <option value="">Выберите самолет</option>
                  {aircrafts.map((aircraft) => (
                    <option key={aircraft.id} value={aircraft.id}>
                      {aircraft.model} (Вместимость: {aircraft.capacity})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group>
                <Form.Label>Статус</Form.Label>
                <Form.Select
                  value={flightData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                >
                  <option value="scheduled">Запланирован</option>
                  <option value="boarding">Посадка</option>
                  <option value="departed">Вылетел</option>
                  <option value="arrived">Прибыл</option>
                  <option value="cancelled">Отменен</option>
                  <option value="delayed">Задержан</option>
                </Form.Select>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group>
                <Form.Label>Вылет по расписанию</Form.Label>
                <DatePicker
                  selected={flightData.scheduled_departure}
                  onChange={(date) => handleChange('scheduled_departure', date)}
                  className="form-control"
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={15}
                  dateFormat="dd.MM.yyyy HH:mm"
                  minDate={new Date()}
                />
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group>
                <Form.Label>Прибытие по расписанию</Form.Label>
                <DatePicker
                  selected={flightData.scheduled_arrival}
                  onChange={(date) => handleChange('scheduled_arrival', date)}
                  className="form-control"
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={15}
                  dateFormat="dd.MM.yyyy HH:mm"
                  minDate={flightData.scheduled_departure}
                />
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group>
                <Form.Label>Гейт</Form.Label>
                <Form.Control
                  type="text"
                  value={flightData.gate}
                  onChange={(e) => handleChange('gate', e.target.value)}
                  placeholder="Например: A12"
                />
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group>
                <Form.Label>Цена билета ($)</Form.Label>
                <Form.Control
                  type="number"
                  step="0.01"
                  min="0"
                  value={flightData.base_price}
                  onChange={(e) => handleChange('base_price', parseFloat(e.target.value))}
                  required
                />
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Отмена
          </Button>
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? 'Создание...' : 'Создать рейс'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default CreateFlightModal;