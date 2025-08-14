import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { createSupabaseAdmin } from './supabase'

export const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, 10)
}

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return await bcrypt.compare(password, hash)
}

export const generateToken = (userId: string, email: string, role: string): string => {
  const JWT_SECRET = process.env.JWT_SECRET!
  return jwt.sign(
    { userId, email, role },
    JWT_SECRET,
    { expiresIn: '24h' }
  )
}

export const verifyToken = (token: string): any => {
  try {
    const JWT_SECRET = process.env.JWT_SECRET!
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

export const getUserFromToken = async (token: string) => {
  try {
    const decoded = verifyToken(token)
    if (!decoded) return null

    console.log('Looking for user ID:', decoded.userId)

    // Use the userId from the token directly to avoid Supabase client issues
    const supabaseAdmin = createSupabaseAdmin()
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', decoded.userId)
      .single()

    console.log('Query by ID result:', { user, error })

    if (error || !user) {
      console.log('User not found, error:', error)
      return null
    }

    return user
  } catch (error) {
    console.error('Token verification failed:', error)
    return null
  }
}