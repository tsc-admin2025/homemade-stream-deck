// src/main/command-queue.ts

/**
 * A queue that runs async functions one at a time, in order.
 *
 * Why: USB HID devices can only process one command at a time.
 * If we send two commands simultaneously, the responses get mixed up.
 * The queue ensures each command finishes before the next one starts.
 *
 * This is a common pattern in production software called "serialization."
 */
export class CommandQueue {
  private queue: Promise<void> = Promise.resolve();

  /**
   * Add a function to the queue. It will run after all previously
   * queued functions have finished.
   *
   * Returns a Promise that resolves with the function's return value,
   * or rejects if the function throws an error.
   */
  enqueue<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.queue = this.queue.then(async () => {
        try {
          const result = await fn();
          resolve(result);
        } catch (error) {
          reject(error);
        }
      });
    });
  }
}
