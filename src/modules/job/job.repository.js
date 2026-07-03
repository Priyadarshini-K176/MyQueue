import pool from "../../database/postgres.js";
import {randomUUID} from "crypto";
import { publisher } from "../../redis/redis.js";
import schedulerService from "../scheduler/scheduler.service.js";

class JobRepository{
    async createJob(job, idempotency_key) {
    const scheduledAt = job.scheduledAt || null;  // null = immediate, otherwise future timestamp
    const availableAt = job.scheduledAt || new Date();  // when job becomes available

    const query = `INSERT INTO jobs(id,type,payload,status,priority,max_attempts,scheduled_at,available_at,idempotency_key) 
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) 
    ON CONFLICT (idempotency_key) DO UPDATE SET idempotency_key = EXCLUDED.idempotency_key RETURNING *;`;
    
    const values = [randomUUID(), job.type, job.payload, "PENDING", job.priority || 0, job.maxAttempts || 5, scheduledAt, availableAt, idempotency_key || null];
    const results = await pool.query(query, values);
    
    return results.rows[0];
}
    async getAllJobs(filters){

        let query = `SELECT * FROM jobs WHERE 1=1`;
        const values = [];

        if (filters.status) {
            values.push(filters.status);
            query += ` AND status= $${values.length}`;
        }
        if (filters.priority) {
            values.push(filters.priority);
            query += `  AND priority = $${values.length}`;
        }

        if (filters.claimedBy) {
            values.push(filters.claimedBy);
            query += ` AND claimed_by = $${values.length}`;
        }

        query += ` ORDER BY created_at DESC `;


        const page = Number(filters.page )|| 1;
        const limit = Number(filters.limit) || 20;

        const offset = (page - 1) * limit;

        values.push(limit);
        query += `LIMIT $${values.length}`;
        values.push(offset);
        query += ` OFFSET $${values.length};`;


        const result = await pool.query(query, values);

        return result.rows;

    }

    async claimNextJob(workerId) {
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            const result = await client.query(`UPDATE jobs
SET
    status='PROCESSING',
    claimed_by=$1,
    visibility_timeout_until=NOW()+INTERVAL '30 seconds'
    WHERE id = (
    SELECT id
    FROM jobs
    WHERE status='PENDING'
    AND available_at <= NOW()
    ORDER BY priority DESC, created_at ASC
    FOR UPDATE SKIP LOCKED
    LIMIT 1
)
RETURNING *;`, [workerId]);
            await client.query("COMMIT");
            return result.rows[0];
        } catch (err) {
            await client.query("ROLLBACK");
            throw err;
        } finally {
            client.release();
        }
    }


    async markCompleted(jobId) {
        const result = await pool.query(`
            UPDATE jobs SET status='COMPLETED', completed_at=CURRENT_TIMESTAMP,
            updated_at=CURRENT_TIMESTAMP,
            claimed_by=NULL,
            visibility_timeout_until=NULL WHERE id=$1 RETURNING *;`, [jobId]);
        return result.rows[0];
    }

    async retryJob(jobId, attempts) {

        const delay = Math.min(Math.pow(2, attempts), 300);
        const jitter = Math.floor(Math.random() * 5);
        const retryDelay = delay + jitter;

        const result = await pool.query(`
            UPDATE jobs SET status='PENDING', attempts=attempts+1,available_at=NOW()+($2* INTERVAL '1 seconds'),
            claimed_by=NULL,
            visibility_timeout_until=NULL
            WHERE id=$1 RETURNING *;`, [jobId, retryDelay]);

        return result.rows[0];
    }

    async moveToDLQ(jobId) {
        const result = await pool.query(`
            UPDATE jobs SET status='FAILED', claimed_by=NULL, visibility_timeout_until=NULL,
            updated_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *;`, [jobId]);

        return result.rows[0];
    }

    async releaseExpiredJobs() {
        await pool.query(`UPDATE jobs SET status = 'PENDING', claimed_by=NULL, visibility_timeout_until=NULL
        WHERE status='PROCESSING' AND visibility_timeout_until<=NOW();
        `);
    }

    async extendVisibilityTimeout(jobId) {
        await pool.query(`UPDATE jobs SET visibility_timeout_until=NOW()+INTERVAL '30 seconds' WHERE id=$1`, [jobId]);
    }

    async addDependency(jobId,dependsOnJobId){
        const result=await pool.query(`INSERT INTO job_dependencies(job_id,depends_on_job_id)
            VALUES($1,$2) RETURNING *;`,[jobId,dependsOnJobId]);

        return result.rows[0];
    }

    async getMetrics(){
        const result=await pool.query(`
            SELECT
            COUNT(*) FILTER (WHERE status='PENDING') as pending ,
             COUNT(*) FILTER (WHERE status = 'PROCESSING') AS processing,
             COUNT(*) FILTER (WHERE status = 'COMPLETED') AS completed,
             COUNT(*) FILTER (WHERE status = 'FAILED') AS failed
             FROM jobs;
        `);

        return result.rows[0];
    }

    async getJobById(jobId){
        const result=await pool.query(`SELECT * FROM jobs WHERE id=$1`,[jobId]);
        return result.rows[0];
    }

    async cancelJob(jobId){
        const result=await pool.query(`UPDATE jobs SET status='CANCELLED',
            updated_at=CURRENT_TIMESTAMP WHERE id=$1 AND status='PENDING' RETURNING *;`,[jobId]);

        return result.rows[0];
    }

    async retryFailedJob(jobId){
        const result=await pool.query(`
            UPDATE jobs SET status='PENDING', attempts=0,
            visibility_timeout_until=NULL,available_at=NOW(),
            updated_at=CURRENT_TIMESTAMP WHERE id=$1 AND status='FAILED' RETURNING *;`,[jobId]);

        return result.rows[0];
    }

    async registerWorker(workerId){
        const result = await pool.query(`
            INSERT INTO workers(id,status) VALUES ($1,'ACTIVE') RETURNING *;`,[workerId]);
        
        return result.rows[0];
    }
    
    async heartbeat(workerId){
        await pool.query(`UPDATE workers SET last_heartbeat=CURRENT_TIMESTAMP WHERE id=$1;`,[workerId]);
    }

    async startJob(workerId,jobId){
        await pool.query(`UPDATE workers SET active_job_id=$2 WHERE id=$1;`,[workerId,jobId]);
    }

    async finishJob(workerId){
        await pool.query(`UPDATE workers SET active_job_id=NULL , processed_jobs=processed_jobs+1 WHERE id=$1`,[workerId]);
    }

    async unregisterWorker(workerId){
        await pool.query(`UPDATE workers SET status='OFFLINE' WHERE id=$1;`,[workerId]);
    }

    async hasAvailableJobs(){
        const result=await pool.query(`SELECT EXISTS(SELECT 1 FROM jobs WHERE status='PENDING' AND available_at<=NOW())AS has_jobs;`);
        return result.rows[0].has_jobs;
    }

     async getInflightJobs() {

        const result = await pool.query(`
            SELECT
                id,
                type,
                claimed_by,
                visibility_timeout_until
            FROM jobs
            WHERE status='PROCESSING'
            ORDER BY visibility_timeout_until;
        `);

        return result.rows;

    }

}

export default new JobRepository();