# Seguimiento del proyecto Clima

Tablero de tareas del proyecto. Mov? cada tarjeta entre columnas a medida que avances.

## Por hacer

### Preparaci?n y documentaci?n

- [ ] **Documentar instalaci?n y publicaci?n**
  - Agregar `.env.example` con las variables disponibles y sus valores de ejemplo.
  - Documentar los pasos para configurar y publicar frontend y backend.
  - Criterio de cierre: otra persona puede configurar el proyecto siguiendo el README.

## En curso

- _Todav?a no hay tareas en curso._

## Hecho

- [x] Validar el recorrido completo: b?squeda de ciudad, selecci?n, clima, pron?stico y mensajes de error.
- [x] Configuraci?n de despliegue: API relativa en producci?n, CORS configurable y frontend servido por Flask.
- [x] Respuestas inv?lidas del proveedor: validaci?n de JSON y estructuras incompletas, con errores 502 controlados.
- [x] Estados de carga y error: limpieza de datos anteriores y mensajes claros durante b?squedas y pron?sticos.
- [x] Selecci?n con teclado: navegaci?n por flechas, Enter y Escape con opciones anunciables.
- [x] Acceso directo al pron?stico: Buenos Aires como ciudad predeterminada cuando no hay selecci?n.
- [x] Buscador de ciudades: se muestran hasta 100 resultados coincidentes (m?ximo de la API) con lista desplazable.
- [x] B?squeda tolerante al formato: consultas como "monte grande buenos aires" se reintentan como "ciudad, provincia/pa?s".
- [x] Base de frontend responsive en HTML, CSS y JavaScript.
- [x] API Flask para b?squeda de ciudades y pron?stico.
- [x] Integraci?n del backend con Open-Meteo.
- [x] Pruebas unitarias iniciales para la API.
- [x] Instrucciones para ejecuci?n local en `README.md`.

## Notas

- Las pruebas existentes usan respuestas simuladas para verificar rutas del backend; no cubren por si solas el recorrido real entre navegador, backend y Open-Meteo.
