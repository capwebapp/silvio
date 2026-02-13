'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useRouter } from 'next/navigation'
import Papa from 'papaparse'
import { Upload, AlertCircle, CheckCircle } from 'lucide-react'

interface CsvRow {
  codigo: string
  nombres: string
  apellidos: string
  grado: string
  curso: string
  jornada: string
}

export default function ImportarEstudiantesPage() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<CsvRow[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    setFile(selectedFile)
    
    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setPreview(results.data.slice(0, 5) as CsvRow[])
      },
      error: (error) => {
        setMessage({ type: 'error', text: 'Error leyendo CSV: ' + error.message })
      }
    })
  }

  const handleImport = async () => {
    if (!file) return
    
    setLoading(true)
    setMessage(null)

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const supabase = createClient()
        const data = results.data as CsvRow[]
        
        // Validar datos
        const validData = data.filter((row: CsvRow) => 
          row.codigo && row.nombres && row.apellidos && row.grado && row.curso && row.jornada
        )

        if (validData.length === 0) {
          setMessage({ type: 'error', text: 'No se encontraron datos válidos en el archivo' })
          setLoading(false)
          return
        }

        const { error } = await supabase
          .from('estudiantes')
          .upsert(validData.map(row => ({
            codigo: row.codigo,
            nombres: row.nombres,
            apellidos: row.apellidos,
            grado: row.grado,
            curso: row.curso.toUpperCase(),
            jornada: row.jornada.toLowerCase(),
            estado: 'activo'
          })), {
            onConflict: 'codigo'
          })

        if (error) {
          setMessage({ type: 'error', text: error.message })
        } else {
          setMessage({ 
            type: 'success', 
            text: `Importación exitosa. ${validData.length} estudiantes procesados.` 
          })
          setTimeout(() => router.push('/dashboard/estudiantes'), 2000)
        }
        
        setLoading(false)
      }
    })
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Importar Estudiantes</h1>
        <p className="text-gray-500">Carga masiva desde archivo CSV</p>
      </div>

      <Card>
        {message && (
          <div className={`mb-6 p-4 rounded-lg flex items-center space-x-3 ${
            message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
          }`}>
            {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <p>{message.text}</p>
          </div>
        )}

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Formato del archivo CSV</h3>
            <p className="text-sm text-gray-500 mb-4">
              El archivo debe contener las siguientes columnas: codigo, nombres, apellidos, grado, curso, jornada
            </p>
            <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm text-gray-600">
              codigo,nombres,apellidos,grado,curso,jornada<br/>
              2024001,Juan,Pérez,6,A,mañana<br/>
              2024002,María,García,7,B,tarde
            </div>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
              id="csv-upload"
            />
            <label
              htmlFor="csv-upload"
              className="cursor-pointer inline-flex flex-col items-center"
            >
              <Upload className="w-12 h-12 text-gray-400 mb-3" />
              <span className="text-sm font-medium text-gray-900">
                {file ? file.name : 'Haz clic para seleccionar archivo CSV'}
              </span>
              <span className="text-xs text-gray-500 mt-1">
                o arrastra y suelta aquí
              </span>
            </label>
          </div>

          {preview.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Vista previa (primeras 5 filas):</h4>
              <div className="overflow-x-auto border rounded-lg">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      {Object.keys(preview[0]).map(key => (
                        <th key={key} className="px-4 py-2 text-left font-medium text-gray-500 uppercase text-xs">
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {preview.map((row, idx) => (
                      <tr key={idx}>
                        {Object.values(row).map((val, i) => (
                          <td key={i} className="px-4 py-2 text-gray-900">{val as string}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-4 pt-4 border-t">
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push('/dashboard/estudiantes')}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleImport}
              loading={loading}
              disabled={!file}
            >
              Importar {preview.length > 0 && `(${preview.length} registros)`}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
🚀 Paso 10: Configuración de Despliegue
.env.local.example
bash
Copy
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
