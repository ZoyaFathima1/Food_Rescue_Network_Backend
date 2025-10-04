const express = require('express');
const sequelize = require('./config/database');
const cors = require('cors'); // Import cors
require('dotenv').config(); // Load environment variables
require('./models'); // Ensure models are imported to be synchronized
const userRoutes = require('./routes/userRoutes'); // Import user routes
const foodRoutes = require('./routes/foodRoutes'); // Import food routes
const { removeExpiredFood } = require('./controllers/foodController'); // Import removeExpiredFood

const app = express();
const port = process.env.PORT || 5000; // Use environment variable for port

app.use(cors()); // Enable CORS
app.use(express.json()); // Parse JSON bodies

// Log requests
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Synchronize models with the database
sequelize.sync({ force: false })
    .then(() => {
        console.log('Database synchronized');
    })
    .catch(err => {
        console.error('Error synchronizing database:', err);
    });

// Use routes
app.use('/api/user', userRoutes); // Use user routes
app.use('/api/food', foodRoutes); // Use food routes

// Remove expired food items every hour
setInterval(removeExpiredFood, 60 * 60 * 1000); // Run every hour

// Start the server
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

module.exports = app;
