'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from './ui/Button'
import { useRouter } from 'next/navigation'

interface ClasificarFormProps {
  casoId: string
  userId: string
}

export function ClasificarForm({ casoId, userId }: ClasificarFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [tipo, setTipo] = useState<'I' | 'II' | 'III'>('I')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const supabase = createClient()
    
    const { error } = await supabase
      .from('casos')
      .update({
        tipo_caso: tipo,
        fecha_clasificacion: new Date().toISOString(),
        clasificado_por: userId,
        estado: 'clasificado',
      })
      .eq('id', casoId)

    if (!error) {
      router.refresh()
    }
    
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Tipo de Caso</label>
        <div className="space-y-2">
          {[
            { value: 'I', label: 'Tipo I - Incidencia leve', desc: 'Conflictos menores, primeras alertas' },
            { value: 'II', label: 'Tipo II - Incidencia moderada', desc: 'Reincidencia o situaciones que requieren intervención' },
            { value: 'III', label: 'Tipo III - Incidencia grave', desc: 'Situaciones graves, violencia, comité de convivencia' },
          ].map((option) => (
            <label key={option.value} className="flex items-start p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="tipo"
                value={option.value}
                checked={tipo === option.value}
                onChange={(e) => setTipo(e.target.value as 'I' | 'II' | 'III')}
                className="mt-1 text-primary-600 focus:ring-primary-500"
              />
              <div className="ml-3">
                <span className="block text-sm font-medium text-gray-900">{option.label}</span>
                <span className="block text-xs text-gray-500">{option.desc}</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      <Button type="submit" loading={loading} className="w-full">
        Clasificar Caso
      </Button>
    </form>
  )
}
