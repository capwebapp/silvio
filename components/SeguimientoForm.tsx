'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from './ui/Button'
import { useRouter } from 'next/navigation'

interface SeguimientoFormProps {
  casoId: string
  userId: string
}

const tiposAccion = [
  { value: 'intervencion', label: 'Intervención Psicosocial' },
  { value: 'citacion', label: 'Citación' },
  { value: 'compromiso', label: 'Compromiso/Acuerdo' },
  { value: 'acta', label: 'Acta' },
  { value: 'decision', label: 'Decisión del Comité' },
  { value: 'seguimiento', label: 'Seguimiento' },
]

export function SeguimientoForm({ casoId, userId }: SeguimientoFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    
    const supabase = createClient()
    
    const { error } = await supabase
      .from('seguimientos')
      .insert({
        caso_id: casoId,
        tipo_accion: formData.get('tipo_accion') as string,
        descripcion: formData.get('descripcion') as string,
        registrado_por: userId,
        fecha_accion: formData.get('fecha_accion') as string,
        hora_accion: formData.get('hora_accion') as string || null,
      })

    if (!error) {
      e.currentTarget.reset()
      router.refresh()
    } else {
      alert('Error al guardar: ' + error.message)
    }
    
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Acción</label>
          <select
            name="tipo_accion"
            required
            className="block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500"
          >
            {tiposAccion.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
          <input
            type="date"
            name="fecha_accion"
            defaultValue={new Date().toISOString().split('T')[0]}
            required
            className="block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Hora (opcional)</label>
        <input
          type="time"
          name="hora_accion"
          className="block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
        <textarea
          name="descripcion"
          rows={3}
          required
          placeholder="Describe la acción realizada..."
          className="block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500"
        />
      </div>

      <Button type="submit" loading={loading}>
        Registrar Seguimiento
      </Button>
    </form>
  )
}
