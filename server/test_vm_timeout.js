import { runInWorker } from './services/codeExecutionService.js';

async function runTests() {
  const normal = await runInWorker('console.log("Worker is responsive");');
  if (normal.status !== 'success' || !normal.output.includes('Worker is responsive')) {
    throw new Error('Worker failed the normal execution check.');
  }
  console.log('PASS: Worker completed ordinary JavaScript.');

  const runtimeError = await runInWorker('null.f();');
  if (runtimeError.status !== 'error') {
    throw new Error('Worker failed to return a runtime error.');
  }
  console.log('PASS: Worker reports runtime exceptions.');

  let eventLoopTicks = 0;
  const heartbeat = setInterval(() => {
    eventLoopTicks += 1;
  }, 50);
  const timeout = await runInWorker('while (true) {}', '', 500);
  clearInterval(heartbeat);

  if (timeout.status !== 'timeout') {
    throw new Error('Worker did not terminate infinite-loop execution.');
  }
  if (eventLoopTicks < 5) {
    throw new Error(`Main event loop was not responsive during timeout (${eventLoopTicks} ticks).`);
  }
  console.log(`PASS: Worker terminated the infinite loop; main event loop remained responsive (${eventLoopTicks} ticks).`);

  const memoryLimit = await runInWorker(
    'const allocations = []; while (true) allocations.push(new Array(100000).fill(Math.random()));',
    '',
    10_000
  );
  if (memoryLimit.status !== 'error' || memoryLimit.output.length > 1000) {
    throw new Error('Worker did not terminate memory-heavy execution cleanly.');
  }
  console.log('PASS: Worker terminated memory-heavy execution within its resource limits.');
}

runTests().catch(error => {
  console.error('Worker timeout test failed:', error.message);
  process.exitCode = 1;
});
