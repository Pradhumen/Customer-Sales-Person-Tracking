import { NextApiRequest, NextApiResponse } from 'next'
import { supabase } from '../../../lib/supabase'
import { getUserFromToken } from '../../../lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) {
      return res.status(401).json({ message: 'No token provided' })
    }

    const user = await getUserFromToken(token)
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' })
    }

    if (req.method === 'GET') {
      // Get all contacts (for admin) or specific logic for sales
      const { data: contacts, error } = await supabase
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        return res.status(500).json({ message: 'Failed to fetch contacts' })
      }

      res.status(200).json({ contacts })
    } else if (req.method === 'POST') {
      // Create new contact (admin only)
      if (user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' })
      }

      const contactData = req.body
      const { data: contact, error } = await supabase
        .from('contacts')
        .insert([contactData])
        .select()
        .single()

      if (error) {
        return res.status(500).json({ message: 'Failed to create contact' })
      }

      res.status(201).json({ contact })
    } else {
      res.status(405).json({ message: 'Method not allowed' })
    }
  } catch (error) {
    console.error('Contacts API error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}