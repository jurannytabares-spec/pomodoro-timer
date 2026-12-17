# Pomodoro Timer - Requisitos

## 1. Visión
Construir una aplicación web simple de Pomodoro Clásico para ayudar a una persona a organizar su tiempo en bloques de enfoque y descanso. La app debe ser clara, fácil de usar y funcionar sin instalar nada (solo con HTML, CSS y JavaScript).

## 2. Requisitos funcionales

### Must (imprescindibles)
- **RF-01 - Temporizador por modos:** La app debe mostrar un temporizador con tres modos: Enfoque, Descanso corto y Descanso largo. Cada modo tiene una duración configurable (valores por defecto: 25, 5 y 15 minutos).
- **RF-02 - Controles básicos:** La app debe tener botones para Iniciar, Pausar, Reiniciar y Saltar el temporizador.
- **RF-03 - Cambio manual de modo:** La persona debe poder elegir manualmente el modo (Enfoque, Descanso corto o Descanso largo) con botones visibles.
- **RF-04 - Aviso al finalizar:** Cuando el tiempo llega a cero, la app debe avisar con un sonido (beep) y pasar al siguiente modo. Debe existir un botón para silenciar/activar el sonido.

### Should (deseables)
- **RF-05 - Contador de sesiones:** La app debe mostrar cuántas sesiones de Enfoque se completaron. Solo se suma cuando un Enfoque termina por tiempo (no al saltar).

## 3. Requisitos no funcionales (RNF)
- **RNF-01 - Sin dependencias:** No usar frameworks ni librerías externas. Solo HTML, CSS y JavaScript.
- **RNF-02 - Accesibilidad por teclado:** Todos los botones y controles deben poder usarse con teclado (Tab, Enter/Espacio). El foco visible debe notarse.
- **RNF-03 - Mensajes accesibles:** Los cambios importantes (inicio, pausa, fin, cambio de modo) deben anunciarse en un área con `aria-live="polite"`, sin anunciar cada segundo.
- **RNF-04 - Precisión del tiempo:** El cálculo del tiempo debe basarse en la hora real (`Date.now()`), para que no se atrase al cambiar de pestaña.
- **RNF-05 - Persistencia local:** La configuración debe guardarse en `localStorage` para mantenerse al recargar la página.
- **RNF-06 - Diseño responsive:** La interfaz debe verse bien en móvil y escritorio (mobile-first).
- **RNF-07 - Claridad visual:** Estilo Pomodoro Clásico con buen contraste y color por modo (Enfoque rojo, descanso corto verde, descanso largo azul).

## 4. Fuera de alcance
- No habrá cuentas de usuario ni inicio de sesión.
- No habrá sincronización entre dispositivos ni backend.
- No habrá historial avanzado/estadísticas por día o semana (solo contador simple de sesiones).
- No habrá notificaciones del sistema del navegador.
- No habrá tareas/lista de pendientes integrada.
- No se usarán archivos de audio externos (el beep se genera con Web Audio API).
