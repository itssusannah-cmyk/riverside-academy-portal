(function () {
  let lastPeriodId = null;
  let lastAnnCount = 0;

  async function requestPermission() {
    if (!("Notification" in window)) {
      window.Store.setNotifyPref("unsupported");
      return "unsupported";
    }
    try {
      const result = await Notification.requestPermission();
      window.Store.setNotifyPref(result);
      if (result === "granted") {
        new Notification("Riverside Academy", {
          body: "You will receive timetable and announcement alerts on this device.",
          icon: "./assets/icon.svg",
        });
      }
      return result;
    } catch (_) {
      window.Store.setNotifyPref("denied");
      return "denied";
    }
  }

  function send(title, body) {
    if (!("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    try {
      new Notification(title, { body, icon: "./assets/icon.svg" });
    } catch (_) {}
  }

  function tick(user, now) {
    if (!user) return;
    const classId = user.role === "student" ? user.classId : user.classes && user.classes[0];
    if (!classId || classId === "*") return;
    const sch = window.Timetable.daySchedule(classId, now);
    const cur = window.Timetable.currentPeriod(now, sch);
    const id = cur ? cur.id : "none";
    if (lastPeriodId && lastPeriodId !== id && cur && cur.lesson) {
      send("Next lesson", `${cur.label}: ${cur.lesson.subject} · ${cur.lesson.room}`);
    }
    lastPeriodId = id;

    const anns = window.Store.visibleAnnouncements(user);
    if (lastAnnCount && anns.length > lastAnnCount) {
      const newest = anns[0];
      send("New announcement", newest.title);
    }
    lastAnnCount = anns.length;
  }

  window.Notify = { requestPermission, send, tick };
})();
