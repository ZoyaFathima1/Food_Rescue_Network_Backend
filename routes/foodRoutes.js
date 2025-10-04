const express = require('express');
const { addFood, getAvailableFood, requestFood, getRequestedFoodForNGO, verifyFoodReceipt, getLeaderboard, getDonationsByMonth } = require('../controllers/foodController');

const router = express.Router();

router.post('/add', addFood);
router.get('/available', getAvailableFood); // Endpoint to get available foods
router.post('/request', requestFood);
router.get('/requested/:ngoName', getRequestedFoodForNGO);
router.post('/verify-receipt', verifyFoodReceipt); // Add route for verifying food receipt
router.get('/leaderboard', getLeaderboard); // Add route for getting leaderboard
router.get('/donations/:ngoName', getDonationsByMonth); // Add route for fetching donation details grouped by month

module.exports = router;
