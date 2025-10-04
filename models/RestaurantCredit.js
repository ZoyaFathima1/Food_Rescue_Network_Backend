const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RestaurantCredit = sequelize.define('RestaurantCredit', {
    restaurantName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    month: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    points: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
});

module.exports = RestaurantCredit;
