// config/data-schemas.js - VERSIÓN SIMPLIFICADA

const DataSchemas = {
  usuario: {
    requiredFields: ['id', 'nombre', 'correo', 'contraseña', 'rol'],
    rolValues: ['estudiante', 'tutor', 'administrador']
  },

  estudiante: {
    requiredFields: ['id', 'nombre', 'correo', 'tema', 'tutor']
  },

  tutor: {
    requiredFields: ['id', 'nombre', 'correo']
  },

  tarea: {
    requiredFields: ['id', 'titulo', 'descripcion', 'fase', 'fechaLimite', 'hora'],
    faseValues: ['Propuesta', 'Desarrollo', 'Borrador', 'Final']
  },

  entrega: {
    requiredFields: ['id', 'estudiante', 'fase', 'descripcion', 'fecha', 'archivo', 'estado'],
    estadoValues: ['revision', 'aprobada', 'correccion']
  },

  tutoria: {
    requiredFields: ['id', 'estudiante', 'titulo', 'fecha', 'hora', 'estado'],
    estadoValues: ['pendiente', 'confirmada', 'rechazada', 'completada']
  }
};

function validateAgainstSchema(data, schemaType) {
  const schema = DataSchemas[schemaType];
  if (!schema) {
    return { valid: false, errors: [`Esquema ${schemaType} no encontrado`] };
  }

  const errors = [];

  // Validar campos requeridos
  if (schema.requiredFields) {
    schema.requiredFields.forEach(field => {
      if (!data.hasOwnProperty(field) || 
          data[field] === null || 
          data[field] === undefined || 
          data[field] === '') {
        errors.push(`Campo requerido faltante: ${field}`);
      }
    });
  }

  // Validar valores específicos
  if (schema.rolValues && data.rol && !schema.rolValues.includes(data.rol)) {
    errors.push(`Rol inválido: ${data.rol}. Valores permitidos: ${schema.rolValues.join(', ')}`);
  }

  if (schema.faseValues && data.fase && !schema.faseValues.includes(data.fase)) {
    errors.push(`Fase inválida: ${data.fase}. Valores permitidos: ${schema.faseValues.join(', ')}`);
  }

  if (schema.estadoValues && data.estado && !schema.estadoValues.includes(data.estado)) {
    errors.push(`Estado inválido: ${data.estado}. Valores permitidos: ${schema.estadoValues.join(', ')}`);
  }

  return {
    valid: errors.length === 0,
    errors,
    schema: schemaType
  };
}

function generateSampleData(schemaType) {
  const schema = DataSchemas[schemaType];
  if (!schema) return null;

  const sampleData = {};

  if (schema.requiredFields) {
    schema.requiredFields.forEach(field => {
      switch(field) {
        case 'id':
          sampleData[field] = Math.floor(Math.random() * 1000) + 1;
          break;
        case 'nombre':
          sampleData[field] = 'Nombre de Ejemplo';
          break;
        case 'correo':
          sampleData[field] = 'ejemplo@uleam.edu.ec';
          break;
        case 'rol':
          sampleData[field] = schema.rolValues ? schema.rolValues[0] : 'estudiante';
          break;
        case 'fase':
          sampleData[field] = schema.faseValues ? schema.faseValues[0] : 'Propuesta';
          break;
        case 'estado':
          sampleData[field] = schema.estadoValues ? schema.estadoValues[0] : 'pendiente';
          break;
        case 'fechaLimite':
        case 'fecha':
          sampleData[field] = new Date().toISOString().split('T')[0];
          break;
        case 'hora':
          sampleData[field] = '10:00';
          break;
        default:
          sampleData[field] = 'Valor de ejemplo';
      }
    });
  }

  return sampleData;
}