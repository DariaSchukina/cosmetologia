(function () {
  const DAYS = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
  const DATA_URL = "./data/site-data.json";
  const cache = {
    template: null,
    promise: null,
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function toIsoDate(date) {
    const value = new Date(date);
    value.setHours(12, 0, 0, 0);
    return value.toISOString().slice(0, 10);
  }

  function daysFromNow(offset) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return toIsoDate(date);
  }

  function createId(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 10);
  }

  function formatMoney(value) {
    return new Intl.NumberFormat("ru-RU").format(Number(value || 0)) + " ₽";
  }

  function formatLongDate(value) {
    if (!value) {
      return "Не указано";
    }

    return new Intl.DateTimeFormat("ru-RU", {
      day: "numeric",
      month: "long",
      weekday: "short",
    }).format(new Date(value));
  }

  function expandDynamicValue(value) {
    if (Array.isArray(value)) {
      return value.map(expandDynamicValue);
    }

    if (!value || typeof value !== "object") {
      return value;
    }

    const keys = Object.keys(value);

    if (keys.length === 1 && Object.prototype.hasOwnProperty.call(value, "__daysFromNow__")) {
      return daysFromNow(Number(value.__daysFromNow__ || 0));
    }

    if (keys.length === 1 && value.__nowIso__ === true) {
      return new Date().toISOString();
    }

    const next = {};
    keys.forEach(function (key) {
      next[key] = expandDynamicValue(value[key]);
    });
    return next;
  }

  function normalizeData(data) {
    const next = data && typeof data === "object" ? data : {};
    const collections = [
      "categories",
      "services",
      "specialists",
      "portfolio",
      "reviews",
      "promotions",
      "schedules",
      "appointments",
    ];

    if (!next.version) {
      next.version = 1;
    }

    if (!next.admin || typeof next.admin !== "object") {
      next.admin = {
        username: "admin",
        password: "beauty-lab2026",
      };
    }

    if (!next.site || typeof next.site !== "object") {
      next.site = {};
    }

    collections.forEach(function (collectionName) {
      if (!Array.isArray(next[collectionName])) {
        next[collectionName] = [];
      }
    });

    return next;
  }

  function readJson(url) {
    return new Promise(function (resolve, reject) {
      const request = new XMLHttpRequest();
      request.open("GET", url, true);
      request.responseType = "text";

      request.onload = function () {
        const isSuccessful =
          (request.status >= 200 && request.status < 300) ||
          (request.status === 0 && request.responseText);

        if (!isSuccessful) {
          reject(new Error("Failed to load seed data."));
          return;
        }

        try {
          resolve(JSON.parse(request.responseText));
        } catch (error) {
          reject(error);
        }
      };

      request.onerror = function () {
        reject(new Error("Failed to load seed data."));
      };

      request.send();
    });
  }

  async function init() {
    if (cache.template) {
      return createDefaultData();
    }

    if (!cache.promise) {
      cache.promise = readJson(DATA_URL)
        .then(function (data) {
          cache.template = clone(data);
          return cache.template;
        })
        .finally(function () {
          cache.promise = null;
        });
    }

    await cache.promise;
    return createDefaultData();
  }

  function createDefaultData() {
    if (!cache.template) {
      throw new Error("Beauty Lab seed data is not loaded. Call BeautyLabSeed.init() first.");
    }

    return normalizeData(expandDynamicValue(clone(cache.template)));
  }

  window.BeautyLabSeed = {
    DAYS,
    DATA_URL,
    init,
    createDefaultData,
    createId,
    daysFromNow,
    toIsoDate,
    formatMoney,
    formatLongDate,
  };
})();
