//autenticacion.js
// Manejo de autenticación y sesiones
//Gestiona quién está conectado, guarda la sesión durante la pestaña abierta y protege páginas según el rol (estudiante, tutor, administrador).
class ManejadorAutenticacion {
  constructor() {
    //usuarioActual empieza vacío (nadie ha iniciado sesión).
    this.usuarioActual = null;
    //Llama a inicializar() para ver si ya había un usuario guardado de antes
    this.inicializar();
  }
  
  inicializar() {
    // Verificar si hay una sesión activa
    const sesionUsuario = sessionStorage.getItem('usuarioActual');
    if (sesionUsuario) {
      this.usuarioActual = JSON.parse(sesionUsuario);
        //Revisa en el navegador si hay un usuario guardado (como cuando recargas la página).
        //Si lo encuentra, lo carga y considera que el usuario sigue logueado.
        //Usa sessionStorage, que guarda datos solo mientras la pestaña está abierta.
    }
  }

  
  iniciarSesion(identificador, contraseña, rol) {
    //Obtiene la lista de usuarios guardados en datos.js.
    //lo guarda en sessionStorage para recordarlo,
    const datos = obtenerDatos();
    const usuario = datos.usuarios.find(u => 
      (u.correo === identificador || u.nombre === identificador) && 
      u.contraseña === contraseña && 
      u.rol === rol
    );
    
    if (usuario) {    //Si lo encuentra: 
                      //lo guarda como “usuario actual”,
      this.usuarioActual = usuario;
      sessionStorage.setItem('usuarioActual', JSON.stringify(usuario));
      return { exito: true, usuario };
    } else { //si no lo encuentra da error
      return { exito: false, mensaje: "Credenciales incorrectas" };
    }
  }
  
  cerrarSesion() {
    this.usuarioActual = null; //Borra el usuario actual.
    sessionStorage.removeItem('usuarioActual'); //Borra el usuario guardado en sessionStorage.
    window.location.href = 'index.html'; //Devuelve a la página de inicio.
  }
  
  estaLogueado() {
    return this.usuarioActual !== null;
  }
  
  obtenerUsuario() {
    //devuelve el usuario guardado
    return this.usuarioActual;
  }
  
  obtenerRolUsuario() {
    //devuelve el rol del usuario activo
    return this.usuarioActual ? this.usuarioActual.rol : null;
  }
  
  // Verificar si el usuario actual tiene permisos para una página
  verificarAcceso(rolRequerido) {
    if (!this.estaLogueado()) {
      window.location.href = 'index.html';
      return false;
    }
    
    const paginaActual = window.location.pathname.split('/').pop();
    
    // Páginas que pueden ser accedidas por múltiples roles
    const paginasMultiRol = {
      'crear-tarea.html': ['tutor', 'administrador']
    };
    
    if (paginasMultiRol[paginaActual]) {
      if (!paginasMultiRol[paginaActual].includes(this.obtenerRolUsuario())) {
        alert('No tienes permisos para acceder a esta página');
        window.location.href = this.obtenerPaginaRedireccion();
        return false;
      }
    } else if (this.obtenerRolUsuario() !== rolRequerido) {
      alert('No tienes permisos para acceder a esta página');
      window.location.href = this.obtenerPaginaRedireccion();
      return false;
    }
    
    return true;
  }
  
  // Obtener página de redirección según el rol
  obtenerPaginaRedireccion() {
    const rol = this.obtenerRolUsuario();
    switch(rol) {
      case 'estudiante': return 'estudiante.html';
      case 'tutor': return 'tutor.html';
      case 'administrador': return 'admin.html';
      default: return 'index.html';
    }
  }
}

// Instancia global del administrador de autenticación
const manejadorAutenticacion = new ManejadorAutenticacion();