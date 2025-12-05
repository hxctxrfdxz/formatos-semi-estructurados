//renderizador.js
// Funciones para renderizar datos en las páginas
//este archivo lo q hace es mostrar datos en la pantalla
class RenderizadorDatos {
  // Renderizar tabla de estudiantes
  static renderizarTablaEstudiantes() {
    const datos = obtenerDatos();
    const cuerpoTabla = document.querySelector('#tabla-estudiantes tbody');
    
    if (!cuerpoTabla) return;
    
    cuerpoTabla.innerHTML = '';
    
    datos.estudiantes.forEach(estudiante => {
      const fila = document.createElement('tr');
      fila.innerHTML = `
        <td>${estudiante.nombre}</td>
        <td>${estudiante.correo}</td>
        <td>${estudiante.tema || 'Sin tema asignado'}</td>
        <td>${estudiante.tutor || 'Sin tutor asignado'}</td>
      `;
      cuerpoTabla.appendChild(fila);
    });
  }
  
  // Renderizar resumen del admin
  static renderizarResumenAdmin() {
    const contenedorResumen = document.getElementById('resumen-admin');
    if (!contenedorResumen) return;
    
    const datos = obtenerDatos();
    
    contenedorResumen.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
        <div class="tarjeta tarjeta-resumen">
          <div class="numero-resumen">${datos.estudiantes.length}</div>
          <div class="etiqueta-resumen">Estudiantes</div>
        </div>
        <div class="tarjeta tarjeta-resumen">
          <div class="numero-resumen">${datos.tutores.length}</div>
          <div class="etiqueta-resumen">Tutores</div>
        </div>
        <div class="tarjeta tarjeta-resumen">
          <div class="numero-resumen">${datos.tareas.length}</div>
          <div class="etiqueta-resumen">Tareas Activas</div>
        </div>
        <div class="tarjeta tarjeta-resumen">
          <div class="numero-resumen">${datos.solicitudesTutoria.filter(s => s.estado === 'pendiente').length}</div>
          <div class="etiqueta-resumen">Tutorías Pendientes</div>
        </div>
      </div>
    `;
  }
  
  // Renderizar notificaciones para estudiante
  static renderizarNotificacionesEstudiante() {
    const contenedor = document.getElementById('notificaciones-estudiante');
    if (!contenedor) return;
    
    const datos = obtenerDatos();
    const notificaciones = datos.notificaciones.estudiante;
    
    if (notificaciones.length === 0) {
      contenedor.innerHTML = '<p>No hay notificaciones nuevas.</p>';
      return;
    }
    
    let html = '<div class="lista-notificaciones">';
    
    notificaciones.forEach(notif => {
      html += `
        <div class="item-notificacion ${notif.leida ? 'leida' : ''}">
          <div class="encabezado-notificacion">
            <strong>${notif.tipo.replace('_', ' ').toUpperCase()}</strong>
            <span class="fecha-notificacion">${notif.fecha}</span>
          </div>
          <div class="mensaje-notificacion">${notif.mensaje}</div>
        </div>
      `;
    });
    
    html += '</div>';
    contenedor.innerHTML = html;
  }
  
  // Renderizar notificaciones para tutor
  static renderizarNotificacionesTutor() {
    const contenedor = document.getElementById('notificaciones-tutor');
    if (!contenedor) return;
    
    const datos = obtenerDatos();
    const notificaciones = datos.notificaciones.tutor;
    
    if (notificaciones.length === 0) {
      contenedor.innerHTML = '<p>No hay notificaciones nuevas.</p>';
      return;
    }
    
    let html = '<div class="lista-notificaciones">';
    
    notificaciones.forEach(notif => {
      html += `
        <div class="item-notificacion ${notif.leida ? 'leida' : ''}">
          <div class="encabezado-notificacion">
            <strong>${notif.tipo.replace('_', ' ').toUpperCase()}</strong>
            <span class="fecha-notificacion">${notif.fecha}</span>
          </div>
          <div class="mensaje-notificacion">${notif.mensaje}</div>
        </div>
      `;
    });
    
    html += '</div>';
    contenedor.innerHTML = html;
  }
  
  // Renderizar tareas activas para estudiante
  static renderizarTareasActivas() {
    const contenedor = document.getElementById('tareas-activas');
    if (!contenedor) return;
    
    const datos = obtenerDatos();
    
    if (datos.tareas.length === 0) {
      contenedor.innerHTML = '<p>No hay tareas activas en este momento.</p>';
      return;
    }
    
    let html = '<div class="lista-tareas">';
    
    datos.tareas.forEach(tarea => {
      const fechaLimite = new Date(`${tarea.fechaLimite}T${tarea.hora}`);
      const hoy = new Date();
      const estado = fechaLimite < hoy ? 'atrasado' : 'en-progreso';
      
      html += `
        <div class="item-tarea">
          <div class="encabezado-tarea">
            <h3>${tarea.titulo}</h3>
            <span class="estado ${estado}">${estado === 'atrasado' ? 'Atrasado' : 'En progreso'}</span>
          </div>
          <div class="descripcion-tarea">
            <p><strong>Descripción:</strong> ${tarea.descripcion}</p>
            <p><strong>Fase:</strong> ${tarea.fase}</p>
            <p><strong>Fecha límite:</strong> ${tarea.fechaLimite} a las ${tarea.hora}</p>
          </div>
        </div>
      `;
    });
    
    html += '</div>';
    contenedor.innerHTML = html;
  }
  
  // Renderizar solicitudes de tutoría para estudiante
  static renderizarSolicitudesTutoriaEstudiante() {
    const contenedor = document.getElementById('mis-solicitudes');
    if (!contenedor) return;
    
    const datos = obtenerDatos();
    const usuario = manejadorAutenticacion.obtenerUsuario();
    const solicitudes = datos.solicitudesTutoria.filter(s => s.estudiante === usuario.nombre);
    
    if (solicitudes.length === 0) {
      contenedor.innerHTML = '<p>No has realizado solicitudes de tutoría.</p>';
      return;
    }
    
    let html = '<div class="lista-tutorias">';
    
    solicitudes.forEach(solicitud => {
      html += `
        <div class="item-tutoria">
          <div class="fecha-tutoria">
            <strong>${solicitud.fecha}</strong>
            <div>${solicitud.hora}</div>
          </div>
          <div class="info-tutoria">
            <div><strong>${solicitud.titulo}</strong></div>
            <div class="lugar-tutoria">Estado: ${solicitud.estado}</div>
          </div>
          <div class="acciones-tutoria">
            <button class="boton boton-pequeno ${solicitud.estado === 'pendiente' ? 'secundario' : 'primario'}">
              ${solicitud.estado === 'pendiente' ? 'Pendiente' : 'Confirmada'}
            </button>
          </div>
        </div>
      `;
    });
    
    html += '</div>';
    contenedor.innerHTML = html;
  }
  
  // Renderizar entregas para estudiante
  static renderizarEntregasEstudiante() {
    const contenedor = document.getElementById('mis-entregas');
    if (!contenedor) return;
    
    const datos = obtenerDatos();
    const usuario = manejadorAutenticacion.obtenerUsuario();
    const entregas = datos.entregas.filter(e => e.estudiante === usuario.nombre);
    
    if (entregas.length === 0) {
      contenedor.innerHTML = '<p>No has realizado entregas.</p>';
      return;
    }
    
    let html = '<div class="historial-entregas">';
    
    entregas.forEach(entrega => {
      html += `
        <div class="item-historial-entrega ${entrega.estado}">
          <div class="encabezado-entrega">
            <h4>${entrega.fase}</h4>
            <span class="estado ${entrega.estado}">${entrega.estado}</span>
          </div>
          <p><strong>Descripción:</strong> ${entrega.descripcion}</p>
          <p><strong>Fecha de entrega:</strong> ${entrega.fecha}</p>
          <p><strong>Archivo:</strong> ${entrega.archivo}</p>
        </div>
      `;
    });
    
    html += '</div>';
    contenedor.innerHTML = html;
  }
  
  // Renderizar entregas para tutor
  static renderizarEntregasTutor() {
    const contenedor = document.getElementById('entregas-para-revisar');
    if (!contenedor) return;
    
    const datos = obtenerDatos();
    
    if (datos.entregas.length === 0) {
      contenedor.innerHTML = '<p>No hay entregas para revisar.</p>';
      return;
    }
    
    let html = '<div class="historial-entregas">';
    
    datos.entregas.forEach(entrega => {
      html += `
        <div class="item-historial-entrega ${entrega.estado}">
          <div class="encabezado-entrega">
            <h4>${entrega.estudiante} - ${entrega.fase}</h4>
            <span class="estado ${entrega.estado}">${entrega.estado}</span>
          </div>
          <p><strong>Descripción:</strong> ${entrega.descripcion}</p>
          <p><strong>Fecha de entrega:</strong> ${entrega.fecha}</p>
          <p><strong>Archivo:</strong> ${entrega.archivo}</p>
          <div class="acciones-entrega">
            <button class="boton boton-pequeno primario">Descargar</button>
            <button class="boton boton-pequeno secundario">Devolver con observaciones</button>
            <button class="boton boton-pequeno">Aprobar</button>
          </div>
        </div>
      `;
    });
    
    html += '</div>';
    contenedor.innerHTML = html;
  }
  
  // Renderizar solicitudes de tutoría para tutor
  static renderizarSolicitudesTutor() {
    const contenedor = document.getElementById('solicitudes-tutor');
    if (!contenedor) return;
    
    const datos = obtenerDatos();
    
    if (datos.solicitudesTutoria.length === 0) {
      contenedor.innerHTML = '<p>No hay solicitudes de tutoría pendientes.</p>';
      return;
    }
    
    let html = '<div class="lista-tutorias">';
    
    datos.solicitudesTutoria.forEach(solicitud => {
      html += `
        <div class="item-tutoria">
          <div class="fecha-tutoria">
            <strong>${solicitud.fecha}</strong>
            <div>${solicitud.hora}</div>
          </div>
          <div class="info-tutoria">
            <div><strong>${solicitud.estudiante}</strong></div>
            <div>${solicitud.titulo}</div>
            <div class="lugar-tutoria">Estado: ${solicitud.estado}</div>
          </div>
          <div class="acciones-tutoria">
            ${solicitud.estado === 'pendiente' ? 
              `<button class="boton boton-pequeno primario">Aceptar</button>
               <button class="boton boton-pequeno secundario">Rechazar</button>` :
              `<button class="boton boton-pequeno ${solicitud.estado === 'confirmada' ? 'primario' : 'secundario'}">
                 ${solicitud.estado === 'confirmada' ? 'Confirmada' : 'Rechazada'}
               </button>`
            }
          </div>
        </div>
      `;
    });
    
    html += '</div>';
    contenedor.innerHTML = html;
  }
  
  // Llenar selectores de estudiantes y tutores
  static llenarSelectores() {
    const datos = obtenerDatos();
    
    // Selector de estudiantes para asignar tutor
    const selectorEstudiante = document.getElementById('asig-estudiante');
    if (selectorEstudiante) {
      selectorEstudiante.innerHTML = '<option value="">-- Selecciona estudiante --</option>';
      datos.estudiantes.forEach(est => {
        const opcion = document.createElement('option');
        opcion.value = est.id;
        opcion.textContent = `${est.nombre} - ${est.tema || 'Sin tema'}`;
        selectorEstudiante.appendChild(opcion);
      });
    }
    
    // Selector de tutores para asignar
    const selectorTutor = document.getElementById('asig-tutor');
    if (selectorTutor) {
      selectorTutor.innerHTML = '<option value="">-- Selecciona tutor --</option>';
      datos.tutores.forEach(tutor => {
        const opcion = document.createElement('option');
        opcion.value = tutor.id;
        opcion.textContent = tutor.nombre;
        selectorTutor.appendChild(opcion);
      });
    }
    
    // Selector de estudiantes para registrar tema
    const selectorEstudianteTema = document.getElementById('tema-estudiante');
    if (selectorEstudianteTema) {
      selectorEstudianteTema.innerHTML = '<option value="">-- Selecciona un estudiante --</option>';
      datos.estudiantes.forEach(est => {
        const opcion = document.createElement('option');
        opcion.value = est.id;
        opcion.textContent = est.nombre;
        selectorEstudianteTema.appendChild(opcion);
      });
    }
  }
}