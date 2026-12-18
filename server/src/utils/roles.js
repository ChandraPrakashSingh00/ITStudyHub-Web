export const ROLES = ['student', 'teacher', 'admin'];

// Teachers and admins manage content (subjects, resources, quizzes, notices) and moderate doubts.
// Only admins manage user accounts.
export const STAFF_ROLES = ['teacher', 'admin'];

export function isStaff(user) {
  return Boolean(user && STAFF_ROLES.includes(user.role));
}
