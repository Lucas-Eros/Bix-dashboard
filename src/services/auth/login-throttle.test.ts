import { createMemoryLoginThrottle } from "./login-throttle";

function setup(maxTrackedClients?: number) {
  let now = 1_000;
  const clock = { now: () => now };
  const throttle = createMemoryLoginThrottle({
    maxAttempts: 3,
    windowMs: 10_000,
    clock,
    maxTrackedClients,
  });
  return { throttle, advance: (ms: number) => (now += ms) };
}

describe("createMemoryLoginThrottle", () => {
  it("allows the budget of attempts and refuses the next one in the same window", () => {
    const { throttle } = setup();

    expect([1, 2, 3].map(() => throttle.tryAcquire("1.1.1.1"))).toEqual([true, true, true]);
    expect(throttle.tryAcquire("1.1.1.1")).toBe(false);
  });

  it("opens a new window once the current one ends", () => {
    const { throttle, advance } = setup();
    for (let attempt = 0; attempt < 4; attempt++) throttle.tryAcquire("1.1.1.1");

    advance(10_000);

    expect(throttle.tryAcquire("1.1.1.1")).toBe(true);
  });

  it("counts each client on its own", () => {
    const { throttle } = setup();
    for (let attempt = 0; attempt < 3; attempt++) throttle.tryAcquire("1.1.1.1");

    expect(throttle.tryAcquire("1.1.1.1")).toBe(false);
    expect(throttle.tryAcquire("2.2.2.2")).toBe(true);
  });

  it("drops expired windows when it tracks too many clients, keeping live ones", () => {
    const { throttle, advance } = setup(2);
    for (let attempt = 0; attempt < 3; attempt++) throttle.tryAcquire("blocked");
    throttle.tryAcquire("old");
    advance(10_000);
    for (let attempt = 0; attempt < 3; attempt++) throttle.tryAcquire("blocked");

    expect(throttle.tryAcquire("new")).toBe(true);
    expect(throttle.tryAcquire("blocked")).toBe(false);
  });
});
