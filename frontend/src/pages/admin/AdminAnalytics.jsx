import { useEffect, useState } from "react";
import { getAdminAnalytics } from "../../api/adminApi";
import { useNavigate } from "react-router-dom";
import {
  FiDollarSign, FiTrendingUp, FiUsers, FiTruck,
  FiStar, FiXCircle, FiNavigation, FiRefreshCw,
  FiAlertTriangle
} from "react-icons/fi";
import Skeleton from "../../components/Skeleton";
import "./css/AdminAnalytics.css";

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await getAdminAnalytics();
      setStats(data);
      setError(null);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        setError("Failed to load analytics");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [navigate]);

  if (error) {
    return (
      <div className="analytics-error">
        <FiAlertTriangle size={48} />
        <p>{error}</p>
        <button onClick={loadAnalytics} className="retry-btn">
          <FiRefreshCw /> Retry
        </button>
      </div>
    );
  }

  if (loading || !stats) {
    return (
      <div className="admin-analytics">
        <div className="analytics-header">
          <h2>Business Analytics</h2>
        </div>
        <div className="metrics-grid">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="metric-card">
              <Skeleton width="100%" height="120px" borderRadius="12px" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const cancellationRate = stats.totalRides > 0
    ? ((stats.cancelledRides / stats.totalRides) * 100).toFixed(1)
    : 0;

  const platformRating = stats.averageDriverRating > 0 && stats.averageUserRating > 0
    ? ((stats.averageDriverRating + stats.averageUserRating) / 2).toFixed(1)
    : 0;

  return (
    <div className="admin-analytics">
      {/* Header */}
      <div className="analytics-header">
        <div>
          <h2>Business Analytics</h2>
          <p className="subtitle">Real-time insights and performance metrics</p>
        </div>
        <button onClick={loadAnalytics} className="refresh-btn" title="Refresh Data">
          <FiRefreshCw />
        </button>
      </div>

      {/* Alerts Section */}
      {(stats.lowRatedDriversCount > 0 || parseFloat(cancellationRate) > 20) && (
        <div className="alerts-section">
          {stats.lowRatedDriversCount > 0 && (
            <div className="alert alert-warning">
              <FiAlertTriangle />
              <span>
                <strong>{stats.lowRatedDriversCount}</strong> driver{stats.lowRatedDriversCount > 1 ? 's' : ''} with rating below 3.0 need attention
              </span>
            </div>
          )}
          {parseFloat(cancellationRate) > 20 && (
            <div className="alert alert-danger">
              <FiXCircle />
              <span>
                High cancellation rate detected: <strong>{cancellationRate}%</strong>
              </span>
            </div>
          )}
        </div>
      )}

      {/* Metrics Grid */}
      <div className="metrics-grid">
        {/* Total Revenue */}
        <div className="metric-card revenue">
          <div className="metric-icon">
            <FiDollarSign />
          </div>
          <div className="metric-content">
            <p className="metric-label">Total Revenue</p>
            <h3 className="metric-value">₹{stats.totalRevenue.toLocaleString()}</h3>
            <p className="metric-subtitle">Today: ₹{stats.todayRevenue.toFixed(0)}</p>
          </div>
        </div>

        {/* Total Rides */}
        <div className="metric-card rides">
          <div className="metric-icon">
            <FiTrendingUp />
          </div>
          <div className="metric-content">
            <p className="metric-label">Total Rides</p>
            <h3 className="metric-value">{stats.totalRides.toLocaleString()}</h3>
            <p className="metric-subtitle">Completion: {stats.completionRate.toFixed(1)}%</p>
          </div>
        </div>

        {/* Active Users */}
        <div className="metric-card users">
          <div className="metric-icon">
            <FiUsers />
          </div>
          <div className="metric-content">
            <p className="metric-label">Active Users</p>
            <h3 className="metric-value">{stats.activeUsers.toLocaleString()}</h3>
            <p className="metric-subtitle">Total: {stats.totalUsers}</p>
          </div>
        </div>

        {/* Active Drivers */}
        <div className="metric-card drivers">
          <div className="metric-icon">
            <FiTruck />
          </div>
          <div className="metric-content">
            <p className="metric-label">Active Drivers</p>
            <h3 className="metric-value">{stats.activeDrivers.toLocaleString()}</h3>
            <p className="metric-subtitle">Available: {stats.availableDrivers}</p>
          </div>
        </div>

        {/* Platform Rating */}
        <div className="metric-card rating">
          <div className="metric-icon">
            <FiStar />
          </div>
          <div className="metric-content">
            <p className="metric-label">Platform Rating</p>
            <h3 className="metric-value">{platformRating} ⭐</h3>
            <p className="metric-subtitle">{stats.totalRatings} total ratings</p>
          </div>
        </div>

        {/* Cancelled Rides */}
        <div className="metric-card cancelled">
          <div className="metric-icon">
            <FiXCircle />
          </div>
          <div className="metric-content">
            <p className="metric-label">Cancelled Rides</p>
            <h3 className="metric-value">{stats.cancelledRides.toLocaleString()}</h3>
            <p className="metric-subtitle">Rate: {cancellationRate}%</p>
          </div>
        </div>

        {/* Average Fare */}
        <div className="metric-card fare">
          <div className="metric-icon">
            <FiDollarSign />
          </div>
          <div className="metric-content">
            <p className="metric-label">Average Fare</p>
            <h3 className="metric-value">₹{stats.averageFare.toFixed(0)}</h3>
            <p className="metric-subtitle">Per ride</p>
          </div>
        </div>

        {/* Average Distance */}
        <div className="metric-card distance">
          <div className="metric-icon">
            <FiNavigation />
          </div>
          <div className="metric-content">
            <p className="metric-label">Average Distance</p>
            <h3 className="metric-value">{stats.averageRideDistance.toFixed(1)} km</h3>
            <p className="metric-subtitle">Per ride</p>
          </div>
        </div>
      </div>

      {/* Additional Stats Section */}
      <div className="stats-section">
        <h3>Detailed Statistics</h3>
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-label">Completed Rides</span>
            <span className="stat-value">{stats.completedRides}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Ongoing Rides</span>
            <span className="stat-value">{stats.ongoingRides}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Month Revenue</span>
            <span className="stat-value">₹{stats.monthRevenue.toFixed(0)}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Avg Driver Rating</span>
            <span className="stat-value">{stats.averageDriverRating.toFixed(2)} ⭐</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Avg User Rating</span>
            <span className="stat-value">{stats.averageUserRating.toFixed(2)} ⭐</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Busy Drivers</span>
            <span className="stat-value">{stats.busyDrivers}</span>
          </div>
        </div>
      </div>
    </div>
  );
}