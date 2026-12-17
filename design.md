# Diseño — Pomodoro Clásico

## Visión
Una interfaz limpia y centrada, con sensación clásica de Pomodoro: tarjeta clara sobre fondo crema, reloj grande y colores distintos para cada modo. La idea es que la persona entienda de un vistazo en qué modo está y cuánto tiempo falta.

## Paleta

### Colores base
| Uso | Color | Comentario |
| --- | --- | --- |
| Fondo de página | `#F7F2EE` | Crema suave. |
| Tarjeta | `#FFFAF7` | Casi blanca, cálida. |
| Texto principal | `#2F2A2A` | Oscuro, fácil de leer. |
| Texto secundario | `#5A4F4F` | Para etiquetas y estado. |
| Bordes de controles | `#8A7A72` | Contraste suficiente para ver el control. |
| Foco de teclado | `#1F4F5C` | Anillo visible con `:focus-visible`. |

### Colores por modo
| Modo | Color principal | Color oscuro (hover) | Color suave | Comentario |
| --- | --- | --- | --- | --- |
| Enfoque | `#BA4949` | `#9E3E3E` | `#F7E6E6` | Rojo clásico. |
| Descanso corto | `#2F767B` | `#266164` | `#E3F0F1` | Verde pedido `#38858A`, oscurecido para cumplir contraste AA con texto blanco. |
| Descanso largo | `#397097` | `#2F5D7D` | `#E4EDF3` | Azul pedido. |

El JavaScript solo cambia `body[data-mode]`; los colores se aplican con variables CSS. Así el diseño y la lógica quedan separados.

## Componentes
- **Cabecera:** título “Pomodoro Clásico” y texto pequeño “Técnica Pomodoro”.
- **Panel del temporizador:**
  - Etiqueta del modo actual.
  - Selector de modo con tres botones (`aria-pressed`).
  - Reloj grande en formato `MM:SS`.
  - Contador de sesiones completadas.
  - Mensaje de estado (`role="status"` + `aria-live="polite"` + `aria-atomic="true"`).
  - Botones: Iniciar, Pausar, Reiniciar, Saltar.
  - Botón de silencio (`aria-pressed` y texto que cambia entre “Silenciar sonido” y “Activar sonido”).
- **Panel de configuración:**
  - Campos numéricos para Enfoque, descanso corto, descanso largo y sesiones antes del descanso largo.
  - Casilla “Iniciar automáticamente el siguiente modo”.
  - Botón “Guardar configuración”.

## Diseño responsive (mobile-first)
- En móvil: tarjeta de ancho completo, botones en columna y campos de un solo ancho. Los controles miden al menos `44px` de alto para ser cómodos con el dedo.
- Desde `600px`: tarjeta con ancho máximo de `560px`, más padding, reloj más grande y botones en fila.
- El reloj usa números de ancho fijo (`tabular-nums`) para que no “bailen” al cambiar de segundo.

## Estados visuales
- **Modo activo:** botón con fondo del color del modo y texto blanco; se decide con `[aria-pressed="true"]`.
- **Botón de silencio activado:** fondo suave del modo; texto oscuro para mantener contraste.
- **Foco por teclado:** anillo de 3px con `outline-offset`, visible solo con `:focus-visible`.
- **Mensajes:** el texto de estado reserva espacio para que el layout no salte al cambiar de mensaje.

## Accesibilidad
- Botones nativos (`<button>`): funcionan con `Tab`, `Enter` y `Espacio`.
- Cada campo tiene `<label for>` conectado con su `id`.
- La casilla de auto-inicio se puede marcar con `Espacio`.
- `aria-pressed` comunica qué modo está activo y si el sonido está silenciado.
- `aria-live="polite"` anuncia inicio, pausa, fin y cambios de modo, pero **no** anuncia cada segundo: el reloj se actualiza visualmente sin molestas lecturas.
- `:focus-visible` hace visible el foco sin depender del mouse.
- Se respeta `prefers-reduced-motion`: se desactivan animaciones y transiciones.
- Contraste revisado: el mayor ajuste fue oscurecer el verde del descanso corto para que el texto blanco cumpla WCAG 2.1 AA.

## Decisiones simples
- Un solo archivo CSS para facilitar cambios de estilo sin tocar la lógica.
- Variables CSS por modo en lugar de clases repetidas: menos errores y color coherente en borde, reloj y botón activo.
- Sin animaciones decorativas: priorizamos claridad y rendimiento.
