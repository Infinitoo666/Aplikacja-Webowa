const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const PORT = 3002;
const SECRET_TOKEN = 'MegaKotHaslo123';
const BOOKS_SERVICE_URL = 'http://localhost:3001/api/books';


const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './orders.sqlite',
  logging: false
});


const Order = sequelize.define('Order', {
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  bookId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'orders',
  timestamps: false
});


function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Brak tokena autoryzacyjnego' });
  }

  jwt.verify(token, SECRET_TOKEN, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Nieprawidłowy token' });
    }
    req.user = user;
    next();
  });
}


app.get('/api/orders/:userId', async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.params.userId }
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Błąd podczas pobierania zamówień' });
  }
});


app.post('/api/orders', authenticateToken, async (req, res) => {
  try {
    const { userId, bookId, quantity } = req.body;
    if (!userId || !bookId || !quantity) {
      return res.status(400).json({ error: 'Wymagane pola: userId, bookId, quantity' });
    }

    const bookResponse = await fetch(`${BOOKS_SERVICE_URL}/${bookId}`);
    if (!bookResponse.ok) {
      return res.status(404).json({ error: `Książka o id=${bookId} nie istnieje w Serwisie Książek` });
    }

    const newOrder = await Order.create({ userId, bookId, quantity });
    res.status(201).json({ id: newOrder.id });
  } catch (err) {
    res.status(500).json({ error: 'Błąd tworzenia zamówienia' });
  }
});

app.delete('/api/orders/:orderId', authenticateToken, async (req, res) => {
  try {
    const deleted = await Order.destroy({
      where: { id: req.params.orderId }
    });

    if (!deleted) {
      return res.status(404).json({ error: 'Nie znaleziono zamówienia do usunięcia' });
    }
    res.json({ message: 'Zamówienie zostało usunięte' });
  } catch (err) {
    res.status(500).json({ error: 'Błąd usuwania zamówienia' });
  }
});

app.patch('/api/orders/:orderId', authenticateToken, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.orderId);
    if (!order) {
      return res.status(404).json({ error: 'Nie znaleziono zamówienia' });
    }

    const { quantity, bookId, userId } = req.body;
    if (quantity !== undefined) order.quantity = quantity;
    if (bookId !== undefined) order.bookId = bookId;
    if (userId !== undefined) order.userId = userId;

    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Błąd aktualizacji zamówienia' });
  }
});

sequelize.sync().then(() => {
  app.listen(PORT, () => {
    console.log(`Orders Service działa na porcie ${PORT}`);
  });
});