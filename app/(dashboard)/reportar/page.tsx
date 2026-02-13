'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { TextArea } from '@/components/ui/TextArea'
import { Card } from '@/components/ui/Card'
import { useRouter } from 'next/navigation'
import { Search, AlertCircle, CheckCircle } from 'lucide-react'

interface Estudiante {
  id: string
  nombres: string
  apellidos: string
  grado: string
  curso: string
  jornada: string
}

export default function ReportarPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([])
  const [estudianteSeleccionado, setEstudianteSeleccionado] = useState<Estudiante | null>(null)
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null)

  const [formData, setFormData] = useState({
    lugar: '',
    descripcion: '',
    accion_inmediata: '',
    fecha_incidente: new Date().toISOString().split('T')[0],
    hora_incidente: '',
  })

  // Buscar estudiantes
  useEffect(() => {
    const buscarEstudiantes = async () => {
      if (busqueda.length < 3) {
        setEstudiantes([])
        return
      }

      const supabase = createClient()
      const { data } = await supabase
        .from('estudiantes')
        .select('id, nombres, apellidos, grado, curso, jornada')
        .eq('estado', 'activo')
        .or(`nombres.ilike.%${busqueda}%,apellidos.ilike.%${busqueda}%,codigo.ilike.%${busqueda}%`)
        .limit(5)

      setEstudiantes(data || [])
    }

    const timeout = setTimeout(buscarEstudiantes, 300)
    return () => clearTimeout(timeout)
  }, [busqueda])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!estudianteSeleccionado) {
      setMessage({ type: 'error', text: 'Debes seleccionar un estudiante' })
      return
    }

    setLoading(true)
    setMessage(null)

    const supabase = createClient()
    
    const { error } = await supabase
      .from('casos')
      .insert({
        estudiante_id: estudianteSeleccionado.id,
        lugar: formData.lugar,
        descripcion: formData.descripcion,
        accion_inmediata: formData.accion_inmediata,
        fecha_incidente: formData.fecha_incidente,
        hora_incidente: formData.hora_incidente || null,
        estado: 'nuevo',
      })

    if (error) {
      setMessage({ type: 'error', text: error.message })
    } else {
      setMessage({ type: 'success', text: 'Caso reportado exitosamente' })
      setTimeout(() => router.push('/dashboard/mis-reportes'), 1500)
    }
    
    setLoading(false)
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Reportar Situación de Convivencia</h1>

      <Card>
        {message && (
          <div className={`mb-6 p-4 rounded-lg flex items-center space-x-3 ${
            message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
          }`}>
            {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <p>{message.text}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Búsqueda de estudiante */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Buscar Estudiante *
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value)
                  setEstudianteSeleccionado(null)
                }}
                placeholder="Escribe nombre, apellido o código (mínimo 3 caracteres)"
                className="block w-full pl-10 rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                disabled={!!estudianteSeleccionado}
              />
              {estudianteSeleccionado && (
                <button
                  type="button"
                  onClick={() => {
                    setEstudianteSeleccionado(null)
                    setBusqueda('')
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-red-600 hover:text-red-800"
                >
                  Cambiar
                </button>
              )}
            </div>

            {/* Resultados de búsqueda */}
            {!estudianteSeleccionado && estudiantes.length > 0 && (
              <div className="mt-2 border rounded-lg divide-y divide-gray-200 bg-white shadow-sm">
                {estudiantes.map((est) => (
                  <button
                    key={est.id}
                    type="button"
                    onClick={() => {
                      setEstudianteSeleccionado(est)
                      setEstudiantes([])
                      setBusqueda(`${est.nombres} ${est.apellidos}`)
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-gray-50 flex justify-between items-center"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{est.nombres} {est.apellidos}</p>
                      <p className="text-sm text-gray-500">Grado {est.grado}°{est.curso} - {est.jornada}</p>
                    </div>
                    <span className="text-primary-600 text-sm font-medium">Seleccionar</span>
                  </button>
                ))}
              </div>
            )}

            {/* Estudiante seleccionado */}
            {estudianteSeleccionado && (
              <div className="mt-2 p-4 bg-primary-50 rounded-lg border border-primary-200">
                <p className="font-medium text-primary-900">
                  {estudianteSeleccionado.nombres} {estudianteSeleccionado.apellidos}
                </p>
                <p className="text-sm text-primary-700">
                  Grado {estudianteSeleccionado.grado}°{estudianteSeleccionado.curso} - Jornada {estudianteSeleccionado.jornada}
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Lugar del incidente *"
              value={formData.lugar}
              onChange={(e) => setFormData({...formData, lugar: e.target.value})}
              placeholder="Ej: Aula 201, Patio, Cafetería"
              required
            />

            <Input
              label="Fecha del incidente *"
              type="date"
              value={formData.fecha_incidente}
              onChange={(e) => setFormData({...formData, fecha_incidente: e.target.value})}
              required
            />
          </div>

          <Input
            label="Hora del incidente"
            type="time"
            value={formData.hora_incidente}
            onChange={(e) => setFormData({...formData, hora_incidente: e.target.value})}
          />

          <TextArea
            label="Descripción de lo ocurrido *"
            value={formData.descripcion}
            onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
            placeholder="Describe detalladamente la situación..."
            rows={4}
            required
          />

          <TextArea
            label="Acción inmediata realizada"
            value={formData.accion_inmediata}
            onChange={(e) => setFormData({...formData, accion_inmediata: e.target.value})}
            placeholder="¿Qué acción tomaste en el momento?"
            rows={2}
          />

          <div className="flex justify-end space-x-4 pt-4 border-t">
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push('/dashboard')}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              loading={loading}
            >
              Enviar Reporte
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
