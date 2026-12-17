# Arquitectura — Pomodoro Timer

## Visión general
La aplicación es una página estática. El HTML muestra la interfaz, el CSS la decora y cuatro archivos JS separados hacen una parte cada uno:

1. `config.js` guarda y carga ajustes.
2. `sound.js` crea el beep.
3. `timer.js` calcula el tiempo y decide los modos.
4. `app.js` conecta la interfaz con los otros tres.

Los scripts se cargan al final de `index.html` en este orden: `config.js`, `sound.js`, `timer.js`, `app.js`. Cada uno usa una función envolvente para no llenar el global de variables, y expone un objeto en `window` cuando otros archivos lo necesitan.

## Flujo de uso
1. `app.js` lee la configuración con `PomodoroConfig.loadConfig()`.
2. Llena el formulario, pinta el reloj y configura el modo inicial (Enfoque).
3. La persona pulsa botones; `app.js` escucha esos clics y llama a `PomodoroTimer` o `PomodoroSound`.
4. El timer avisa con callbacks: `onTick`, `onModeChange`, `onFinish` y `onSessionComplete`.
5. `app.js` actualiza el reloj, el contador, el color por modo y el mensaje de estado.
6. Al guardar ajustes, `app.js` usa `PomodoroConfig.saveConfig()` y `timer.updateConfig()`.

## `js/config.js`
**Qué hace:** administra la configuración en `localStorage`.

- Clave usada: `pomodoro-config`.
- Valores por defecto: Enfoque 25, descanso corto 5, descanso largo 15, sesiones antes del largo 4 y auto-inicio desactivado.
- Rangos permitidos: Enfoque 1–60, corto 1–30, largo 1–60, sesiones 1–10.
- Funciones:
  - `getDefaultConfig()`: copia de los valores iniciales.
  - `toWholeNumber()`: convierte a número entero o usa un respaldo.
  - `clampField()`: obliga un número a estar entre mínimo y máximo.
  - `toBoolean()`: interpreta `true/false` o textos `"true"/"false"`.
  - `sanitizeConfig()`: limpia un objeto completo.
  - `loadConfig()`: lee de `localStorage`; si falla, usa defaults.
  - `saveConfig()`: limpia, guarda y devuelve la configuración limpia.

**Decisión:** validar aquí evita que un valor raro rompa el temporizador.

## `js/sound.js`
**Qué hace:** genera el sonido de aviso sin archivos externos.

- Usa Web Audio API: un oscilador `sine` a 880 Hz durante 0.4 segundos.
- El volumen sube y baja poco a poco (`gain`) para evitar un clic brusco.
- Funciones:
  - `getAudioContext()`: crea el contexto de audio una sola vez.
  - `unlock()`: se llama tras un clic del usuario; reanuda el audio si el navegador lo tenía bloqueado.
  - `playBeep()`: suena el beep solo si no está silenciado y el audio está listo.
  - `setMuted()`, `toggleMute()`, `isMuted()`: controlan el estado de silencio.

**Decisión:** el silencio se guarda solo en memoria, no en `localStorage`; al recargar, el sonido vuelve a estar activo.

## `js/timer.js`
**Qué hace:** es el motor del temporizador. No toca el HTML.

- Función principal: `PomodoroTimer.createTimer(options)`.
- Estado interno: modo actual, si está corriendo, tiempo restante, hora de fin y sesiones completadas.
- Cálculo del tiempo: guarda `endTime = Date.now() + remainingMs` al iniciar y calcula `endTime - Date.now()` en cada revisión. Por eso no se atrasa al cambiar de pestaña.

### Funciones/acciones que expone
- `start()`: inicia y calcula la hora real de fin.
- `pause()`: guarda cuánto faltaba y detiene el reloj.
- `reset()`: vuelve al tiempo completo del modo actual.
- `skip()`: pasa al siguiente modo sin contar sesión.
- `switchMode(mode)`: cambia a Enfoque, descanso corto o largo.
- `updateConfig(config)`: aplica nuevos ajustes; si está en pausa, ajusta el tiempo actual.
- `getState()`: devuelve una copia del estado.

### Callbacks
- `onTick(state)`: tiempo actualizado (varias veces por segundo). Solo pinta reloj y contador.
- `onModeChange(state)`: cambió el modo; actualiza etiqueta, color y botones.
- `onSessionComplete(state)`: se completó un Enfoque; actualiza el contador.
- `onFinish(state)`: el modo llegó a 0. Aquí se decide el siguiente modo.

### Auto-inicio
`handleFinish()` mira `config.autoStartNext`:

- Si está **desactivado**: el siguiente modo queda en pausa.
- Si está **activado**: después de cambiar de modo llama a `start()` y el siguiente arranca solo.
- El evento `onFinish` recibe `nextMode` y `autoStartNext` para que `app.js` anuncie el cambio por `aria-live`.

## `js/app.js`
**Qué hace:** conecta la pantalla con la lógica.

- Busca elementos del HTML una sola vez.
- Funciones de ayuda:
  - `formatTime(ms)`: pasa milisegundos a `MM:SS`.
  - `renderTime()` y `renderSessions()`: actualizan reloj y contador.
  - `announce(message)`: escribe en el párrafo `aria-live`.
  - `updateModeUI(mode)`: cambia etiqueta, `body[data-mode]` y `aria-pressed` de los botones de modo.
  - `fillSettingsForm()` y `readSettingsForm()`: sincronizan formulario y configuración.
  - `updateMuteButton()`: ajusta texto y `aria-pressed` del botón de sonido.
- Eventos conectados:
  - Iniciar, Pausar, Reiniciar, Saltar.
  - Botones de modo.
  - Silenciar/activar sonido.
  - Enviar formulario de configuración.
- Cada clic llama a `PomodoroSound.unlock()` para cumplir la regla del navegador sobre audio.

**Decisión:** `app.js` no calcula el tiempo ni guarda datos por su cuenta; solo traduce entre usuario y módulos.

## Decisiones de arquitectura
- **Sin módulos ES / bundler:** los scripts clásicos se pueden abrir con `file://` sin problemas de CORS.
- **Objetos en `window`:** `PomodoroConfig`, `PomodoroSound` y `PomodoroTimer` son el puente entre archivos.
- **Callbacks en vez de DOM dentro del timer:** el motor es independiente y la interfaz puede cambiar sin tocar la lógica.
- **Un solo `setInterval`:** revisa cada 250 ms, pero el tiempo real se calcula con `Date.now()`.

## Limitaciones
- No hay pruebas automáticas.
- La configuración es local al navegador.
- El contador de sesiones y el estado del temporizador no se restauran al recargar.
- El beep depende de que el navegador permita Web Audio tras una interacción.
