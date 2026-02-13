import { Seguimiento } from '@/types'
import { formatDateTime } from '@/lib/utils'
import { 
  MessageSquare, 
  Calendar, 
  FileText, 
  CheckCircle, 
  AlertCircle,
  Gavel,
  RefreshCw
} from 'lucide-react'

interface TimelineProps {
  seguimientos: Seguimiento[]
}

const iconos = {
  intervencion: MessageSquare,
  citacion: Calendar,
  compromiso: CheckCircle,
  acta: FileText,
  decision: Gavel,
  seguimiento: RefreshCw,
  cierre: AlertCircle,
}

const colores = {
  intervencion: 'bg-blue-100 text-blue-600',
  citacion: 'bg-purple-100 text-purple-600',
  compromiso: 'bg-green-100 text-green-600',
  acta: 'bg-gray-100 text-gray-600',
  decision: 'bg-red-100 text-red-600',
  seguimiento: 'bg-yellow-100 text-yellow-600',
  cierre: 'bg-red-100 text-red-600',
}

const labels = {
  intervencion: 'Intervención',
  citacion: 'Citación',
  compromiso: 'Compromiso',
  acta: 'Acta',
  decision: 'Decisión',
  seguimiento: 'Seguimiento',
  cierre: 'Cierre',
}

export function Timeline({ seguimientos }: TimelineProps) {
  if (seguimientos.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No hay seguimientos registrados aún.</p>
      </div>
    )
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {seguimientos.map((item, idx) => {
          const Icon = iconos[item.tipo_accion]
          const isLast = idx === seguimientos.length - 1

          return (
            <li key={item.id}>
              <div className="relative pb-8">
                {!isLast && (
                  <span
                    className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                    aria-hidden="true"
                  />
                )}
                <div className="relative flex space-x-3">
                  <div>
                    <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${colores[item.tipo_accion]}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                    <div>
                      <div className="text-sm text-gray-500">
                        <span className="font-medium text-gray-900">
                          {labels[item.tipo_accion]}
                        </span>{' '}
                        por {item.registrador?.nombre_completo || 'Usuario'}
                      </div>
                      <p className="mt-1 text-sm text-gray-700">{item.descripcion}</p>
                      {item.hora_accion && (
                        <p className="mt-1 text-xs text-gray-400">Hora: {item.hora_accion}</p>
                      )}
                    </div>
                    <div className="whitespace-nowrap text-right text-sm text-gray-500">
                      <time dateTime={item.created_at}>
                        {formatDateTime(item.created_at)}
                      </time>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
👥 Paso 9: Gestión de Estudiantes
