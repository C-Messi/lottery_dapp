import { useTranslation } from "react-i18next";
import "./BottomNav.css";

export type TabType = "pool" | "buy" | "tickets" | "points";

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const BottomNav = ({ activeTab, onTabChange }: BottomNavProps) => {
  const { t } = useTranslation();
  
  return (
    <nav className="bottom-nav">
      <button
        className={`nav-item ${activeTab === "pool" ? "active" : ""}`}
        onClick={() => onTabChange("pool")}
      >
        <div className="nav-icon">🎰</div>
        <div className="nav-label">{t("nav.roundPool")}</div>
      </button>
      <button
        className={`nav-item ${activeTab === "buy" ? "active" : ""}`}
        onClick={() => onTabChange("buy")}
      >
        <div className="nav-icon">🎫</div>
        <div className="nav-label">{t("nav.buy")}</div>
      </button>
      <button
        className={`nav-item ${activeTab === "tickets" ? "active" : ""}`}
        onClick={() => onTabChange("tickets")}
      >
        <div className="nav-icon">🎟️</div>
        <div className="nav-label">{t("nav.myTickets")}</div>
      </button>
      <button
        className={`nav-item ${activeTab === "points" ? "active" : ""}`}
        onClick={() => onTabChange("points")}
      >
        <div className="nav-icon">⭐</div>
        <div className="nav-label">{t("nav.points")}</div>
      </button>
    </nav>
  );
};

