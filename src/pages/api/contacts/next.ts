
import { getUserFromToken } from '@/lib/auth'
import { createSupabaseAdmin } from '@/lib/supabase'
import { NextApiRequest, NextApiResponse } from 'next'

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
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' })
    }

    const supabaseAdmin = createSupabaseAdmin()
    
    // Get contacts that this user has already interacted with (excluding "viewed" actions)
    const { data: interactedContacts, error: interactionError } = await supabaseAdmin
      .from('contact_interactions')
      .select('contact_id')
      .eq('user_id', user.id)
      .neq('action', 'viewed')  // Don't count "viewed" as an interaction

    if (interactionError) {
      console.error('Interaction query error:', interactionError)
      return res.status(500).json({ message: 'Failed to fetch interaction history' })
    }

    const interactedContactIds = interactedContacts?.map(i => i.contact_id) || []
    console.log('Interacted contact IDs (excluding viewed):', interactedContactIds)

    // Build the query for next contact - contacts that haven't been actioned yet
    let query = supabaseAdmin
      .from('contacts')
      .select('*')
      .eq('assigned_to', user.id)
      .order('created_at', { ascending: true })
      .limit(1)

    // Exclude already actioned contacts if any exist
    if (interactedContactIds.length > 0) {
      query = query.not('id', 'in', `(${interactedContactIds.join(',')})`)
    }

    const { data: contacts, error: contactError } = await query

    if (contactError) {
      console.error('Contact query error:', contactError)
      return res.status(500).json({ message: 'Failed to fetch next contact' })
    }

    console.log('Found unactioned contacts:', contacts?.length || 0)

    // If no unactioned contacts, reset and restart the cycle
    if (!contacts || contacts.length === 0) {
      console.log('No unactioned contacts, resetting cycle...')
      
      // Clear the viewed interactions so user can see all contacts again
      await supabaseAdmin
        .from('contact_interactions')
        .delete()
        .eq('user_id', user.id)
        .eq('action', 'viewed')

      // Get the first contact assigned to this user
      const { data: resetContacts, error: resetError } = await supabaseAdmin
        .from('contacts')
        .select('*')
        .eq('assigned_to', user.id)
        .order('created_at', { ascending: true })
        .limit(1)

      if (resetError || !resetContacts || resetContacts.length === 0) {
        return res.status(404).json({ 
          message: 'No contacts available for this user'
        })
      }

      const contact = resetContacts[0]
      
      // Record the viewing interaction
      const { error: insertError } = await supabaseAdmin
        .from('contact_interactions')
        .insert([{
          user_id: user.id,
          contact_id: contact.id,
          action: 'viewed',
          notes: 'Contact viewed by sales person (cycle reset)'
        }])

      if (insertError) {
        console.error('Failed to record interaction:', insertError)
      }

      return res.status(200).json({ contact, cycleReset: true })
    }

    const contact = contacts[0]
    console.log('Selected contact:', contact.id)

    // Record the viewing interaction
    const { error: insertError } = await supabaseAdmin
      .from('contact_interactions')
      .insert([{
        user_id: user.id,
        contact_id: contact.id,
        action: 'viewed',
        notes: 'Contact viewed by sales person'
      }])

    if (insertError) {
      console.error('Failed to record interaction:', insertError)
    }

    res.status(200).json({ contact })
  } catch (error) {
    console.error('Next contact API error:', error)
    res.status(500).json({ 
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    })
  }
}