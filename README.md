# Pomodoro Timer — Pomodoro Clásico

## Descripción
Un temporizador Pomodoro sencillo para trabajar en bloques de enfoque y descanso. Funciona solo con HTML, CSS y JavaScript: no necesita instalación, servidor ni librerías externas.

## Funcionalidades
- Tres modos: **Enfoque** (25 min), **Descanso corto** (5 min) y **Descanso largo** (15 min).
- Botones de **Iniciar**, **Pausar**, **Reiniciar** y **Saltar**.
- Botones para elegir el modo manualmente.
- Sonido de aviso al terminar, con botón para **silenciar/activar** el sonido.
- Contador de sesiones de Enfoque completadas.
- Configuración de duraciones, de cuántos Enfoques antes del descanso largo y de auto-inicio.
- Opción **Iniciar automáticamente el siguiente modo** (desactivada por defecto).

## Cómo usarla
1. Abre `index.html` en un navegador moderno (Chrome, Firefox, Edge, Safari).
2. Elige un modo con los botones **Enfoque**, **Descanso corto** o **Descanso largo**.
3. Pulsa **Iniciar**. Usa **Pausar**, **Reiniciar** o **Saltar** cuando lo necesites.
4. Para cambiar tiempos, completa el formulario de **Configuración** y pulsa **Guardar configuración**.
5. Si marcas **Iniciar automáticamente el siguiente modo**, al terminar un modo el siguiente arrancará solo. Si no está marcado, quedará en pausa.
6. En Configuración también puedes guardar cuántos Enfoques deben completarse antes del descanso largo.

### Teclado
- `Tab` / `Shift + Tab`: recorre botones y campos.
- `Enter` o `Espacio`: activa botones.
- `Espacio`: marca o desmarca la casilla de auto-inicio.
- El botón activo de modo y el estado del sonido se indican con `aria-pressed`.

## Decisiones principales
- **Sin frameworks:** se cumple la restricción del proyecto y la app se puede abrir directamente como archivo local.
- **Tiempo real:** el temporizador usa `Date.now()` para calcular cuánto falta. Si cambias de pestaña, no se atrasa.
- **Auto-inicio opcional:** viene desactivado para conservar el comportamiento clásico de pausa. Solo actúa cuando un modo termina por tiempo, no cuando pulsas **Saltar** ni cuando eliges otro modo a mano. El mensaje de estado anuncia qué pasó (`aria-live`).
- **Configuración local:** se guarda en `localStorage` con la clave `pomodoro-config`. Los valores se validan antes de guardarse.
- **Sonido del navegador:** el beep se genera con Web Audio API. El navegador solo permite sonido después de una interacción del usuario, por eso el primer clic “desbloquea” el audio.
- **Archivos separados:** cada archivo JS tiene una responsabilidad clara; ver `architecture.md`.

## Limitaciones
- La configuración se guarda solo en el navegador donde se usa; no hay cuentas ni sincronización.
- El contador de sesiones vuelve a 0 al recargar la página.
- El estado de silencio no se guarda: al recargar, el sonido vuelve a estar activado.
- El beep no suena hasta que el usuario haya hecho clic en algún control (regla del navegador).
- No hay notificaciones del sistema, lista de tareas ni estadísticas por día/semana.

## Archivos principales
- `index.html`: estructura de la página.
- `styles.css`: estilo visual y accesible.
- `js/config.js`: cargar/guardar configuración.
- `js/sound.js`: beep y silencio.
- `js/timer.js`: lógica del temporizador.
- `js/app.js`: conexión entre interfaz y lógica.

Más detalle en `requirements.md`, `design.md` y `architecture.md`.
