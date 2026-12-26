import { issueSession } from '../services/session.js';
import bcrypt from 'bcryptjs';
import pool from '../db.js';


const login = async (req, res) => {
     const { email, password } = req.body;
     let days = 0;
     let split = '';
     let goal = '';

     if (!email || !password) {
          return res.status(400).json({ error: 'Please fill all fields' });
     }

     try {
          const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [String(email).trim().toLowerCase()]);
          if (rows.length === 0) {
               return res.status(400).json({ error: 'Invalid credentials' });
          }

          const user = rows[0];
          const isMatch = await bcrypt.compare(password, user.password);

          if (!isMatch) {
               return res.status(400).json({ error: 'Invalid credentials' });
          }

          const [rows2] = await pool.query('SELECT * FROM user_profiles WHERE user_id = ?', [user.id]);

          if (rows2.length > 0) {
               days = rows2[0].workout_days;
               split = rows2[0].preferred_split;
               goal = rows2[0].goal;
          }

          const token = issueSession(res, user);

          return res.json({
               success: true,
               name: user.name,
               token: token,
               days: days,
               split: split,
               goal: goal
          });

     } catch (err) {
          console.error('Login error:', err);
          return res.status(500).json({ error: 'Database error' });
     }
};
export default login;
