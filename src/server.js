require("dotenv").config({ path: "./.env" });

const express = require('express');
const cors = require('cors');
const connectDB = require('./db');
const authRoutes = require('./routes/authRoutes');
const organizationRoutes = require('./routes/organizationRoutes');
const flagRoutes = require('./routes/flagRoutes');

const app = express();

app.use(cors()); 
app.use(express.json());

app.get('/', (req, res) => res.json({ status: 'ok', service: 'feature-flag-api' }));

app.use('/api/auth', authRoutes);
app.use('/api/organizations', organizationRoutes);
app.use('/api/flags', flagRoutes);

// 404
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);
  let status = err.statusCode || err.status || 500;
  let message = err.message || 'Internal server error';
  if (err.name === 'ValidationError') status = 400;
  if (err.code === 11000) { status = 409; message = 'Duplicate entry'; }
  if (status >= 500) message = 'Internal server error';
  res.status(status).json({ message });
});

const PORT = process.env.PORT || 8000; // Changed to 8000 to match your log

// Connect DB and then start listening
const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

startServer();