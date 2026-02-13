export type Rol = 'docente' | 'coordinador' | 'orientacion' | 'comite'

export interface Perfil {
  id: string
  email: string
  nombre_completo: string
  rol: Rol
  activo: boolean
  created_at: string
}

export interface Estudiante {
  id: string
  codigo: string
  nombres: string
  apellidos: string
  grado: string
  curso: string
  jornada: 'mañana' | 'tarde'
  estado: 'activo' | 'retirado' | 'graduado'
  fecha_retiro?: string
  motivo_retiro?: string
  created_at: string
}

export interface Caso {
  id: string
  estudiante_id: string
  reportado_por: string
  lugar: string
  descripcion: string
  accion_inmediata?: string
  fecha_incidente: string
  hora_incidente?: string
  tipo_caso?: 'I' | 'II' | 'III'
  fecha_clasificacion?: string
  clasificado_por?: string
  estado: 'nuevo' | 'clasificado' | 'intervencion' | 'seguimiento' | 'cerrado'
  fecha_cierre?: string
  motivo_cierre?: string
  cerrado_por?: string
  created_at: string
  // Joins
  estudiante?: Estudiante
  reportador?: Perfil
  clasificador?: Perfil
  seguimientos?: Seguimiento[]
}

export interface Seguimiento {
  id: string
  caso_id: string
  tipo_accion: 'intervencion' | 'citacion' | 'compromiso' | 'acta' | 'decision' | 'seguimiento' | 'cierre'
  descripcion: string
  registrado_por: string
  fecha_accion: string
  hora_accion?: string
  created_at: string
  registrador?: Perfil
}

export interface MedidaExterna {
  id: string
  estudiante_id: string
  tipo_medida: string
  entidad_responsable: string
  fecha_inicio: string
  fecha_fin?: string
  radicado?: string
  observaciones?: string
  estado: 'activa' | 'finalizada'
}
🎨 Paso 4: Componentes UI Reutilizables
