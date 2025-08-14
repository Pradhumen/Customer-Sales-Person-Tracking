import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import toast, { Toaster } from 'react-hot-toast'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

interface SalesPersonStats {
  id: string
  name: string
  email: string
  totalInteractions: number
  leadsAssigned: number
  leadsContacted: number
  leadsInterested: number
  leadsNotInterested: number
  leadsCallback: number
  lastActivity: string
}

interface StatusStats {
  [key: string]: number
}

interface Interaction {
  id: string
  action: string
  created_at: string
  users: { name: string; email: string }
  contacts: { name: string; company: string; phone: string; status: string }
  notes: string
}

interface SidebarProps {
  activeSection: string
  setActiveSection: (section: string) => void
  user: any
  onLogout: () => void
}

function Sidebar({ activeSection, setActiveSection, user, onLogout }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: 'lni lni-dashboard' },
    { id: 'sales-performance', name: 'Sales Performance', icon: 'lni lni-users' },
    { id: 'lead-tracking', name: 'Lead Tracking', icon: 'lni lni-clipboard' },
    { id: 'activity-log', name: 'Activity Log', icon: 'lni lni-notepad' },
    { id: 'reports', name: 'Reports', icon: 'lni lni-bar-chart' },
  ]

  return (
    <div className="bg-slate-900 text-white w-64 min-h-screen flex flex-col border-r border-slate-700">
      {/* Logo/Header */}
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-bold">Sales Admin</h1>
        <p className="text-gray-400 text-sm mt-1">Welcome, {user?.name}</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <Button
                variant={activeSection === item.id ? "default" : "ghost"}
                onClick={() => setActiveSection(item.id)}
                className={cn(
                  "w-full justify-start h-12 text-left font-normal",
                  activeSection === item.id
                    ? "bg-primary text-primary-foreground"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                )}
              >
                <i className={cn(item.icon, "mr-3 text-lg")}></i>
                {item.name}
              </Button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-700">
        <Button
          variant="ghost"
          onClick={onLogout}
          className="w-full justify-start h-12 text-slate-300 hover:bg-red-600 hover:text-white transition-colors"
        >
          <i className="lni lni-exit mr-3 text-lg"></i>
          Logout
        </Button>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<{
    interactions: Interaction[]
    salesPersonStats: SalesPersonStats[]
    statusStats: StatusStats
  } | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [activeSection, setActiveSection] = useState('dashboard')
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
    if (parsedUser.role !== 'admin') {
      router.push('/sales')
      return
    }

    setUser(parsedUser)
    fetchAnalytics()
  }, [router])

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/admin/analytics', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (response.ok) {
        setAnalytics(data)
      } else {
        toast.error('Failed to load analytics')
      }
    } catch (error) {
      toast.error('Failed to load analytics')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/login')
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const renderDashboardContent = () => {
    if (!analytics) return <div className="text-center py-8">No data available</div>

    return (
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                    <i className="lni lni-users text-primary-foreground text-lg"></i>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Total Sales People</p>
                  <p className="text-2xl font-bold">{analytics?.salesPersonStats.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                    <i className="lni lni-phone text-white text-lg"></i>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Total Interactions</p>
                  <p className="text-2xl font-bold">
                    {analytics?.salesPersonStats.reduce((sum, person) => sum + person.totalInteractions, 0) || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                    <i className="lni lni-heart text-white text-lg"></i>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Interested Leads</p>
                  <p className="text-2xl font-bold">{analytics?.statusStats?.interested || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center">
                    <i className="lni lni-timer text-white text-lg"></i>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Pending Leads</p>
                  <p className="text-2xl font-bold">{analytics?.statusStats?.new || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Contact Status Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <i className="lni lni-pie-chart mr-2"></i>
                Contact Status Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analytics?.statusStats && Object.keys(analytics.statusStats).length ? (
                <div className="space-y-3">
                  {Object.entries(analytics.statusStats).map(([status, count]) => (
                    <div key={status} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span className="font-medium capitalize">
                        {status.replace('_', ' ')}
                      </span>
                      <Badge variant={
                        status === 'new' ? 'default' :
                        status === 'contacted' ? 'success' :
                        status === 'interested' ? 'secondary' :
                        status === 'not_interested' ? 'destructive' :
                        'outline'
                      }>
                        {count} contacts
                      </Badge>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No status data available</p>
            )}
            </CardContent>
          </Card>

          {/* Top Performers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <i className="lni lni-trophy mr-2"></i>
                Top Performers
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analytics?.salesPersonStats.length ? (
                <div className="space-y-3">
                  {analytics.salesPersonStats
                    .sort((a, b) => b.totalInteractions - a.totalInteractions)
                    .slice(0, 5)
                    .map((person, index) => (
                    <div key={person.name} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3 ${
                          index === 0 ? 'bg-yellow-500' :
                          index === 1 ? 'bg-slate-400' :
                          index === 2 ? 'bg-orange-600' :
                          'bg-blue-500'
                        }`}>
                          #{index + 1}
                        </div>
                        <div>
                          <span className="font-medium">{person.name}</span>
                          <p className="text-sm text-muted-foreground">{person.email}</p>
                        </div>
                      </div>
                      <Badge variant="secondary">
                        {person.totalInteractions} interactions
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No performance data available</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity Preview */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center">
                <i className="lni lni-pulse mr-2"></i>
                Recent Activity
              </CardTitle>
              <Button 
                variant="ghost"
                size="sm"
                onClick={() => setActiveSection('activity-log')}
                className="text-primary hover:text-primary/80"
              >
                View All <i className="lni lni-arrow-right ml-1"></i>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {analytics?.interactions.length ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-border">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Sales Person
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Contact
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Action
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Date & Time
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {analytics.interactions.slice(0, 5).map((interaction) => (
                      <tr key={interaction.id} className="hover:bg-muted/50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium">
                              {interaction.users.name}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {interaction.users.email}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium">
                              {interaction.contacts.name}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {interaction.contacts.company}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant={
                            interaction.action === 'viewed' ? 'default' :
                            interaction.action === 'called' ? 'success' :
                            interaction.action === 'updated' ? 'warning' :
                            'outline'
                          }>
                            {interaction.action}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                          {formatDate(interaction.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-6 py-8 text-center text-muted-foreground">
                No recent activity available
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <i className="lni lni-spinner-arrow animate-spin text-2xl"></i>
          <div className="text-xl text-muted-foreground">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Toaster position="top-right" />
      
      {/* Sidebar */}
      <Sidebar 
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        user={user}
        onLogout={handleLogout}
      />

      {/* Main Content */}
      <div className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold">
              {activeSection === 'dashboard' && 'Dashboard Overview'}
              {activeSection === 'sales-performance' && 'Sales Performance'}
              {activeSection === 'lead-tracking' && 'Lead Tracking'}
              {activeSection === 'activity-log' && 'Activity Log'}
              {activeSection === 'reports' && 'Reports'}
            </h1>
            <p className="text-muted-foreground mt-2">
              {activeSection === 'dashboard' && 'Get an overview of your sales team performance'}
              {activeSection === 'sales-performance' && 'Detailed performance metrics for each sales person'}
              {activeSection === 'lead-tracking' && 'Track lead assignments and responses'}
              {activeSection === 'activity-log' && 'View all sales activities and interactions'}
              {activeSection === 'reports' && 'Generate and view detailed reports'}
            </p>
          </div>

          {/* Content based on active section */}
          {activeSection === 'dashboard' && renderDashboardContent()}
          
          {activeSection === 'sales-performance' && (
            <div className="space-y-6">
              {/* Summary Table */}
              <div className="bg-white rounded-lg shadow">
                 <div className="px-6 py-4 border-b border-gray-200">
                   <h2 className="text-xl font-bold text-gray-900">Sales Performance Overview</h2>
                 </div>
                 <div className="p-6">
                   {analytics?.salesPersonStats?.length ? (
                     <div className="space-y-4">
                       {analytics.salesPersonStats.map((person, index) => (
                         <div key={person.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                           <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                             <div className="mb-4 lg:mb-0">
                               <h3 className="text-lg font-medium text-gray-900">{person.name}</h3>
                               <p className="text-sm text-gray-500">{person.email}</p>
                             </div>
                             <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                               <div className="text-center">
                                 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                   {person.leadsAssigned || 0}
                                 </span>
                                 <p className="text-xs text-gray-500 mt-1">Assigned</p>
                               </div>
                               <div className="text-center">
                                 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                   {person.leadsContacted || 0}
                                 </span>
                                 <p className="text-xs text-gray-500 mt-1">Contacted</p>
                               </div>
                               <div className="text-center">
                                 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                   {person.leadsInterested || 0}
                                 </span>
                                 <p className="text-xs text-gray-500 mt-1">Interested</p>
                               </div>
                               <div className="text-center">
                                 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                   {person.leadsNotInterested || 0}
                                 </span>
                                 <p className="text-xs text-gray-500 mt-1">Not Interested</p>
                               </div>
                               <div className="text-center">
                                 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                   {person.leadsCallback || 0}
                                 </span>
                                 <p className="text-xs text-gray-500 mt-1">Callbacks</p>
                               </div>
                               <div className="text-center">
                                 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                   {person.totalInteractions}
                                 </span>
                                 <p className="text-xs text-gray-500 mt-1">Interactions</p>
                               </div>
                               <div className="text-center">
                                 <span className="text-lg font-semibold text-green-600">
                                   {person.leadsContacted > 0 
                                     ? Math.round(((person.leadsInterested || 0) / person.leadsContacted) * 100)
                                     : 0}%
                                 </span>
                                 <p className="text-xs text-gray-500 mt-1">Success Rate</p>
                               </div>
                             </div>
                           </div>
                         </div>
                       ))}
                     </div>
                   ) : (
                     <div className="text-center text-gray-500 py-8">
                       No sales performance data available
                     </div>
                   )}
                 </div>
              </div>

              {/* Performance Charts */}
              {analytics?.salesPersonStats.length ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Performance Summary Chart */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Lead Conversion Overview</h3>
                    <div className="space-y-4">
                      {analytics.salesPersonStats.map((person, index) => (
                        <div key={person.name} className="border-b border-gray-100 pb-3 last:border-b-0">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-medium text-gray-900">{person.name}</span>
                            <span className="text-sm text-gray-500">
                              {person.leadsContacted > 0 
                                ? Math.round(((person.leadsInterested || 0) / person.leadsContacted) * 100)
                                : 0}% success
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full" 
                              style={{ 
                                width: `${person.leadsContacted > 0 
                                  ? ((person.leadsInterested || 0) / person.leadsContacted) * 100
                                  : 0}%` 
                              }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Activity Summary */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Summary</h3>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                          <p className="text-2xl font-bold text-blue-600">
                            {analytics.salesPersonStats.reduce((sum, person) => sum + (person.leadsAssigned || 0), 0)}
                          </p>
                          <p className="text-sm text-gray-600">Total Assigned</p>
                        </div>
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                          <p className="text-2xl font-bold text-green-600">
                            {analytics.salesPersonStats.reduce((sum, person) => sum + (person.leadsContacted || 0), 0)}
                          </p>
                          <p className="text-sm text-gray-600">Total Contacted</p>
                        </div>
                        <div className="text-center p-4 bg-purple-50 rounded-lg">
                          <p className="text-2xl font-bold text-purple-600">
                            {analytics.salesPersonStats.reduce((sum, person) => sum + (person.leadsInterested || 0), 0)}
                          </p>
                          <p className="text-sm text-gray-600">Total Interested</p>
                        </div>
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <p className="text-2xl font-bold text-gray-600">
                            {analytics.salesPersonStats.reduce((sum, person) => sum + person.totalInteractions, 0)}
                          </p>
                          <p className="text-sm text-gray-600">Total Interactions</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No sales performance data available</p>
                </div>
              )}
            </div>
          )}
          
          {activeSection === 'lead-tracking' && (
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Lead Assignment & Response Tracking</h2>
              </div>
              <div className="overflow-x-auto">
                {analytics?.interactions.length ? (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Sales Person
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Lead Details
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Current Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Action Taken
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date & Time
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Response Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {analytics.interactions.map((interaction) => (
                        <tr key={interaction.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {interaction.users.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {interaction.users.email}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {interaction.contacts.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {interaction.contacts.company}
                              </div>
                              <div className="text-sm text-gray-500">
                                📞 {interaction.contacts.phone}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              interaction.contacts.status === 'new' ? 'bg-blue-100 text-blue-800' :
                              interaction.contacts.status === 'contacted' ? 'bg-green-100 text-green-800' :
                              interaction.contacts.status === 'interested' ? 'bg-purple-100 text-purple-800' :
                              interaction.contacts.status === 'not_interested' ? 'bg-red-100 text-red-800' :
                              interaction.contacts.status === 'callback' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {interaction.contacts.status?.replace('_', ' ') || 'Unknown'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              interaction.action === 'viewed' ? 'bg-blue-100 text-blue-800' :
                              interaction.action === 'called' ? 'bg-green-100 text-green-800' :
                              interaction.action === 'updated' ? 'bg-yellow-100 text-yellow-800' :
                              interaction.action === 'interested' ? 'bg-purple-100 text-purple-800' :
                              interaction.action === 'not_interested' ? 'bg-red-100 text-red-800' :
                              interaction.action === 'callback' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {interaction.action}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(interaction.created_at)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                            <div className="truncate" title={interaction.notes || 'No notes'}>
                              {interaction.notes || '-'}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="px-6 py-8 text-center text-gray-500">
                    No lead tracking data available
                  </div>
                )}
              </div>
            </div>
          )}
          
          {activeSection === 'activity-log' && (
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Complete Activity Log</h2>
              </div>
              <div className="overflow-x-auto">
                {analytics?.interactions.length ? (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Timestamp
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Sales Person
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Contact
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Action
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {analytics.interactions.map((interaction) => (
                        <tr key={interaction.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(interaction.created_at)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {interaction.users.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {interaction.users.email}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {interaction.contacts.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {interaction.contacts.company} • {interaction.contacts.phone}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              interaction.action === 'viewed' ? 'bg-blue-100 text-blue-800' :
                              interaction.action === 'called' ? 'bg-green-100 text-green-800' :
                              interaction.action === 'updated' ? 'bg-yellow-100 text-yellow-800' :
                              interaction.action === 'interested' ? 'bg-purple-100 text-purple-800' :
                              interaction.action === 'not_interested' ? 'bg-red-100 text-red-800' :
                              interaction.action === 'callback' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {interaction.action}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                            <div className="truncate" title={interaction.notes || 'No notes'}>
                              {interaction.notes || '-'}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="px-6 py-8 text-center text-gray-500">
                    No activity data available
                  </div>
                )}
              </div>
            </div>
          )}
          
          {activeSection === 'reports' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Generate Reports</h2>
                <p className="text-gray-600 mb-6">Generate detailed reports for sales performance and lead tracking.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-colors">
                    <div className="text-center">
                      <span className="text-2xl mb-2 block">📊</span>
                      <h3 className="font-semibold text-gray-900">Sales Performance Report</h3>
                      <p className="text-sm text-gray-600 mt-1">Detailed performance metrics</p>
                    </div>
                  </button>
                  
                  <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-colors">
                    <div className="text-center">
                      <span className="text-2xl mb-2 block">📋</span>
                      <h3 className="font-semibold text-gray-900">Lead Status Report</h3>
                      <p className="text-sm text-gray-600 mt-1">Current lead statuses</p>
                    </div>
                  </button>
                  
                  <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-colors">
                    <div className="text-center">
                      <span className="text-2xl mb-2 block">📈</span>
                      <h3 className="font-semibold text-gray-900">Activity Report</h3>
                      <p className="text-sm text-gray-600 mt-1">All sales activities</p>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}