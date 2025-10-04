const User = require('../models/User');
const Ngo = require('../models/Ngo'); // Import the new Ngo model
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// ...existing code...

const registerUser = async (req, res) => {
    try {
        console.log('RegisterUser controller hit'); // Add logging
        console.log('Received data:', req.body); // Log the received data
        const { username, password, email, phoneNumber, role } = req.body;
        if (!username || !password || !email || !role) {
            console.log('Missing required fields');
            return res.status(400).json({ error: 'Missing required fields' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            username,
            password: hashedPassword,
            email,
            phoneNumber: phoneNumber || null, // Ensure phoneNumber is handled correctly
            role, // Ensure role is used correctly
        });
        console.log('User created:', newUser);

        // If the user is an NGO, create an entry in the Ngo model
        if (role === 'NGO') {
            await Ngo.create({
                name: username,
                email: email,
            });
        }

        res.status(201).json(newUser);
    } catch (error) {
        console.error('Error registering user:', error); // Log the error
        res.status(400).json({ error: error.message });
    }
};

const loginUser = async (req, res) => {
    try {
        console.log('Received login data:', req.body); // Log the received data
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid password' });
        }
        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' }); // Use environment variable for secret key

        // Fetch NGO name if the user is an NGO
        let ngoName = user.username;
        if (user.role === 'NGO') {
            const ngo = await Ngo.findOne({ where: { email: user.email } });
            if (ngo) {
                ngoName = ngo.name;
            }
        }

        res.status(200).json({ token, ngoName });
    } catch (error) {
        console.error('Error logging in:', error); // Log the error
        res.status(400).json({ error: error.message });
    }
};

// Fetch NGO name
const getNgoName = async (req, res) => {
    try {
        const { id } = req.user; // Assuming user ID is stored in the token
        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Fetch NGO name if the user is an NGO
        let ngoName = user.username;
        if (user.role === 'NGO') {
            const ngo = await Ngo.findOne({ where: { email: user.email } });
            if (ngo) {
                ngoName = ngo.name;
            }
        }

        res.status(200).json({ ngoName });
    } catch (error) {
        console.error('Error fetching NGO name:', error); // Log the error
        res.status(400).json({ error: error.message });
    }
};

// ...existing code...

module.exports = {
    registerUser,
    loginUser,
    getNgoName,
};
