import { NextApiRequest, NextApiResponse } from 'next'
import { supabase } from '../../../lib/supabase'
import { getUserFromToken } from '../../../lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) {
      return res.status(401).json({ message: 'No token provided' })
    }

    const user = await getUserFromToken(token)
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' })
    }

    // Get sales person activities with contact status
    const { data: interactions, error } = await supabase
      .from('contact_interactions')
      .select(`
        id,
        action,
        created_at,
        user_id,
        contact_id,
        notes,
        users!inner(name, email),
        contacts!inner(name, company, phone, status)
      `)
      .order('created_at', { ascending: false })

    if (error) {
      return res.status(500).json({ message: 'Failed to fetch analytics data' })
    }

    // Get all users with sales role
    const { data: salesUsers } = await supabase
      .from('users')
      .select('id, name, email')
      .eq('role', 'sales')

    // Get all contacts
    const { data: allContacts } = await supabase
      .from('contacts')
      .select('id, status, assigned_to')

    // Get contact interactions for detailed stats
    const { data: allInteractions } = await supabase
      .from('contact_interactions')
      .select('user_id, contact_id, action, contacts!inner(status)')

    // Process statistics
    const salesPersonStats = salesUsers?.map((user: any) => {
      const userInteractions = allInteractions?.filter(i => i.user_id === user.id) || []
      const assignedContacts = allContacts?.filter(c => c.assigned_to === user.id) || []
      
      // Count interactions by type
      const totalInteractions = userInteractions.length
      const contactedLeads = new Set(userInteractions.filter(i => i.action === 'called').map(i => i.contact_id)).size
      
      // Count leads by status for this user's assigned contacts
      const leadsAssigned = assignedContacts.length
      const leadsInterested = assignedContacts.filter(c => c.status === 'interested').length
      const leadsNotInterested = assignedContacts.filter(c => c.status === 'not_interested').length
      const leadsCallback = assignedContacts.filter(c => c.status === 'callback').length
      const leadsContacted = assignedContacts.filter(c => c.status === 'contacted').length
      
      return {
        name: user.name,
        email: user.email,
        totalInteractions,
        leadsAssigned,
        leadsContacted,
        leadsInterested,
        leadsNotInterested,
        leadsCallback
      }
    }) || []

    // Get contact status statistics
    const statusStats = allContacts?.reduce((acc: any, contact: any) => {
      acc[contact.status] = (acc[contact.status] || 0) + 1
      return acc
    }, {}) || {}

    res.status(200).json({
      interactions,
      salesPersonStats,
      statusStats
    })
  } catch (error) {
    console.error('Analytics API error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}