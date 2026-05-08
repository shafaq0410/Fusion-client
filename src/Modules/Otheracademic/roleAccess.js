export const STUDENT_ROLE = "student";

export const NO_DUES_REVIEWER_ROLES = new Set([
  "acadadmin",
  "librarian",
  "hostel_warden",
  "mess_incharge",
  "lab_incharge",
]);

export const PG_ASSIGNMENT_REVIEWER_ROLES = new Set(["admin"]);

export const BONAFIDE_REVIEWER_ROLES = new Set(["acadadmin"]);

export const ASSISTANTSHIP_REVIEWER_ROLES = new Set([
  "admin",
  "hod",
  "acadadmin",
  "thesis_supervisor",
]);

export const SEMINAR_REVIEWER_ROLES = new Set([
  "admin",
  "hod",
  "acadadmin",
  "ta_supervisor",
  "thesis_supervisor",
  "dean_academic",
  "director",
]);

export const LEAVE_REVIEWER_ROLES = new Set(["hod"]);

export const BACKEND_ROLES = new Set([
  ...NO_DUES_REVIEWER_ROLES,
  ...BONAFIDE_REVIEWER_ROLES,
  ...ASSISTANTSHIP_REVIEWER_ROLES,
  "hostel_warden",
  "mess_incharge",
  "lab_incharge",
  "mess_warden",
  "librarian",
]);

export const roleLabels = {
  admin: "Admin",
  hod: "HOD",
  acadadmin: "Academic Admin",
  ta_supervisor: "TA Supervisor",
  thesis_supervisor: "Thesis Supervisor",
  dean_academic: "Dean Academic",
  director: "Director",
  librarian: "Librarian",
  hostel_warden: "Hostel Warden",
  mess_incharge: "Mess Incharge",
  lab_incharge: "Lab Incharge",
  mess_warden: "Mess Warden",
  student: "Student",
};

export function getModuleRole(role) {
  const value = (role || "").trim();
  if (!value) return "";
  if (value === "student") return "student";
  if (value === "hod" || /^HOD \(/i.test(value)) return "hod";
  if (
    ["admin", "dept_admin", "academic_user"].includes(value) ||
    value.startsWith("deptadmin_")
  )
    return "admin";
  if (["acadadmin", "studentacadadmin", "dracad"].includes(value))
    return "acadadmin";
  if (value === "dean_academic" || value === "Dean Academic")
    return "dean_academic";
  if (value === "director" || value === "Director") return "director";
  if (value === "librarian" || value.toLowerCase().includes("librar"))
    return "librarian";
  if (
    [
      "mess_incharge",
      "mess_manager",
      "mess_convener",
      "mess_committee",
    ].includes(value)
  )
    return "mess_incharge";
  if (value === "lab_incharge" || value.toLowerCase().includes("lab"))
    return "lab_incharge";
  if (value === "mess_warden") return "mess_warden";
  if (
    value === "hostel_warden" ||
    value === "Hostel_admin" ||
    value.toLowerCase().endsWith("warden")
  )
    return "hostel_warden";
  if (value === "ta_supervisor") return "ta_supervisor";
  if (value === "thesis_supervisor") return "thesis_supervisor";
  return value;
}

export function isStudentRole(role) {
  return getModuleRole(role) === STUDENT_ROLE;
}

export function isBackendRole(role) {
  return BACKEND_ROLES.has(getModuleRole(role));
}

export function getRoleLabel(role) {
  const moduleRole = getModuleRole(role);
  return roleLabels[moduleRole] || role || "User";
}
