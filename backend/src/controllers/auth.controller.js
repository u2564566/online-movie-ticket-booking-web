const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, walletAddress } = req.body;
  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email, and password are required');
  }
  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('Email already registered');
  }
  const user = await User.create({ name, email, password, walletAddress });
  res.status(201).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    walletAddress: user.walletAddress,
    role: user.role,
    token: generateToken(user._id),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }
  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    walletAddress: user.walletAddress,
    role: user.role,
    token: generateToken(user._id),
  });
});

const me = asyncHandler(async (req, res) => {
  res.json(req.user);
});

const updateWallet = asyncHandler(async (req, res) => {
  const { walletAddress } = req.body;
  req.user.walletAddress = walletAddress || '';
  await req.user.save();
  res.json({ walletAddress: req.user.walletAddress });
});

module.exports = { register, login, me, updateWallet };
