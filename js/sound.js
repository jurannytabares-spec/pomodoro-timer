/*
  Tarea 6 - sound.js
  Este archivo se encarga del "beep" (sonido de aviso).
  Usa Web Audio API (viene en el navegador), así no necesitamos archivos mp3.

  Regla importante: los navegadores bloquean sonido si no hubo interacción del usuario.
  Por eso llamamos a unlock() cuando la persona hace clic en un botón.
*/

(function () {
  "use strict";

  var audioContext = null; // el "motor de audio" del navegador (se crea una sola vez)
  var muted = false;       // si está en silencio o no

  // Crea el contexto de audio solo cuando se necesita.
  // Lo hacemos "perezoso" (lazy) para no crear audio antes de que el usuario interactúe.
  function getAudioContext() {
    var AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return null; // navegador muy viejo: no habrá sonido, pero la app sigue funcionando
    }
    if (!audioContext) {
      audioContext = new AudioContextClass();
    }
    return audioContext;
  }

  // "Desbloquea" el audio después de un clic del usuario.
  // Si el contexto está suspendido, lo reanudamos. Esto permite que luego suene el beep.
  function unlock() {
    var context = getAudioContext();
    if (!context) {
      return;
    }
    if (context.state === "suspended") {
      // resume() devuelve una promesa; no necesitamos hacer nada extra al terminar.
      context.resume().catch(function () {
        // Si falla, simplemente no sonará; no rompemos la app.
      });
    }
  }

  // Activa o desactiva el silencio.
  // Guardamos el valor y lo devolvemos para que la interfaz actualice el botón.
  function setMuted(value) {
    muted = Boolean(value);
    return muted;
  }

  // Cambia el estado de silencio: si estaba silenciado, lo activa; y al revés.
  function toggleMute() {
    muted = !muted;
    return muted;
  }

  // Indica si ahora mismo está silenciado.
  function isMuted() {
    return muted;
  }

  // Reproduce un beep corto.
  // Si está silenciado o el audio no está disponible, no hace nada.
  function playBeep() {
    if (muted) {
      return;
    }

    var context = getAudioContext();
    if (!context) {
      return;
    }

    // Si por alguna razón sigue suspendido, intentamos reanudar y salimos.
    // (El siguiente beep funcionará si el usuario ya hizo clic.)
    if (context.state === "suspended") {
      unlock();
      return;
    }

    var now = context.currentTime; // reloj interno del audio (muy preciso)

    // Oscilador = genera la onda de sonido (el "tono").
    var oscillator = context.createOscillator();
    // Gain = controla el volumen.
    var gainNode = context.createGain();

    oscillator.type = "sine";      // tono suave
    oscillator.frequency.value = 880; // frecuencia en Hz (un beep agudo y claro)

    // Volumen: empieza bajito, sube un poco y baja a 0 (evita un "clic" brusco).
    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(0.2, now + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

    // Conectamos: oscilador -> volumen -> salida (parlantes).
    oscillator.connect(gainNode);
    gainNode.connect(context.destination);

    // Tocamos el beep por 0.4 segundos y lo apagamos.
    oscillator.start(now);
    oscillator.stop(now + 0.4);
  }

  // Exponemos las funciones para que app.js las use.
  window.PomodoroSound = {
    unlock: unlock,
    playBeep: playBeep,
    setMuted: setMuted,
    toggleMute: toggleMute,
    isMuted: isMuted
  };
})();
