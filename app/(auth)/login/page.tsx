'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { AlertCircle, Mail, School } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    // Validar dominio institucional
    if (!email.endsWith('@liceoalejandrodehumboldt.edu.co')) {
      setMessage({
        type: 'error',
        text: 'Solo se permite acceso con correos institucionales (@liceoalejandrodehumboldt.edu.co)'
      })
      setLoading(false)
      return
    }

    const supabase = createClient()
    
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setMessage({ type: 'error', text: error.message })
    } else {
      setMessage({ 
        type: 'success', 
        text: 'Revisa tu correo institucional. Hemos enviado un enlace mágico para iniciar sesión.' 
      })
    }
    
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-16 h-16 bg-primary-600 rounded-xl flex items-center justify-center">
            <School className="w-10 h-10 text-white" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
          SIRAE
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Sistema Integral de Ruta de Atención Escolar
        </p>
        <p className="mt-1 text-center text-xs text-gray-500">
          Liceo Alejandro de Humboldt
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card>
          {message && (
            <div className={`mb-4 p-4 rounded-lg flex items-start space-x-3 ${
              message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
            }`}>
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm">{message.text}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Correo Institucional
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                  placeholder="usuario@liceoalejandrodehumboldt.edu.co"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Solo correos del dominio @liceoalejandrodehumboldt.edu.co
              </p>
            </div>

            <Button
              type="submit"
              loading={loading}
              className="w-full"
            >
              Enviar enlace mágico
            </Button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">¿Problemas para acceder?</span>
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-gray-500">
              Contacta al coordinador de disciplina para verificar tu acceso.
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
