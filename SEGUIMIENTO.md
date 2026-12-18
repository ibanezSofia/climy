# Seguimiento del proyecto Clima

Tablero de tareas del proyecto. Mové cada tarjeta entre columnas a medida que avances.

## Por hacer

### Alta prioridad

- [x] **Preparar la configuración de despliegue**
  - Permitir configurar la URL de API para producción en el frontend.
  - Definir los orígenes permitidos de CORS y la forma de servir frontend y backend.
  - Criterio de cierre: la aplicación funciona en un entorno publicado sin depender de `127.0.0.1`.
- [x] **Controlar respuestas inválidas del proveedor**
  - Manejar respuestas incompletas o JSON inválido de Open-Meteo sin producir errores internos.
  - Criterio de cierre: el backend devuelve un error controlado y el frontend informa que no pudo cargar los datos.

### Calidad de uso

- [x] **Completar estados de carga y error**
  - Revisar carga inicial, búsqueda, cambio de ciudad y fallos de conexión.
  - Criterio de cierre: la pantalla no queda mostrando datos viejos como si fueran de la ciudad nueva.
- [ ] **Mejorar la selección de resultados con teclado**
  - Permitir recorrer y seleccionar las ciudades sin usar el mouse.
  - Criterio de cierre: búsqueda y selección son utilizables con teclado y lector de pantalla.
- [ ] **Definir el acceso directo al pronóstico**
  - Resolver el caso de abrir “Pronóstico” sin una ciudad seleccionada.
  - Criterio de cierre: se muestra una ciudad predeterminada o una indicación clara para elegir una.

### Preparación y documentación

- [ ] **Documentar instalación y publicación**
  - Agregar `.env.example` con las variables disponibles y sus valores de ejemplo.
  - Documentar los pasos para configurar y publicar frontend y backend.
  - Criterio de cierre: otra persona puede configurar el proyecto siguiendo el README.

## En curso

- _Todavía no hay tareas en curso._

## Hecho

- [x] Validar el recorrido completo: búsqueda de ciudad, selección, clima, pronóstico y mensajes de error.
- [x] Configuración de despliegue: API relativa en producción, CORS configurable y frontend servido por Flask.
- [x] Respuestas inválidas del proveedor: validación de JSON y estructuras incompletas, con errores 502 controlados.
- [x] Estados de carga y error: limpieza de datos anteriores y mensajes claros durante búsquedas y pronósticos.
- [x] Base de frontend responsive en HTML, CSS y JavaScript.
- [x] API Flask para búsqueda de ciudades y pronóstico.
- [x] Integración del backend con Open-Meteo.
- [x] Pruebas unitarias iniciales para la API.
- [x] Instrucciones para ejecución local en `README.md`.

## Notas

- El proyecto puede ejecutarse localmente siguiendo el README.
- Las pruebas existentes usan respuestas simuladas para verificar rutas del backend; no cubren por sí solas el recorrido real entre navegador, backend y Open-Meteo.
- Validación del recorrido ejecutada el 17/12/2026: 8 pruebas unitarias aprobadas, búsqueda real de Rosario, carga de clima real y pronóstico de 7 días aprobados desde el navegador; búsquedas y coordenadas inválidas devuelven mensajes controlados.
- Estados de carga y error validados el 18/12/2026: cambio entre Córdoba y Rosario sin datos anteriores visibles y pronóstico de Rosario cargado correctamente.
- Validación del proveedor completada el 17/12/2026: 12 pruebas unitarias aprobadas, incluyendo respuestas con secciones faltantes y coordenadas inválidas.
