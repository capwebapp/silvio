import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ESTADOS_CASO, TIPOS_CASO, formatDate, formatDateTime } from '@/lib/utils'
import { Timeline } from '@/components/Timeline'
import { ClasificarForm } from '@/components/ClasificarForm'
import { SeguimientoForm } from '@/components/SeguimientoForm'
import Link from 'next/link'
import { ArrowLeft, User, MapPin, Calendar, Clock } from 'lucide-react'

interface PageProps {
  params: { id: string }
}

export default async function CasoDetailPage({ params }: PageProps) {
  const supabase = createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!perfil) redirect('/login')

  // Cargar caso con relaciones
  const { data: caso } = await supabase
    .from('casos')
    .select(`
      *,
      estudiante:estudiantes(*),
      reportador:perfiles!casos_reportado_por_fkey(nombre_completo),
      clasificador:perfiles!casos_clasificado_por_fkey(nombre_completo),
      seguimientos:seguimientos(
        *,
        registrador:perfiles(nombre_completo)
      )
    `)
    .eq('id', params.id)
    .single()

  if (!caso) {
    redirect('/dashboard/casos')
  }

  // Verificar permisos
  const puedeVer = 
    perfil.rol === 'coordinador' ||
    (perfil.rol === 'docente' && caso.reportado_por === user.id) ||
    (perfil.rol === 'orientacion' && caso.tipo_caso && ['II', 'III'].includes(caso.tipo_caso)) ||
    (perfil.rol === 'comite' && caso.tipo_caso && ['II', 'III'].includes(caso.tipo_caso))

  if (!puedeVer) {
    redirect('/dashboard')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link href="/dashboard/casos" className="text-gray-500 hover:text-gray-700">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Detalle del Caso</h1>
          <p className="text-gray-500">ID: {caso.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna izquierda: Información del caso */}
        <div className="lg:col-span-2 space-y-6">
          {/* Información del estudiante */}
          <Card title="Estudiante" subtitle="Información del estudiante involucrado">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-6 h-6 text-primary-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  {caso.estudiante.nombres} {caso.estudiante.apellidos}
                </h3>
                <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Código:</span>
                    <span className="ml-2 font-medium">{caso.estudiante.codigo}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Grado:</span>
                    <span className="ml-2 font-medium">{caso.estudiante.grado}°{caso.estudiante.curso}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Jornada:</span>
                    <span className="ml-2 font-medium capitalize">{caso.estudiante.jornada}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Estado:</span>
                    <span className="ml-2">
                      <Badge variant={caso.estudiante.estado === 'activo' ? 'success' : 'warning'}>
                        {caso.estudiante.estado}
                      </Badge>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Detalle del incidente */}
          <Card title="Reporte Inicial" subtitle="Información proporcionada por el docente">
            <div className="space-y-4">
              <div className="flex items-center text-sm text-gray-500">
                <Calendar className="w-4 h-4 mr-2" />
                <span>Reportado el {formatDateTime(caso.created_at)}</span>
                <span className="mx-2">•</span>
                <User className="w-4 h-4 mr-2" />
                <span>{caso.reportador?.nombre_completo}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <span className="text-sm font-medium text-gray-500">Fecha del incidente</span>
                  <p className="mt-1 text-gray-900">{formatDate(caso.fecha_incidente)}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Hora</span>
                  <p className="mt-1 text-gray-900">{caso.hora_incidente || 'No especificada'}</p>
                </div>
                <div className="md:col-span-2">
                  <span className="text-sm font-medium text-gray-500">Lugar</span>
                  <p className="mt-1 text-gray-900 flex items-center">
                    <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                    {caso.lugar}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <span className="text-sm font-medium text-gray-500">Descripción</span>
                <p className="mt-2 text-gray-900 whitespace-pre-wrap">{caso.descripcion}</p>
              </div>

              {caso.accion_inmediata && (
                <div className="pt-4 border-t">
                  <span className="text-sm font-medium text-gray-500">Acción inmediata realizada</span>
                  <p className="mt-2 text-gray-900">{caso.accion_inmediata}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Timeline de seguimientos */}
          <Card title="Historial de Seguimiento">
            <Timeline seguimientos={caso.seguimientos || []} />
          </Card>

          {/* Formulario de nuevo seguimiento (solo coordinador y orientación) */}
          {(perfil.rol === 'coordinador' || perfil.rol === 'orientacion') && caso.estado !== 'cerrado' && (
            <Card title="Agregar Seguimiento">
              <SeguimientoForm casoId={caso.id} userId={user.id} />
            </Card>
          )}
        </div>

        {/* Columna derecha: Acciones y estado */}
        <div className="space-y-6">
          {/* Estado actual */}
          <Card title="Estado del Caso">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Estado actual:</span>
                <Badge className={ESTADOS_CASO[caso.estado].color}>
                  {ESTADOS_CASO[caso.estado].label}
                </Badge>
              </div>

              {caso.tipo_caso && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Clasificación:</span>
                  <Badge className={TIPOS_CASO[caso.tipo_caso].color}>
                    {TIPOS_CASO[caso.tipo_caso].label}
                  </Badge>
                </div>
              )}

              {caso.fecha_cierre && (
                <div className="pt-4 border-t">
                  <span className="text-sm text-gray-500">Cerrado el:</span>
                  <p className="text-gray-900">{formatDateTime(caso.fecha_cierre)}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Clasificación (solo coordinador y sin clasificar) */}
          {perfil.rol === 'coordinador' && !caso.tipo_caso && (
            <Card title="Clasificar Caso" subtitle="Determina el tipo de la Ruta de Atención">
              <ClasificarForm casoId={caso.id} userId={user.id} />
            </Card>
          )}

          {/* Cambiar estado (solo coordinador) */}
          {perfil.rol === 'coordinador' && caso.estado !== 'cerrado' && (
            <Card title="Cambiar Estado">
              <form action={`/api/casos/${caso.id}/estado`} method="POST" className="space-y-3">
                <select 
                  name="estado"
                  defaultValue={caso.estado}
                  className="block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                >
                  {Object.entries(ESTADOS_CASO).map(([key, { label }]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
                <Button type="submit" className="w-full">Actualizar Estado</Button>
              </form>
            </Card>
          )}

          {/* Cerrar caso (solo coordinador) */}
          {perfil.rol === 'coordinador' && caso.estado !== 'cerrado' && (
            <Card title="Cerrar Caso" className="border-red-200">
              <form action={`/api/casos/${caso.id}/cerrar`} method="POST" className="space-y-3">
                <textarea
                  name="motivo_cierre"
                  placeholder="Motivo del cierre..."
                  required
                  rows={3}
                  className="block w-full rounded-lg border-gray-300 focus:border-red-500 focus:ring-red-500"
                />
                <Button type="submit" variant="danger" className="w-full">
                  Cerrar Caso Definitivamente
                </Button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
