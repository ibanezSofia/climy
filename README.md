# Clima

Aplicación web para consultar condiciones meteorológicas de distintas ciudades, comparar temperaturas y explorar el pronóstico por hora y para los próximos siete días.

## Funcionalidades

- Búsqueda de ciudades con selección entre resultados de geocodificación.
- Clima actual: temperatura, sensación térmica, humedad, viento y máximas/mínimas.
- Gráfico de temperatura para las próximas 24 horas.
- Vista MPA de pronóstico con gráfico semanal y probabilidad de lluvia por día.
- Interfaz en español, accesible y diseñada con enfoque **Mobile First**.
- Datos de geocodificación y pronóstico proporcionados por [Open-Meteo](https://open-meteo.com/); no se requiere una API key.

## Arquitectura

El proyecto separa la web estática de la API. El frontend usa HTML5, CSS3 y JavaScript Vanilla con módulos ES; el backend expone una API HTTP en Flask y se ocupa de consultar Open-Meteo.
Las conexiones HTTPS del backend mantienen la verificación TLS y usan el almacén de certificados del sistema mediante `truststore`.

```text
front/
├── index.html                    # Dashboard y búsqueda de ciudades
├── pages/pronostico.html         # Pronóstico semanal
└── assets/
    ├── css/
    │   ├── base/                 # Reset y estilos base
    │   ├── tokens/               # Colores, tipografía y medidas
    │   ├── layout/               # Estructura responsive
    │   ├── components/           # Tarjetas, métricas y gráficos
    │   └── pages/                # Estilos específicos por página
    ├── js/
    │   ├── config/               # URL de la API
    │   ├── core/                 # Cliente HTTP
    │   ├── services/             # Consultas meteorológicas
    │   ├── utils/                # Formato y gráficos SVG
    │   └── pages/                # Comportamiento de cada página
    ├── icons/
    ├── images/
    └── fonts/
back/
├── run.py                        # Inicio del servidor Flask
├── requirements.txt
├── app/
│   ├── __init__.py               # Fábrica de la aplicación y CORS
│   ├── config/settings.py        # Orígenes y timeout del proveedor
│   ├── routes/weather.py         # Endpoints JSON
│   └── services/open_meteo.py    # Integración con Open-Meteo
└── tests/test_api.py
```

### API local

- `GET /api/health` — estado del backend.
- `GET /api/cities?name=Rosario` — búsqueda de ubicaciones.
- `GET /api/weather?latitude=-34.6&longitude=-58.4` — condiciones actuales, 24 horas y 7 días.

El backend valida las consultas y limita CORS a los orígenes permitidos. Por defecto, el frontend local se espera en `http://127.0.0.1:5500` o `http://localhost:5500`.

## Ejecutar en desarrollo

Se necesita Python 3.10 o posterior. Abrí dos terminales desde la raíz del proyecto.

**Terminal 1 — backend:**

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r back\requirements.txt
python back\run.py
```

La API queda disponible en `http://127.0.0.1:5000`. Para comprobar que está activa, abrí `http://127.0.0.1:5000/api/health`.

**Terminal 2 — frontend:**

```powershell
py -m http.server 5500 --directory front
```

Abrí `http://127.0.0.1:5500`. Se recomienda servir los archivos por HTTP (en lugar de abrirlos con `file://`) para que funcionen los módulos JavaScript.

## Configuración y pruebas

- `FRONTEND_ORIGINS`: lista de orígenes separados por comas; por defecto permite localhost en el puerto `5500`.
- `UPSTREAM_TIMEOUT_SECONDS`: timeout de las solicitudes a Open-Meteo (12 segundos por defecto).
- `PORT`: puerto del servidor Flask (5000 por defecto).
- `HOST`: interfaz de red del servidor Flask (`127.0.0.1` por defecto).
- `window.CLIMY_API_BASE`: puede definirse antes de cargar los módulos para apuntar el frontend a otra URL de API; en localhost usa `http://127.0.0.1:5000/api` y en producción usa `/api`.

## Despliegue

El backend puede publicar también el frontend y servir ambos desde el mismo origen. Para eso, iniciá Flask desde la raíz con una interfaz accesible por el entorno de despliegue:

```powershell
$env:HOST="0.0.0.0"
$env:PORT="5000"
$env:FRONTEND_ORIGINS="https://tu-front.example"
python back\run.py
```

La aplicación queda disponible en `/` y la API en `/api`. En el navegador publicado, el frontend usa `/api` automáticamente y no depende de `127.0.0.1`.

Como alternativa, podés publicar `front/` en cualquier hosting estático. Antes de cargar `assets/js/pages/dashboard.js` definí la URL pública del backend:

```html
<script>
  window.CLIMY_API_BASE = "https://tu-api.example/api";
</script>
```

En ese modo, configurá `FRONTEND_ORIGINS` con el origen exacto del sitio frontend, sin barras finales:

```powershell
$env:FRONTEND_ORIGINS="https://tu-front.example"
python back\run.py
```

Ejecutá las pruebas del backend desde la raíz:

```powershell
python -m unittest discover -s back\tests
```

La interfaz no incorpora Tailwind ni bibliotecas de UI: el CSS modular propio mantiene el stack solicitado y permite ajustar el diseño Mobile First directamente.
