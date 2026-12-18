# Climy

Aplicaci?n web para consultar condiciones meteorol?gicas de distintas ciudades, comparar temperaturas y explorar el pron?stico por hora y para los pr?ximos siete d?as.

## Funcionalidades

- B?squeda de ciudades con selecci?n entre resultados de geocodificaci?n (hasta 100 coincidencias, con desplazamiento).
- B?squeda tolerante al formato: acepta consultas como `Monte Grande Buenos Aires` adem?s de `Monte Grande, Buenos Aires`.
- Clima actual: temperatura, sensaci?n t?rmica, humedad, viento y m?ximas/m?nimas.
- Gr?fico de temperatura para las pr?ximas 24 horas.
- Pron?stico semanal con gr?fico y probabilidad de lluvia por d?a (ciudad predeterminada si no hay selecci?n).
- Interfaz en espa?ol, accesible (navegaci?n por teclado en resultados) y dise?ada con enfoque **Mobile First**.
- Datos de geocodificaci?n y pron?stico proporcionados por [Open-Meteo](https://open-meteo.com/); no se requiere una API key.

## Arquitectura

El proyecto separa la web est?tica de la API. El frontend usa HTML5, CSS3 y JavaScript Vanilla con m?dulos ES; el backend expone una API HTTP en Flask y consulta Open-Meteo. En producci?n el mismo servidor Flask puede servir el frontend.
Las conexiones HTTPS del backend mantienen la verificaci?n TLS y usan el almac?n de certificados del sistema mediante `truststore`.

```text
front/
??? index.html                    # Dashboard y b?squeda de ciudades
??? pages/pronostico.html         # Pron?stico semanal
??? assets/
    ??? css/                      # Estilos base, tokens, layout, componentes y p?ginas
    ??? js/
    ?   ??? config/               # URL de la API
    ?   ??? core/                 # Cliente HTTP
    ?   ??? services/             # Consultas meteorol?gicas
    ?   ??? utils/                # Formato y gr?ficos SVG
    ?   ??? pages/                # Comportamiento de cada p?gina
    ??? icons/ images/ fonts/
back/
??? run.py                        # Inicio del servidor Flask
??? requirements.txt
??? app/
?   ??? __init__.py               # F?brica de la app, CORS y servido del frontend
?   ??? config/settings.py        # Or?genes y timeout del proveedor
?   ??? routes/weather.py         # Endpoints JSON
?   ??? services/open_meteo.py    # Integraci?n con Open-Meteo
??? tests/test_api.py
```

### API

- `GET /api/health` ? estado del backend.
- `GET /api/cities?name=Rosario` ? b?squeda de ubicaciones (m?n. 2 caracteres).
- `GET /api/weather?latitude=-34.6&longitude=-58.4` ? condiciones actuales, 24 horas y 7 d?as.

El backend valida las consultas y limita CORS a los or?genes permitidos.

## Ejecuci?n local

Requiere Python 3.10 o posterior. Dos terminales desde la ra?z del proyecto.

**Terminal 1 ? backend:**

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r back\requirements.txt
python back\run.py
```

La API queda en `http://127.0.0.1:5000` (comprobaci?n: `http://127.0.0.1:5000/api/health`). El backend tambi?n sirve el frontend en esa misma URL.

**Terminal 2 ? frontend:**

```powershell
py -m http.server 5500 --directory front
```

Abr? `http://127.0.0.1:5500`. Servir por HTTP (no `file://`) es necesario para los m?dulos JavaScript.

## Configuraci?n

Variables de entorno (backend):

- `FRONTEND_ORIGINS`: or?genes permitidos por CORS, separados por comas. Por defecto `http://127.0.0.1:5500,http://localhost:5500`.
- `UPSTREAM_TIMEOUT_SECONDS`: timeout de solicitudes a Open-Meteo (12 s por defecto).
- `HOST` / `PORT`: direcci?n y puerto del servidor Flask (`127.0.0.1:5000` por defecto).

Frontend:

- `window.CLIMY_API_BASE`: definir antes de cargar los m?dulos para apuntar a otra URL de API. Por defecto usa `http://127.0.0.1:5000/api` en local y la ruta relativa `/api` cuando el frontend se sirve desde el mismo origen.

## Publicaci?n

1. Configur? `FRONTEND_ORIGINS` con el/los or?genes donde se servir? el frontend (ej. `https://tu-dominio.com`).
2. Inici? el backend con `HOST=0.0.0.0` y el `PORT` que provea la plataforma (`python back/run.py` o un servidor WSGI).
3. Serv? el frontend como archivos est?ticos (la carpeta `front/`) apuntando `window.CLIMY_API_BASE` a la API p?blica; o servilo detr?s del mismo origen para usar `/api` sin configurar CORS adicional.

## Pruebas

```powershell
python -m unittest discover -s back\tests
```

Las pruebas son unitarias y usan respuestas simuladas del proveedor; no cubren el recorrido real navegador?backend?Open-Meteo.
