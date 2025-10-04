const sequelize = require('../config/database');
const User = require('./User');
const Ngo = require('./Ngo');
const Food = require('./Food');
const FoodReceipt = require('./FoodReceipt'); // Import FoodReceipt model

// ...existing code...

sequelize.sync({ force: false }) // Set force to true to drop and recreate tables on every sync
    .then(() => {
        console.log('Database & tables created!');
    })
    .catch(err => {
        console.error('Unable to create tables, shutting down...', err);
    });

// ...existing code...
