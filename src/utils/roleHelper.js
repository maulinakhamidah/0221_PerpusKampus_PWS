/**
 * Memeriksa apakah objek user terautentikasi memiliki role ADMIN.
 * @param {object|null|undefined} user - Payload user dari JWT middleware.
 * @returns {boolean} True jika role adalah ADMIN (case-insensitive).
 */
function isAdminUser(user) {
  return String(user?.role || '').toUpperCase() === 'ADMIN';
}

module.exports = { isAdminUser };
