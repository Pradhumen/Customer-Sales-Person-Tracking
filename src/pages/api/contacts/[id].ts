import { NextApiRequest, NextApiResponse } from 'next'
import { supabase } from '../../../lib/supabase'
import { getUserFromToken } from '../../../lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { id } = req.query
    const token = req.headers.authorization?.replace('Bearer ', '')
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' })
    }

    const user = await getUserFromToken(token)
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' })
    }

    if (req.method === 'PUT') {
      const { status, notes, action } = req.body

      // Update contact status
      const { data: contact, error } = await supabase
        .from('contacts')
        .update({ status, notes, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        return res.status(500).json({ message: 'Failed to update contact' })
      }

      // Record interaction
      await supabase
        .from('contact_interactions')
        .insert([{
          user_id: user.id,
          contact_id: id,
          action: action || 'updated',
          notes: notes || `Status updated to ${status}`
        }])

      res.status(200).json({ contact })
    } else {
      res.status(405).json({ message: 'Method not allowed' })
    }
  } catch (error) {
    console.error('Update contact API error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}