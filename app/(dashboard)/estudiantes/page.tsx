import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import Link from 'next/link'
import { Plus, Upload, Download, Search } from 'lucide-react'

export default async function EstudiantesPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined }
}) {
  const supabase = createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol')
    .eq('id', user.id)
    .single()

  if (perfil?.rol !== 'coordinador') {
    redirect('/dashboard')
  }

  // Cargar estudiantes
  let query = supabase
    .from('estudiantes')
    .select('*')
    .order('grado')
    .order('curso')
    .order('apellidos')

  if (searchParams.grado) {
    query = query.eq('grado', searchParams.grado)
  }
  if (searchParams.estado) {
    query = query.eq('estado', searchParams.estado)
  }
  if (searchParams.q) {
    query = query.or(`nombres.ilike.%${searchParams.q}%,apellidos.ilike.%${searchParams.q}%,codigo.ilike.%${searchParams.q}%`)
  }

  const { data: estudiantes } = await query

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Estudiantes</h1>
          <p className="text-gray-500">Administrar estudiantes del institución</p>
        </div>
        <div className="flex space-x-3">
          <Link href="/dashboard/estudiantes/importar">
            <Button variant="secondary">
              <Upload className="w-4 h-4 mr-2" />
              Importar CSV
            </Button>
          </Link>
          <Link href="/dashboard/estudiantes/nuevo">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Estudiante
            </Button>
          </Link>
        </div>
      </div>

      {/* Filtros */}
      <Card className="p-4">
        <form className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Buscar</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                name="q"
                defaultValue={searchParams.q}
                placeholder="Nombre, apellido o código..."
                className="pl-9 block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Grado</label>
            <select
              name="grado"
              defaultValue={searchParams.grado || ''}
              className="block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="">Todos</option>
              {[6, 7, 8, 9, 10, 11].map(g => (
                <option key={g} value={g}>Grado {g}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <select
              name="estado"
              defaultValue={searchParams.estado || ''}
              className="block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="">Todos</option>
              <option value="activo">Activo</option>
              <option value="retirado">Retirado</option>
              <option value="graduado">Graduado</option>
            </select>
          </div>

          <Button type="submit">Filtrar</Button>
        </form>
      </Card>

      {/* Tabla */}
      <Card>
        {estudiantes && estudiantes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Código</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estudiante</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grado/Curso</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Jornada</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {estudiantes.map((est) => (
                  <tr key={est.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">
                      {est.codigo}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {est.apellidos}, {est.nombres}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {est.grado}°{est.curso}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                      {est.jornada}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge 
                        variant={est.estado === 'activo' ? 'success' : est.estado === 'retirado' ? 'danger' : 'default'}
                      >
                        {est.estado}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <Link
                        href={`/dashboard/estudiantes/${est.id}`}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        Editar
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            No se encontraron estudiantes
          </div>
        )}
      </Card>
    </div>
  )
}
