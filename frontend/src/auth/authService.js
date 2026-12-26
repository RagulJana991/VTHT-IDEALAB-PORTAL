const ROLE_KEY = "aicte_role";

const authService = {
  setRole(role) {
    localStorage.setItem(ROLE_KEY, role);
  },

  getRole() {
    return localStorage.getItem(ROLE_KEY);
  },

  clearRole() {
    localStorage.removeItem(ROLE_KEY);
  },

  isAdmin() {
    return this.getRole() === "admin";
  },

  isStudent() {
    return this.getRole() === "student";
  },
  getStudentId() {
    const userType = localStorage.getItem("aicte_user_type");
    if (userType === "FACULTY") {
      return localStorage.getItem("aicte_faculty_id");
    }
    return localStorage.getItem("aicte_student_id");
  },
  setStudentId(id) {
    localStorage.setItem("aicte_student_id", id);
  }
};

export default authService;
