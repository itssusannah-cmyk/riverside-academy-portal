(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const state = {
    user: null,
    view: "today",
    selectedDate: new Date(),
    calMonth: new Date().getMonth(),
    calYear: new Date().getFullYear(),
    classFilter: null,
  };

  function startOfDay(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
  }

  function addDays(d, n) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  }

  function fmtLong(d) {
    return d.toLocaleDateString(undefined, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function fmtTime(d) {
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  function toInputDate(d) {
    return window.Timetable.dateKey(d);
  }

  function parseInputDate(v) {
    const [y, m, day] = v.split("-").map(Number);
    return new Date(y, m - 1, day);
  }

  function activeClassId() {
    const u = state.user;
    if (!u) return "7A";
    if (u.role === "student") return u.classId;
    return state.classFilter || (u.classes && u.classes[0] !== "*" ? u.classes[0] : "7A");
  }

  function teacherClasses() {
    const u = state.user;
    if (!u) return window.CLASSES.map((c) => c.id);
    if (u.role === "admin") return window.CLASSES.map((c) => c.id);
    if (u.role === "teacher") return u.classes || [];
    return [u.classId];
  }

  function tickClock() {
    const now = new Date();
    $$("[data-live-time]").forEach((el) => (el.textContent = fmtTime(now)));
    $$("[data-live-date]").forEach((el) => (el.textContent = fmtLong(now)));
    $$("[data-tz]").forEach(
      (el) => (el.textContent = Intl.DateTimeFormat().resolvedOptions().timeZone || "local")
    );
    if (state.view === "today" && window.Timetable.dateKey(state.selectedDate) === window.Timetable.dateKey(now)) {
      renderNowCard();
      highlightCurrent();
    }
    window.Notify.tick(state.user, now);
  }

  function highlightCurrent() {
    const now = new Date();
    const sch = window.Timetable.daySchedule(activeClassId(), now);
    const cur = window.Timetable.currentPeriod(now, sch);
    $$(".period").forEach((el) => {
      el.classList.toggle("current", cur && el.dataset.pid === cur.id);
    });
  }

  function renderNowCard() {
    const el = $("#now-card");
    if (!el) return;
    const now = new Date();
    const lookingToday = window.Timetable.dateKey(state.selectedDate) === window.Timetable.dateKey(now);
    const classId = activeClassId();
    const klass = window.Store.classById(classId);
    const sch = window.Timetable.daySchedule(classId, lookingToday ? now : state.selectedDate);
    const cur = lookingToday ? window.Timetable.currentPeriod(now, sch) : null;
    const next = lookingToday ? window.Timetable.nextPeriod(now, sch) : sch.periods[0];

    let headline = "School day";
    let detail = sch.label || klass.name;
    if (sch.kind === "weekend") {
      headline = "Weekend";
      detail = "No lessons. Browse previous weekdays with the date controls.";
    } else if (sch.kind === "holiday" || sch.kind === "inset") {
      headline = sch.kind === "holiday" ? "School closed" : "INSET day";
      detail = sch.label;
    } else if (cur && cur.lesson) {
      headline = cur.lesson.subject;
      detail = `${cur.label} · ${cur.start}–${cur.end} · ${cur.lesson.room} · ${cur.lesson.teacherName}`;
    } else if (cur && cur.type === "break") {
      headline = cur.label;
      detail = `Until ${cur.end}`;
    } else if (!lookingToday) {
      headline = fmtLong(state.selectedDate);
      detail = sch.label || `${klass.name} timetable for this date`;
    } else if (next && next.lesson) {
      headline = "Up next";
      detail = `${next.label} ${next.lesson.subject} at ${next.start}`;
    } else if (lookingToday && now.getHours() >= 15) {
      headline = "Day complete";
      detail = "Lessons have finished. See tomorrow or look back at earlier days.";
    }

    el.innerHTML = `
      <div class="kicker">Live board · ${lookingToday ? "today" : "archive"}</div>
      <h2>${headline}</h2>
      <p>${detail}</p>
      <span class="pill">${klass.id} · ${klass.name}</span>
      ${sch.label && sch.kind !== "normal" ? `<span class="pill">${sch.label}</span>` : ""}
    `;
  }

  function renderPeriods() {
    const wrap = $("#period-list");
    const classId = activeClassId();
    const sch = window.Timetable.daySchedule(classId, state.selectedDate);
    const now = new Date();
    const lookingToday = window.Timetable.dateKey(state.selectedDate) === window.Timetable.dateKey(now);
    const cur = lookingToday ? window.Timetable.currentPeriod(now, sch) : null;

    $("#day-heading").textContent = fmtLong(state.selectedDate);
    $("#date-picker").value = toInputDate(state.selectedDate);

    if (!sch.periods.length) {
      wrap.innerHTML = `<div class="empty">${sch.label || "No periods"}</div>`;
      return;
    }

    wrap.innerHTML = sch.periods
      .map((p) => {
        const isBreak = p.type !== "lesson" && p.type !== "admin";
        const L = p.lesson;
        const color = L ? L.color : "#b7ad9a";
        return `
          <div class="period ${cur && cur.id === p.id ? "current" : ""} ${isBreak ? "break" : ""}" data-pid="${p.id}" style="border-left-color:${color}">
            <div class="when">${p.start}<br>${p.end}</div>
            <div>
              <div class="sub">${L ? L.subject : p.label}</div>
              <div class="meta">${L ? `${L.teacherName} · ${L.room}` : p.label}</div>
            </div>
            <span class="badge">${cur && cur.id === p.id ? "Now" : p.label}</span>
          </div>`;
      })
      .join("");
  }

  function renderClassPills() {
    const ids = teacherClasses();
    const html =
      state.user && state.user.role === "student"
        ? ""
        : ids
            .map((id) => {
              const on = id === activeClassId() ? "on" : "";
              return `<button data-class="${id}" class="${on}">${id}</button>`;
            })
            .join("");
    ["#class-pills", "#class-pills-week"].forEach((sel) => {
      const host = $(sel);
      if (!host) return;
      host.innerHTML = html;
      host.querySelectorAll("button").forEach((btn) => {
        btn.onclick = () => {
          state.classFilter = btn.dataset.class;
          renderAll();
        };
      });
    });
  }

  function renderWeek() {
    const host = $("#week-grid");
    const classId = activeClassId();
    const d = startOfDay(state.selectedDate);
    const monday = addDays(d, d.getDay() === 0 ? -6 : 1 - d.getDay());
    const days = [0, 1, 2, 3, 4].map((i) => addDays(monday, i));
    const lessonPeriods = window.PERIODS.filter((p) => p.type === "lesson" || p.type === "admin");
    const heads = ["", ...days.map((x) => x.toLocaleDateString(undefined, { weekday: "short", day: "numeric" }))];
    let html = heads.map((h) => `<div class="head">${h}</div>`).join("");
    for (const p of lessonPeriods) {
      html += `<div class="time">${p.label}<br>${p.start}</div>`;
      for (const day of days) {
        const sch = window.Timetable.daySchedule(classId, day);
        const cell = sch.periods.find((x) => x.id === p.id);
        const L = cell && cell.lesson;
        html += `<div class="cell" style="${L ? `border-top:3px solid ${L.color}` : ""}">
          ${L ? `<strong>${L.subject}</strong>${L.room}` : sch.label || "—"}
        </div>`;
      }
    }
    host.innerHTML = html;
  }

  function renderCalendar() {
    const host = $("#cal-grid");
    const label = $("#cal-label");
    const monthName = new Date(state.calYear, state.calMonth, 1).toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });
    label.textContent = monthName;
    const cells = window.Timetable.monthGrid(state.calYear, state.calMonth);
    const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
      .map((d) => `<div class="dow">${d}</div>`)
      .join("");
    const todayK = window.Timetable.dateKey(new Date());
    const selK = window.Timetable.dateKey(state.selectedDate);
    const days = cells
      .map((c) => {
        const cls = [
          "day",
          c.inMonth ? "" : "out",
          c.weekend ? "weekend" : "",
          c.key === todayK ? "today" : "",
          c.key === selK ? "selected" : "",
        ].join(" ");
        const dots = (c.events || [])
          .map((e) => `<span class="dot ${e.type}" title="${e.title}"></span>`)
          .join("");
        const spec = c.special ? `<div class="meta">${c.special.label.split("—")[0]}</div>` : "";
        return `<button class="${cls}" data-date="${c.key}">
          <strong>${c.date.getDate()}</strong>
          <div>${dots}</div>
          ${spec}
        </button>`;
      })
      .join("");
    host.innerHTML = dow + days;
    host.querySelectorAll("[data-date]").forEach((btn) => {
      btn.onclick = () => {
        state.selectedDate = parseInputDate(btn.dataset.date);
        state.view = "today";
        showView("today");
        renderAll();
      };
    });

    const list = $("#event-list");
    const monthEvents = window.ACADEMIC_EVENTS.filter((e) => {
      const [y, m] = e.date.split("-").map(Number);
      return y === state.calYear && m === state.calMonth + 1;
    });
    list.innerHTML =
      monthEvents
        .map(
          (e) =>
            `<div class="ann"><h3>${e.title}</h3><div class="meta">${e.date} · ${e.type}</div></div>`
        )
        .join("") || `<div class="empty">No listed events this month.</div>`;
  }

  function renderAnnouncements() {
    const host = $("#ann-list");
    const items = window.Store.visibleAnnouncements(state.user);
    host.innerHTML = items
      .map((a) => {
        const author = window.Store.userById(a.authorId);
        const when = new Date(a.createdAt).toLocaleString(undefined, {
          dateStyle: "medium",
          timeStyle: "short",
        });
        return `<article class="ann ${a.pin ? "pin" : ""}">
          <h3>${a.title}${a.pin ? " · pinned" : ""}</h3>
          <p>${a.body}</p>
          <div class="meta">${author ? author.name : a.authorId} · ${when} · ${a.audience}</div>
        </article>`;
      })
      .join("");

    const composer = $("#ann-composer");
    const canPost = state.user && (state.user.role === "teacher" || state.user.role === "admin");
    composer.classList.toggle("hidden", !canPost);
  }

  function renderDirectory() {
    const host = $("#dir-list");
    const q = ($("#dir-search") && $("#dir-search").value.trim().toLowerCase()) || "";
    const rows = window.USERS.filter((u) => {
      if (!q) return true;
      return `${u.name} ${u.id} ${u.role} ${u.classId || ""}`.toLowerCase().includes(q);
    });
    host.innerHTML = rows
      .map(
        (u) => `<div class="ann">
          <h3>${u.name}</h3>
          <div class="meta">${u.id} · ${u.role}${u.classId ? " · class " + u.classId : ""}${
          u.subjects ? " · " + u.subjects.join(", ") : ""
        }</div>
        </div>`
      )
      .join("");
  }

  function renderTeacherAgenda() {
    const host = $("#teacher-agenda");
    if (!state.user || state.user.role === "student") {
      host.innerHTML = "";
      return;
    }
    if (state.user.role !== "teacher") {
      host.innerHTML = "";
      return;
    }
    const blocks = window.Timetable.teacherDay(state.user.id, state.selectedDate);
    if (!blocks.length) {
      host.innerHTML = `<div class="empty">No teaching periods on this date.</div>`;
      return;
    }
    host.innerHTML = `<h2>Your teaching day</h2>` +
      blocks
        .map(
          (b) => `<div class="ann"><h3>${b.className}</h3>
          ${b.periods
            .map((p) => `<div class="meta">${p.start} ${p.label} · ${p.lesson.subject} · ${p.lesson.room}</div>`)
            .join("")}</div>`
        )
        .join("");
  }

  function showView(name) {
    state.view = name;
    $$(".section").forEach((s) => s.classList.toggle("show", s.dataset.view === name));
    $$(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === name));
  }

  function renderShell() {
    const u = state.user;
    $("#user-name").textContent = u.name;
    $("#user-meta").textContent = `${u.role} · ${u.id}${u.classId ? " · " + u.classId : ""}`;
    const canBrowse = u.role !== "student";
    $("#nav-directory").classList.toggle("hidden", false);
    $("#class-help").textContent = canBrowse
      ? "Switch classes to view each form’s routine."
      : `Showing your class ${u.classId} only.`;
  }

  function renderAll() {
    renderShell();
    renderClassPills();
    renderNowCard();
    renderPeriods();
    renderWeek();
    renderCalendar();
    renderAnnouncements();
    renderDirectory();
    renderTeacherAgenda();
  }

  function openNotifyModal() {
    if (!window.Store.shouldPromptNotify()) return;
    window.Store.markNotifyPrompted();
    $("#notify-modal").classList.remove("hidden");
  }

  function closeNotifyModal() {
    $("#notify-modal").classList.add("hidden");
  }

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    setTimeout(() => t.classList.add("hidden"), 2800);
  }

  function login(query) {
    const user = window.Store.findUser(query);
    if (!user) {
      $("#login-error").textContent = "No matching name or ID in the school directory.";
      return;
    }
    state.user = user;
    window.Store.setSession(user);
    if (user.role === "student") state.classFilter = user.classId;
    else state.classFilter = (user.classes && user.classes[0]) || "7A";
    $("#login-screen").classList.add("hidden");
    $("#app-screen").classList.remove("hidden");
    renderAll();
    showView("today");
    setTimeout(openNotifyModal, 600);
    toast(`Signed in as ${user.name}`);
  }

  function logout() {
    window.Store.setSession(null);
    state.user = null;
    $("#app-screen").classList.add("hidden");
    $("#login-screen").classList.remove("hidden");
    $("#login-error").textContent = "";
  }

  function restore() {
    const s = window.Store.getSession();
    if (!s) return;
    const user = window.Store.userById(s.id);
    if (user) login(user.id);
  }

  function bind() {
    $("#login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      login($("#login-input").value);
    });
    $("#btn-logout").onclick = logout;
    $$(".nav-btn").forEach((b) => {
      b.onclick = () => {
        showView(b.dataset.view);
        renderAll();
      };
    });
    $("#date-prev").onclick = () => {
      state.selectedDate = addDays(state.selectedDate, -1);
      renderAll();
    };
    $("#date-next").onclick = () => {
      state.selectedDate = addDays(state.selectedDate, 1);
      renderAll();
    };
    $("#date-today").onclick = () => {
      state.selectedDate = new Date();
      renderAll();
    };
    $("#date-picker").onchange = (e) => {
      state.selectedDate = parseInputDate(e.target.value);
      renderAll();
    };
    $("#cal-prev").onclick = () => {
      state.calMonth -= 1;
      if (state.calMonth < 0) {
        state.calMonth = 11;
        state.calYear -= 1;
      }
      renderCalendar();
    };
    $("#cal-next").onclick = () => {
      state.calMonth += 1;
      if (state.calMonth > 11) {
        state.calMonth = 0;
        state.calYear += 1;
      }
      renderCalendar();
    };
    $("#notify-allow").onclick = async () => {
      const r = await window.Notify.requestPermission();
      closeNotifyModal();
      toast(r === "granted" ? "Notifications on" : "Notifications were not enabled");
    };
    $("#notify-later").onclick = () => {
      window.Store.setNotifyPref("unknown");
      closeNotifyModal();
    };
    $("#notify-never").onclick = () => {
      window.Store.setNotifyPref("denied");
      closeNotifyModal();
    };
    $("#ann-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = $("#ann-title").value.trim();
      const body = $("#ann-body").value.trim();
      const audience = $("#ann-audience").value;
      if (!title || !body) return;
      window.Store.addAnnouncement({
        id: "a" + Date.now(),
        title,
        body,
        authorId: state.user.id,
        createdAt: new Date().toISOString(),
        audience,
        pin: $("#ann-pin").checked,
      });
      $("#ann-form").reset();
      renderAnnouncements();
      window.Notify.send("New announcement", title);
      toast("Announcement posted");
    });
    $("#dir-search").addEventListener("input", renderDirectory);
    $("#sample-fill").onclick = () => {
      $("#login-input").value = "S1001";
    };
  }

  document.addEventListener("DOMContentLoaded", () => {
    bind();
    restore();
    tickClock();
    setInterval(tickClock, 1000);
  });
})();
