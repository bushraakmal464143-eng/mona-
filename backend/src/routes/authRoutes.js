const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { getPool, sql } = require('../config/db');

const router = express.Router();

function normalizeCredentials(body = {}) {
  return {
    name: String(body.name || '').trim(),
    email: String(body.email || '').trim().toLowerCase(),
    password: String(body.password || ''),
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function createToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      name: user.name,
      email: user.email,
    },
    process.env.JWT_SECRET || 'change-this-secret',
    { expiresIn: '1d' },
  );
}

router.post('/register', async (req, res) => {
  const { name, email, password } = normalizeCredentials(req.body);

  if (!name || !email || !password) {
    return res.status(400).json({
      message: 'Name, email, and password are required.',
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      message: 'Please provide a valid email address.',
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: 'Password must be at least 8 characters long.',
    });
  }

  try {
    const pool = getPool();
    const existingUser = await pool
      .request()
      .input('email', sql.NVarChar(150), email)
      .query(`
        SELECT TOP 1 Id
        FROM dbo.Users
        WHERE Email = @email
      `);

    if (existingUser.recordset.length > 0) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const insertedUser = await pool
      .request()
      .input('name', sql.NVarChar(120), name)
      .input('email', sql.NVarChar(150), email)
      .input('passwordHash', sql.NVarChar(255), passwordHash)
      .query(`
        INSERT INTO dbo.Users (Name, Email, PasswordHash)
        OUTPUT INSERTED.Id, INSERTED.Name, INSERTED.Email, INSERTED.CreatedAt
        VALUES (@name, @email, @passwordHash)
      `);

    const user = insertedUser.recordset[0];
    const responseUser = {
      id: user.Id,
      name: user.Name,
      email: user.Email,
      createdAt: user.CreatedAt,
    };

    return res.status(201).json({
      message: 'Registration successful.',
      token: createToken(responseUser),
      user: responseUser,
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({
      message: 'Unable to register user right now.',
    });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = normalizeCredentials(req.body);

  if (!email || !password) {
    return res.status(400).json({
      message: 'Email and password are required.',
    });
  }

  try {
    const pool = getPool();
    const result = await pool
      .request()
      .input('email', sql.NVarChar(150), email)
      .query(`
        SELECT TOP 1 Id, Name, Email, PasswordHash, CreatedAt
        FROM dbo.Users
        WHERE Email = @email
      `);

    const user = result.recordset[0];

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.PasswordHash);

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const responseUser = {
      id: user.Id,
      name: user.Name,
      email: user.Email,
      createdAt: user.CreatedAt,
    };

    return res.json({
      message: 'Login successful.',
      token: createToken(responseUser),
      user: responseUser,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      message: 'Unable to log in right now.',
    });
  }
});

module.exports = router;
