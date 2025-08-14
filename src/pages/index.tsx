import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase'
import { Card, CardContent } from '@/components/ui/card'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (user) {
      // Get user role from users table
      const { data: userData } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()
      
      if (userData?.role === 'admin') {
        router.push('/admin')
      } else {
        router.push('/sales')
      }
    } else {
      router.push('/login')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <Card className="w-80">
        <CardContent className="flex flex-col items-center justify-center p-8">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-4">
            <i className="lni lni-spinner-arrow animate-spin text-white text-2xl"></i>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Sales Lead Manager</h2>
          <p className="text-muted-foreground text-center">Redirecting you to the dashboard...</p>
        </CardContent>
      </Card>
    </div>
  )
}