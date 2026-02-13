import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { ESTADOS_CASO, TIPOS_CASO, formatDate } from '@/lib/utils'
import Link from 'next/link'
import { Eye, Filter, Search } from 'lucide-react'

export default async function CasosPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined }
}) {
  const supabase = createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol')
    .eq('id', user.id)
    .single()

  if (!perfil || perfil.rol !== 'coordinador') {
    redirect('/dashboard')
  }

  // Construir query con filtros
  let query = supabase
    .from('casos')
    .select(`
      *,
      estudiante:estudiantes(nombres, apellidos, grado, curso),
      reportador:perfiles(nombre_completo)
    `)
    .order('created_at', { ascending: false })

  // Aplicar filtros
  if (searchParams.estado) {
    query = query.eq('estado', searchParams.estado)
  }
  if (searchParams.tipo) {
    query = query.eq('tipo_caso', searchParams.tipo)
  }
  if (searchParams.grado) {
    query = query.eq('estudiante.grado', searchParams.grado)
  }

  const { data: casos, error } = await query

  if (error) {
    console.error('Error cargando casos:', error)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bandeja de Casos</h1>
          <p className="text-gray-500">Gestión de la Ruta de Atención Escolar</p>
        </div>
      </div>

      {/* Filtros */}
      <Card className="p-4">
        <form className="flex flex-wrap gap-4 items-end">
          <div className="w-full sm:w-auto">
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <select 
              name="estado"
              defaultValue={searchParams.estado as string || ''}
              className="block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="">Todos</option>
              {Object.entries(ESTADOS_CASO).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          <div className="w-full sm:w-auto">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
            <select 
              name="tipo"
              defaultValue={searchParams.tipo as string || ''}
              className="block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="">Todos</option>
              <option value="I">Tipo I</option>
              <option value="II">Tipo II</option>
              <option value="III">Tipo III</option>
            </select>
          </div>

          <div className="w-full sm:w-auto">
            <label className="block text-sm font-medium text-gray-700 mb-1">Grado</label>
            <select 
              name="grado"
              defaultValue={searchParams.grado as string || ''}
              className="block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="">Todos</option>
              {[6, 7, 8, 9, 10, 11].map(g => (
                <option key={g} value={g}>Grado {g}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filtrar
          </button>
        </form>
      </Card>

      {/* Tabla de casos */}
      <Card>
        {casos && casos.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estudiante</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reportado por</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {casos.map((caso) => (
                  <tr key={caso.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">
                      {caso.id.slice(0, 8)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(caso.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {caso.estudiante?.nombres} {caso.estudiante?.apellidos}
                      </div>
                      <div className="text-sm text-gray-500">
                        {caso.estudiante?.grado}°{caso.estudiante?.curso}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {caso.reportador?.nombre_completo}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {caso.tipo_caso ? (
                        <Badge className={TIPOS_CASO[caso.tipo_caso].color}>
                          {TIPOS_CASO[caso.tipo_caso].label}
                        </Badge>
                      ) : (
                        <Badge variant="warning">Sin clasificar</Badge>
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
                        Ver
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            No se encontraron casos con los filtros seleccionados
          </div>
        )}
      </Card>
    </div>
  )
}
