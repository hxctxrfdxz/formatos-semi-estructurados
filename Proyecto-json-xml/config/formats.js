// config/formats.js

class FormatManager {
  constructor() {
    this.formats = {
      JSON: 'json',
      XML: 'xml'
    };
  }

  // ==================== JSON Operations ====================
  
  toJSON(data, pretty = true) {
    try {
      if (pretty) {
        return JSON.stringify(data, null, 2);
      }
      return JSON.stringify(data);
    } catch (error) {
      console.error('Error al convertir a JSON:', error);
      return '{}';
    }
  }

  fromJSON(jsonString) {
    try {
      return JSON.parse(jsonString);
    } catch (error) {
      console.error('Error al parsear JSON:', error);
      return {};
    }
  }

  exportJSON(data, filename = 'export.json') {
    const jsonString = this.toJSON(data);
    this.downloadFile(jsonString, filename, 'application/json');
  }

  // ==================== XML Operations ====================
  
  toXML(obj, rootName = 'data') {
    const toXML = (obj, nodeName) => {
      let xml = '';
      
      if (obj === null || obj === undefined) {
        return `<${nodeName}></${nodeName}>`;
      }
      
      if (Array.isArray(obj)) {
        obj.forEach(item => {
          xml += toXML(item, nodeName);
        });
        return xml;
      }
      
      if (typeof obj === 'object') {
        xml = `<${nodeName}>`;
        for (const key in obj) {
          if (obj.hasOwnProperty(key)) {
            xml += toXML(obj[key], key);
          }
        }
        xml += `</${nodeName}>`;
      } else {
        xml = `<${nodeName}>${this.escapeXML(String(obj))}</${nodeName}>`;
      }
      
      return xml;
    };

    return `<?xml version="1.0" encoding="UTF-8"?>\n${toXML(obj, rootName)}`;
  }

  escapeXML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  fromXML(xmlString) {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
      
      const parseError = xmlDoc.getElementsByTagName('parsererror');
      if (parseError.length > 0) {
        throw new Error('Error en el parsing XML');
      }
      
      return this.xmlToObject(xmlDoc.documentElement);
    } catch (error) {
      console.error('Error al parsear XML:', error);
      return {};
    }
  }

  xmlToObject(node) {
    const obj = {};
    
    if (node.attributes && node.attributes.length > 0) {
      obj['@attributes'] = {};
      for (let i = 0; i < node.attributes.length; i++) {
        const attr = node.attributes[i];
        obj['@attributes'][attr.nodeName] = attr.nodeValue;
      }
    }
    
    if (node.childNodes.length > 0) {
      for (let i = 0; i < node.childNodes.length; i++) {
        const child = node.childNodes[i];
        
        if (child.nodeType === 1) {
          const nodeName = child.nodeName;
          
          if (typeof obj[nodeName] === 'undefined') {
            obj[nodeName] = this.xmlToObject(child);
          } else {
            if (!Array.isArray(obj[nodeName])) {
              obj[nodeName] = [obj[nodeName]];
            }
            obj[nodeName].push(this.xmlToObject(child));
          }
        } else if (child.nodeType === 3 && child.nodeValue.trim() !== '') {
          obj['#text'] = child.nodeValue.trim();
        }
      }
    }
    
    return obj;
  }

  exportXML(data, filename = 'export.xml', rootName = 'data') {
    const xmlString = this.toXML(data, rootName);
    this.downloadFile(xmlString, filename, 'application/xml');
  }

  // ==================== Common Operations ====================
  
  downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  validateData(data, schemaType) {
    const schemas = {
      usuario: ['id', 'nombre', 'correo', 'rol'],
      tarea: ['id', 'titulo', 'descripcion', 'fechaLimite'],
      estudiante: ['id', 'nombre', 'correo', 'tema', 'tutor'],
      tutor: ['id', 'nombre', 'correo'],
      entrega: ['id', 'estudiante', 'fase', 'descripcion', 'fecha', 'archivo']
    };

    const schema = schemas[schemaType] || [];
    const missingFields = [];
    const invalidFields = [];

    schema.forEach(field => {
      if (!data.hasOwnProperty(field)) {
        missingFields.push(field);
      } else if (data[field] === null || data[field] === undefined || data[field] === '') {
        invalidFields.push(field);
      }
    });

    return {
      valid: missingFields.length === 0 && invalidFields.length === 0,
      missingFields,
      invalidFields,
      message: missingFields.length > 0 
        ? `Campos faltantes: ${missingFields.join(', ')}`
        : invalidFields.length > 0
        ? `Campos inválidos: ${invalidFields.join(', ')}`
        : 'Datos válidos'
    };
  }
}

const formatManager = new FormatManager();