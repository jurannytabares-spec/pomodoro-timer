/*
  Tarea 4 - config.js
  Aquí guardamos la configuración del pomodoro.
  Idea simple: tener valores por defecto, cargar lo guardado, y guardar cambios.
  Usamos localStorage (memoria del navegador) para que al recargar la página se conserve.
*/

(function () {
  "use strict";

  // Clave con la que guardamos el objeto en localStorage.
  var STORAGE_KEY = "pomodoro-config";

  // Valores por defecto (en minutos). Si no hay nada guardado, usamos estos.
  var DEFAULT_CONFIG = {
    work: 25,
    shortBreak: 5,
    longBreak: 15,
    sessionsBeforeLong: 4,
    autoStartNext: false
  };

  // Reglas para validar cada campo: mínimo, máximo y valor por defecto.
  var LIMITS = {
    work: { min: 1, max: 60, fallback: 25 },
    shortBreak: { min: 1, max: 30, fallback: 5 },
    longBreak: { min: 1, max: 60, fallback: 15 },
    sessionsBeforeLong: { min: 1, max: 10, fallback: 4 }
  };

  // Devuelve una copia nueva de los valores por defecto.
  // "Copia" significa que si alguien la modifica, no rompe el original.
  function getDefaultConfig() {
    return {
      work: DEFAULT_CONFIG.work,
      shortBreak: DEFAULT_CONFIG.shortBreak,
      longBreak: DEFAULT_CONFIG.longBreak,
      sessionsBeforeLong: DEFAULT_CONFIG.sessionsBeforeLong,
      autoStartNext: DEFAULT_CONFIG.autoStartNext
    };
  }

  // Convierte un valor a número entero seguro.
  // Si no es un número válido, usa el valor de respaldo (fallback).
  function toWholeNumber(value, fallback) {
    var number = Number(value);
    if (!Number.isFinite(number)) {
      return fallback;
    }
    return Math.round(number);
  }

  // Revisa un campo: lo convierte a número y lo obliga a estar entre min y max.
  // Ejemplo: si ponen 999 en "trabajo", lo deja en 60.
  function clampField(value, rule) {
    var number = toWholeNumber(value, rule.fallback);
    if (number < rule.min) {
      return rule.min;
    }
    if (number > rule.max) {
      return rule.max;
    }
    return number;
  }

  // Convierte un valor a verdadero/falso de forma segura.
  // Acepta booleanos reales o textos "true"/"false" (por si vienen guardados así).
  function toBoolean(value, fallback) {
    if (typeof value === "boolean") {
      return value;
    }
    if (value === "true") {
      return true;
    }
    if (value === "false") {
      return false;
    }
    return fallback;
  }

  // Limpia una configuración completa.
  // Toma lo que venga (aunque falten cosas o vengan mal) y devuelve un objeto válido.
  function sanitizeConfig(config) {
    var safeConfig = config || {};
    return {
      work: clampField(safeConfig.work, LIMITS.work),
      shortBreak: clampField(safeConfig.shortBreak, LIMITS.shortBreak),
      longBreak: clampField(safeConfig.longBreak, LIMITS.longBreak),
      sessionsBeforeLong: clampField(safeConfig.sessionsBeforeLong, LIMITS.sessionsBeforeLong),
      autoStartNext: toBoolean(safeConfig.autoStartNext, DEFAULT_CONFIG.autoStartNext)
    };
  }

  // Carga la configuración desde localStorage.
  // Si no existe, si está rota, o si el navegador bloquea el acceso, devuelve los defaults.
  function loadConfig() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return getDefaultConfig();
      }
      var parsed = JSON.parse(raw);
      return sanitizeConfig(parsed);
    } catch (error) {
      // Si algo falla (JSON inválido o acceso bloqueado), no rompemos la app.
      return getDefaultConfig();
    }
  }

  // Guarda la configuración en localStorage.
  // Antes de guardar la "limpia" para no almacenar valores inválidos.
  // Devuelve la configuración ya limpiada, por si la interfaz quiere usarla.
  function saveConfig(config) {
    var cleanConfig = sanitizeConfig(config);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanConfig));
    } catch (error) {
      // Si localStorage falla (por ejemplo, modo privado), la app sigue funcionando.
    }
    return cleanConfig;
  }

  // Dejamos las funciones disponibles en window para que app.js pueda usarlas.
  window.PomodoroConfig = {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_CONFIG: getDefaultConfig(),
    getDefaultConfig: getDefaultConfig,
    sanitizeConfig: sanitizeConfig,
    loadConfig: loadConfig,
    saveConfig: saveConfig
  };
})();
