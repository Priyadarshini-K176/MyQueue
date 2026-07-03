import { useEffect, useState } from "react";
import axios from "axios";
import "../styles/dlq.css";

function DLQ() {

    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    async function fetchFailedJobs() {

        try {

            const res = await axios.get(
                "http://localhost:3000/jobs?status=FAILED"
            );

            setJobs(res.data);

        } catch (err) {

            console.log(err);

        } finally {

            setLoading(false);

        }

    }

    async function retryJob(id) {

        try {

            await axios.patch(
                `http://localhost:3000/jobs/${id}/retry`
            );

            fetchFailedJobs();

        } catch (err) {

            console.log(err);

        }

    }

    useEffect(() => {

        fetchFailedJobs();

        const interval = setInterval(fetchFailedJobs, 5000);

        return () => clearInterval(interval);

    }, []);

    if (loading) {

        return <h2 className="loading">Loading...</h2>;

    }

    return (

        <div className="dlq">

            <h1>Dead Letter Queue</h1>

            {jobs.length === 0 ? (

                <h3>No failed jobs 🎉</h3>

            ) : (

                <table>

                    <thead>

                        <tr>

                            <th>Job ID</th>
                            <th>Type</th>
                            <th>Attempts</th>
                            <th>Priority</th>
                            <th>Retry</th>

                        </tr>

                    </thead>

                    <tbody>

                        {jobs.map(job => (

                            <tr key={job.id}>

                                <td>{job.id.substring(0, 8)}...</td>

                                <td>{job.type}</td>

                                <td>{job.attempts}</td>

                                <td>{job.priority}</td>

                                <td>

                                    <button onClick={() => retryJob(job.id)}>
                                        Retry
                                    </button>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            )}

        </div>

    );

}

export default DLQ;