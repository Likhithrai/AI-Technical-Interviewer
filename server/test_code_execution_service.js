import assert from 'node:assert/strict';
import { executeCode } from './services/codeExecutionService.js';

const originalFetch = global.fetch;
const previousEndpoint = process.env.CODE_EXECUTION_API_URL;
const previousApiKey = process.env.JUDGE0_API_KEY;

const providerResponse = data => ({
  ok: true,
  json: async () => data
});

async function runTests() {
  console.log('=== CODE EXECUTION SERVICE CONTRACT TESTS (MOCK PROVIDER) ===');
  try {
    delete process.env.CODE_EXECUTION_API_URL;
    let requestMade = false;
    global.fetch = async () => {
      requestMade = true;
      throw new Error('Fetch must not be called without configured endpoint.');
    };
    const unconfigured = await executeCode('console.log(1)');
    assert.equal(unconfigured.status, 'unavailable');
    assert.match(unconfigured.error, /not configured/i);
    assert.equal(requestMade, false);
    console.log('PASS: Missing runner configuration fails closed without making a network request.');

    process.env.CODE_EXECUTION_API_URL = 'https://runner.example/execute';
    global.fetch = async (_url, options) => {
      const request = JSON.parse(options.body);
      assert.equal(request.language, 'javascript');
      assert.equal(request.files[0].content, 'console.log("ok")');
      return providerResponse({ run: { code: 0, stdout: 'ok', stderr: '' } });
    };
    const success = await executeCode('console.log("ok")');
    assert.equal(success.status, 'success');
    assert.equal(success.output, 'ok');
    console.log('PASS: Mocked provider success output is normalized.');

    global.fetch = async () => providerResponse({
      compile: { code: 1, stderr: 'Syntax error', output: '' }
    });
    const compileError = await executeCode('invalid code', 'java');
    assert.equal(compileError.status, 'error');
    assert.match(compileError.error, /Compilation Error/);

    global.fetch = async () => providerResponse({
      run: { code: 1, stdout: '', stderr: 'Runtime failure' }
    });
    const runtimeError = await executeCode('throw new Error()', 'javascript');
    assert.equal(runtimeError.status, 'error');
    assert.equal(runtimeError.error, 'Runtime failure');

    global.fetch = async () => providerResponse({
      run: { code: 137, signal: 'SIGKILL', stdout: '', stderr: '' }
    });
    const runtimeTimeout = await executeCode('while (true) {}', 'python');
    assert.equal(runtimeTimeout.status, 'timeout');

    global.fetch = async () => {
      const error = new Error('Mocked upstream timeout.');
      error.name = 'TimeoutError';
      throw error;
    };
    const providerTimeout = await executeCode('print(1)');
    assert.equal(providerTimeout.status, 'timeout');
    console.log('PASS: Mocked compilation, runtime, runner-timeout, and request-timeout responses map to explicit outcomes.');

    const unsupported = await executeCode('print(1)', 'unsupported-language');
    assert.equal(unsupported.status, 'error');
    assert.match(unsupported.error, /Unsupported language/);
    console.log('PASS: Unsupported language is rejected before contacting the runner.');
  } finally {
    global.fetch = originalFetch;
    if (previousEndpoint === undefined) delete process.env.CODE_EXECUTION_API_URL;
    else process.env.CODE_EXECUTION_API_URL = previousEndpoint;
    if (previousApiKey === undefined) delete process.env.JUDGE0_API_KEY;
    else process.env.JUDGE0_API_KEY = previousApiKey;
  }
}

runTests().catch(error => {
  console.error('Code execution service contract test failed:', error);
  process.exitCode = 1;
});
