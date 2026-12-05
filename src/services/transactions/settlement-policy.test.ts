import { createFixedClock } from "./clock";
import { futureDatedSettlementPolicy, getSettlementStatus } from "./settlement-policy";

describe("futureDatedSettlementPolicy", () => {
  const clock = createFixedClock(Date.UTC(2023, 5, 1));

  it("marks transactions dated after now as pending", () => {
    const future = { occurredAt: clock.now() + 1 };
    expect(futureDatedSettlementPolicy.isPending(future, clock.now())).toBe(true);
    expect(getSettlementStatus(futureDatedSettlementPolicy, future, clock.now())).toBe("pending");
  });

  it("treats past and current transactions as settled", () => {
    expect(
      getSettlementStatus(futureDatedSettlementPolicy, { occurredAt: clock.now() }, clock.now()),
    ).toBe("settled");
    expect(
      getSettlementStatus(
        futureDatedSettlementPolicy,
        { occurredAt: clock.now() - 1 },
        clock.now(),
      ),
    ).toBe("settled");
  });
});
