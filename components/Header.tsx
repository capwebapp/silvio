import { Perfil } from '@/types'
import { Bell, User } from 'lucide-react'

interface HeaderProps {
  perfil: Perfil
}

export function Header({ perfil }: HeaderProps) {
  const rolLabels = {
    docente: 'Docente',
    coordinador: 'Coordinador',
    orientacion: 'Orientación',
    comite: 'Comité de Convivencia',
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center">
          <h1 className="text-xl font-bold text-gray-900">SIRAE</h1>
          <span className="ml-2 text-sm text-gray-500 hidden sm:inline">Sistema Integral de Ruta de Atención Escolar</span>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="p-2 text-gray-400 hover:text-gray-500 relative">
            <Bell className="w-6 h-6" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          
          <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-gray-900">{perfil.nombre_completo}</p>
              <p className="text-xs text-gray-500">{rolLabels[perfil.rol]}</p>
            </div>
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
🔐 Paso 5: Sistema de Autenticación
