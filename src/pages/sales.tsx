import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast, Toaster } from 'react-hot-toast'

interface Contact {
  id: string
  name: string
  email: string | null
  phone: string | null
  status: string
  created_at: string
  assigned_to?: string | null
  company?: string | null
  position?: string | null
  address?: string | null
  notes?: string | null
}

interface User {
  id: string
  email: string
  name: string
  role: string
}

export default function SalesDashboard() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'new'
  })
  const router = useRouter()

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    
    if (!token || !userData) {
      router.push('/login')
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== 'sales') {
      router.push('/admin')
      return
    }

    setUser(parsedUser)
    setLoading(false)
  }, [router])

  const getNextContact = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/contacts/next', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (response.ok) {
        setEditingContact(data.contact)
        toast.success('New contact loaded!')
      } else {
        toast.error(data.message || 'No more contacts available')
        setEditingContact(null)
      }
    } catch (error) {
      toast.error('Failed to load contact')
    } finally {
      setLoading(false)
    }
  }

  const updateContactStatus = async (status: string, action: string) => {
    if (!editingContact) return

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/contacts/${editingContact.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status,
          action,
          notes: `Contact marked as ${status} by ${user?.name}`
        })
      })

      if (response.ok) {
        toast.success(`Contact marked as ${status}`)
        setEditingContact(null)
        await getNextContact()
      } else {
        const err = await response.json().catch(() => null)
        toast.error(err?.message || 'Failed to update contact')
      }
    } catch (error) {
      toast.error('Failed to update contact')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Sales Dashboard</h1>
              <p className="text-gray-600">Welcome, {user?.name}</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {!editingContact ? (
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Ready to make calls?
              </h2>
              <p className="text-gray-600 mb-8">
                Click the button below to get your next contact to call
              </p>
              <button
                onClick={getNextContact}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-md text-lg font-medium disabled:opacity-50"
              >
                {loading ? 'Loading...' : 'Get Next Contact'}
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Contact Information
              </h2>
              
              <div className="bg-gray-50 rounded-lg p-6 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <p className="text-lg font-semibold text-gray-900">{editingContact?.name}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Company</label>
                    <p className="text-lg text-gray-900">{editingContact?.company || 'N/A'}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                    <p className="text-lg font-mono text-indigo-600">{editingContact?.phone || 'N/A'}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <p className="text-lg text-gray-900">{editingContact?.email || 'N/A'}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Position</label>
                    <p className="text-lg text-gray-900">{editingContact?.position || 'N/A'}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Address</label>
                    <p className="text-lg text-gray-900">{editingContact?.address || 'N/A'}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => updateContactStatus('contacted', 'called')}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-md font-medium"
                >
                  Mark as Called
                </button>
                
                <button
                  onClick={() => updateContactStatus('interested', 'interested')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md font-medium"
                >
                  Interested
                </button>
                
                <button
                  onClick={() => updateContactStatus('not_interested', 'not_interested')}
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-md font-medium"
                >
                  Not Interested
                </button>
                
                <button
                  onClick={() => updateContactStatus('callback', 'callback')}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-3 rounded-md font-medium"
                >
                  Callback Later
                </button>
              </div>

              <div className="mt-8">
                <button
                  onClick={getNextContact}
                  disabled={loading}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md font-medium disabled:opacity-50"
                >
                  {loading ? 'Loading...' : 'Skip to Next Contact'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}