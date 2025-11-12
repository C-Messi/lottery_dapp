import type { Lottery } from "../types/lottery";
import { LotteryCard } from "./LotteryCard";
import "./PastLotteries.css";

interface PastLottery extends Lottery {
  lotteryId: number;
}

interface PastLotteriesProps {
  lotteries: PastLottery[];
}

export const PastLotteries = ({ lotteries }: PastLotteriesProps) => {
  if (lotteries.length === 0) {
    return (
      <div className="past-lotteries">
        <h3>Past Lotteries</h3>
        <div className="empty-state">No past lotteries yet.</div>
      </div>
    );
  }

  return (
    <div className="past-lotteries">
      <h3>Past Lotteries</h3>
      <div className="past-lotteries-list">
        {lotteries.map((lottery) => (
          <LotteryCard key={lottery.lotteryId} lottery={lottery} lotteryId={lottery.lotteryId} />
        ))}
      </div>
    </div>
  );
};

