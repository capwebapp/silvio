import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { ESTADOS_CASO, TIPOS_CASO, formatDate } from '@/lib/utils'
import Link from 'next/link'
import { Eye, FileText } from 'lucide-react'

export default async function MisReportesPage() {
  const supabase = createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: casos, error } = await supabase
    .from('casos')
    .select(`
      *,
      estudiante:estudiantes(nombres, apellidos, grado, curso)
    `)
    .eq('reportado_por', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error cargando casos:', error)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis Reportes</h1>
          <p className="text-gray-500">Historial de casos reportados por ti</p>
        </div>
        <Link
          href="/dashboard/reportar"
          className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          <FileText className="w-4 h-4 mr-2" />
          Nuevo Reporte
        </Link>
      </div>

      <Card>
        {casos && casos.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estudiante
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {casos.map((caso) => (
                  <tr key={caso.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(caso.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {caso.estudiante?.nombres} {caso.estudiante?.apellidos}
                      </div>
                      <div className="text-sm text-gray-500">
                        Grado {caso.estudiante?.grado}°{caso.estudiante?.curso}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {caso.tipo_caso ? (
                        <Badge className={TIPOS_CASO[caso.tipo_caso].color}>
                          {TIPOS_CASO[caso.tipo_caso].label}
                        </Badge>
                      ) : (
                        <span className="text-sm text-gray-400">Sin clasificar</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className={ESTADOS_CASO[caso.estado].color}>
                        {ESTADOS_CASO[caso.estado].label}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <Link
                        href={`/dashboard/casos/${caso.id}`}
                        className="text-primary-600 hover:text-primary-900 inline-flex items-center"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Ver detalle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tienes reportes aún</h3>
            <p className="text-gray-500 mb-4">Cuando reportes una situación, aparecerá aquí.</p>
            <Link
              href="/dashboard/reportar"
              className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Crear primer reporte
            </Link>
          </div>
        )}
      </Card>
    </div>
  )
}
👨‍💼 Paso 8: Módulo Coordinador - Gestión de Casos
