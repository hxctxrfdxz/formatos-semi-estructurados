// js/principal.js
// Archivo principal que inicializa la funcionalidad de cada página
// Decide qué hacer en cada página al cargar: verificar acceso, inicializar formularios y renderizar datos.

// Este código se ejecuta solo cuando la página ha cargado su estructura (DOM listo)
document.addEventListener('DOMContentLoaded', function() { 
  // Verificar autenticación según la página
  verificarAccesoPagina();

  // Inicializar funcionalidad específica de cada página
  inicializarFuncionalidadPagina();
  
  // Renderizar datos según la página
  renderizarDatosPagina();
});

function verificarAccesoPagina() {
  const paginaActual = window.location.pathname.split('/').pop();
  
  // Páginas que no requieren autenticación
  const paginasPublicas = ['index.html', 'registro-usuario.html'];
  
  if (paginasPublicas.includes(paginaActual)) {
    // Si el usuario ya está autenticado, redirigir a su panel
    if (manejadorAutenticacion.estaLogueado() && paginaActual === 'index.html') {
      window.location.href = manejadorAutenticacion.obtenerPaginaRedireccion();
    }
    return;
  }
  
  // Páginas que requieren autenticación específica
  // ✅ AÑADIR 'admin-datos.html' A LA LISTA
  const requisitosRoles = {
    'estudiante.html': 'estudiante',
    'subir-entregas.html': 'estudiante',
    'agenda-estudiante.html': 'estudiante',
    'tutor.html': 'tutor',
    'entregas-tutor.html': 'tutor',
    'tutorias-tutor.html': 'tutor',
    'crear-tarea.html': 'tutor',
    'admin.html': 'administrador',
    'estudiantes.html': 'administrador',
    'registrar-tema.html': 'administrador',
    'asignar-tutor.html': 'administrador',
    'admin-datos.html': 'administrador'  // ✅ NUEVA PÁGINA AÑADIDA
  };
  
  if (requisitosRoles[paginaActual]) {
    manejadorAutenticacion.verificarAcceso(requisitosRoles[paginaActual]);
  }
}

function inicializarFuncionalidadPagina() {
  const paginaActual = window.location.pathname.split('/').pop();
  
  switch(paginaActual) {
    case 'index.html':
      inicializarPaginaLogin();
      break;
    case 'registro-usuario.html':
      inicializarPaginaRegistro();
      break;
    case 'agenda-estudiante.html':
      inicializarAgendaEstudiante();
      break;
    case 'asignar-tutor.html':
      inicializarAsignarTutor();
      break;
    case 'crear-tarea.html':
      inicializarCrearTarea();
      break;
    case 'subir-entregas.html':
      inicializarSubirEntregas();
      break;
    case 'registrar-tema.html':
      inicializarRegistrarTema();
      break;
    // ✅ Si necesitas inicializar algo específico en admin-datos.html, añádelo aquí
    // case 'admin-datos.html':
    //   inicializarAdminDatos();
    //   break;
  }
}

function renderizarDatosPagina() {
  const paginaActual = window.location.pathname.split('/').pop();
  
  switch(paginaActual) {
    case 'admin.html':
      RenderizadorDatos.renderizarResumenAdmin();
      break;
    case 'estudiantes.html':
      RenderizadorDatos.renderizarTablaEstudiantes();
      break;
    case 'estudiante.html':
      RenderizadorDatos.renderizarNotificacionesEstudiante();
      RenderizadorDatos.renderizarTareasActivas();
      break;
    case 'tutor.html':
      RenderizadorDatos.renderizarNotificacionesTutor();
      break;
    case 'agenda-estudiante.html':
      RenderizadorDatos.renderizarSolicitudesTutoriaEstudiante();
      break;
    case 'subir-entregas.html':
      RenderizadorDatos.renderizarEntregasEstudiante();
      break;
    case 'entregas-tutor.html':
      RenderizadorDatos.renderizarEntregasTutor();
      break;
    case 'tutorias-tutor.html':
      RenderizadorDatos.renderizarSolicitudesTutor();
      break;
    case 'asignar-tutor.html':
    case 'registrar-tema.html':
      RenderizadorDatos.llenarSelectores();
      break;
    // ✅ Si necesitas renderizar datos específicos en admin-datos.html, añádelo aquí
    // case 'admin-datos.html':
    //   RenderizadorDatos.renderizarEstadisticasAdmin();
    //   break;
  }
}

// Funciones de inicialización para cada página
function inicializarPaginaLogin() {
  const formularioLogin = document.getElementById('formularioLogin');
  if (!formularioLogin) return;
  
  formularioLogin.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const identificador = document.getElementById('login-identificador').value;
    const contraseña = document.getElementById('login-contraseña').value;
    const rol = document.querySelector('input[name="rol"]:checked')?.value;
    
    const validacion = Validador.validarFormularioLogin(identificador, contraseña, rol);
    
    if (!validacion.valido) {
      document.getElementById('login-alerta').textContent = validacion.errores.join(', ');
      return;
    }
    
    const resultado = manejadorAutenticacion.iniciarSesion(identificador, contraseña, rol);
    
    if (resultado.exito) {
      // Forzar actualización de navegación antes de redirigir
      actualizarNavegacion();
      window.location.href = manejadorAutenticacion.obtenerPaginaRedireccion();
    } else {
      document.getElementById('login-alerta').textContent = resultado.mensaje;
    }
  });
}

function inicializarPaginaRegistro() {
  const formularioRegistro = document.getElementById('formulario-registro');
  if (!formularioRegistro) return;
  
  formularioRegistro.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const nombre = document.getElementById('reg-nombre').value;
    const correo = document.getElementById('reg-correo').value;
    const contraseña = document.getElementById('reg-contraseña').value;
    const rol = document.getElementById('reg-rol').value;
    const contraseñaAdmin = document.getElementById('verificacion-admin').value;
    
    // Validación básica
    if (!Validador.validarRequerido(nombre) || 
        !Validador.validarRequerido(correo) || 
        !Validador.validarRequerido(contraseña) || 
        !Validador.validarRequerido(rol) || 
        !Validador.validarRequerido(contraseñaAdmin)) {
      document.getElementById('reg-alerta-pagina').textContent = 'Todos los campos son obligatorios';
      return;
    }
    
    if (!Validador.validarCorreo(correo)) {
      document.getElementById('reg-alerta-pagina').textContent = 'El correo electrónico no es válido';
      return;
    }
    
    if (!Validador.validarLongitudMinima(contraseña, 6)) {
      document.getElementById('reg-alerta-pagina').textContent = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }
    
    // Verificar contraseña de administrador
    if (contraseñaAdmin !== 'admin123') {
      document.getElementById('reg-alerta-pagina').textContent = 'Contraseña de administrador incorrecta';
      return;
    }
    
    // En un sistema real, aquí se enviarían los datos al servidor
    document.getElementById('reg-alerta-pagina').textContent = 'Usuario registrado exitosamente (demo)';
    formularioRegistro.reset();
  });
}

function inicializarAgendaEstudiante() {
  const formulario = document.getElementById('formularioSolicitarTutoria');
  if (!formulario) return;
  
  // Establecer fecha mínima como hoy
  const entradaFecha = document.getElementById('sol-fecha');
  if (entradaFecha) {
    const hoy = new Date().toISOString().split('T')[0];
    entradaFecha.min = hoy;
  }
  
  formulario.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const titulo = document.getElementById('sol-titulo').value;
    const fecha = document.getElementById('sol-fecha').value;
    const hora = document.getElementById('sol-hora').value;
    
    const validacion = Validador.validarFormularioTutoria(titulo, fecha, hora);
    
    if (!validacion.valido) {
      document.getElementById('sol-alerta').textContent = validacion.errores.join(', ');
      return;
    }
    
    // En un sistema real, aquí se enviaría la solicitud al servidor
    document.getElementById('sol-alerta').textContent = 'Solicitud de tutoría enviada exitosamente (demo)';
    formulario.reset();
    
    // Actualizar la lista de solicitudes
    setTimeout(() => {
      RenderizadorDatos.renderizarSolicitudesTutoriaEstudiante();
    }, 500);
  });
}

function inicializarAsignarTutor() {
  const formulario = document.getElementById('formularioAsignar');
  if (!formulario) return;
  
  formulario.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const idEstudiante = document.getElementById('asig-estudiante').value;
    const idTutor = document.getElementById('asig-tutor').value;
    
    if (!Validador.validarRequerido(idEstudiante) || !Validador.validarRequerido(idTutor)) {
      document.getElementById('asig-alerta').textContent = 'Debe seleccionar tanto estudiante como tutor';
      return;
    }
    
    // En un sistema real, aquí se enviaría la asignación al servidor
    document.getElementById('asig-alerta').textContent = 'Tutor asignado exitosamente (demo)';
    formulario.reset();
  });
}

function inicializarCrearTarea() {
  const formulario = document.getElementById('formularioCrearTarea');
  if (!formulario) return;
  
  // Establecer fecha mínima como hoy
  const entradaFechaLimite = document.getElementById('tarea-fechaLimite');
  if (entradaFechaLimite) {
    const hoy = new Date().toISOString().split('T')[0];
    entradaFechaLimite.min = hoy;
  }
  
  formulario.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const titulo = document.getElementById('tarea-titulo').value;
    const descripcion = document.getElementById('tarea-descripcion').value;
    const fase = document.getElementById('tarea-fase').value;
    const fecha = document.getElementById('tarea-fechaLimite').value;
    const hora = document.getElementById('tarea-hora').value;
    
    const validacion = Validador.validarFormularioTarea(titulo, descripcion, fase, fecha, hora);
    
    if (!validacion.valido) {
      document.getElementById('tarea-alerta').textContent = validacion.errores.join(', ');
      return;
    }
    
    // En un sistema real, aquí se enviaría la tarea al servidor
    document.getElementById('tarea-alerta').textContent = 'Tarea creada exitosamente (demo)';
    formulario.reset();
  });
}

function inicializarSubirEntregas() {
  const formulario = document.getElementById('formularioSubir');
  if (!formulario) return;
  
  formulario.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const fase = document.getElementById('entrega-fase').value;
    const descripcion = document.getElementById('entrega-descripcion').value;
    const archivo = document.getElementById('entrega-archivo').files[0];
    
    const validacion = Validador.validarFormularioEntrega(fase, descripcion, archivo);
    
    if (!validacion.valido) {
      document.getElementById('entrega-alerta').textContent = validacion.errores.join(', ');
      return;
    }
    
    // En un sistema real, aquí se subiría el archivo al servidor
    document.getElementById('entrega-alerta').textContent = 'Entrega subida exitosamente (demo)';
    formulario.reset();
    
    // Actualizar la lista de entregas
    setTimeout(() => {
      RenderizadorDatos.renderizarEntregasEstudiante();
    }, 500);
  });
}

function inicializarRegistrarTema() {
  const formulario = document.getElementById('formularioTema');
  if (!formulario) return;
  
  formulario.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const idEstudiante = document.getElementById('tema-estudiante').value;
    const titulo = document.getElementById('tema-titulo').value;
    const descripcion = document.getElementById('tema-descripcion').value;
    
    if (!Validador.validarRequerido(idEstudiante) || 
        !Validador.validarRequerido(titulo) || 
        !Validador.validarRequerido(descripcion)) {
      document.getElementById('tema-alerta').textContent = 'Todos los campos son obligatorios';
      return;
    }
    
    // En un sistema real, aquí se registraría el tema en el servidor
    document.getElementById('tema-alerta').textContent = 'Tema registrado exitosamente (demo)';
    formulario.reset();
  });
}

// ✅ Función para inicializar admin-datos.html si es necesario
function inicializarAdminDatos() {
  // Esta función se puede usar para inicializar elementos específicos
  // de la página admin-datos.html si es necesario
  console.log('Página admin-datos.html cargada');
}

// Función para forzar actualización de navegación después del login
function actualizarNavegacion() {
  if (typeof manejadorNavegacion !== 'undefined') {
    manejadorNavegacion.actualizar();
  }
}

// Solución temporal - forzar renderizado de navegación después de carga
document.addEventListener('DOMContentLoaded', function() {
  setTimeout(() => {
    if (typeof manejadorNavegacion !== 'undefined') {
      manejadorNavegacion.actualizar();
    }
  }, 200);
});