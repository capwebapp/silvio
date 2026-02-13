import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { 
  FileText, 
  Users, 
  AlertTriangle, 
  CheckCircle,
  TrendingUp,
  Clock
} from 'lucide-react'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!perfil) redirect('/login')

  // Estadísticas según rol
  let stats = []
  
  if (perfil.rol === 'coordinador') {
    const { count: totalCasos } = await supabase
      .from('casos')
      .select('*', { count: 'exact', head: true })
    
    const { count: casosNuevos } = await supabase
      .from('casos')
      .select('*', { count: 'exact', head: true })
      .eq('estado', 'nuevo')

    const { count: casosCerrados } = await supabase
      .from('casos')
      .select('*', { count: 'exact', head: true })
      .eq('estado', 'cerrado')

    const { count: totalEstudiantes } = await supabase
      .from('estudiantes')
      .select('*', { count: 'exact', head: true })
      .eq('estado', 'activo')

    stats = [
      { label: 'Total Casos', value: totalCasos || 0, icon: FileText, color: 'blue' },
      { label: 'Casos Nuevos', value: casosNuevos || 0, icon: AlertTriangle, color: 'yellow' },
      { label: 'Casos Cerrados', value: casosCerrados || 0, icon: CheckCircle, color: 'green' },
      { label: 'Estudiantes Activos', value: totalEstudiantes || 0, icon: Users, color: 'purple' },
    ]
  } else if (perfil.rol === 'docente') {
    const { count: misCasos } = await supabase
      .from('casos')
      .select('*', { count: 'exact', head: true })
      .eq('reportado_por', user.id)

    const { count: casosPendientes } = await supabase
      .from('casos')
      .select('*', { count: 'exact', head: true })
      .eq('reportado_por', user.id)
      .not('estado', 'eq', 'cerrado')

    stats = [
      { label: 'Mis Reportes', value: misCasos || 0, icon: FileText, color: 'blue' },
      { label: 'En Proceso', value: casosPendientes || 0, icon: Clock, color: 'yellow' },
    ]
  }

  const quickActions = {
    docente: [
      { label: 'Reportar Caso', href: '/dashboard/reportar', icon: FileText },
      { label: 'Ver Mis Reportes', href: '/dashboard/mis-reportes', icon: TrendingUp },
    ],
    coordinador: [
      { label: 'Bandeja de Casos', href: '/dashboard/casos', icon: FileText },
      { label: 'Gestionar Estudiantes', href: '/dashboard/estudiantes', icon: Users },
    ],
    orientacion: [
      { label: 'Casos Asignados', href: '/dashboard/casos-asignados', icon: FileText },
      { label: 'Nueva Intervención', href: '/dashboard/intervenciones', icon: TrendingUp },
    ],
    comite: [
      { label: 'Casos Comité', href: '/dashboard/casos-comite', icon: FileText },
      { label: 'Actas', href: '/dashboard/actas', icon: TrendingUp },
    ],
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bienvenido, {perfil.nombre_completo}</h1>
        <p className="mt-1 text-gray-500">Panel de control del Sistema SIRAE</p>
      </div>

      {/* Stats Grid */}
      {stats.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            const colors = {
              blue: 'bg-blue-50 text-blue-700',
              yellow: 'bg-yellow-50 text-yellow-700',
              green: 'bg-green-50 text-green-700',
              purple: 'bg-purple-50 text-purple-700',
              red: 'bg-red-50 text-red-700',
            }
            
            return (
              <Card key={stat.label} className="flex items-center p-6">
                <div className={`p-3 rounded-lg ${colors[stat.color as keyof typeof colors]}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Quick Actions */}
      <Card title="Acciones Rápidas">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickActions[perfil.rol].map((action) => {
            const Icon = action.icon
            return (
              <Link key={action.href} href={action.href}>
                <Button variant="secondary" className="w-full justify-start h-auto py-4">
                  <Icon className="w-5 h-5 mr-3" />
                  <div className="text-left">
                    <p className="font-medium">{action.label}</p>
                  </div>
                </Button>
              </Link>
            )
          })}
        </div>
      </Card>

      {/* Recent Activity - Placeholder for future implementation */}
      <Card title="Actividad Reciente" subtitle="Últimas actualizaciones del sistema">
        <div className="text-center py-8 text-gray-500">
          <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>El historial de actividad se mostrará aquí</p>
        </div>
      </Card>
    </div>
  )
}
📝 Paso 7: Módulo Docente - Reportar Caso
