/*
  Tarea 5 - timer.js
  Aquí está el "motor" del temporizador.
  No toca el HTML directamente: solo calcula tiempo y avisa con funciones (callbacks).

  Punto clave: NO contamos "1 segundo menos" cada vez.
  En su lugar guardamos la hora real en que debe terminar (endTime).
  Así, si cambias de pestaña y el navegador pausa el intervalo,
  al volver calculamos el tiempo real que falta con Date.now().
*/

(function () {
  "use strict";

  var TICK_MS = 250; // cada cuánto revisamos el reloj (no es el tiempo que descontamos)

  // Crea un temporizador nuevo.
  // options trae: config (duraciones) y callbacks (funciones para avisar a la interfaz).
  function createTimer(options) {
    var settings = options || {};
    var config = settings.config || { work: 25, shortBreak: 5, longBreak: 15, sessionsBeforeLong: 4, autoStartNext: false };
    var onTick = typeof settings.onTick === "function" ? settings.onTick : function () {};
    var onModeChange = typeof settings.onModeChange === "function" ? settings.onModeChange : function () {};
    var onFinish = typeof settings.onFinish === "function" ? settings.onFinish : function () {};
    var onSessionComplete = typeof settings.onSessionComplete === "function" ? settings.onSessionComplete : function () {};

    // Estado interno del temporizador (la "memoria" del timer).
    var mode = "work";               // modo actual: work | shortBreak | longBreak
    var isRunning = false;           // si está corriendo o no
    var intervalId = null;           // id del setInterval, para poder detenerlo
    var endTime = 0;                 // hora real (ms) en la que debe terminar
    var remainingMs = getModeDurationMs(mode); // milisegundos que faltan
    var completedWorkSessions = 0;   // cuántos pomodoros de trabajo se completaron

    // Devuelve cuántos milisegundos dura un modo según la config.
    function getModeDurationMs(modeName) {
      var minutes = Number(config[modeName]);
      if (!Number.isFinite(minutes) || minutes <= 0) {
        minutes = 1;
      }
      return Math.round(minutes * 60 * 1000);
    }

    // Calcula cuántos ms faltan comparando la hora de fin con la hora actual.
    // Es la parte que evita el atraso al cambiar de pestaña.
    function getRemainingMs() {
      if (!isRunning) {
        return remainingMs;
      }
      return Math.max(0, endTime - Date.now());
    }

    // Avisa a la interfaz cuánto tiempo queda.
    function emitTick() {
      onTick({
        mode: mode,
        remainingMs: getRemainingMs(),
        isRunning: isRunning,
        completedWorkSessions: completedWorkSessions
      });
    }

    // Avisa a la interfaz que el modo cambió.
    function emitModeChange() {
      onModeChange({
        mode: mode,
        remainingMs: remainingMs,
        isRunning: isRunning,
        completedWorkSessions: completedWorkSessions
      });
    }

    // Detiene el intervalo (el "reloj" que revisa cada cierto tiempo).
    function stopInterval() {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }

    // Pone el timer en un modo y fija su tiempo inicial.
    // Si resetSessions es true, también pone el contador de sesiones en 0.
    function setMode(newMode, resetSessions) {
      mode = newMode;
      isRunning = false;
      stopInterval();
      remainingMs = getModeDurationMs(mode);
      endTime = 0;
      if (resetSessions) {
        completedWorkSessions = 0;
      }
      emitModeChange();
      emitTick();
    }

    // Decide cuál es el siguiente modo.
    // Regla: después de trabajo, toca descanso corto o largo según el conteo.
    function getNextMode() {
      if (mode === "work") {
        var limit = Number(config.sessionsBeforeLong) || 4;
        if (completedWorkSessions > 0 && completedWorkSessions % limit === 0) {
          return "longBreak";
        }
        return "shortBreak";
      }
      return "work";
    }

    // Se ejecuta cuando el tiempo llega a 0.
    // Cuenta la sesión si era trabajo, avisa, y pasa al siguiente modo.
    // Si la opción autoStartNext está activa, arranca el siguiente modo automáticamente.
    function handleFinish() {
      var finishedMode = mode;
      var nextMode = getNextMode();
      var shouldAutoStart = Boolean(config.autoStartNext);
      isRunning = false;
      stopInterval();
      remainingMs = 0;
      endTime = 0;

      if (finishedMode === "work") {
        completedWorkSessions += 1;
        onSessionComplete({
          mode: finishedMode,
          completedWorkSessions: completedWorkSessions
        });
      }

      onFinish({
        mode: finishedMode,
        nextMode: nextMode,
        autoStartNext: shouldAutoStart,
        completedWorkSessions: completedWorkSessions
      });

      // Pasar al siguiente modo. Si autoStartNext está activo, empieza solo.
      setMode(nextMode, false);
      if (shouldAutoStart) {
        start();
      }
    }

    // Revisa el tiempo restante. Si ya llegó a 0, termina; si no, actualiza la pantalla.
    function tick() {
      remainingMs = getRemainingMs();
      if (remainingMs <= 0) {
        remainingMs = 0;
        emitTick();
        handleFinish();
        return;
      }
      emitTick();
    }

    // Inicia el temporizador.
    // Calcula endTime = "ahora + lo que falta". Así el cálculo se basa en la hora real.
    function start() {
      if (isRunning) {
        return; // si ya está corriendo, no hacemos nada
      }
      isRunning = true;
      endTime = Date.now() + remainingMs;
      stopInterval();
      tick(); // actualiza de inmediato para que se sienta responsivo
      intervalId = setInterval(tick, TICK_MS);
    }

    // Pausa el temporizador.
    // Guarda cuánto faltaba en ese momento y detiene el intervalo.
    function pause() {
      if (!isRunning) {
        return;
      }
      remainingMs = getRemainingMs();
      isRunning = false;
      endTime = 0;
      stopInterval();
      emitTick();
    }

    // Reinicia el modo actual a su duración completa (no cambia el conteo de sesiones).
    function reset() {
      isRunning = false;
      stopInterval();
      remainingMs = getModeDurationMs(mode);
      endTime = 0;
      emitTick();
    }

    // Salta al siguiente modo.
    // No cuenta como sesión completada (eso solo pasa cuando el trabajo termina solo).
    function skip() {
      isRunning = false;
      stopInterval();
      endTime = 0;
      setMode(getNextMode(), false);
    }

    // Cambia manualmente a un modo elegido (botones Enfoque/Descanso corto/Descanso largo).
    function switchMode(newMode) {
      if (newMode !== "work" && newMode !== "shortBreak" && newMode !== "longBreak") {
        return;
      }
      setMode(newMode, false);
    }

    // Actualiza la configuración (por ejemplo, cuando el usuario guarda nuevos minutos).
    // Si el timer está en pausa, ajusta el tiempo del modo actual a la nueva duración.
    function updateConfig(newConfig) {
      config = {
        work: newConfig.work,
        shortBreak: newConfig.shortBreak,
        longBreak: newConfig.longBreak,
        sessionsBeforeLong: newConfig.sessionsBeforeLong,
        autoStartNext: Boolean(newConfig.autoStartNext)
      };
      if (!isRunning) {
        remainingMs = getModeDurationMs(mode);
        endTime = 0;
        emitTick();
      }
      // Si está corriendo, respetamos el tiempo en curso; la nueva duración aplica al próximo inicio/reset.
    }

    // Devuelve una copia del estado actual (útil para que la interfaz lo consulte).
    function getState() {
      return {
        mode: mode,
        isRunning: isRunning,
        remainingMs: getRemainingMs(),
        completedWorkSessions: completedWorkSessions
      };
    }

    // Dejamos públicas las acciones que la interfaz necesita.
    return {
      start: start,
      pause: pause,
      reset: reset,
      skip: skip,
      switchMode: switchMode,
      updateConfig: updateConfig,
      getState: getState
    };
  }

  window.PomodoroTimer = {
    createTimer: createTimer
  };
})();
