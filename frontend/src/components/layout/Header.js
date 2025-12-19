import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar, Nav, Container, Button, Dropdown } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Navbar bg="primary" variant="dark" expand="lg">
      <Container>
        <Navbar.Brand as={Link} to="/">
          ✈️ SkyJet Airlines
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/flights/search">Поиск рейсов</Nav.Link>
            <Nav.Link as={Link} to="/profile">Мои бронирования</Nav.Link>
            <Nav.Link as={Link} to="/support">Поддержка</Nav.Link>
            {user?.role === 'admin' && (
              <Nav.Link as={Link} to="/admin">Админ-панель</Nav.Link>
            )}
          </Nav>
          <Nav>
            {user ? (
              <Dropdown>
                <Dropdown.Toggle variant="light" id="dropdown-basic">
                  {user.email}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item as={Link} to="/profile">Профиль</Dropdown.Item>
                  <Dropdown.Item onClick={handleLogout}>Выйти</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <>
                <Button as={Link} to="/login" variant="outline-light" className="me-2">
                  Войти
                </Button>
                <Button as={Link} to="/register" variant="light">
                  Регистрация
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;