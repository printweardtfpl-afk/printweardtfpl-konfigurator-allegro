# PRINTWEAR DTF PL — configurador

## Deploy en Render (servicio Node)
- Root Directory: vacío (raíz del repositorio).
- Build Command: `npm install`
- Start Command: `npm start`
- Runtime: Node.
- Añadir variable de entorno `ADMIN_KEY` con una clave larga y privada.

La página principal se sirve desde `index.html` en la raíz. No muevas `src.js`, `style.css`, `admin.html` ni `admin.js` a otra carpeta.

## URLs
- Configurador: `/`
- Panel privado: `/admin`
- Estado del servidor: `/api/health`

## Importante sobre almacenamiento
Esta versión guarda proyectos en `data/projects` en el disco local. El disco de un servicio Render gratuito es efímero: los datos pueden desaparecer al reiniciar o desplegar de nuevo. Esta versión sirve para validar el configurador, no para recibir pedidos reales hasta conectar almacenamiento persistente externo (por ejemplo Supabase Storage + Postgres) y probarlo.
