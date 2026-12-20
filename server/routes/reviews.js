const Review = require('../models/Review');

async function list(req, res) {
  const data = await Review.find({ hidden: { $ne: true } }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data });
}

async function submit(req, res) {
  const { name, role = 'Customer', rating, message } = req.body;
  if (![name, role, message].every(v => typeof v === 'string' && v.length <= 5000)
    || !name.trim() || !message.trim() || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Enter a name, a rating from 1 to 5 and a message.' });
  }
  const data = await Review.create({ name, role, rating, message });
  res.status(201).json({ success: true, data });
}
module.exports = { list, submit };
