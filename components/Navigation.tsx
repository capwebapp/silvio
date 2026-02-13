'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  FilePlus, 
  List, 
  Users, 
  LogOut,
  Shield,
  ClipboardList,
  Gavel
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Perfil } from '@/types'

interface NavigationProps {
  perfil: Perfil
}

export function Navigation({ perfil }: NavigationProps) {
  const pathname = usePathname()

  const getLinks = () => {
    const common = [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ]

    switch (perfil.rol) {
      case 'docente':
        return [
          ...common,
          { href: '/dashboard/reportar', label: 'Reportar Caso', icon: FilePlus },
          { href: '/dashboard/mis-reportes', label: 'Mis Reportes', icon: List },
        ]
      case 'coordinador':
        return [
          ...common,
          { href: '/dashboard/casos', label: 'Bandeja de Casos', icon: ClipboardList },
          { href: '/dashboard/estudiantes', label: 'Estudiantes', icon: Users },
          { href: '/dashboard/medidas-externas', label: 'Medidas Externas', icon: Shield },
        ]
      case 'orientacion':
        return [
          ...common,
          { href: '/dashboard/casos-asignados', label: 'Casos Asignados', icon: ClipboardList },
          { href: '/dashboard/intervenciones', label: 'Intervenciones', icon: FilePlus },
        ]
      case 'comite':
        return [
          ...common,
          { href: '/dashboard/casos-comite', label: 'Casos Comité', icon: Gavel },
          { href: '/dashboard/actas', label: 'Actas', icon: ClipboardList },
        ]
      default:
        return common
    }
  }

  const links = getLinks()

  return (
    <nav className="space-y-1">
      {links.map((link) => {
        const Icon = link.icon
        const isActive = pathname === link.href
        
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
              isActive 
                ? 'bg-primary-50 text-primary-700' 
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
            )}
          >
            <Icon className={cn('w-5 h-5 mr-3', isActive ? 'text-primary-500' : 'text-gray-400')} />
            {link.label}
          </Link>
        )
      })}
      
      <form action="/auth/signout" method="POST" className="pt-4 mt-4 border-t border-gray-200">
        <button
          type="submit"
          className="flex w-full items-center px-3 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Cerrar Sesión
        </button>
      </form>
    </nav>
  )
}
