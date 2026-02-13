import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: string | Date) {
  return new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export const TIPOS_CASO = {
  'I': { label: 'Tipo I', color: 'bg-yellow-100 text-yellow-800', desc: 'Incidencia leve' },
  'II': { label: 'Tipo II', color: 'bg-orange-100 text-orange-800', desc: 'Incidencia moderada' },
  'III': { label: 'Tipo III', color: 'bg-red-100 text-red-800', desc: 'Incidencia grave' },
} as const

export const ESTADOS_CASO = {
  'nuevo': { label: 'Nuevo', color: 'bg-gray-100 text-gray-800' },
  'clasificado': { label: 'Clasificado', color: 'bg-blue-100 text-blue-800' },
  'intervencion': { label: 'En Intervención', color: 'bg-purple-100 text-purple-800' },
  'seguimiento': { label: 'Seguimiento', color: 'bg-yellow-100 text-yellow-800' },
  'cerrado': { label: 'Cerrado', color: 'bg-green-100 text-green-800' },
} as const
