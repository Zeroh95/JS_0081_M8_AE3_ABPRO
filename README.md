# API de Gestión de Archivos

Esta API permite la carga y gestión de archivos con validación avanzada y transformación de imágenes.

## Instalación

1. Clonar el repositorio
2. Instalar dependencias:
```bash
npm install express express-fileupload sharp
```
3. Iniciar el servidor:
```bash
npm start
```

El servidor se ejecutará en `http://localhost:3000`

## Endpoints de la API

### Subir Archivo
**POST** `/upload`

#### Características
- Límite de tamaño: 5MB
- Formatos permitidos: .jpg, .png, .gif, .pdf, .txt
- Transformación automática de imágenes a 800x600 píxeles

#### Ejemplo de uso con cURL
```bash
curl -X POST -F "file=@/ruta/al/archivo.jpg" http://localhost:3000/upload
```

#### Respuesta exitosa (201 Created)
```json
{
    "success": true,
    "message": "File uploaded successfully",
    "file": {
        "filename": "imagen_1699383345678.jpg",
        "originalName": "imagen.jpg",
        "mimetype": "image/jpeg",
        "size": 1048576,
        "sizeInMB": "1.00MB",
        "uploadDate": "2023-11-07T12:00:00.000Z"
    }
}
```

### Eliminar Archivo
**DELETE** `/delete/:filename`

#### Ejemplo de uso con cURL
```bash
curl -X DELETE http://localhost:3000/delete/nombre_archivo_imagen.jpg
```

#### Respuesta exitosa (200 OK)
```json
{
    "success": true,
    "message": "File deleted successfully"
}
```

## Códigos de Error

| Código | Descripción | Causa |
|--------|-------------|-------|
| 400 | Bad Request | No se incluyó archivo en la petición |
| 413 | Payload Too Large | Archivo mayor a 5MB |
| 415 | Unsupported Media Type | Formato de archivo no permitido |
| 404 | Not Found | Archivo no encontrado (al eliminar) |
| 500 | Internal Server Error | Error del servidor |

## Ejemplos de Errores Comunes

### Archivo muy grande (413)
```json
{
    "success": false,
    "error": "Payload Too Large",
    "details": "File size exceeds 5MB limit"
}
```

### Formato no soportado (415)
```json
{
    "success": false,
    "error": "Unsupported Media Type",
    "details": "Invalid file type. Allowed types: .jpg, .png, .gif, .pdf, .txt"
}
```

## Pruebas con Postman

1. **Subir archivo**
   - Método: POST
   - URL: `http://localhost:3000/upload`
   - Body: form-data
   - Key: `file`
   - Value: [Seleccionar archivo]

2. **Eliminar archivo**
   - Método: DELETE
   - URL: `http://localhost:3000/delete/nombre_archivo.jpg`

## Características Especiales

- Generación automática de nombres únicos para archivos
- Transformación automática de imágenes
- Validación de tipos de archivo
- Control de tamaño máximo
- Respuestas detalladas con información del archivo

## Consideraciones de Seguridad

- Implementar HTTPS en producción
- Añadir autenticación según necesidades
- Validar tipos MIME
- Mantener backups
- Monitorear espacio en disco

## Autor

- Hector Ignacio Ureta Villarroel
