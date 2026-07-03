import "../styles/table.css";

function JobTable({ jobs }) {

    return (

        <table className="job-table">

            <thead>

                <tr>

                    <th>Job ID</th>

                    <th>Type</th>

                    <th>Status</th>

                    <th>Priority</th>

                    <th>Created</th>

                </tr>

            </thead>

            <tbody>

                {jobs.map(job => (

                    <tr key={job.id}>

                        <td>{job.id.substring(0,8)}...</td>

                        <td>{job.type}</td>

                        <td>

                            <span className={`status ${job.status.toLowerCase()}`}>

                                {job.status}

                            </span>

                        </td>

                        <td>{job.priority}</td>

                        <td>

                            {new Date(job.created_at).toLocaleString()}

                        </td>

                    </tr>

                ))}

            </tbody>

        </table>

    );

}

export default JobTable;