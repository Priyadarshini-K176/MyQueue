import { useEffect, useState } from "react";
import axios from "axios";
import "../styles/dashboard.css";
import MetricCard from "../components/MetricCard";
import JobTable from "../components/JobTable";

function Dashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            const res = await axios.get("http://localhost:3000/dashboard");

            setDashboard(res.data);
            setError("");
        } catch (err) {
            console.error(err);
            setError("Failed to load dashboard.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();

        const interval = setInterval(fetchDashboard, 5000);

        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <div className="dashboard">
                <h2>Loading Dashboard...</h2>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard">
                <h2>{error}</h2>
            </div>
        );
    }

    return (
        <div className="dashboard">

            <h1>QueueForge Dashboard</h1>

            {/* Metrics */}

            <div className="metrics">

                <MetricCard
                    title="Pending"
                    value={dashboard.metrics_formatted.pending}
                />

                <MetricCard
                    title="Processing"
                    value={dashboard.metrics_formatted.processing}
                />

                <MetricCard
                    title="Completed"
                    value={dashboard.metrics_formatted.completed}
                />

                <MetricCard
                    title="Failed"
                    value={dashboard.metrics_formatted.failed}
                />

            </div>

            {/* Queue Health */}

            <div className="dashboard-section">

                <h2>Queue Health</h2>

                <table className="health-table">

                    <tbody>

                        <tr>
                            <td>API</td>
                            <td>{dashboard.health.api}</td>
                        </tr>

                        <tr>
                            <td>Database</td>
                            <td>{dashboard.health.database}</td>
                        </tr>

                        <tr>
                            <td>Redis</td>
                            <td>{dashboard.health.redis}</td>
                        </tr>

                    </tbody>

                </table>

            </div>

            {/* Worker Summary */}

            <div className="dashboard-section">

                <h2>Worker Summary</h2>

                <div className="worker-summary">

                    <div className="worker-box">

                        <h3>Online</h3>

                        <p>{dashboard.workers.online}</p>

                    </div>

                    <div className="worker-box">

                        <h3>Offline</h3>

                        <p>{dashboard.workers.offline}</p>

                    </div>

                </div>

            </div>

            {/* Recent Jobs */}

            <div className="dashboard-section">

                <h2>Recent Jobs</h2>

                <JobTable jobs={dashboard.recentJobs} />

            </div>

        </div>
    );
}

export default Dashboard;