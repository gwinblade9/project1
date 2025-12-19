import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert, Accordion } from 'react-bootstrap';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const SupportPage = () => {
  const { user } = useAuth();
  const [ticketData, setTicketData] = useState({
    subject: '',
    category: 'booking',
    message: '',
    priority: 'medium',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const faqItems = [
    {
      question: 'Как отменить бронирование?',
      answer: 'Вы можете отменить бронирование в своем профиле во вкладке "Мои бронирования". Нажмите кнопку "Отменить" рядом с нужным бронированием.',
    },
    {
      question: 'Как изменить данные пассажира?',
      answer: 'Изменение данных пассажира возможно только до вылета рейса. Пожалуйста, свяжитесь со службой поддержки для внесения изменений.',
    },
    {
      question: 'Как использовать промокод?',
      answer: 'Введите промокод в соответствующее поле при оформлении бронирования и нажмите "Применить".',
    },
    {
      question: 'Что делать, если рейс задержан?',
      answer: 'Мы уведомим вас по email и SMS. Вы также можете проверить статус рейса в своем профиле.',
    },
    {
      question: 'Как получить возврат средств?',
      answer: 'Возврат средств производится в течение 7-14 рабочих дней на карту, с которой была произведена оплата.',
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/api/v1/support/tickets', {
        ...ticketData,
        userId: user?.id,
      });
      
      setSuccess(true);
      setTicketData({
        subject: '',
        category: 'booking',
        message: '',
        priority: 'medium',
      });
      
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка создания обращения');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setTicketData({
      ...ticketData,
      [field]: value,
    });
  };

  return (
    <Container>
      <h1 className="mb-4">Служба поддержки</h1>
      
      <Row>
        <Col md={8}>
          <Card className="mb-4">
            <Card.Body>
              <h4 className="mb-4">Часто задаваемые вопросы</h4>
              <Accordion>
                {faqItems.map((item, index) => (
                  <Accordion.Item key={index} eventKey={index.toString()}>
                    <Accordion.Header>{item.question}</Accordion.Header>
                    <Accordion.Body>{item.answer}</Accordion.Body>
                  </Accordion.Item>
                ))}
              </Accordion>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Body>
              <h4 className="mb-4">Создать обращение</h4>
              {success && (
                <Alert variant="success">
                  Ваше обращение успешно создано! Номер обращения: SPT-{Date.now()}
                </Alert>
              )}
              {error && <Alert variant="danger">{error}</Alert>}
              
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Тема</Form.Label>
                  <Form.Control
                    type="text"
                    value={ticketData.subject}
                    onChange={(e) => handleChange('subject', e.target.value)}
                    placeholder="Кратко опишите проблему"
                    required
                  />
                </Form.Group>
                
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Категория</Form.Label>
                      <Form.Select
                        value={ticketData.category}
                        onChange={(e) => handleChange('category', e.target.value)}
                      >
                        <option value="booking">Бронирование</option>
                        <option value="payment">Оплата</option>
                        <option value="refund">Возврат</option>
                        <option value="flight">Информация о рейсе</option>
                        <option value="other">Другое</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Приоритет</Form.Label>
                      <Form.Select
                        value={ticketData.priority}
                        onChange={(e) => handleChange('priority', e.target.value)}
                      >
                        <option value="low">Низкий</option>
                        <option value="medium">Средний</option>
                        <option value="high">Высокий</option>
                        <option value="urgent">Срочный</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
                
                <Form.Group className="mb-3">
                  <Form.Label>Подробное описание</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={5}
                    value={ticketData.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    placeholder="Опишите вашу проблему подробно..."
                    required
                  />
                </Form.Group>
                
                <Button 
                  type="submit" 
                  variant="primary" 
                  disabled={loading || !user}
                >
                  {loading ? 'Отправка...' : 'Отправить обращение'}
                </Button>
                
                {!user && (
                  <Alert variant="warning" className="mt-3">
                    Для создания обращения необходимо войти в систему
                  </Alert>
                )}
              </Form>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4}>
          <Card className="mb-4">
            <Card.Body>
              <h5>Контакты поддержки</h5>
              <ul className="list-unstyled">
                <li className="mb-2">
                  <strong>Телефон:</strong><br />
                  +7 (800) 123-45-67
                </li>
                <li className="mb-2">
                  <strong>Email:</strong><br />
                  support@skyjet.com
                </li>
                <li className="mb-2">
                  <strong>Часы работы:</strong><br />
                  Круглосуточно, 7 дней в неделю
                </li>
                <li>
                  <strong>Среднее время ответа:</strong><br />
                  2-4 часа
                </li>
              </ul>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Body>
              <h5>Полезная информация</h5>
              <p className="small">
                <strong>Политика возвратов:</strong> Возврат возможен за 24 часа до вылета рейса.
              </p>
              <p className="small">
                <strong>Смена пассажира:</strong> Возможна с доплатой $50.
              </p>
              <p className="small">
                <strong>Проверка документов:</strong> Убедитесь, что паспорт действителен не менее 6 месяцев.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default SupportPage;