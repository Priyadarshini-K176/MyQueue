import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/workers.css";
import axios from "axios";

function Workers() {

    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);

    async function fetchWorkers() {

        try {

            const res = await axios.get("http://localhost:3000/workers");

            setWorkers(res.data);

        } catch (err) {

            console.log(err);

        } finally {

            setLoading(false);

        }

    }

    useEffect(() => {

        fetchWorkers();

        const interval = setInterval(fetchWorkers, 5000);

        return () => clearInterval(interval);

    }, []);

    if (loading) {

        return <h2 className="loading">Loading Workers...</h2>;

    }

    return (

        <div className="workers">

            <h1>Workers</h1>

            <table>

                <thead>

                    <tr>

                        <th>Worker ID</th>
                        <th>Status</th>
                        <th>Processed Jobs</th>
                        <th>Active Job</th>
                        <th>Last Heartbeat</th>

                    </tr>

                </thead>

                <tbody>

                    {workers.map(worker => (

                        <tr key={worker.id}>

                            <td>{worker.id.substring(0,8)}...</td>

                            <td>

                                <span className={`status ${worker.status.toLowerCase()}`}>

                                    {worker.status}

                                </span>

                            </td>

                            <td>{worker.processed_jobs}</td>

                            <td>

                                {worker.active_job_id
                                    ? worker.active_job_id.substring(0,8) + "..."
                                    : "-"}

                            </td>

                            <td>

                                {new Date(worker.last_heartbeat).toLocaleString()}

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>

    );

}

export default Workers;