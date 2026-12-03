(function () {
  const KEYS = {
    session: "ra.session",
    announcements: "ra.announcements",
    notifyPref: "ra.notifyPref",
    lastNotifyPrompt: "ra.lastNotifyPrompt",
  };

  function loadAnnouncements() {
    try {
      const raw = localStorage.getItem(KEYS.announcements);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    localStorage.setItem(KEYS.announcements, JSON.stringify(window.SEED_ANNOUNCEMENTS));
    return window.SEED_ANNOUNCEMENTS.slice();
  }

  function saveAnnouncements(list) {
    localStorage.setItem(KEYS.announcements, JSON.stringify(list));
  }

  window.Store = {
    getSession() {
      try {
        return JSON.parse(localStorage.getItem(KEYS.session) || "null");
      } catch (_) {
        return null;
      }
    },
    setSession(user) {
      if (!user) {
        localStorage.removeItem(KEYS.session);
        return;
      }
      localStorage.setItem(
        KEYS.session,
        JSON.stringify({ id: user.id, name: user.name, role: user.role, classId: user.classId || null })
      );
    },
    findUser(query) {
      const q = String(query || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
      if (!q) return null;
      return (
        window.USERS.find((u) => u.id.toLowerCase() === q) ||
        window.USERS.find((u) => u.name.toLowerCase() === q) ||
        window.USERS.find((u) => u.name.toLowerCase().includes(q))
      );
    },
    userById(id) {
      return window.USERS.find((u) => u.id === id);
    },
    classById(id) {
      return window.CLASSES.find((c) => c.id === id);
    },
    announcements() {
      return loadAnnouncements().sort((a, b) => {
        if (a.pin !== b.pin) return a.pin ? -1 : 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    },
    addAnnouncement(item) {
      const list = loadAnnouncements();
      list.push(item);
      saveAnnouncements(list);
      return item;
    },
    visibleAnnouncements(user) {
      const all = this.announcements();
      if (!user) return all.filter((a) => a.audience === "all");
      if (user.role === "admin" || user.role === "teacher") return all;
      return all.filter((a) => {
        if (a.audience === "all") return true;
        const ids = a.audience.split(",").map((s) => s.trim());
        return ids.includes(user.classId);
      });
    },
    getNotifyPref() {
      return localStorage.getItem(KEYS.notifyPref) || "unknown";
    },
    setNotifyPref(v) {
      localStorage.setItem(KEYS.notifyPref, v);
    },
    shouldPromptNotify() {
      if (this.getNotifyPref() !== "unknown") return false;
      const last = Number(localStorage.getItem(KEYS.lastNotifyPrompt) || 0);
      return Date.now() - last > 1000 * 60 * 60 * 12;
    },
    markNotifyPrompted() {
      localStorage.setItem(KEYS.lastNotifyPrompt, String(Date.now()));
    },
  };
})();
