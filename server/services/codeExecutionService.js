import { Worker } from 'node:worker_threads';
import logger from '../utils/logger.js';

const LANGUAGE_MAP = {
  javascript: { language: 'javascript', version: '18.15.0', filename: 'solution.js' },
  python: { language: 'python', version: '3.10.0', filename: 'solution.py' },
  java: { language: 'java', version: '15.0.2', filename: 'Main.java' },
  cpp: { language: 'c++', version: '10.2.0', filename: 'main.cpp' },
  'c++': { language: 'c++', version: '10.2.0', filename: 'main.cpp' }
};

export const runInWorker = (code, input = '', timeoutMs = 2000) => new Promise(resolve => {
  const workerScript = `
    import { parentPort, workerData } from 'node:worker_threads';
    import vm from 'node:vm';
    const logs = [];
    try {
      const context = vm.createContext({
        console: {
          log: (...args) => logs.push(args.map(value => String(value)).join(' ')),
          error: (...args) => logs.push('ERROR: ' + args.join(' ')),
          warn: (...args) => logs.push('WARN: ' + args.join(' '))
        },
        input: workerData.input
      });
      new vm.Script(workerData.code).runInContext(context, { timeout: workerData.timeout });
      parentPort.postMessage({
        status: 'success',
        output: logs.join('\\n') || 'Executed successfully. No console output.',
        error: ''
      });
    } catch (error) {
      parentPort.postMessage({
        status: error.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT' ? 'timeout' : 'error',
        output: logs.join('\\n'),
        error: error.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT'
          ? 'Execution exceeded the worker time limit.'
          : error.name + ': ' + error.message
      });
    }
  `;

  let settled = false;
  let worker;
  const finish = result => {
    if (settled) return;
    settled = true;
    clearTimeout(watchdog);
    if (worker) worker.terminate().catch(error => logger.warn(`[Worker cleanup] ${error.message}`));
    resolve(result);
  };
  const watchdog = setTimeout(() => finish({
    status: 'timeout',
    output: '',
    error: 'Worker exceeded its execution time limit.',
    executionTime: `>${timeoutMs}ms`
  }), timeoutMs + 100);

  try {
    worker = new Worker(workerScript, {
      eval: true,
      workerData: { code, input, timeout: timeoutMs },
      resourceLimits: {
        maxOldGenerationSizeMb: 32,
        maxYoungGenerationSizeMb: 8,
        stackSizeMb: 4
      }
    });
  } catch (error) {
    finish({ status: 'error', output: '', error: `${error.name}: ${error.message}` });
    return;
  }

  worker.once('message', finish);
  worker.once('error', error => finish({
    status: 'error',
    output: '',
    error: `${error.name}: ${error.message}`
  }));
  worker.once('exit', code => {
    if (!settled) {
      finish({
        status: 'error',
        output: '',
        error: `Execution worker exited unexpectedly with code ${code}.`
      });
    }
  });
});

export const executeCode = async (code, language = 'javascript', input = '') => {
  const startTime = Date.now();
  const langKey = String(language || 'javascript').toLowerCase();
  const langConfig = LANGUAGE_MAP[langKey];
  if (!langConfig) {
    return { status: 'error', output: '', error: `Unsupported language: ${langKey}.` };
  }

  const endpoint = process.env.CODE_EXECUTION_API_URL;
  if (!endpoint) {
    return {
      status: 'unavailable',
      output: '',
      error: 'Code execution provider is not configured.',
      executionTime: `${Date.now() - startTime}ms`
    };
  }
  const apiKey = process.env.JUDGE0_API_KEY;
  const hasValidKey = apiKey && !apiKey.includes('your_') && !apiKey.includes('placeholder');

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(hasValidKey ? { 'X-RapidAPI-Key': apiKey } : {})
      },
      body: JSON.stringify({
        language: langConfig.language,
        version: langConfig.version,
        files: [{ name: langConfig.filename, content: code }],
        stdin: input,
        run_timeout: 3000,
        compile_timeout: 5000
      }),
      signal: AbortSignal.timeout(6000)
    });

    if (!response.ok) {
      logger.warn(`[Code Execution API] Provider returned HTTP ${response.status}.`);
      return {
        status: 'unavailable',
        output: '',
        error: `Code execution provider returned HTTP ${response.status}.`,
        executionTime: `${Date.now() - startTime}ms`
      };
    }

    const data = await response.json();
    if (!data || (!data.run && !data.compile)) {
      logger.warn('[Code Execution API] Provider returned an invalid response.');
      return {
        status: 'unavailable',
        output: '',
        error: 'Code execution provider returned an invalid response.',
        executionTime: `${Date.now() - startTime}ms`
      };
    }

    const elapsed = `${Date.now() - startTime}ms`;
    if (data.compile && data.compile.code !== 0) {
      return {
        output: '',
        error: `Compilation Error:\n${data.compile.stderr || data.compile.output || 'Compilation failed.'}`,
        executionTime: elapsed,
        status: 'error'
      };
    }

    const run = data.run || {};
    if (run.signal === 'SIGKILL' || run.code === 137) {
      return {
        output: run.stdout || '',
        error: 'Execution exceeded the 3-second time limit.',
        executionTime: '>3000ms',
        status: 'timeout'
      };
    }

    if (run.code !== 0) {
      return {
        output: run.stdout || '',
        error: run.stderr || `Runtime error (exit code ${run.code}).`,
        executionTime: elapsed,
        status: 'error'
      };
    }

    return {
      output: run.stdout || 'Executed successfully. No console output.',
      error: run.stderr || '',
      executionTime: elapsed,
      status: 'success'
    };
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      return {
        status: 'timeout',
        output: '',
        error: 'Code execution provider request timed out.',
        executionTime: `${Date.now() - startTime}ms`
      };
    }
    logger.warn('[Code Execution API] Provider request failed.');
    return {
      status: 'unavailable',
      output: '',
      error: 'Code execution provider is unavailable.',
      executionTime: `${Date.now() - startTime}ms`
    };
  }
};

export default { executeCode };
