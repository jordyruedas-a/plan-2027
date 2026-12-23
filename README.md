# Plan 2027

App web (PWA) del plan 2027: lo de hoy, semana, ruta, rachas y avisos suaves.
Se regenera `plan.json` con `python exportar_web.py` (carpeta padre). Progreso en un gist secreto; avisos con GitHub Actions + Web Push.

<!-- instalador -->

<!-- demo -->
## Así se ve

<p align="center"><img src="docs/media/demo.gif" alt="Recorrido por las cinco pestañas" width="300"></p>

La app se usa en el celular (también se puede instalar como PWA). Cinco pestañas:

| Hoy | Semana | Ruta | Progreso | Más |
|---|---|---|---|---|
| <img src="docs/media/01-hoy.png" width="180" alt="Hoy"> | <img src="docs/media/02-semana.png" width="180" alt="Semana"> | <img src="docs/media/03-ruta.png" width="180" alt="Ruta"> | <img src="docs/media/04-progreso.png" width="180" alt="Progreso"> | <img src="docs/media/05-mas.png" width="180" alt="Más"> |

- **Hoy:** las tareas del día; marca cada una al terminarla.
- **Semana:** las tareas de los siete días y el avance de la semana.
- **Ruta:** el camino de todo el año, semana por semana.
- **Progreso:** racha, gemas y avance total.
- **Más:** ajustes y avisos.
<!-- /demo -->

## Instalación en una PC nueva (sin Claude ni nada previo)

1. Descarga el repositorio (`Code` → `Download ZIP`, descomprime) o clónalo con `git clone`.
2. Haz doble clic en **`Instalar.bat`**.
3. Espera a que termine: prepara el entorno (Python/Node y librerías si hacen falta) y deja el proyecto listo para usarse.

Si algo falla, el instalador copia solo un **diagnóstico** al portapapeles (versión, sistema y registro de la instalación, sin datos personales). Pégalo en el chat para que te ayuden. El registro completo queda en `instalacion.log`.

Requisitos: Windows 10/11 con internet. Todo lo demás lo instala el propio `Instalar.bat` (usa `winget`).

<!-- readme-completo -->

## Requisitos

- Windows 10 u 11 con conexión a internet (para la primera instalación).
- Python 3.10+ (el instalador lo pone si falta) y las librerías del proyecto en un entorno virtual `.venv`.

## Uso

Ejecuta `Iniciar.bat` (abre http://localhost:8765/). También se instala como app desde el navegador (PWA).

## Cómo funciona (diagrama)

```mermaid
flowchart LR
  A[plan.json] --> B[app.js]
  B --> C[Pantalla semanal]
  B --> D[(localStorage)]
  B --> E[avisos]
  F[sw.js] --> G[Funciona sin internet]
```

## Estructura del repositorio

```text
├── .github/
│   └── workflows/
├── avisos/
│   └── notificar.mjs
├── .gitignore
├── app.css
├── app.js
├── badge.png
├── icon-192.png
├── icon-512.png
├── icon-maskable.png
├── index.html
├── Iniciar.bat
├── Instalar.bat
├── LICENSE
├── manifest.webmanifest
├── plan.json
├── README.md
└── sw.js
```

## Pruebas

Verificación manual de racha, XP y avisos; service worker revisado en DevTools.

## Solución de problemas

- Si `Instalar.bat` falla, pega en el chat el diagnóstico que quedó en el portapapeles (o abre `instalacion.log`).
- Vuelve a ejecutar `Instalar.bat`: es seguro repetirlo, no duplica nada.
- Si no se actualiza, borra los datos del sitio (DevTools > Application > Clear storage).

## Diagnóstico

El instalador guarda un registro en `instalacion.log` (versión de Windows, pasos y errores) y, si algo falla, lo copia al portapapeles listo para pegar. No incluye contraseñas ni datos personales.

## Licencia

MIT, ver [`LICENSE`](LICENSE).
