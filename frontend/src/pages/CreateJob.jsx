import { useState } from "react";
import axios from "axios";
import "../styles/createJob.css";

function CreateJob() {

    const [job, setJob] = useState({
        type: "SEND_EMAIL",
        priority: 1,
        payload: `{
    "to":"sample@gmail.com",
    "subject":"Hello"
}`,
        scheduledAt: ""
    });

    const [message, setMessage] = useState("");

    function handleChange(e) {
        setJob({
            ...job,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {

        e.preventDefault();

        try {

            const body = {
                type: job.type,
                priority: Number(job.priority),
                payload: JSON.parse(job.payload)
            };

            if (job.scheduledAt.trim() !== "") {
                body.scheduledAt = new Date(job.scheduledAt).toISOString();
            }

            const res = await axios.post(
                "http://localhost:3000/jobs",
                body
            );

            setMessage("✅ Job created successfully.");

            console.log(res.data);

        } catch (err) {

            setMessage("❌ Failed to create job.");

            console.error(err);

        }

    }

    return (

        <div className="create-job">

            <h1>Create Job</h1>

            <form onSubmit={handleSubmit}>

                <label>Job Type</label>

                <select
                    name="type"
                    value={job.type}
                    onChange={handleChange}
                >

                    <option>SEND_EMAIL</option>

                    <option>SEND_SMS</option>

                </select>

                <label>Priority</label>

                <input
                    type="number"
                    name="priority"
                    min="0"
                    max="10"
                    value={job.priority}
                    onChange={handleChange}
                />

                <label>Payload (JSON)</label>

                <textarea
                    rows="10"
                    name="payload"
                    value={job.payload}
                    onChange={handleChange}
                />

                <label>Schedule Time (Optional)</label>

                <input
                    type="datetime-local"
                    name="scheduledAt"
                    value={job.scheduledAt}
                    onChange={handleChange}
                />

                <button type="submit">

                    Create Job

                </button>

            </form>

            <p>{message}</p>

        </div>

    );

}

export default CreateJob;