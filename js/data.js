/**
 * Riverside Academy — pre-entered school directory and timetable templates.
 * This file is the local "database". Sign-in matches against these records.
 */

window.SCHOOL = {
  name: "Riverside Academy",
  motto: "Learn with purpose. Lead with care.",
  term: "Autumn Term 2026",
  timezoneNote: "Uses this device's local time",
  academicYear: "2026–2027",
};

window.USERS = [
  // Students — sign in with name or ID
  { id: "S1001", name: "Amina Hassan", role: "student", classId: "7A", passwordHint: "ID or full name" },
  { id: "S1002", name: "James Okoro", role: "student", classId: "7A" },
  { id: "S1003", name: "Priya Sharma", role: "student", classId: "7B" },
  { id: "S1004", name: "Noah Williams", role: "student", classId: "8A" },
  { id: "S1005", name: "Elena Petrova", role: "student", classId: "8B" },
  { id: "S1006", name: "Kwame Mensah", role: "student", classId: "9A" },
  { id: "S1007", name: "Sofia Alvarez", role: "student", classId: "9B" },
  { id: "S1008", name: "Daniel Chen", role: "student", classId: "10A" },
  { id: "S1009", name: "Fatima Diallo", role: "student", classId: "10B" },
  { id: "S1010", name: "Liam O'Connor", role: "student", classId: "11A" },
  { id: "S1011", name: "Maya Patel", role: "student", classId: "11B" },
  { id: "S1012", name: "Omar Farouk", role: "student", classId: "12A" },
  // Teachers
  { id: "T2001", name: "Dr. Helen Brooks", role: "teacher", subjects: ["English"], classes: ["7A", "8A", "10A"] },
  { id: "T2002", name: "Mr. Samuel Adeyemi", role: "teacher", subjects: ["Mathematics"], classes: ["7A", "9A", "11A"] },
  { id: "T2003", name: "Ms. Clara Nguyen", role: "teacher", subjects: ["Science"], classes: ["7B", "8B", "10B"] },
  { id: "T2004", name: "Mr. Tomasz Kowalski", role: "teacher", subjects: ["History"], classes: ["8A", "9B", "11B"] },
  { id: "T2005", name: "Mrs. Aisha Rahman", role: "teacher", subjects: ["Geography"], classes: ["7B", "9A", "12A"] },
  { id: "T2006", name: "Ms. Ingrid Berg", role: "teacher", subjects: ["Art"], classes: ["7A", "8B", "10A"] },
  { id: "T2007", name: "Coach Marcus Reed", role: "teacher", subjects: ["PE"], classes: ["7A", "8A", "9A", "10A", "11A"] },
  { id: "T2008", name: "Mme. Elise Dubois", role: "teacher", subjects: ["French"], classes: ["8B", "9B", "11B"] },
  { id: "T2009", name: "Mrs. Grace Ito", role: "teacher", subjects: ["Music"], classes: ["7B", "10B", "12A"] },
  { id: "T2010", name: "Mr. David Kim", role: "teacher", subjects: ["ICT"], classes: ["9A", "10A", "11A", "12A"] },
  // Admin / office
  { id: "A3001", name: "Principal Ruth Okonkwo", role: "admin", classes: ["*"] },
];

window.CLASSES = [
  { id: "7A", name: "Year 7 · Form A", room: "Room 12", tutor: "T2001" },
  { id: "7B", name: "Year 7 · Form B", room: "Room 14", tutor: "T2003" },
  { id: "8A", name: "Year 8 · Form A", room: "Room 21", tutor: "T2004" },
  { id: "8B", name: "Year 8 · Form B", room: "Room 22", tutor: "T2006" },
  { id: "9A", name: "Year 9 · Form A", room: "Room 31", tutor: "T2002" },
  { id: "9B", name: "Year 9 · Form B", room: "Room 32", tutor: "T2008" },
  { id: "10A", name: "Year 10 · Form A", room: "Lab 1", tutor: "T2010" },
  { id: "10B", name: "Year 10 · Form B", room: "Lab 2", tutor: "T2009" },
  { id: "11A", name: "Year 11 · Form A", room: "Room 41", tutor: "T2007" },
  { id: "11B", name: "Year 11 · Form B", room: "Room 42", tutor: "T2004" },
  { id: "12A", name: "Sixth Form · 12A", room: "Seminar", tutor: "T2005" },
];

/** Bell times — 24h local, Monday–Friday */
window.PERIODS = [
  { id: "reg", label: "Registration", start: "08:30", end: "08:45", type: "admin" },
  { id: "p1", label: "Period 1", start: "08:50", end: "09:40", type: "lesson" },
  { id: "p2", label: "Period 2", start: "09:45", end: "10:35", type: "lesson" },
  { id: "brk", label: "Break", start: "10:35", end: "10:55", type: "break" },
  { id: "p3", label: "Period 3", start: "11:00", end: "11:50", type: "lesson" },
  { id: "p4", label: "Period 4", start: "11:55", end: "12:45", type: "lesson" },
  { id: "lun", label: "Lunch", start: "12:45", end: "13:35", type: "break" },
  { id: "p5", label: "Period 5", start: "13:40", end: "14:30", type: "lesson" },
  { id: "p6", label: "Period 6", start: "14:35", end: "15:25", type: "lesson" },
];

/**
 * Weekly template: classId -> weekday 0-6 (Sun-Sat) -> periodId -> lesson
 * Saturday/Sunday are empty (weekend).
 */
function lesson(subject, teacherId, room) {
  return { subject, teacherId, room };
}

const T = window.USERS.reduce((acc, u) => {
  acc[u.id] = u;
  return acc;
}, {});

window.WEEKLY = {
  "7A": {
    1: {
      reg: lesson("Tutor time", "T2001", "Room 12"),
      p1: lesson("English", "T2001", "Room 12"),
      p2: lesson("Mathematics", "T2002", "Room 18"),
      p3: lesson("Science", "T2003", "Lab 3"),
      p4: lesson("Art", "T2006", "Art Studio"),
      p5: lesson("PE", "T2007", "Sports Hall"),
      p6: lesson("Geography", "T2005", "Room 12"),
    },
    2: {
      reg: lesson("Tutor time", "T2001", "Room 12"),
      p1: lesson("Mathematics", "T2002", "Room 18"),
      p2: lesson("English", "T2001", "Room 12"),
      p3: lesson("History", "T2004", "Room 21"),
      p4: lesson("French", "T2008", "Room 16"),
      p5: lesson("ICT", "T2010", "ICT Suite"),
      p6: lesson("Music", "T2009", "Music Room"),
    },
    3: {
      reg: lesson("Tutor time", "T2001", "Room 12"),
      p1: lesson("Science", "T2003", "Lab 3"),
      p2: lesson("PE", "T2007", "Field"),
      p3: lesson("English", "T2001", "Room 12"),
      p4: lesson("Mathematics", "T2002", "Room 18"),
      p5: lesson("Art", "T2006", "Art Studio"),
      p6: lesson("PSHE", "T2001", "Room 12"),
    },
    4: {
      reg: lesson("Tutor time", "T2001", "Room 12"),
      p1: lesson("Geography", "T2005", "Room 12"),
      p2: lesson("Science", "T2003", "Lab 3"),
      p3: lesson("Mathematics", "T2002", "Room 18"),
      p4: lesson("English", "T2001", "Room 12"),
      p5: lesson("History", "T2004", "Room 21"),
      p6: lesson("French", "T2008", "Room 16"),
    },
    5: {
      reg: lesson("Tutor time", "T2001", "Room 12"),
      p1: lesson("ICT", "T2010", "ICT Suite"),
      p2: lesson("Music", "T2009", "Music Room"),
      p3: lesson("PE", "T2007", "Sports Hall"),
      p4: lesson("Science", "T2003", "Lab 3"),
      p5: lesson("English", "T2001", "Room 12"),
      p6: lesson("Mathematics", "T2002", "Room 18"),
    },
  },
};

// Clone 7A pattern with slight subject/teacher/room shifts for other classes
function cloneWeek(base, mapLesson) {
  const out = {};
  for (const day of Object.keys(base)) {
    out[day] = {};
    for (const pid of Object.keys(base[day])) {
      out[day][pid] = mapLesson(base[day][pid], pid, Number(day));
    }
  }
  return out;
}

const base7A = window.WEEKLY["7A"];

window.WEEKLY["7B"] = cloneWeek(base7A, (L) => ({
  ...L,
  teacherId: L.subject === "English" ? "T2003" : L.teacherId,
  room: L.room === "Room 12" ? "Room 14" : L.room,
}));

window.WEEKLY["8A"] = cloneWeek(base7A, (L) => ({
  ...L,
  teacherId: L.subject === "English" ? "T2004" : L.subject === "Mathematics" ? "T2002" : L.teacherId,
  room: L.room === "Room 12" ? "Room 21" : L.room,
}));

window.WEEKLY["8B"] = cloneWeek(base7A, (L) => ({
  ...L,
  teacherId: L.subject === "French" ? "T2008" : L.subject === "Art" ? "T2006" : L.teacherId,
  room: L.room === "Room 12" ? "Room 22" : L.room,
}));

window.WEEKLY["9A"] = cloneWeek(base7A, (L) => ({
  ...L,
  teacherId: L.subject === "Mathematics" ? "T2002" : L.subject === "Geography" ? "T2005" : L.teacherId,
  room: L.room === "Room 12" ? "Room 31" : L.room,
}));

window.WEEKLY["9B"] = cloneWeek(base7A, (L) => ({
  ...L,
  teacherId: L.subject === "French" ? "T2008" : L.subject === "History" ? "T2004" : L.teacherId,
  room: L.room === "Room 12" ? "Room 32" : L.room,
}));

window.WEEKLY["10A"] = cloneWeek(base7A, (L) => ({
  ...L,
  teacherId: L.subject === "ICT" ? "T2010" : L.subject === "English" ? "T2001" : L.teacherId,
  room: L.room === "Room 12" ? "Lab 1" : L.room,
}));

window.WEEKLY["10B"] = cloneWeek(base7A, (L) => ({
  ...L,
  teacherId: L.subject === "Science" ? "T2003" : L.subject === "Music" ? "T2009" : L.teacherId,
  room: L.room === "Room 12" ? "Lab 2" : L.room,
}));

window.WEEKLY["11A"] = cloneWeek(base7A, (L) => ({
  ...L,
  teacherId: L.subject === "Mathematics" ? "T2002" : L.subject === "PE" ? "T2007" : L.teacherId,
  room: L.room === "Room 12" ? "Room 41" : L.room,
}));

window.WEEKLY["11B"] = cloneWeek(base7A, (L) => ({
  ...L,
  teacherId: L.subject === "History" ? "T2004" : L.subject === "French" ? "T2008" : L.teacherId,
  room: L.room === "Room 12" ? "Room 42" : L.room,
}));

window.WEEKLY["12A"] = cloneWeek(base7A, (L) => ({
  ...L,
  teacherId: L.subject === "Geography" ? "T2005" : L.subject === "ICT" ? "T2010" : L.teacherId,
  room: L.room === "Room 12" ? "Seminar" : L.room,
}));

/**
 * Date-specific overrides: YYYY-MM-DD -> { type, label, classIds?, periods? }
 * Used for holidays, INSET, exams, substitutions.
 */
window.SPECIAL_DAYS = {
  "2026-10-12": { type: "holiday", label: "Indigenous Peoples’ / Thanksgiving observed (school closed)" },
  "2026-10-16": { type: "inset", label: "INSET day — staff training, no lessons" },
  "2026-10-23": { type: "event", label: "Open Evening — lessons finish after Period 4" },
  "2026-10-26": { type: "exam", label: "Year 11 mock examinations begin" },
  "2026-10-30": { type: "event", label: "Harvest assembly, all years, 08:50 Sports Hall" },
  "2026-11-05": { type: "holiday", label: "Half-term begins" },
};

window.ACADEMIC_EVENTS = [
  { date: "2026-09-02", title: "Term starts", type: "term" },
  { date: "2026-10-16", title: "INSET day", type: "inset" },
  { date: "2026-10-23", title: "Open Evening", type: "event" },
  { date: "2026-10-26", title: "Y11 mocks begin", type: "exam" },
  { date: "2026-10-30", title: "Harvest assembly", type: "event" },
  { date: "2026-11-05", title: "Half-term", type: "holiday" },
  { date: "2026-11-16", title: "Return from half-term", type: "term" },
  { date: "2026-12-18", title: "End of autumn term", type: "term" },
];

window.SEED_ANNOUNCEMENTS = [
  {
    id: "a1",
    title: "Library hours extended this week",
    body: "The library stays open until 16:30 Monday–Thursday for revision. Quiet study only after 15:30.",
    authorId: "A3001",
    createdAt: "2026-10-12T09:00:00",
    audience: "all",
    pin: true,
  },
  {
    id: "a2",
    title: "Year 9 geography field visit",
    body: "Permission slips for the river study must be returned by Friday. Meet at the bus bay at 08:15 on the day.",
    authorId: "T2005",
    createdAt: "2026-10-11T14:20:00",
    audience: "9A,9B",
    pin: false,
  },
  {
    id: "a3",
    title: "PE kit reminder",
    body: "Outdoor kits for Games on Thursday. Named water bottles required.",
    authorId: "T2007",
    createdAt: "2026-10-10T16:00:00",
    audience: "all",
    pin: false,
  },
  {
    id: "a4",
    title: "Canteen: vegetarian option of the week",
    body: "Lentil shepherd’s pie and orchard crumble. Please scan your ID at the till.",
    authorId: "A3001",
    createdAt: "2026-10-09T08:00:00",
    audience: "all",
    pin: false,
  },
];

window.SUBJECT_COLORS = {
  English: "#3b6ea8",
  Mathematics: "#2a6f6f",
  Science: "#3d7a4a",
  History: "#8a5a2b",
  Geography: "#4a7c59",
  Art: "#a85a7a",
  PE: "#c45c26",
  French: "#5b4d9a",
  Music: "#6b3f8c",
  ICT: "#2d5aa0",
  PSHE: "#5e6a75",
  "Tutor time": "#4d5d6d",
};
