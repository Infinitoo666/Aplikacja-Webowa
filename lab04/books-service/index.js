const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const PORT = 3001;
const SECRET_TOKEN = 'MegaKotHaslo123';

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './books.sqlite',
  logging: false
});

const Book = sequelize.define('Book', {
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  author: {
    type: DataTypes.STRING,
    allowNull: false
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'books',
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

app.get('/api/books', async (req, res) => {
  try {
    const books = await Book.findAll();
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: 'Błąd pobierania listy książek' });
  }
});

app.get('/api/books/:bookId', async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.bookId);
    if (!book) {
      return res.status(404).json({ error: 'Nie znaleziono książki' });
    }
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: 'Błąd pobierania książki' });
  }
});

app.post('/api/books', authenticateToken, async (req, res) => {
  try {
    const { title, author, year } = req.body;
    if (!title || !author || !year) {
      return res.status(400).json({ error: 'Wymagane pola: title, author, year' });
    }

    const newBook = await Book.create({ title, author, year });
    res.status(201).json({ id: newBook.id });
  } catch (err) {
    res.status(500).json({ error: 'Błąd dodawania książki' });
  }
});

app.delete('/api/books/:bookId', authenticateToken, async (req, res) => {
  try {
    const deleted = await Book.destroy({
      where: { id: req.params.bookId }
    });

    if (!deleted) {
      return res.status(404).json({ error: 'Nie znaleziono książki do usunięcia' });
    }
    res.json({ message: 'Książka została usunięta' });
  } catch (err) {
    res.status(500).json({ error: 'Błąd usuwania książki' });
  }
});

sequelize.sync().then(() => {
  app.listen(PORT, () => {
    console.log(`Books Service działa na porcie ${PORT}`);
  });
});