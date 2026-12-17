/*
  Tarea 7 - app.js
  Este archivo conecta la pantalla (HTML) con la lógica (timer, sonido, config).
  Es el "pegamento": escucha clics, actualiza textos y llama a las funciones.

  No calcula el tiempo por su cuenta (eso lo hace timer.js).
  No guarda datos por su cuenta (eso lo hace config.js).
*/

(function () {
  "use strict";

  // --- 1) Referencias a elementos del HTML (los buscamos una sola vez) ---
  var modeLabel = document.getElementById("mode-label");
  var timerDisplay = document.getElementById("timer-display");
  var sessionsCount = document.getElementById("sessions-count");
  var statusMessage = document.getElementById("status-message");

  var startBtn = document.getElementById("start-btn");
  var pauseBtn = document.getElementById("pause-btn");
  var resetBtn = document.getElementById("reset-btn");
  var skipBtn = document.getElementById("skip-btn");
  var muteBtn = document.getElementById("mute-btn");

  var modeButtons = Array.prototype.slice.call(document.querySelectorAll(".mode-btn[data-mode]"));

  var settingsForm = document.getElementById("settings-form");
  var workInput = document.getElementById("work-minutes");
  var shortBreakInput = document.getElementById("short-break-minutes");
  var longBreakInput = document.getElementById("long-break-minutes");
  var sessionsBeforeLongInput = document.getElementById("sessions-before-long");
  var autoStartNextInput = document.getElementById("auto-start-next");

  // Nombres bonitos para mostrar en pantalla.
  var MODE_NAMES = {
    work: "Enfoque",
    shortBreak: "Descanso corto",
    longBreak: "Descanso largo"
  };

  // --- 2) Estado de la interfaz ---
  // Cargamos la configuración guardada (o los valores por defecto).
  var config = window.PomodoroConfig.loadConfig();

  // --- 3) Funciones de ayuda (pequeñas y claras) ---

  // Convierte milisegundos a texto "MM:SS" para mostrar en el reloj.
  // Ejemplo: 65000 ms -> "01:05"
  function formatTime(ms) {
    var totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    var minutes = Math.floor(totalSeconds / 60);
    var seconds = totalSeconds % 60;
    var mm = String(minutes).padStart(2, "0");
    var ss = String(seconds).padStart(2, "0");
    return mm + ":" + ss;
  }

  // Actualiza el número grande del reloj.
  function renderTime(remainingMs) {
    timerDisplay.textContent = formatTime(remainingMs);
  }

  // Actualiza el contador de sesiones completadas en pantalla.
  function renderSessions(count) {
    sessionsCount.textContent = String(count);
  }

  // Muestra un mensaje en el párrafo de estado.
  // aria-live="polite" (en el HTML) hace que el lector de pantalla lo anuncie.
  // Solo llamamos esta función en eventos importantes, no cada segundo.
  function announce(message) {
    statusMessage.textContent = message;
  }

  // Actualiza la interfaz según el modo: etiqueta, color (data-mode) y botón activo.
  function updateModeUI(mode) {
    var safeMode = MODE_NAMES[mode] ? mode : "work";
    modeLabel.textContent = MODE_NAMES[safeMode];
    document.body.setAttribute("data-mode", safeMode);

    // Marcamos solo el botón del modo activo (aria-pressed="true").
    modeButtons.forEach(function (button) {
      var isActive = button.getAttribute("data-mode") === safeMode;
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  // Pone en los inputs los valores de la configuración actual.
  function fillSettingsForm(currentConfig) {
    workInput.value = currentConfig.work;
    shortBreakInput.value = currentConfig.shortBreak;
    longBreakInput.value = currentConfig.longBreak;
    sessionsBeforeLongInput.value = currentConfig.sessionsBeforeLong;
    autoStartNextInput.checked = Boolean(currentConfig.autoStartNext);
  }

  // Lee los valores de los inputs y los devuelve como objeto.
  function readSettingsForm() {
    return {
      work: workInput.value,
      shortBreak: shortBreakInput.value,
      longBreak: longBreakInput.value,
      sessionsBeforeLong: sessionsBeforeLongInput.value,
      autoStartNext: autoStartNextInput.checked
    };
  }

  // Actualiza el botón de silencio para que refleje el estado real.
  function updateMuteButton(isMuted) {
    muteBtn.setAttribute("aria-pressed", isMuted ? "true" : "false");
    muteBtn.textContent = isMuted ? "Activar sonido" : "Silenciar sonido";
  }

  // --- 4) Crear el temporizador y conectarlo con la interfaz ---
  // Pasamos funciones (callbacks) para que el timer nos avise qué pasó.
  var timer = window.PomodoroTimer.createTimer({
    config: config,

    // Se ejecuta cuando cambia el tiempo (varias veces por segundo mientras corre).
    // Solo actualiza el reloj, NO anuncia (para no hablar cada segundo).
    onTick: function (state) {
      renderTime(state.remainingMs);
      renderSessions(state.completedWorkSessions);
    },

    // Se ejecuta cuando cambia el modo (al terminar, al saltar o al elegir modo).
    onModeChange: function (state) {
      updateModeUI(state.mode);
      renderTime(state.remainingMs);
      renderSessions(state.completedWorkSessions);
    },

    // Se ejecuta cuando el tiempo llega a 0.
    onFinish: function (state) {
      // Suena el beep (sound.js decide si está silenciado o no).
      window.PomodoroSound.playBeep();

      var finishedMessage = state.mode === "work"
        ? "Enfoque terminado. Tiempo de descanso."
        : "Descanso terminado. Listo para enfocarte.";
      var nextModeName = MODE_NAMES[state.nextMode] || "siguiente modo";
      var nextActionMessage = state.autoStartNext
        ? " Iniciando " + nextModeName + "."
        : " Siguiente: " + nextModeName + ".";

      // aria-live anuncia este cambio importante (fin + qué sigue).
      announce(finishedMessage + nextActionMessage);
    },

    // Se ejecuta cuando se completa una sesión de trabajo.
    onSessionComplete: function (state) {
      renderSessions(state.completedWorkSessions);
    }
  });

  // --- 5) Conectar botones de control ---
  // Nota: llamamos a Sound.unlock() en clics del usuario para "desbloquear" el audio.

  startBtn.addEventListener("click", function () {
    window.PomodoroSound.unlock();
    timer.start();
    announce("Temporizador iniciado.");
  });

  pauseBtn.addEventListener("click", function () {
    window.PomodoroSound.unlock();
    timer.pause();
    announce("Temporizador en pausa.");
  });

  resetBtn.addEventListener("click", function () {
    window.PomodoroSound.unlock();
    timer.reset();
    announce("Temporizador reiniciado.");
  });

  skipBtn.addEventListener("click", function () {
    window.PomodoroSound.unlock();
    timer.skip();
    var state = timer.getState();
    announce("Saltado a " + MODE_NAMES[state.mode] + ".");
  });

  // --- 6) Conectar botones de modo (Enfoque / Descanso corto / Descanso largo) ---
  modeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      window.PomodoroSound.unlock();
      var selectedMode = button.getAttribute("data-mode");
      timer.switchMode(selectedMode);
      announce("Modo cambiado a " + MODE_NAMES[selectedMode] + ".");
    });
  });

  // --- 7) Conectar botón de silencio ---
  muteBtn.addEventListener("click", function () {
    window.PomodoroSound.unlock();
    var isMuted = window.PomodoroSound.toggleMute();
    updateMuteButton(isMuted);
    announce(isMuted ? "Sonido silenciado." : "Sonido activado.");
  });

  // --- 8) Conectar formulario de configuración ---
  // Al guardar: leemos inputs, limpiamos/guardamos en config.js y actualizamos el timer.
  settingsForm.addEventListener("submit", function (event) {
    event.preventDefault(); // evita que la página se recargue
    window.PomodoroSound.unlock();

    var newConfig = window.PomodoroConfig.saveConfig(readSettingsForm());
    config = newConfig;
    fillSettingsForm(config); // muestra los valores ya corregidos (por si pusieron algo fuera de rango)
    timer.updateConfig(config);
    announce("Configuración guardada.");
  });

  // --- 9) Estado inicial de la pantalla ---
  fillSettingsForm(config);
  updateModeUI("work");
  renderTime(config.work * 60 * 1000);
  renderSessions(0);
  updateMuteButton(window.PomodoroSound.isMuted());
  announce("Listo para comenzar.");
})();
