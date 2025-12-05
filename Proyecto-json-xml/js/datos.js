//datos.js
// Datos de prueba para el sistema
const datosDemo = {
  // Usuarios de prueba
  usuarios: [
    { id: 1, nombre: "Ana García", correo: "estudiante@uleam.edu.ec", contraseña: "123456", rol: "estudiante" },
    { id: 2, nombre: "Carlos López", correo: "tutor@uleam.edu.ec", contraseña: "123456", rol: "tutor" },
    { id: 3, nombre: "María Rodríguez", correo: "admin@uleam.edu.ec", contraseña: "123456", rol: "administrador" },
    { id: 4, nombre: "Juan Pérez", correo: "juan@uleam.edu.ec", contraseña: "123456", rol: "estudiante" },
    { id: 5, nombre: "Laura Martínez", correo: "laura@uleam.edu.ec", contraseña: "123456", rol: "tutor" }
  ],
  
  // Estudiantes con temas
  estudiantes: [
    { id: 1, nombre: "Ana García", correo: "estudiante@uleam.edu.ec", tema: "Sistema de gestión académica", tutor: "Carlos López" },
    { id: 4, nombre: "Juan Pérez", correo: "juan@uleam.edu.ec", tema: "Plataforma de e-learning", tutor: "Laura Martínez" }
  ],
  
  // Tutores disponibles
  tutores: [
    { id: 2, nombre: "Carlos López", correo: "tutor@uleam.edu.ec" },
    { id: 5, nombre: "Laura Martínez", correo: "laura@uleam.edu.ec" }
  ],
  
  // Tareas creadas
  tareas: [
    { id: 1, titulo: "Avance del capítulo 2", descripcion: "Realizar un resumen del capítulo 2 del libro de texto", fase: "Desarrollo", fechaLimite: "2023-12-15", hora: "23:59" },
    { id: 2, titulo: "Propuesta de proyecto", descripcion: "Entregar la propuesta inicial del proyecto de grado", fase: "Propuesta", fechaLimite: "2023-11-30", hora: "18:00" }
  ],
  
  // Solicitudes de tutoría
  solicitudesTutoria: [
    { id: 1, estudiante: "Ana García", titulo: "Dudas sobre el capítulo 3", fecha: "2023-11-20", hora: "10:00", estado: "pendiente" },
    { id: 2, estudiante: "Juan Pérez", titulo: "Revisión de propuesta", fecha: "2023-11-22", hora: "14:30", estado: "confirmada" }
  ],
  
  // Entregas de estudiantes
  entregas: [
    { id: 1, estudiante: "Ana García", fase: "Propuesta", descripcion: "Primera entrega de la propuesta", fecha: "2023-11-10", archivo: "propuesta_ana.pdf", estado: "revisión" },
    { id: 2, estudiante: "Juan Pérez", fase: "Desarrollo", descripcion: "Avance del desarrollo", fecha: "2023-11-15", archivo: "desarrollo_juan.zip", estado: "aprobada" }
  ],
  
  // Notificaciones
  notificaciones: {
    estudiante: [
      { id: 1, tipo: "nueva_tarea", mensaje: "Nueva tarea asignada: Avance del capítulo 2", fecha: "2023-11-10", leida: false },
      { id: 2, tipo: "recordatorio", mensaje: "Recordatorio: Tu tutoría está programada para mañana", fecha: "2023-11-19", leida: true }
    ],
    tutor: [
      { id: 1, tipo: "solicitud_tutoria", mensaje: "Ana García ha solicitado una tutoría", fecha: "2023-11-18", leida: false },
      { id: 2, tipo: "nueva_entrega", mensaje: "Juan Pérez ha subido una nueva entrega", fecha: "2023-11-15", leida: true }
    ]
  }
};

// Guardar datos en localStorage si no existen
if (!localStorage.getItem('datosUleam')) {
  localStorage.setItem('datosUleam', JSON.stringify(datosDemo));
}

// Función para obtener datos
function obtenerDatos() {
  return JSON.parse(localStorage.getItem('datosUleam') || '{}');
}

// Función para guardar datos
function guardarDatos(datos) {
  localStorage.setItem('datosUleam', JSON.stringify(datos));
}

// AGREGAR ESTO AL FINAL de tu archivo js/datos.js existente:

// ==================== Funciones para formatos semi-estructurados ====================

function setupInitialData() {
  if (!localStorage.getItem('datosUleam')) {
    localStorage.setItem('datosUleam', formatManager.toJSON(datosDemo));
    createDataBackups();
  }
}

function createDataBackups() {
  const datos = obtenerDatos();
  
  const jsonBackup = formatManager.toJSON(datos, true);
  localStorage.setItem('backup_json_' + Date.now(), jsonBackup);
  
  const xmlBackup = formatManager.toXML(datos, 'sistemaTutorias');
  localStorage.setItem('backup_xml_' + Date.now(), xmlBackup);
  
  console.log('Backups creados en JSON y XML');
}

function validateDataStructure(datos) {
  const errors = [];
  
  const requiredSections = ['usuarios', 'estudiantes', 'tutores', 'tareas', 'solicitudesTutoria', 'entregas', 'notificaciones'];
  
  requiredSections.forEach(section => {
    if (!datos[section]) {
      errors.push(`Sección faltante: ${section}`);
    } else if (!Array.isArray(datos[section])) {
      errors.push(`Tipo incorrecto para ${section}: debe ser array`);
    }
  });
  
  return {
    valid: errors.length === 0,
    errors
  };
}

function exportarDatos(formato = 'json') {
  const datos = obtenerDatos();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  
  switch(formato.toLowerCase()) {
    case 'json':
      formatManager.exportJSON(
        datos, 
        `tutorias_export_${timestamp}.json`
      );
      break;
      
    case 'xml':
      formatManager.exportXML(
        datos,
        `tutorias_export_${timestamp}.xml`,
        'sistemaTutorias'
      );
      break;
      
    default:
      console.error('Formato no soportado:', formato);
  }
}

function importarDatos(archivo) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = function(e) {
      try {
        let datos;
        const contenido = e.target.result;
        
        if (archivo.name.endsWith('.json') || contenido.trim().startsWith('{') || contenido.trim().startsWith('[')) {
          datos = formatManager.fromJSON(contenido);
        } else if (archivo.name.endsWith('.xml') || contenido.trim().startsWith('<?xml')) {
          datos = formatManager.fromXML(contenido);
        } else {
          reject(new Error('Formato de archivo no soportado'));
          return;
        }
        
        const validation = validateDataStructure(datos);
        if (!validation.valid) {
          reject(new Error(`Datos inválidos: ${validation.errors.join(', ')}`));
          return;
        }
        
        const resultado = guardarDatos(datos);
        if (resultado.success) {
          resolve({ success: true, message: 'Datos importados exitosamente', data: datos });
        } else {
          reject(new Error(resultado.message));
        }
        
      } catch (error) {
        reject(new Error(`Error al procesar archivo: ${error.message}`));
      }
    };
    
    reader.onerror = function() {
      reject(new Error('Error al leer el archivo'));
    };
    
    reader.readAsText(archivo);
  });
}

function generarReporte(tipoReporte = 'completo') {
  const datos = obtenerDatos();
  const fecha = new Date().toISOString();
  
  const reportes = {
    completo: {
      metadata: {
        sistema: 'Control de Tutorías ULEAM',
        version: '1.0',
        fechaGeneracion: fecha,
        totalRegistros: {
          usuarios: datos.usuarios.length,
          estudiantes: datos.estudiantes.length,
          tutores: datos.tutores.length,
          tareas: datos.tareas.length,
          tutorias: datos.solicitudesTutoria.length,
          entregas: datos.entregas.length
        }
      },
      datos: datos
    },
    
    resumen: {
      metadata: {
        sistema: 'Control de Tutorías ULEAM',
        fechaGeneracion: fecha
      },
      estadisticas: {
        estudiantesActivos: datos.estudiantes.length,
        tutoresDisponibles: datos.tutores.length,
        tareasPendientes: datos.tareas.filter(t => t.estado === 'activa').length,
        tutoriasPendientes: datos.solicitudesTutoria.filter(t => t.estado === 'pendiente').length,
        entregasRevision: datos.entregas.filter(e => e.estado === 'revision').length
      }
    },
    
    estudiantes: {
      metadata: {
        tipo: 'reporte_estudiantes',
        fechaGeneracion: fecha,
        total: datos.estudiantes.length
      },
      estudiantes: datos.estudiantes.map(est => ({
        id: est.id,
        nombre: est.nombre,
        tema: est.tema,
        tutor: est.tutor,
        estado: 'activo'
      }))
    }
  };
  
  return reportes[tipoReporte] || reportes.completo;
}

function convertirFormato(datos, formatoOrigen, formatoDestino) {
  let datosIntermedios;
  
  switch(formatoOrigen.toLowerCase()) {
    case 'json':
      datosIntermedios = formatManager.fromJSON(datos);
      break;
    case 'xml':
      datosIntermedios = formatManager.fromXML(datos);
      break;
    case 'object':
      datosIntermedios = datos;
      break;
    default:
      throw new Error('Formato origen no soportado');
  }
  
  switch(formatoDestino.toLowerCase()) {
    case 'json':
      return formatManager.toJSON(datosIntermedios, true);
    case 'xml':
      return formatManager.toXML(datosIntermedios, 'datosConvertidos');
    default:
      throw new Error('Formato destino no soportado');
  }
}

// Inicializar datos
setupInitialData();

// ==================== AGREGAR AL FINAL de tu js/datos.js ====================

// Configurar datos iniciales
function setupInitialData() {
  if (!localStorage.getItem('datosUleam')) {
    localStorage.setItem('datosUleam', formatManager.toJSON(datosDemo));
    console.log('Datos iniciales configurados');
  }
}

// Función SIMPLIFICADA para validar estructura
function validateDataStructure(datos) {
  const errors = [];
  
  // Lista de secciones requeridas
  const sections = ['usuarios', 'estudiantes', 'tutores', 'tareas', 'solicitudesTutoria', 'entregas', 'notificaciones'];
  
  sections.forEach(section => {
    if (!datos.hasOwnProperty(section)) {
      errors.push(`Sección faltante: ${section}`);
    }
  });
  
  // Verificar que notificaciones tenga la estructura correcta
  if (datos.notificaciones) {
    if (!datos.notificaciones.estudiante || !Array.isArray(datos.notificaciones.estudiante)) {
      errors.push('notificaciones.estudiante debe ser un array');
    }
    if (!datos.notificaciones.tutor || !Array.isArray(datos.notificaciones.tutor)) {
      errors.push('notificaciones.tutor debe ser un array');
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

// Exportar datos
function exportarDatos(formato = 'json') {
  try {
    const datos = obtenerDatos();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    if (formato.toLowerCase() === 'json') {
      formatManager.exportJSON(datos, `tutorias_export_${timestamp}.json`);
    } else if (formato.toLowerCase() === 'xml') {
      formatManager.exportXML(datos, `tutorias_export_${timestamp}.xml`, 'sistemaTutorias');
    }
    
    return { success: true, message: `Datos exportados como ${formato.toUpperCase()}` };
  } catch (error) {
    console.error('Error en exportarDatos:', error);
    return { success: false, message: error.message };
  }
}

// Importar datos - VERSIÓN MÁS FLEXIBLE
function importarDatos(archivo) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = function(e) {
      try {
        let datos;
        const contenido = e.target.result;
        
        // Intentar parsear como JSON primero
        try {
          datos = JSON.parse(contenido);
        } catch (jsonError) {
          // Si falla JSON, intentar como XML
          try {
            datos = formatManager.fromXML(contenido);
          } catch (xmlError) {
            reject(new Error('No se pudo parsear como JSON ni XML'));
            return;
          }
        }
        
        // Validación MÁS FLEXIBLE
        const validation = validateDataStructure(datos);
        
        if (!validation.valid) {
          console.warn('Advertencias en validación:', validation.errors);
          // CONTINUAMOS A PESAR DE LAS ADVERTENCIAS
          // Solo rechazamos si faltan secciones críticas
          const criticalErrors = validation.errors.filter(err => 
            err.includes('Sección faltante: usuarios') || 
            err.includes('Sección faltante: estudiantes')
          );
          
          if (criticalErrors.length > 0) {
            reject(new Error(`Datos críticos faltantes: ${criticalErrors.join(', ')}`));
            return;
          }
        }
        
        // Guardar datos
        localStorage.setItem('datosUleam', formatManager.toJSON(datos));
        
        // Crear backup
        const backupData = formatManager.toJSON(datos, true);
        localStorage.setItem(`backup_import_${Date.now()}`, backupData);
        
        resolve({ 
          success: true, 
          message: 'Datos importados exitosamente',
          warnings: validation.errors
        });
        
      } catch (error) {
        reject(new Error(`Error al procesar archivo: ${error.message}`));
      }
    };
    
    reader.onerror = function() {
      reject(new Error('Error al leer el archivo'));
    };
    
    reader.readAsText(archivo);
  });
}

// Función para convertir entre formatos
function convertirFormato(datos, formatoOrigen, formatoDestino) {
  try {
    let datosIntermedios;
    
    if (formatoOrigen.toLowerCase() === 'json') {
      if (typeof datos === 'string') {
        datosIntermedios = JSON.parse(datos);
      } else {
        datosIntermedios = datos;
      }
    } else if (formatoOrigen.toLowerCase() === 'xml') {
      datosIntermedios = formatManager.fromXML(datos);
    } else {
      throw new Error('Formato origen no soportado');
    }
    
    if (formatoDestino.toLowerCase() === 'json') {
      return formatManager.toJSON(datosIntermedios, true);
    } else if (formatoDestino.toLowerCase() === 'xml') {
      return formatManager.toXML(datosIntermedios, 'sistemaTutorias');
    } else {
      throw new Error('Formato destino no soportado');
    }
  } catch (error) {
    throw new Error(`Error en conversión: ${error.message}`);
  }
}

// Función para crear backup
function crearBackupManual() {
  try {
    const datos = obtenerDatos();
    const timestamp = Date.now();
    
    // Backup en JSON
    const jsonBackup = formatManager.toJSON(datos, true);
    localStorage.setItem(`backup_manual_json_${timestamp}`, jsonBackup);
    
    // Backup en XML
    const xmlBackup = formatManager.toXML(datos, 'sistemaTutorias');
    localStorage.setItem(`backup_manual_xml_${timestamp}`, xmlBackup);
    
    return { 
      success: true, 
      message: 'Backup manual creado exitosamente',
      timestamp: new Date(timestamp).toLocaleString()
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// Función para listar backups
function listarBackups() {
  const backups = [];
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith('backup_')) {
      const parts = key.split('_');
      const type = parts.includes('json') ? 'JSON' : 
                   parts.includes('xml') ? 'XML' : 'Desconocido';
      const timestamp = parseInt(parts[parts.length - 1]);
      
      if (!isNaN(timestamp)) {
        backups.push({
          key,
          type,
          timestamp,
          fecha: new Date(timestamp).toLocaleString('es-ES')
        });
      }
    }
  }
  
  // Ordenar por fecha (más reciente primero)
  backups.sort((a, b) => b.timestamp - a.timestamp);
  
  return backups;
}

// Función para restaurar backup
function restaurarBackup(key) {
  try {
    const backupData = localStorage.getItem(key);
    if (!backupData) {
      throw new Error('Backup no encontrado');
    }
    
    let datos;
    if (key.includes('json')) {
      datos = JSON.parse(backupData);
    } else if (key.includes('xml')) {
      datos = formatManager.fromXML(backupData);
    } else {
      throw new Error('Formato de backup no reconocido');
    }
    
    // Guardar como datos actuales
    localStorage.setItem('datosUleam', formatManager.toJSON(datos));
    
    return { 
      success: true, 
      message: 'Backup restaurado exitosamente',
      key 
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// Función para eliminar backup
function eliminarBackup(key) {
  try {
    localStorage.removeItem(key);
    return { success: true, message: 'Backup eliminado', key };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// Función para generar estadísticas
function generarEstadisticas() {
  const datos = obtenerDatos();
  
  return {
    usuarios: datos.usuarios?.length || 0,
    estudiantes: datos.estudiantes?.length || 0,
    tutores: datos.tutores?.length || 0,
    tareas: datos.tareas?.length || 0,
    tutoriasPendientes: datos.solicitudesTutoria?.filter(t => t.estado === 'pendiente').length || 0,
    entregasRevision: datos.entregas?.filter(e => e.estado === 'revision').length || 0,
    notificacionesEstudiante: datos.notificaciones?.estudiante?.length || 0,
    notificacionesTutor: datos.notificaciones?.tutor?.length || 0
  };
}

// Inicializar datos
setupInitialData();