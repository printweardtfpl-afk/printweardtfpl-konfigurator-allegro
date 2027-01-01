# PRINTWEAR DTF PL — configurador y gestión de proyectos 0.2

Aplicación inicial para que un cliente prepare una personalización, guarde el proyecto en el servidor y reciba un código único para relacionarlo con su compra posterior en Allegro o Temu. **No procesa pagos, no tiene carrito y no realiza compras en marketplaces.**

## Incluye
- Configurador trilingüe: polaco (predeterminado), español e inglés.
- Camiseta, sudadera con capucha y sudadera sin capucha; colores, tallas, zona frontal/trasera, imagen y texto.
- Vista previa geométrica de referencia.
- Exportación PNG transparente a dimensiones nominales de 300 DPI: 28 × 35 cm (3307 × 4134 px) y 30 × 40 cm (3543 × 4724 px).
- Creación de código único `PW-AAAA-XXXXXXXX` y almacenamiento local en el servidor.
- Panel de administración en `/admin`, protegido por una clave de API configurada en `ADMIN_KEY`.
- Estados de proyecto: received, review, approved, production, ready, completed.
- Descarga del archivo de imagen original que adjuntó el cliente.

## Requisitos y ejecución
- Node.js 20 o superior.
- `npm install`
- Definir una clave larga de administrador como variable de entorno `ADMIN_KEY`.
- `npm run server` para iniciar la API y servir la aplicación en `http://localhost:3000`.
- Alternativamente, `npm run dev` inicia la interfaz Vite, pero para guardar proyectos el servidor Express debe estar activo y Vite debe configurarse con proxy (no incluido en esta versión). La forma recomendada de probar el flujo completo es `npm run server`.

Ejemplo de PowerShell:
```powershell
$env:ADMIN_KEY="pon-aqui-una-clave-larga-y-unica"
npm install
npm run server
```

## Almacenamiento
Los proyectos se guardan como archivos JSON en `data/projects/`. Los datos incluyen información de contacto y, cuando se adjunta, la imagen codificada en base64. Haz copias de seguridad de esa carpeta. No la publiques ni la subas a repositorios públicos.

## Límites importantes — no es todavía producción
- La clave de administrador se envía en el encabezado `x-admin-key`; el despliegue público requiere HTTPS, gestión segura de secretos, limitación de intentos, auditoría y controles adicionales.
- Almacenamiento en disco local, sin base de datos ni almacenamiento de objetos; no hay backups automáticos, recuperación, roles ni historial de auditoría completo.
- La imagen de la prenda es un mockup geométrico provisional, no una fotografía ni una simulación exacta de corte/caída.
- La exportación PNG se genera en el navegador; 300 DPI es una dimensión nominal en píxeles. Validar transparencias, perfiles de color, dimensiones, margen útil de film, RIP y pruebas de impresión antes de producción.
- La vista previa muestra una zona general; el sistema no ofrece todavía un editor gráfico de arrastrar, escalar y rotar elementos.
- El selector delantero/trasero/ambos se guarda como metadato; esta versión exporta un PNG por acción, no un paquete automático con archivos separados por cara.
- El cliente debe introducir manualmente el código al comprar, si el flujo de compra del marketplace permite un campo de mensaje/notas. Allegro y Temu no están conectados y no se garantiza que permitan insertar el configurador en su checkout.
- No hay emails automáticos, verificación de correo, consentimiento legal configurable, textos legales ni política de retención. Antes de publicar, implementar RGPD/RODO y revisar obligaciones legales en Polonia/UE.

## Próximas fases recomendadas
1. Editor visual completo con arrastrar, escalar, rotar y vista frontal/trasera independiente.
2. Base de datos PostgreSQL y almacenamiento persistente externo, backups y migraciones.
3. Autenticación de administrador con sesiones seguras, CSRF, rate limiting y registro de actividad.
4. Exportación de un paquete de producción por cara, validación de DPI, dimensiones y transparencias.
5. Emails, consentimiento y documentos legales PL/UE.
6. Pruebas E2E y despliegue HTTPS.
7. Solo después, investigar integraciones y límites concretos de Allegro y Temu.
