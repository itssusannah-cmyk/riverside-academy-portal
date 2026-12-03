(function () {
  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function dateKey(d) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function parseHM(hm) {
    const [h, m] = hm.split(":").map(Number);
    return h * 60 + m;
  }

  function minutesNow(d) {
    return d.getHours() * 60 + d.getMinutes();
  }

  function teacherName(id) {
    const u = window.USERS.find((x) => x.id === id);
    return u ? u.name : id;
  }

  function isWeekend(d) {
    const day = d.getDay();
    return day === 0 || day === 6;
  }

  function specialFor(d) {
    return window.SPECIAL_DAYS[dateKey(d)] || null;
  }

  function eventsOn(d) {
    const k = dateKey(d);
    return window.ACADEMIC_EVENTS.filter((e) => e.date === k);
  }

  function periodsForDate(d) {
    const special = specialFor(d);
    if (special && (special.type === "holiday" || special.type === "inset")) return [];
    if (special && special.type === "event" && /finish after Period 4/i.test(special.label)) {
      return window.PERIODS.filter((p) => !["p5", "p6"].includes(p.id));
    }
    return window.PERIODS;
  }

  function daySchedule(classId, d) {
    const special = specialFor(d);
    if (isWeekend(d)) {
      return { kind: "weekend", label: "Weekend — no scheduled lessons", periods: [] };
    }
    if (special && (special.type === "holiday" || special.type === "inset")) {
      return { kind: special.type, label: special.label, periods: [] };
    }
    const week = window.WEEKLY[classId];
    const dayMap = week && week[d.getDay()];
    if (!dayMap) {
      return { kind: "empty", label: "No timetable for this class", periods: [] };
    }
    const periods = periodsForDate(d).map((p) => {
      const L = dayMap[p.id] || null;
      return {
        ...p,
        lesson: L
          ? {
              ...L,
              teacherName: teacherName(L.teacherId),
              color: window.SUBJECT_COLORS[L.subject] || "#5a6a7a",
            }
          : null,
      };
    });
    return {
      kind: special ? special.type : "normal",
      label: special ? special.label : null,
      periods,
    };
  }

  function currentPeriod(d, schedule) {
    if (!schedule.periods.length) return null;
    const now = minutesNow(d);
    for (const p of schedule.periods) {
      const a = parseHM(p.start);
      const b = parseHM(p.end);
      if (now >= a && now < b) return p;
    }
    return null;
  }

  function nextPeriod(d, schedule) {
    const now = minutesNow(d);
    return schedule.periods.find((p) => parseHM(p.start) > now) || null;
  }

  function teacherDay(teacherId, d) {
    const classes = [];
    for (const c of window.CLASSES) {
      const sch = daySchedule(c.id, d);
      const hits = sch.periods.filter((p) => p.lesson && p.lesson.teacherId === teacherId);
      if (hits.length) classes.push({ classId: c.id, className: c.name, periods: hits, meta: sch });
    }
    return classes;
  }

  function monthGrid(year, month) {
    const first = new Date(year, month, 1);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      cells.push({
        date: d,
        inMonth: d.getMonth() === month,
        key: dateKey(d),
        special: specialFor(d),
        events: eventsOn(d),
        weekend: isWeekend(d),
      });
    }
    return cells;
  }

  window.Timetable = {
    dateKey,
    parseHM,
    minutesNow,
    teacherName,
    isWeekend,
    specialFor,
    eventsOn,
    daySchedule,
    currentPeriod,
    nextPeriod,
    teacherDay,
    monthGrid,
    periodsForDate,
  };
})();
