//validaciones.js
// Funciones de validación para formularios
class Validador {
  //Verifica que el texto tenga forma de correo
  static validarCorreo(correo) {
    const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return expresionCorreo.test(correo);
  }
  //Confirma que el valor no esté vacío ni solo espacios.
  static validarRequerido(valor) {
    return valor && valor.toString().trim().length > 0;
  }
  //Exige un mínimo de caracteres (tras trim()).
  static validarLongitudMinima(valor, longitudMinima) {
    return valor && valor.toString().trim().length >= longitudMinima;
  }
  //Comprueba que la fecha sea hoy o futura.
  static validarFechaFutura(fecha) {
    const fechaSeleccionada = new Date(fecha);
    const hoy = new Date(); //crea un objeto Date
    hoy.setHours(0, 0, 0, 0);
    return fechaSeleccionada >= hoy;
  }
  //Comprueba que fecha y hora combinadas sean futuras.
  static validarHoraFutura(fecha, hora) {
    if (!this.validarFechaFutura(fecha)) return false; //revisa q la fecha no sea pasada
    
    const fechaHoraSeleccionada = new Date(`${fecha}T${hora}`); //junta fecha y hora en una sola
    const ahora = new Date(); //crea un objeto Date
    return fechaHoraSeleccionada > ahora;
  }
  //Valida existencia, extensión y peso del archivo.
  static validarArchivo(archivo, tiposPermitidos, tamañoMaximoMB) {
    if (!archivo) return { valido: false, mensaje: "No se ha seleccionado ningún archivo" };
    
    // Validar tipo de archivo
    const extensionArchivo = archivo.name.split('.').pop().toLowerCase();
    const extensionesPermitidas = tiposPermitidos.map(tipo => tipo.replace('.', ''));
    
    if (!extensionesPermitidas.includes(extensionArchivo)) {
      return { 
        valido: false, 
        mensaje: `Tipo de archivo no permitido. Formatos aceptados: ${tiposPermitidos.join(', ')}` 
      };
    }
    
    // Validar tamaño
    const tamañoMaximoBytes = tamañoMaximoMB * 1024 * 1024;
    if (archivo.size > tamañoMaximoBytes) {
      return { 
        valido: false, 
        mensaje: `El archivo es demasiado grande. Tamaño máximo: ${tamañoMaximoMB}MB` 
      };
    }
    
    return { valido: true };
  }
  
  // Revisa que usuario/correo, contraseña y rol no estén vacíos.
  static validarFormularioLogin(identificador, contraseña, rol) {
    const errores = [];
    
    if (!this.validarRequerido(identificador)) {
      errores.push("El usuario o correo es requerido");
    }
    
    if (!this.validarRequerido(contraseña)) {
      errores.push("La contraseña es requerida");
    }
    
    if (!this.validarRequerido(rol)) {
      errores.push("Debe seleccionar un rol");
    }
    
    return {
      valido: errores.length === 0,
      errores
    };
  }
  //Valida campos obligatorios y que la fecha/hora sean futuras.
  static validarFormularioTutoria(titulo, fecha, hora) {
    const errores = [];
    
    if (!this.validarRequerido(titulo)) {
      errores.push("El asunto es requerido");
    }
    
    if (!this.validarRequerido(fecha)) {
      errores.push("La fecha es requerida");
    } else if (!this.validarFechaFutura(fecha)) {
      errores.push("La fecha debe ser hoy o en el futuro");
    }
    
    if (!this.validarRequerido(hora)) {
      errores.push("La hora es requerida");
    } else if (!this.validarHoraFutura(fecha, hora)) {
      errores.push("La fecha y hora deben ser futuras");
    }
    
    return {
      valido: errores.length === 0,
      errores
    };
  }
  //Valida obligatorios y que el vencimiento no sea pasado.
  static validarFormularioTarea(titulo, descripcion, fase, fecha, hora) {
    const errores = [];
    
    if (!this.validarRequerido(titulo)) {
      errores.push("El título es requerido");
    }
    
    if (!this.validarRequerido(descripcion)) {
      errores.push("La descripción es requerida");
    }
    
    if (!this.validarRequerido(fase)) {
      errores.push("La fase es requerida");
    }
    
    if (!this.validarRequerido(fecha)) {
      errores.push("La fecha límite es requerida");
    } else if (!this.validarFechaFutura(fecha)) {
      errores.push("La fecha límite debe ser hoy o en el futuro");
    }
    
    if (!this.validarRequerido(hora)) {
      errores.push("La hora límite es requerida");
    }
    
    return {
      valido: errores.length === 0,
      errores
    };
  }
  //Valida obligatorios y el archivo (tipo y tamaño).
  
  static validarFormularioEntrega(fase, descripcion, archivo) {
    const errores = [];
    
    if (!this.validarRequerido(fase)) {
      errores.push("La fase es requerida");
    }
    
    if (!this.validarRequerido(descripcion)) {
      errores.push("La descripción es requerida");
    }
    
    const validacionArchivo = this.validarArchivo(archivo, ['.pdf', '.doc', '.docx', '.zip', '.rar'], 10);
    if (!validacionArchivo.valido) {
      errores.push(validacionArchivo.mensaje);
    }
    
    return {
      valido: errores.length === 0,
      errores
    };
  }
}