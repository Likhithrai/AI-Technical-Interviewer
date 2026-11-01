import dotenv from 'dotenv';
dotenv.config();
process.env.ACCESS_TOKEN_SECRET ||= 'test-only-access-secret';
process.env.REFRESH_TOKEN_SECRET ||= 'test-only-refresh-secret';

import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import User from './models/User.js';
import { refreshAccessToken } from './controllers/authController.js';

const secret = process.env.REFRESH_TOKEN_SECRET;

// Helper to create mock req, res, next
function createMocks({ cookies = {}, body = {} } = {}) {
  const req = { cookies, body };
  let statusCode = 200;
  let responseData = null;
  let setCookies = {};
  let nextCalledWith = null;

  const res = {
    status(code) {
      statusCode = code;
      return res;
    },
    cookie(name, val, options) {
      setCookies[name] = { val, options };
      return res;
    },
    json(data) {
      responseData = data;
      return res;
    }
  };

  const next = (err) => {
    nextCalledWith = err;
  };

  return { req, res, next, getResult: () => ({ statusCode, responseData, setCookies, nextCalledWith }) };
}

async function runTests() {
  console.log('=== CONNECTING TO DATABASE ===');
  await mongoose.connect(process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/ai_interviewer_test');
  console.log('Connected to MongoDB.');

  const testEmail = `jwt_test_${Date.now()}@example.com`;
  let testUser = await User.create({
    name: 'JWT Tester',
    email: testEmail,
    password: 'password123'
  });

  const validRefreshToken = testUser.generateRefreshToken();
  testUser.refreshToken = validRefreshToken;
  await testUser.save({ validateBeforeSave: false });

  console.log('\n=== TEST 1: Valid Refresh Token via Body ===');
  const mock1 = createMocks({ body: { refreshToken: validRefreshToken } });
  await refreshAccessToken(mock1.req, mock1.res, mock1.next);
  const res1 = mock1.getResult();
  console.log('Status code:', res1.statusCode);
  const firstRotatedToken = res1.setCookies.refreshToken?.val;
  const expectedSameSite = process.env.NODE_ENV === 'production' ? 'strict' : 'lax';
  if (
    res1.statusCode === 200 &&
    res1.responseData?.data?.accessToken &&
    !res1.responseData?.data?.refreshToken &&
    firstRotatedToken &&
    firstRotatedToken !== validRefreshToken &&
    res1.setCookies.accessToken.options.httpOnly === true &&
    res1.setCookies.refreshToken.options.httpOnly === true &&
    res1.setCookies.accessToken.options.secure === (process.env.NODE_ENV === 'production') &&
    res1.setCookies.refreshToken.options.secure === (process.env.NODE_ENV === 'production') &&
    res1.setCookies.accessToken.options.sameSite === expectedSameSite &&
    res1.setCookies.refreshToken.options.sameSite === expectedSameSite
  ) {
    console.log('>>> TEST 1 PASSED: Body token rotated; refresh token is only returned in the HTTP-only cookie.');
  } else {
    console.error('>>> TEST 1 FAILED.');
    process.exit(1);
  }

  console.log('\n=== TEST 2: Valid Refresh Token via Cookie ===');
  const mock2 = createMocks({ cookies: { refreshToken: firstRotatedToken } });
  await refreshAccessToken(mock2.req, mock2.res, mock2.next);
  const res2 = mock2.getResult();
  console.log('Status code:', res2.statusCode);
  const rotatedToken = res2.setCookies.refreshToken?.val;
  const persistedUser = await User.findById(testUser._id).select('+refreshToken');
  if (
    res2.statusCode === 200 &&
    res2.responseData?.data?.accessToken &&
    rotatedToken &&
    rotatedToken !== firstRotatedToken &&
    persistedUser.refreshToken === rotatedToken
  ) {
    console.log('>>> TEST 2 PASSED: Refresh token was rotated, persisted, and returned as an HTTP-only cookie.');
  } else {
    console.error('>>> TEST 2 FAILED.');
    process.exit(1);
  }

  const oldTokenMock = createMocks({ body: { refreshToken: validRefreshToken } });
  await refreshAccessToken(oldTokenMock.req, oldTokenMock.res, oldTokenMock.next);
  const afterReuse = await User.findById(testUser._id).select('+refreshToken');
  if (
    oldTokenMock.getResult().nextCalledWith?.statusCode === 401 &&
    afterReuse.refreshToken === null
  ) {
    console.log('>>> TEST 2B PASSED: Reusing a rotated refresh token revokes the active session.');
  } else {
    console.error('>>> TEST 2B FAILED.');
    process.exit(1);
  }

  console.log('\n=== TEST 3: Missing Refresh Token ===');
  const mock3 = createMocks({});
  await refreshAccessToken(mock3.req, mock3.res, mock3.next);
  const res3 = mock3.getResult();
  console.log('Next error status:', res3.nextCalledWith?.statusCode);
  console.log('Next error message:', res3.nextCalledWith?.message);
  if (res3.nextCalledWith?.statusCode === 401) {
    console.log('>>> TEST 3 PASSED: Missing token safely rejected with 401.');
  } else {
    console.error('>>> TEST 3 FAILED:', res3);
    process.exit(1);
  }

  console.log('\n=== TEST 4: Invalid/Malformed Token ===');
  const mock4 = createMocks({ body: { refreshToken: 'invalid.token.signature' } });
  await refreshAccessToken(mock4.req, mock4.res, mock4.next);
  const res4 = mock4.getResult();
  console.log('Next error status:', res4.nextCalledWith?.statusCode);
  console.log('Next error message:', res4.nextCalledWith?.message);
  if (res4.nextCalledWith?.statusCode === 401) {
    console.log('>>> TEST 4 PASSED: Invalid token safely rejected with 401.');
  } else {
    console.error('>>> TEST 4 FAILED:', res4);
    process.exit(1);
  }

  console.log('\n=== TEST 5: Expired Refresh Token ===');
  const expiredToken = jwt.sign(
    { id: testUser._id },
    secret,
    { expiresIn: '0s' }
  );
  // Sleep 50ms so token expires
  await new Promise(r => setTimeout(r, 50));
  const mock5 = createMocks({ body: { refreshToken: expiredToken } });
  await refreshAccessToken(mock5.req, mock5.res, mock5.next);
  const res5 = mock5.getResult();
  console.log('Next error status:', res5.nextCalledWith?.statusCode);
  console.log('Next error message:', res5.nextCalledWith?.message);
  if (res5.nextCalledWith?.statusCode === 401) {
    console.log('>>> TEST 5 PASSED: Expired token safely rejected with 401.');
  } else {
    console.error('>>> TEST 5 FAILED:', res5);
    process.exit(1);
  }

  console.log('\n=== TEST 6: Revoked / Logged-out Refresh Token ===');
  testUser.refreshToken = null;
  await testUser.save({ validateBeforeSave: false });
  const mock6 = createMocks({ body: { refreshToken: persistedUser.refreshToken } });
  await refreshAccessToken(mock6.req, mock6.res, mock6.next);
  const res6 = mock6.getResult();
  console.log('Next error status:', res6.nextCalledWith?.statusCode);
  console.log('Next error message:', res6.nextCalledWith?.message);
  if (res6.nextCalledWith?.statusCode === 401) {
    console.log('>>> TEST 6 PASSED: Revoked token safely rejected with 401.');
  } else {
    console.error('>>> TEST 6 FAILED:', res6);
    process.exit(1);
  }

  // Cleanup
  await User.deleteOne({ _id: testUser._id });
  await mongoose.disconnect();
  console.log('\n========================================');
  console.log('>>> ALL JWT REFRESH TOKEN TESTS PASSED! <<<');
  console.log('========================================\n');
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
