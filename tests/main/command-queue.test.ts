// tests/main/command-queue.test.ts
import { describe, it, expect, vi } from 'vitest';
import { CommandQueue } from '../../src/main/command-queue';

describe('CommandQueue', () => {
  it('executes commands in order', async () => {
    const queue = new CommandQueue();
    const order: number[] = [];

    await Promise.all([
      queue.enqueue(async () => { order.push(1); }),
      queue.enqueue(async () => { order.push(2); }),
      queue.enqueue(async () => { order.push(3); }),
    ]);

    expect(order).toEqual([1, 2, 3]);
  });

  it('waits for previous command to finish before starting next', async () => {
    const queue = new CommandQueue();
    const log: string[] = [];

    const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

    await Promise.all([
      queue.enqueue(async () => {
        log.push('start-1');
        await delay(50);
        log.push('end-1');
      }),
      queue.enqueue(async () => {
        log.push('start-2');
        log.push('end-2');
      }),
    ]);

    // Command 2 should not start until command 1 finishes
    expect(log).toEqual(['start-1', 'end-1', 'start-2', 'end-2']);
  });

  it('returns the result of the queued function', async () => {
    const queue = new CommandQueue();
    const result = await queue.enqueue(async () => 42);
    expect(result).toBe(42);
  });

  it('propagates errors without blocking the queue', async () => {
    const queue = new CommandQueue();

    // First command fails
    await expect(
      queue.enqueue(async () => { throw new Error('USB error'); })
    ).rejects.toThrow('USB error');

    // Second command should still work
    const result = await queue.enqueue(async () => 'ok');
    expect(result).toBe('ok');
  });
});
