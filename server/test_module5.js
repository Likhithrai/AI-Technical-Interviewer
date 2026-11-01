const BASE_URL = process.env.TEST_API_BASE_URL || 'http://localhost:5000/api/v1';

async function testModule5() {
  const registration = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Code Tester',
      email: `codetester_${Date.now()}@example.com`,
      password: 'password123'
    })
  });
  const accessToken = registration.headers.get('set-cookie')
    ?.match(/accessToken=([^;,]+)/)?.[1];
  if (registration.status !== 201 || !accessToken) {
    throw new Error('Test user registration failed.');
  }

  const cases = [
    {
      name: 'valid Python solution',
      code: 'def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        if target - num in seen:\n            return [seen[target - num], i]\n        seen[num] = i\n\nprint(two_sum([2, 7, 11, 15], 9))',
      language: 'python',
      expected: 'success'
    },
    {
      name: 'Python syntax error',
      code: 'def broken_function():\n    print("Missing closing quote',
      language: 'python',
      expected: 'error'
    },
    {
      name: 'JavaScript runtime error',
      code: 'null.f();',
      language: 'javascript',
      expected: 'error'
    },
    {
      name: 'JavaScript execution timeout',
      code: 'while (true) {}',
      language: 'javascript',
      expected: 'timeout'
    }
  ];

  let blockedCases = 0;
  for (const testCase of cases) {
    const response = await fetch(`${BASE_URL}/code/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `accessToken=${accessToken}`
      },
      body: JSON.stringify(testCase)
    });
    const body = await response.json();

    if (response.status === 503) {
      blockedCases += 1;
      console.log(`BLOCKED: ${testCase.name}; execution provider is unavailable.`);
      continue;
    }
    if (response.status !== 200 || body.data?.status !== testCase.expected) {
      throw new Error(`${testCase.name} failed with HTTP ${response.status}.`);
    }
    console.log(`PASS: ${testCase.name}.`);
  }

  if (blockedCases && blockedCases !== cases.length) {
    throw new Error('Code execution provider availability changed during the test run.');
  }
  if (blockedCases === cases.length) {
    console.log('Module 5 API handling passed; real execution remains blocked pending a provider.');
  }
}

testModule5().catch(error => {
  console.error('Module 5 test failed:', error.message);
  process.exitCode = 1;
});
