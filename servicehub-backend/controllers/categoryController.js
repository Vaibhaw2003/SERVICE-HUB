const Category = require('../models/Category')

// GET /api/categories
exports.getAll = async (req, res, next) => {
  try {
    const cats = await Category.find().sort('name')
    res.json({ success: true, count: cats.length, data: cats })
  } catch (err) { next(err) }
}

// GET /api/categories/:id
exports.getOne = async (req, res, next) => {
  try {
    const cat = await Category.findOne({ id: req.params.id })
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found' })
    res.json({ success: true, data: cat })
  } catch (err) { next(err) }
}

// POST /api/categories  [admin]
exports.create = async (req, res, next) => {
  try {
    const cat = await Category.create(req.body)
    res.status(201).json({ success: true, data: cat })
  } catch (err) { next(err) }
}

// PUT /api/categories/:id  [admin]
exports.update = async (req, res, next) => {
  try {
    const cat = await Category.findOneAndUpdate({ id: req.params.id }, req.body, { new: true, runValidators: true })
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found' })
    res.json({ success: true, data: cat })
  } catch (err) { next(err) }
}

// DELETE /api/categories/:id  [admin]
exports.remove = async (req, res, next) => {
  try {
    const cat = await Category.findOneAndDelete({ id: req.params.id })
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found' })
    res.json({ success: true, message: 'Category deleted' })
  } catch (err) { next(err) }
}
