const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { isAdminUser } = require('../src/utils/roleHelper');

describe('roleHelper.isAdminUser', () => {
  it('returns true for ADMIN role regardless of casing', () => {
    assert.equal(isAdminUser({ role: 'ADMIN' }), true);
    assert.equal(isAdminUser({ role: 'admin' }), true);
    assert.equal(isAdminUser({ role: 'Admin' }), true);
  });

  it('returns false for ANGGOTA, empty, or missing user payload', () => {
    assert.equal(isAdminUser({ role: 'ANGGOTA' }), false);
    assert.equal(isAdminUser({}), false);
    assert.equal(isAdminUser(null), false);
    assert.equal(isAdminUser(undefined), false);
  });
});
