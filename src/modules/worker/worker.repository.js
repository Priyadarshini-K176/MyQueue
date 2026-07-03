import pool from "../../database/postgres.js";

class WorkerRepository {

    async getAllWorkers() {
        const result = await pool.query(`
            SELECT
                id,
                status,
                processed_jobs,
                active_job_id,
                last_heartbeat
            FROM workers
            ORDER BY last_heartbeat DESC;
        `);

        return result.rows;
    }

    async getWorker(id) {
        const result = await pool.query(`
            SELECT *
            FROM workers
            WHERE id=$1;
        `,[id]);

        return result.rows[0];
    }

}

export default new WorkerRepository();