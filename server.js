const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sequelize = require('./config/database');
const userRoutes = require('./routes/userRoutes');
const foodRoutes = require('./routes/foodRoutes');
const { removeExpiredFood } = require('./controllers/foodController');

const app = express();
const port = process.env.PORT || 5000; // Use environment variable for port

app.use(cors());
app.use(bodyParser.json());

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

sequelize.sync().then(() => {
    console.log('Database connected and tables created');
});

app.use('/api/user', userRoutes);
app.use('/api/food', foodRoutes);

setInterval(removeExpiredFood, 60 * 60 * 1000); // Run every hour

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});

module.exports = app;
