const Food = require('../models/Food');
const FoodReceipt = require('../models/FoodReceipt');
const RestaurantCredit = require('../models/RestaurantCredit'); // Import RestaurantCredit model
const { Op, fn, col } = require('sequelize');

// Add food item
const addFood = async (req, res) => {
    try {
        console.log('Received data:', req.body); // Log the received data
        const { foodName, quantity, imageUrl, restaurantName } = req.body;
        if (!foodName || !quantity || !restaurantName) {
            console.log('Missing required fields');
            return res.status(400).json({ error: 'Missing required fields' });
        }
        const newFood = await Food.create({ foodName, quantity, imageUrl, restaurantName });
        res.status(201).json(newFood);
    } catch (error) {
        console.error('Error adding food:', error); // Log the error
        res.status(400).json({ error: error.message });
    }
};

// Get available food items
const getAvailableFood = async (req, res) => {
    try {
        const foods = await Food.findAll({ where: { status: 'available' } });
        res.status(200).json(foods);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Request food item
const requestFood = async (req, res) => {
    try {
        const { foodId, ngoName } = req.body;
        const food = await Food.findByPk(foodId);
        if (!food) {
            return res.status(404).json({ error: 'Food not found' });
        }
        await Food.update({ requestedBy: ngoName, status: 'donated' }, { where: { id: foodId } });

        // Create a new FoodReceipt entry
        await FoodReceipt.create({
            foodId,
            ngoName,
            restaurantName: food.restaurantName,
            received: true,
            points: 1, // Grant 1 point for each donation
        });

        // Update RestaurantCredit
        const month = new Date().toISOString().slice(0, 7); // Get current month in YYYY-MM format
        const [credit, created] = await RestaurantCredit.findOrCreate({
            where: { restaurantName: food.restaurantName, month },
            defaults: { points: 1 },
        });
        if (!created) {
            credit.points += 1;
            await credit.save();
        }

        res.status(200).json({ message: 'Food requested successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Get requested food items for a specific NGO
const getRequestedFoodForNGO = async (req, res) => {
    try {
        const { ngoName } = req.params;
        const foods = await Food.findAll({ where: { requestedBy: ngoName } });
        res.status(200).json(foods);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Remove food items after 8 hours
const removeExpiredFood = async () => {
    try {
        const eightHoursAgo = new Date(Date.now() - 8 * 60 * 60 * 1000);
        await Food.destroy({ where: { createdAt: { [Op.lt]: eightHoursAgo } } });
        console.log('Expired food items removed');
    } catch (error) {
        console.error('Error removing expired food items:', error);
    }
};

// Verify food receipt
const verifyFoodReceipt = async (req, res) => {
    try {
        const { foodId, ngoName } = req.body;
        const foodReceipt = await FoodReceipt.findOne({ where: { foodId, ngoName } });
        if (!foodReceipt) {
            return res.status(404).json({ error: 'Food receipt not found' });
        }
        foodReceipt.received = true;
        foodReceipt.points = 10; // Grant 10 points for each verified receipt
        await foodReceipt.save();
        res.status(200).json({ message: 'Food receipt verified successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Get leaderboard
const getLeaderboard = async (req, res) => {
    try {
        const leaderboard = await FoodReceipt.findAll({
            attributes: ['restaurantName', [fn('COUNT', col('restaurantName')), 'totalDonations']],
            group: ['restaurantName'],
            order: [[fn('COUNT', col('restaurantName')), 'DESC']],
            limit: 3, // Update this number to change the number of restaurants displayed
        });
        res.status(200).json(leaderboard);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Get donation details grouped by month for a specific NGO
const getDonationsByMonth = async (req, res) => {
    try {
        const { ngoName } = req.params;
        const donations = await FoodReceipt.findAll({
            where: { ngoName, received: true },
            attributes: [
                'restaurantName',
                [fn('DATE_FORMAT', col('createdAt'), '%Y-%m'), 'month'],
                [fn('COUNT', col('restaurantName')), 'donationCount'],
            ],
            group: ['restaurantName', 'month'],
            order: [[fn('DATE_FORMAT', col('createdAt'), '%Y-%m'), 'DESC']],
        });
        res.status(200).json(donations);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

module.exports = {
    addFood,
    getAvailableFood,
    requestFood,
    getRequestedFoodForNGO,
    removeExpiredFood,
    verifyFoodReceipt,
    getLeaderboard,
    getDonationsByMonth,
};
