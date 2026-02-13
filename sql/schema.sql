-- ============================================
-- SIRAE: Sistema Integral de Ruta de Atención Escolar
-- Esquema completo con RLS
-- ============================================

-- Extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. TABLAS PRINCIPALES
-- ============================================

-- Perfiles de usuario (extiende auth.users)
CREATE TABLE public.perfiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    nombre_completo TEXT NOT NULL,
    rol TEXT NOT NULL CHECK (rol IN ('docente', 'coordinador', 'orientacion', 'comite')),
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Estudiantes
CREATE TABLE public.estudiantes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    codigo TEXT UNIQUE NOT NULL, -- Código del estudiante
    nombres TEXT NOT NULL,
    apellidos TEXT NOT NULL,
    grado TEXT NOT NULL, -- 6, 7, 8, 9, 10, 11
    curso TEXT NOT NULL, -- A, B, C, etc.
    jornada TEXT NOT NULL CHECK (jornada IN ('mañana', 'tarde')),
    estado TEXT DEFAULT 'activo' CHECK (estado IN ('activo', 'retirado', 'graduado')),
    fecha_retiro DATE,
    motivo_retiro TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Historial de cambios de grupo/grado
CREATE TABLE public.historial_estudiantes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    estudiante_id UUID REFERENCES public.estudiantes(id) ON DELETE CASCADE,
    campo_cambiado TEXT NOT NULL, -- 'grado', 'curso', 'jornada'
    valor_anterior TEXT NOT NULL,
    valor_nuevo TEXT NOT NULL,
    motivo TEXT,
    cambiado_por UUID REFERENCES public.perfiles(id),
    fecha_cambio TIMESTAMPTZ DEFAULT NOW()
);

-- Medidas externas (ICBF, Comisaría, etc.)
CREATE TABLE public.medidas_externas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    estudiante_id UUID REFERENCES public.estudiantes(id) ON DELETE CASCADE,
    tipo_medida TEXT NOT NULL, -- 'restaurativa', 'protección', 'judicial', etc.
    entidad_responsable TEXT NOT NULL, -- ICBF, Comisaría, Fiscalía, etc.
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE,
    radicado TEXT,
    observaciones TEXT,
    estado TEXT DEFAULT 'activa' CHECK (estado IN ('activa', 'finalizada')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Casos de convivencia
CREATE TABLE public.casos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    estudiante_id UUID REFERENCES public.estudiantes(id) ON DELETE RESTRICT,
    reportado_por UUID REFERENCES public.perfiles(id),
    
    -- Información del reporte inicial
    lugar TEXT NOT NULL,
    descripcion TEXT NOT NULL,
    accion_inmediata TEXT,
    fecha_incidente DATE NOT NULL DEFAULT CURRENT_DATE,
    hora_incidente TIME,
    
    -- Clasificación (solo coordinador)
    tipo_caso TEXT CHECK (tipo_caso IN ('I', 'II', 'III')),
    fecha_clasificacion TIMESTAMPTZ,
    clasificado_por UUID REFERENCES public.perfiles(id),
    
    -- Estado del caso
    estado TEXT DEFAULT 'nuevo' CHECK (estado IN ('nuevo', 'clasificado', 'intervencion', 'seguimiento', 'cerrado')),
    
    -- Cierre
    fecha_cierre TIMESTAMPTZ,
    motivo_cierre TEXT,
    cerrado_por UUID REFERENCES public.perfiles(id),
    
    -- Metadatos
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seguimiento/Intervenciones de casos
CREATE TABLE public.seguimientos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    caso_id UUID REFERENCES public.casos(id) ON DELETE CASCADE,
    tipo_accion TEXT NOT NULL CHECK (tipo_accion IN ('intervencion', 'citacion', 'compromiso', 'acta', 'decision', 'seguimiento', 'cierre')),
    descripcion TEXT NOT NULL,
    registrado_por UUID REFERENCES public.perfiles(id),
    fecha_accion DATE NOT NULL DEFAULT CURRENT_DATE,
    hora_accion TIME,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Evidencias adjuntas
CREATE TABLE public.evidencias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    caso_id UUID REFERENCES public.casos(id) ON DELETE CASCADE,
    seguimiento_id UUID REFERENCES public.seguimientos(id) ON DELETE CASCADE,
    tipo TEXT NOT NULL CHECK (tipo IN ('imagen', 'documento', 'audio', 'video')),
    url_storage TEXT NOT NULL,
    nombre_archivo TEXT NOT NULL,
    subido_por UUID REFERENCES public.perfiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 2. FUNCIONES Y TRIGGERS
-- ============================================

-- Trigger para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_perfiles_updated_at BEFORE UPDATE ON public.perfiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_estudiantes_updated_at BEFORE UPDATE ON public.estudiantes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medidas_externas_updated_at BEFORE UPDATE ON public.medidas_externas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_casos_updated_at BEFORE UPDATE ON public.casos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Función para registrar cambios en estudiantes
CREATE OR REPLACE FUNCTION registrar_cambio_estudiante()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.grado IS DISTINCT FROM NEW.grado THEN
        INSERT INTO public.historial_estudiantes (estudiante_id, campo_cambiado, valor_anterior, valor_nuevo, cambiado_por)
        VALUES (NEW.id, 'grado', OLD.grado, NEW.grado, auth.uid());
    END IF;
    
    IF OLD.curso IS DISTINCT FROM NEW.curso THEN
        INSERT INTO public.historial_estudiantes (estudiante_id, campo_cambiado, valor_anterior, valor_nuevo, cambiado_por)
        VALUES (NEW.id, 'curso', OLD.curso, NEW.curso, auth.uid());
    END IF;
    
    IF OLD.jornada IS DISTINCT FROM NEW.jornada THEN
        INSERT INTO public.historial_estudiantes (estudiante_id, campo_cambiado, valor_anterior, valor_nuevo, cambiado_por)
        VALUES (NEW.id, 'jornada', OLD.jornada, NEW.jornada, auth.uid());
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_registrar_cambio_estudiante
    BEFORE UPDATE ON public.estudiantes
    FOR EACH ROW
    EXECUTE FUNCTION registrar_cambio_estudiante();

-- ============================================
-- 3. ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE public.perfiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estudiantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historial_estudiantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medidas_externas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.casos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seguimientos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidencias ENABLE ROW LEVEL SECURITY;

-- Políticas para PERFILES
CREATE POLICY "Perfiles visibles para usuarios autenticados"
    ON public.perfiles FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Coordinador puede gestionar perfiles"
    ON public.perfiles FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.perfiles p 
            WHERE p.id = auth.uid() AND p.rol = 'coordinador'
        )
    );

-- Políticas para ESTUDIANTES
CREATE POLICY "Estudiantes visibles para usuarios autenticados"
    ON public.estudiantes FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Solo coordinador puede modificar estudiantes"
    ON public.estudiantes FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.perfiles p 
            WHERE p.id = auth.uid() AND p.rol = 'coordinador'
        )
    );

-- Políticas para CASOS
-- Docente: solo ve sus casos
CREATE POLICY "Docente ve solo sus casos"
    ON public.casos FOR SELECT
    TO authenticated
    USING (
        reportado_por = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.perfiles p 
            WHERE p.id = auth.uid() AND p.rol IN ('coordinador', 'orientacion', 'comite')
        )
    );

-- Docente: solo puede crear casos
CREATE POLICY "Docente puede crear casos"
    ON public.casos FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.perfiles p 
            WHERE p.id = auth.uid() AND p.rol = 'docente'
        )
    );

-- Coordinador: puede todo
CREATE POLICY "Coordinador puede gestionar todos los casos"
    ON public.casos FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.perfiles p 
            WHERE p.id = auth.uid() AND p.rol = 'coordinador'
        )
    );

-- Orientación: ve casos Tipo II y III o asignados
CREATE POLICY "Orientacion ve casos tipo II y III"
    ON public.casos FOR SELECT
    TO authenticated
    USING (
        tipo_caso IN ('II', 'III') OR
        EXISTS (
            SELECT 1 FROM public.perfiles p 
            WHERE p.id = auth.uid() AND p.rol = 'coordinador'
        )
    );

-- Comité: solo ve casos Tipo II y III
CREATE POLICY "Comite ve casos tipo II y III"
    ON public.casos FOR SELECT
    TO authenticated
    USING (
        tipo_caso IN ('II', 'III')
    );

-- Políticas para SEGUIMIENTOS
CREATE POLICY "Seguimientos visibles según permisos de caso"
    ON public.seguimientos FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.casos c
            WHERE c.id = caso_id AND (
                c.reportado_por = auth.uid() OR
                EXISTS (SELECT 1 FROM public.perfiles p WHERE p.id = auth.uid() AND p.rol IN ('coordinador', 'orientacion', 'comite'))
            )
        )
    );

CREATE POLICY "Coordinador y orientacion pueden crear seguimientos"
    ON public.seguimientos FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.perfiles p 
            WHERE p.id = auth.uid() AND p.rol IN ('coordinador', 'orientacion')
        )
    );

-- ============================================
-- 4. DATOS INICIALES
-- ============================================

-- Insertar coordinador principal (debe crearse después en auth.users)
-- El trigger de auth.users creará automáticamente el perfil

-- Función para crear perfil automáticamente al registrar usuario
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.perfiles (id, email, nombre_completo, rol)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        CASE 
            WHEN NEW.email = 'camiloandrespabon@liceoalejandrodehumboldt.edu.co' THEN 'coordinador'
            ELSE 'docente'
        END
    );
    RETURN NEW;
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- Trigger para crear perfil automáticamente
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
📁
