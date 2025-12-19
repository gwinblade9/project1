const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const userService = require('../services/user.service');

async function register(req, res) {
  try {
    const { email, password, firstName, lastName, phone } = req.body;
    
    // Проверка существования пользователя
    const existingUser = await userService.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'Email уже зарегистрирован' });
    }
    
    // Хеширование пароля
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Создание пользователя
    const user = await userService.createUser({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      phone,
      role: 'user'
    });
    
    // Создание профиля
    await userService.createProfile(user.id, {
      firstName,
      lastName,
      phone
    });
    
    res.status(201).json({ 
      message: 'Пользователь успешно зарегистрирован',
      userId: user.id 
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка регистрации' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    
    const user = await userService.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Неверный email или пароль' });
    }
    
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Неверный email или пароль' });
    }
    
    // Генерация JWT токена
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email,
        role: user.role 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка входа' });
  }
}