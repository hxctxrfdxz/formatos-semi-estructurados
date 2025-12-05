// js/admin-datos.js - VERSIÓN CORREGIDA Y FUNCIONAL

// Componente Vue.js simplificado
const FormatManagerComponent = {
  template: `
    <div class="format-manager">
      <div class="tarjeta">
        <h3>🔄 Gestor de Formatos de Datos</h3>
        
        <div class="format-actions">
          <div class="action-group">
            <h4>Exportar Datos</h4>
            <button @click="exportarJSON" class="boton primario">
              📥 Exportar JSON
            </button>
            <button @click="exportarXML" class="boton secundario">
              📥 Exportar XML
            </button>
            <p class="help-text">Exporta todos los datos del sistema.</p>
          </div>
          
          <div class="action-group">
            <h4>Importar Datos</h4>
            <label class="file-input-label">
              📤 Seleccionar Archivo
              <input 
                type="file" 
                @change="importarArchivo" 
                accept=".json,.xml"
                class="file-input"
                ref="fileInput"
              >
            </label>
            <p class="help-text">Importa desde archivo JSON o XML.</p>
          </div>
          
          <div class="action-group">
            <h4>Archivo de Prueba</h4>
            <button @click="descargarEjemplo" class="boton primario">
              📋 Descargar Ejemplo
            </button>
            <p class="help-text">Descarga un archivo JSON de ejemplo para probar.</p>
          </div>
        </div>
        
        <div v-if="mensajeEstado" class="status-message" :class="tipoEstado">
          {{ mensajeEstado }}
        </div>
      </div>
    </div>
  `,
  
  data() {
    return {
      mensajeEstado: '',
      tipoEstado: 'info'
    };
  },
  
  methods: {
    exportarJSON() {
      try {
        const resultado = exportarDatos('json');
        if (resultado.success) {
          this.mostrarEstado('✅ ' + resultado.message, 'success');
        } else {
          this.mostrarEstado('❌ ' + resultado.message, 'error');
        }
      } catch (error) {
        this.mostrarEstado('❌ Error al exportar JSON: ' + error.message, 'error');
      }
    },
    
    exportarXML() {
      try {
        const resultado = exportarDatos('xml');
        if (resultado.success) {
          this.mostrarEstado('✅ ' + resultado.message, 'success');
        } else {
          this.mostrarEstado('❌ ' + resultado.message, 'error');
        }
      } catch (error) {
        this.mostrarEstado('❌ Error al exportar XML: ' + error.message, 'error');
      }
    },
    
    async importarArchivo(event) {
      const archivo = event.target.files[0];
      if (!archivo) return;
      
      // Validar tipo de archivo
      if (!archivo.name.match(/\.(json|xml)$/i)) {
        this.mostrarEstado('❌ Solo se permiten archivos .json o .xml', 'error');
        event.target.value = '';
        return;
      }
      
      this.mostrarEstado('⏳ Importando datos...', 'info');
      
      try {
        const resultado = await importarDatos(archivo);
        
        if (resultado.success) {
          let mensaje = '✅ ' + resultado.message;
          if (resultado.warnings && resultado.warnings.length > 0) {
            mensaje += ' (con advertencias)';
          }
          this.mostrarEstado(mensaje, 'success');
          
          // Actualizar estadísticas
          if (typeof cargarEstadisticas === 'function') {
            cargarEstadisticas();
          }
          
          // Actualizar lista de backups
          if (typeof cargarBackups === 'function') {
            cargarBackups();
          }
        } else {
          this.mostrarEstado('❌ ' + resultado.message, 'error');
        }
      } catch (error) {
        this.mostrarEstado('❌ Error: ' + error.message, 'error');
      } finally {
        event.target.value = '';
      }
    },
    
    descargarEjemplo() {
      const ejemplo = {
        usuarios: [
          {
            "id": 999,
            "nombre": "ESTUDIANTE EJEMPLO",
            "correo": "ejemplo@uleam.edu.ec",
            "contraseña": "123456",
            "rol": "estudiante"
          }
        ],
        estudiantes: [
          {
            "id": 999,
            "nombre": "ESTUDIANTE EJEMPLO",
            "correo": "ejemplo@uleam.edu.ec",
            "tema": "Tema de ejemplo para importación",
            "tutor": "Tutor Ejemplo"
          }
        ],
        tutores: [
          {
            "id": 998,
            "nombre": "TUTOR EJEMPLO",
            "correo": "tutor@uleam.edu.ec"
          }
        ],
        tareas: [
          {
            "id": 999,
            "titulo": "Tarea de ejemplo",
            "descripcion": "Esta es una tarea de ejemplo",
            "fase": "Desarrollo",
            "fechaLimite": "2024-12-31",
            "hora": "23:59",
            "estado": "activa"
          }
        ],
        solicitudesTutoria: [
          {
            "id": 999,
            "estudiante": "ESTUDIANTE EJEMPLO",
            "titulo": "Tutoría de ejemplo",
            "fecha": "2024-01-20",
            "hora": "10:00",
            "estado": "pendiente"
          }
        ],
        entregas: [
          {
            "id": 999,
            "estudiante": "ESTUDIANTE EJEMPLO",
            "fase": "Propuesta",
            "descripcion": "Entrega de ejemplo",
            "fecha": "2024-01-15",
            "archivo": "ejemplo.pdf",
            "estado": "revision"
          }
        ],
        notificaciones: {
          "estudiante": [
            {
              "id": 999,
              "tipo": "nueva_tarea",
              "mensaje": "Tarea de ejemplo asignada",
              "fecha": "2024-01-15",
              "leida": false
            }
          ],
          "tutor": [
            {
              "id": 999,
              "tipo": "solicitud_tutoria",
              "mensaje": "Solicitud de tutoría de ejemplo",
              "fecha": "2024-01-15",
              "leida": false
            }
          ]
        }
      };
      
      formatManager.exportJSON(ejemplo, 'ejemplo_importacion.json');
      this.mostrarEstado('✅ Archivo de ejemplo descargado', 'success');
    },
    
    mostrarEstado(mensaje, tipo = 'info') {
      this.mensajeEstado = mensaje;
      this.tipoEstado = tipo;
      
      setTimeout(() => {
        this.mensajeEstado = '';
      }, 5000);
    }
  }
};

// Funciones para la página
function cargarEstadisticas() {
  try {
    const estadisticas = generarEstadisticas();
    const contenedor = document.getElementById('system-stats');
    
    if (!contenedor) return;
    
    const stats = [
      { label: 'Estudiantes', value: estadisticas.estudiantes, icon: '👨‍🎓' },
      { label: 'Tutores', value: estadisticas.tutores, icon: '👨‍🏫' },
      { label: 'Tareas', value: estadisticas.tareas, icon: '📝' },
      { label: 'Tutorías Pendientes', value: estadisticas.tutoriasPendientes, icon: '🗓️' },
      { label: 'Entregas en Revisión', value: estadisticas.entregasRevision, icon: '📄' },
      { label: 'Usuarios', value: estadisticas.usuarios, icon: '👥' }
    ];
    
    contenedor.innerHTML = stats.map(stat => `
      <div class="stat-card">
        <div>${stat.icon}</div>
        <div class="stat-number">${stat.value}</div>
        <div>${stat.label}</div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error al cargar estadísticas:', error);
  }
}

function cargarBackups() {
  try {
    const backups = listarBackups();
    const contenedor = document.getElementById('backup-list');
    
    if (!contenedor) return;
    
    if (backups.length === 0) {
      contenedor.innerHTML = '<p class="no-backups">No hay backups disponibles.</p>';
      return;
    }
    
    contenedor.innerHTML = backups.map(backup => `
      <div class="backup-item">
        <div class="backup-item-info">
          <strong>${backup.type} Backup</strong>
          <small>${backup.fecha}</small>
        </div>
        <div class="backup-item-actions">
          <button onclick="restaurarBackupHandler('${backup.key}')" class="boton pequeno">
            Restaurar
          </button>
          <button onclick="eliminarBackupHandler('${backup.key}')" class="boton pequeno secundario">
            Eliminar
          </button>
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error al cargar backups:', error);
  }
}

function crearBackupHandler() {
  try {
    const resultado = crearBackupManual();
    if (resultado.success) {
      mostrarNotificacion('✅ ' + resultado.message, 'success');
      cargarBackups();
    } else {
      mostrarNotificacion('❌ ' + resultado.message, 'error');
    }
  } catch (error) {
    mostrarNotificacion('❌ Error: ' + error.message, 'error');
  }
}

function restaurarBackupHandler(key) {
  if (confirm('⚠️ ¿Restaurar este backup?\n\nLos datos actuales se reemplazarán.')) {
    try {
      const resultado = restaurarBackup(key);
      if (resultado.success) {
        mostrarNotificacion('✅ Backup restaurado. Recargando...', 'success');
        setTimeout(() => {
          location.reload();
        }, 1500);
      } else {
        mostrarNotificacion('❌ ' + resultado.message, 'error');
      }
    } catch (error) {
      mostrarNotificacion('❌ Error: ' + error.message, 'error');
    }
  }
}

function eliminarBackupHandler(key) {
  if (confirm('¿Eliminar permanentemente este backup?')) {
    try {
      const resultado = eliminarBackup(key);
      if (resultado.success) {
        mostrarNotificacion('✅ Backup eliminado', 'success');
        cargarBackups();
      } else {
        mostrarNotificacion('❌ ' + resultado.message, 'error');
      }
    } catch (error) {
      mostrarNotificacion('❌ Error: ' + error.message, 'error');
    }
  }
}

function validarDatosHandler() {
  try {
    const datos = obtenerDatos();
    const resultados = document.getElementById('validation-results');
    
    if (!resultados) return;
    
    let html = '<div class="validation-results">';
    
    const validaciones = [
      { tipo: 'Usuarios', datos: datos.usuarios, esquema: 'usuario' },
      { tipo: 'Estudiantes', datos: datos.estudiantes, esquema: 'estudiante' },
      { tipo: 'Tutores', datos: datos.tutores, esquema: 'tutor' },
      { tipo: 'Tareas', datos: datos.tareas, esquema: 'tarea' },
      { tipo: 'Entregas', datos: datos.entregas, esquema: 'entrega' },
      { tipo: 'Tutorías', datos: datos.solicitudesTutoria, esquema: 'tutoria' }
    ];
    
    validaciones.forEach(validacion => {
      if (!validacion.datos || validacion.datos.length === 0) {
        html += `
          <div class="validation-group">
            <h4>${validacion.tipo}</h4>
            <p class="warning">⚠️ No hay datos</p>
          </div>
        `;
        return;
      }
      
      const erroresTotales = [];
      
      validacion.datos.forEach((item, index) => {
        const resultado = validateAgainstSchema(item, validacion.esquema);
        if (!resultado.valid) {
          erroresTotales.push({
            indice: index + 1,
            errores: resultado.errors
          });
        }
      });
      
      html += `
        <div class="validation-group ${erroresTotales.length === 0 ? 'success' : 'error'}">
          <h4>${validacion.tipo} (${validacion.datos.length} registros)</h4>
          ${erroresTotales.length === 0 
            ? '<p class="success">✅ Todos los registros son válidos</p>' 
            : `
              <p class="error">⚠️ ${erroresTotales.length} registro(s) con errores</p>
              <div class="invalid-items">
                ${erroresTotales.map(item => `
                  <div class="invalid-item">
                    <strong>Registro #${item.indice}:</strong>
                    <ul>
                      ${item.errores.map(err => `<li>${err}</li>`).join('')}
                    </ul>
                  </div>
                `).join('')}
              </div>
            `}
        </div>
      `;
    });
    
    html += '</div>';
    resultados.innerHTML = html;
    
    mostrarNotificacion('✅ Validación completada', 'success');
  } catch (error) {
    mostrarNotificacion('❌ Error en validación: ' + error.message, 'error');
  }
}

function mostrarNotificacion(mensaje, tipo = 'info') {
  // Eliminar notificaciones anteriores
  const notificacionesAnteriores = document.querySelectorAll('.notification-temp');
  notificacionesAnteriores.forEach(notif => notif.remove());
  
  const notificacion = document.createElement('div');
  notificacion.className = `notification-temp notification ${tipo}`;
  notificacion.textContent = mensaje;
  notificacion.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 8px;
    color: white;
    font-weight: 500;
    z-index: 9999;
    animation: slideIn 0.3s ease;
  `;
  
  if (tipo === 'success') notificacion.style.backgroundColor = '#4CAF50';
  else if (tipo === 'error') notificacion.style.backgroundColor = '#f44336';
  else if (tipo === 'warning') notificacion.style.backgroundColor = '#ff9800';
  else notificacion.style.backgroundColor = '#2196F3';
  
  document.body.appendChild(notificacion);
  
  setTimeout(() => {
    notificacion.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
      if (notificacion.parentNode) {
        document.body.removeChild(notificacion);
      }
    }, 300);
  }, 3000);
}

// Inicialización de la página
document.addEventListener('DOMContentLoaded', function() {
  // Configurar eventos
  const btnCrearBackup = document.getElementById('create-backup-btn');
  const btnValidar = document.getElementById('validate-data-btn');
  
  if (btnCrearBackup) {
    btnCrearBackup.addEventListener('click', crearBackupHandler);
  }
  
  if (btnValidar) {
    btnValidar.addEventListener('click', validarDatosHandler);
  }
  
  // Cargar datos iniciales
  cargarEstadisticas();
  cargarBackups();
  
  // Inicializar Vue.js
  if (typeof Vue !== 'undefined') {
    try {
      const app = Vue.createApp({
        components: {
          'format-manager': FormatManagerComponent
        }
      });
      
      app.mount('#app');
      console.log('Vue.js inicializado correctamente');
    } catch (error) {
      console.error('Error al inicializar Vue.js:', error);
    }
  }
});

// Exportar funciones para uso global
window.cargarEstadisticas = cargarEstadisticas;
window.cargarBackups = cargarBackups;
window.crearBackupHandler = crearBackupHandler;
window.restaurarBackupHandler = restaurarBackupHandler;
window.eliminarBackupHandler = eliminarBackupHandler;
window.validarDatosHandler = validarDatosHandler;