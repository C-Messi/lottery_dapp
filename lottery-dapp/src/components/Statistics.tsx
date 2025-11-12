import "./Statistics.css";

interface StatisticsProps {
  participants: number;
  points: number;
  referrals: number;
}

export const Statistics = ({ participants, points, referrals }: StatisticsProps) => {
  return (
    <div className="statistics">
      <h3>Statistics</h3>
      <div className="statistics-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <div className="stat-label">Participants</div>
            <div className="stat-value">{participants.toLocaleString()}</div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-content">
            <div className="stat-label">Points</div>
            <div className="stat-value">{points.toLocaleString()}</div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">🎁</div>
          <div className="stat-content">
            <div className="stat-label">Referrals</div>
            <div className="stat-value">{referrals.toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

