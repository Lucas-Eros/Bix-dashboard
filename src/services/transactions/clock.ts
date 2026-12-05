/** Source of the current time, injectable so time-dependent rules can be tested. */
export interface Clock {
  now(): number;
}

export const systemClock: Clock = {
  now: () => Date.now(),
};

export function createFixedClock(timestamp: number): Clock {
  return { now: () => timestamp };
}
