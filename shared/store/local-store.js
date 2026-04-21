(function () {
  const STORAGE_KEY = "beauty-lab-demo-v1";
  const APPOINTMENTS_API = "./api/appointments";
  const memory = { state: null };
  const remote = {
    supported:
      (window.location.protocol === "http:" || window.location.protocol === "https:") &&
      typeof window.fetch === "function",
    initialized: false,
    syncInFlight: false,
    pendingPayload: null,
    lastSyncedPayload: null,
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function storageAvailable() {
    try {
      const key = "__beauty_lab_test__";
      window.localStorage.setItem(key, "1");
      window.localStorage.removeItem(key);
      return true;
    } catch (error) {
      return false;
    }
  }

  function deepMerge(target, source) {
    if (Array.isArray(target) || Array.isArray(source)) {
      return clone(source || target || []);
    }

    const result = { ...(target || {}) };
    Object.keys(source || {}).forEach(function (key) {
      const sourceValue = source[key];
      const targetValue = result[key];

      if (
        sourceValue &&
        typeof sourceValue === "object" &&
        !Array.isArray(sourceValue) &&
        targetValue &&
        typeof targetValue === "object" &&
        !Array.isArray(targetValue)
      ) {
        result[key] = deepMerge(targetValue, sourceValue);
      } else {
        result[key] = clone(sourceValue);
      }
    });

    return result;
  }

  function saveRaw(state) {
    if (storageAvailable()) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } else {
      memory.state = clone(state);
    }
    return state;
  }

  function loadRaw() {
    if (storageAvailable()) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      try {
        return JSON.parse(raw);
      } catch (error) {
        return null;
      }
    }

    return memory.state ? clone(memory.state) : null;
  }

  function getState() {
    const seed = window.BeautyLabSeed.createDefaultData();
    const raw = loadRaw();
    if (!raw) {
      return saveRaw(seed);
    }
    return deepMerge(seed, raw);
  }

  function createAppointmentsPayload(appointments) {
    return JSON.stringify(Array.isArray(appointments) ? appointments : []);
  }

  function upsertCollectionItem(state, collectionName, item) {
    const collection = state[collectionName] || [];
    const index = collection.findIndex(function (entry) {
      return entry.id === item.id;
    });

    if (index >= 0) {
      collection[index] = item;
    } else {
      collection.unshift(item);
    }

    state[collectionName] = collection;
  }

  async function fetchRemoteAppointments() {
    if (!remote.supported) {
      return null;
    }

    try {
      const response = await window.fetch(APPOINTMENTS_API, {
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to load appointments.");
      }

      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return null;
    }
  }

  async function pushRemoteAppointments(payload) {
    if (!remote.supported) {
      return false;
    }

    try {
      const response = await window.fetch(APPOINTMENTS_API, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: payload,
      });

      return response.ok;
    } catch (error) {
      return false;
    }
  }

  async function createRemoteAppointment(appointment) {
    if (!remote.supported) {
      return null;
    }

    try {
      const response = await window.fetch(APPOINTMENTS_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(appointment),
      });

      if (response.status === 409) {
        return {
          ok: false,
          conflict: true,
          message: "Этот слот уже занят. Выберите другое время.",
        };
      }

      if (!response.ok) {
        throw new Error("Failed to create appointment.");
      }

      const data = await response.json();
      return {
        ok: true,
        appointment: data && data.appointment ? data.appointment : appointment,
        duplicate: !!(data && data.duplicate),
        notifications: data && data.notifications ? data.notifications : null,
      };
    } catch (error) {
      return {
        ok: false,
        conflict: false,
        message: "",
      };
    }
  }

  async function flushRemoteSync() {
    if (!remote.supported || remote.syncInFlight || remote.pendingPayload === null) {
      return false;
    }

    remote.syncInFlight = true;
    const payload = remote.pendingPayload;
    remote.pendingPayload = null;

    try {
      const synced = await pushRemoteAppointments(payload);
      if (synced) {
        remote.lastSyncedPayload = payload;
        return true;
      }

      remote.pendingPayload = payload;
      return false;
    } finally {
      remote.syncInFlight = false;

      if (remote.pendingPayload !== null && remote.pendingPayload !== remote.lastSyncedPayload) {
        window.setTimeout(flushRemoteSync, 200);
      }
    }
  }

  function scheduleRemoteSync(state) {
    if (!remote.supported) {
      return;
    }

    const payload = createAppointmentsPayload(state.appointments);
    if (payload === remote.lastSyncedPayload && remote.pendingPayload === null) {
      return;
    }

    remote.pendingPayload = payload;
    flushRemoteSync();
  }

  function saveState(state) {
    const snapshot = clone(state);
    saveRaw(snapshot);
    scheduleRemoteSync(snapshot);
    return snapshot;
  }

  function updateState(mutator) {
    const next = getState();
    mutator(next);
    saveState(next);
    return next;
  }

  function resetState() {
    const fresh = window.BeautyLabSeed.createDefaultData();
    saveState(fresh);
    return fresh;
  }

  function upsert(collectionName, item) {
    return updateState(function (state) {
      upsertCollectionItem(state, collectionName, item);
    });
  }

  function remove(collectionName, id) {
    return updateState(function (state) {
      state[collectionName] = (state[collectionName] || []).filter(function (entry) {
        return entry.id !== id;
      });
    });
  }

  async function init() {
    if (remote.initialized) {
      return getState();
    }

    await window.BeautyLabSeed.init();
    remote.initialized = true;

    const seed = window.BeautyLabSeed.createDefaultData();
    const raw = loadRaw();
    let nextState = raw ? deepMerge(seed, raw) : seed;
    const remoteAppointments = await fetchRemoteAppointments();

    if (Array.isArray(remoteAppointments)) {
      nextState.appointments = clone(remoteAppointments);
      remote.lastSyncedPayload = createAppointmentsPayload(remoteAppointments);
    }

    saveRaw(nextState);
    return clone(nextState);
  }

  async function syncAppointments() {
    if (!remote.supported) {
      return false;
    }

    const payload = createAppointmentsPayload(getState().appointments);
    const synced = await pushRemoteAppointments(payload);

    if (synced) {
      remote.lastSyncedPayload = payload;
      remote.pendingPayload = null;
      return true;
    }

    remote.pendingPayload = payload;
    return false;
  }

  async function createAppointment(appointment) {
    const nextAppointment = clone(appointment);

    if (remote.supported) {
      const remoteResult = await createRemoteAppointment(nextAppointment);

      if (remoteResult && remoteResult.ok) {
        const nextState = getState();
        const savedAppointment = clone(remoteResult.appointment || nextAppointment);
        upsertCollectionItem(nextState, "appointments", savedAppointment);
        saveRaw(nextState);
        remote.lastSyncedPayload = createAppointmentsPayload(nextState.appointments);
        remote.pendingPayload = null;

        return {
          saved: true,
          synced: true,
          conflict: false,
          duplicate: !!remoteResult.duplicate,
          appointment: savedAppointment,
          notifications: remoteResult.notifications || null,
        };
      }

      if (remoteResult && remoteResult.conflict) {
        return {
          saved: false,
          synced: true,
          conflict: true,
          duplicate: false,
          appointment: null,
          notifications: null,
          message: remoteResult.message || "Этот слот уже занят.",
        };
      }
    }

    upsert("appointments", nextAppointment);
    const synced = await syncAppointments();

    return {
      saved: true,
      synced: synced,
      conflict: false,
      duplicate: false,
      appointment: nextAppointment,
      notifications: null,
    };
  }

  window.BeautyLabStore = {
    STORAGE_KEY,
    APPOINTMENTS_API,
    init,
    getState,
    saveState,
    updateState,
    upsert,
    remove,
    resetState,
    createAppointment,
    syncAppointments,
  };
})();
