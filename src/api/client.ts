// Set above 0 to make that fraction of calls fail, e.g. 0.05 = 5%.
// Handy for showing off error states and retry buttons in screenshots.
const FAILURE_RATE = 0;

export const delay = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

// Pretend to be the network: wait a moment (with a little jitter), and
// occasionally fail if FAILURE_RATE is set. Mutations call this directly.
export async function simulateLatency(ms = 400): Promise<void> {
    await delay(ms + Math.random() * 200);
    if (Math.random() < FAILURE_RATE) {
        throw new Error('Network error (simulated)');
    }
}

// Same thing for reads: wait, then hand back the data.
export async function simulateNetwork<T>(data: T, ms = 400): Promise<T> {
    await simulateLatency(ms);
    return data;
}
