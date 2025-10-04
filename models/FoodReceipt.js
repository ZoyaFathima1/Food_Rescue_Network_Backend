const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FoodReceipt = sequelize.define('FoodReceipt', {
    foodId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    ngoName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    restaurantName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    received: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    },
    points: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
    },
});

module.exports = FoodReceipt;
