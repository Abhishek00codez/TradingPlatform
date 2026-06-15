const bcrypt = require('bcryptjs')
const prisma = require('../lib/prisma')
const jwt = require('jsonwebtoken')
const { Prisma } = require('@prisma/client')

function handlePrismaError(error, res) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P1001') {
    console.error('Prisma P1001 - Database unreachable:', error.message)
    res.status(503).json({ message: 'Database unavailable. Please try again later.' })
    return true
  }
  if (error instanceof Prisma.PrismaClientInitializationError) {
    console.error('Prisma initialization error:', error.message)
    res.status(503).json({ message: 'Database initialization error. Please try again later.' })
    return true
  }
  return false
}

const generateToken = (user) => {
  return jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' })
    }
    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword }
    })
    const token = generateToken(user)
    res.status(201).json({
      message: 'User created successfully',
      token,
      user: { id: user.id, email: user.email }
    })
  } catch (error) {
    if (handlePrismaError(error, res)) return
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' })
    }
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' })
    }
    const token = generateToken(user)
    res.status(200).json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email }
    })
  } catch (error) {
    if (handlePrismaError(error, res)) return
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}

exports.profile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { id: true, email: true, name: true, balance: true }
    })
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    res.status(200).json({ user })
  } catch (error) {
    if (handlePrismaError(error, res)) return
    console.error(error)
    res.status(500).json({ message: 'Server error' })
  }
}