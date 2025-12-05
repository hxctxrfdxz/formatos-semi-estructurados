// js/navegacion.js
// Manejo de la barra de navegación
class ManejadorNavegacion {
  constructor() {
    this.inicializar();
  }
  
  inicializar() {
    // Esperar a que la autenticación esté lista antes de renderizar
    setTimeout(() => {
      this.renderizarBarraNavegacion();
      this.configurarEventos();
    }, 100);
  }
  
  renderizarBarraNavegacion() {
    const contenedorBarraNavegacion = document.getElementById('contenedor-barra-navegacion-superior');
    if (!contenedorBarraNavegacion) return;
    
    const paginaActual = window.location.pathname.split('/').pop();
    
    // No mostrar barra de navegación en la página de login
    if (paginaActual === 'index.html') {
      contenedorBarraNavegacion.innerHTML = '';
      return;
    }
    
    const usuario = manejadorAutenticacion.obtenerUsuario();
    
    if (!usuario) {
      // Barra de navegación para usuarios no autenticados
      contenedorBarraNavegacion.innerHTML = `
        <nav class="barra-navegacion">
          <div class="marca-barra-navegacion">
            <img src="images/favicon_ULEAM_2.png" alt="ULEAM" class="logo-barra-navegacion">
          </div>
          <ul class="menu-barra-navegacion">
            <li><a href="index.html">Inicio</a></li>
            <li><a href="registro-usuario.html">Registro</a></li>
          </ul>
        </nav>
      `;
      return;
    }
    
    // Barra de navegación según el rol del usuario
    let itemsNavegacion = '';
    
    switch(usuario.rol) {
      case 'estudiante':
        itemsNavegacion = `
          <li><a href="estudiante.html">Panel</a></li>
          <li><a href="subir-entregas.html">Subir Entregas</a></li>
          <li><a href="agenda-estudiante.html">Solicitar Tutoría</a></li>
        `;
        break;
        
      case 'tutor':
        itemsNavegacion = `
          <li><a href="tutor.html">Panel</a></li>
          <li><a href="entregas-tutor.html">Revisar Entregas</a></li>
          <li><a href="tutorias-tutor.html">Tutorías</a></li>
          <li><a href="crear-tarea.html">Crear Tarea</a></li>
        `;
        break;
        
      case 'administrador':
        // ✅ AÑADIR ENLACE A LA NUEVA PÁGINA admin-datos.html
        itemsNavegacion = `
          <li><a href="admin.html">Panel</a></li>
          <li><a href="estudiantes.html">Estudiantes</a></li>
          <li><a href="registrar-tema.html">Registrar Tema</a></li>
          <li><a href="asignar-tutor.html">Asignar Tutor</a></li>
          <li><a href="crear-tarea.html">Crear Tarea</a></li>
          <li><a href="admin-datos.html">Formatos de Datos</a></li>
        `;
        break;
    }
    
    contenedorBarraNavegacion.innerHTML = `
      <nav class="barra-navegacion">
        <div class="marca-barra-navegacion">
          <img src="images/favicon_ULEAM_2.png" alt="ULEAM" class="logo-barra-navegacion">
        </div>
        <ul class="menu-barra-navegacion">
          ${itemsNavegacion}
        </ul>
        <div class="final-barra-navegacion">
          <a href="#" id="boton-salir" class="boton-salir">Cerrar Sesión</a>
        </div>
      </nav>
    `;
    
    // Marcar enlace activo
    this.marcarEnlaceActivo();
  }
  
  marcarEnlaceActivo() {
    const paginaActual = window.location.pathname.split('/').pop();
    const enlaces = document.querySelectorAll('.menu-barra-navegacion a');
    
    enlaces.forEach(enlace => {
      const href = enlace.getAttribute('href');
      if (href === paginaActual) {
        enlace.classList.add('activo');
      } else {
        enlace.classList.remove('activo');
      }
    });
  }
  
  configurarEventos() {
    // Delegación de eventos para el botón de salir
    document.addEventListener('click', (e) => {
      if (e.target.id === 'boton-salir' || e.target.closest('#boton-salir')) {
        e.preventDefault();
        manejadorAutenticacion.cerrarSesion();
      }
    });
  }
  
  // Método para forzar la actualización de la navegación
  actualizar() {
    this.renderizarBarraNavegacion();
  }
}

// Inicializar navegación
const manejadorNavegacion = new ManejadorNavegacion();