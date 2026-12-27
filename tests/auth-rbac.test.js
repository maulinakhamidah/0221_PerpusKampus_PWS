const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { verifyToken, requireRole } = require('../src/middlewares/auth.middleware');

function createMockRes() {
  return {
    statusCode: 200,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.payload = data;
      return this;
    }
  };
}

describe('Auth & RBAC Middleware', () => {
  it('verifyToken rejects request without Authorization Bearer header (401)', () => {
    const req = { headers: {} };
    const res = createMockRes();
    let called = false;

    verifyToken(req, res, () => {
      called = true;
    });

    assert.equal(called, false);
    assert.equal(res.statusCode, 401);
    assert.equal(res.payload.success, false);
  });

  it('verifyToken rejects tampered or invalid JWT token (403)', () => {
    const req = { headers: { authorization: 'Bearer invalid.jwt.token' } };
    const res = createMockRes();
    let called = false;

    verifyToken(req, res, () => {
      called = true;
    });

    assert.equal(called, false);
    assert.equal(res.statusCode, 403);
    assert.equal(res.payload.success, false);
  });

  it('verifyToken attaches decoded user and calls next() for valid JWT', () => {
    const secret = process.env.JWT_SECRET || 'perpus_kampus_pws_2026_access_secret';
    const token = jwt.sign({ id_user: 1, role: 'ADMIN' }, secret, { expiresIn: '1h' });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createMockRes();
    let called = false;

    verifyToken(req, res, () => {
      called = true;
    });

    assert.equal(called, true);
    assert.equal(req.user.id_user, 1);
    assert.equal(req.user.role, 'ADMIN');
  });

  it('requireRole rejects ANGGOTA accessing ADMIN route (403)', () => {
    const req = { user: { id_user: 2, role: 'ANGGOTA' } };
    const res = createMockRes();
    let called = false;

    requireRole('ADMIN')(req, res, () => {
      called = true;
    });

    assert.equal(called, false);
    assert.equal(res.statusCode, 403);
    assert.match(res.payload.message, /ADMIN/);
  });

  it('requireRole allows ADMIN role case-insensitively', () => {
    const req = { user: { id_user: 1, role: 'admin' } };
    const res = createMockRes();
    let called = false;

    requireRole('ADMIN')(req, res, () => {
      called = true;
    });

    assert.equal(called, true);
  });
});
