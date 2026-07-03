import "../styles/table.css";

function WorkerTable() {

    const workers = [
        {
            id: "worker-1",
            status: "ACTIVE",
            processedJobs: 52
        },
        {
            id: "worker-2",
            status: "ACTIVE",
            processedJobs: 38
        },
        {
            id: "worker-3",
            status: "OFFLINE",
            processedJobs: 104
        }
    ];

    return (
        <table className="job-table">

            <thead>

                <tr>
                    <th>Worker ID</th>
                    <th>Status</th>
                    <th>Processed Jobs</th>
                </tr>

            </thead>

            <tbody>

                {workers.map(worker => (
                    <tr key={worker.id}>
                        <td>{worker.id}</td>
                        <td>{worker.status}</td>
                        <td>{worker.processedJobs}</td>
                    </tr>
                ))}

            </tbody>

        </table>
    );
}

export default WorkerTable;