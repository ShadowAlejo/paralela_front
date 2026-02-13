# paralela_front

Frontend (HTML/CSS/JS) para consumir un backend (API) y mostrar la aplicación en el navegador. El punto de entrada es `public/index.html` y la lógica principal está en `public/js/main.js`. 

## Requisitos
- Navegador web moderno (Chrome/Firefox/Edge).
- (Recomendado) Un servidor HTTP local para evitar problemas de CORS y rutas estáticas (por ejemplo: Live Server en VS Code, XAMPP/Apache, o `http-server` de Node).

## Estructura del proyecto
- `public/index.html`: Página principal (entrypoint).
- `public/assets/`: Recursos estáticos (imágenes, estilos u otros).
- `public/js/main.js`: Script principal de la app.
- `public/js/config.js`: Configuración global (por ejemplo URL base del backend).
- `public/js/services/`: Llamadas/servicios para consumir la API.
- `public/js/pages/`: Vistas/páginas de la app.
- `public/js/core/`: Utilidades/lógica base compartida.

## Instalación / uso
Este proyecto es estático, no requiere instalación de dependencias (no hay `package.json`).

### Opción A: Ejecutar con un servidor local (recomendado)
1. Clona el repositorio:
   ```bash
   git clone https://github.com/ShadowAlejo/paralela_front.git
   cd paralela_front


## Dónde está “la conexión”
- El archivo de configuración para apuntar al backend está en `public/js/config.js`. 
- El entrypoint del sitio está en `public/index.html`, y la lógica principal en `public/js/main.js`. 
