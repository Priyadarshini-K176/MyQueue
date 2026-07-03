import schedulerService from "../scheduler/scheduler.service.js";
import jobRepository from "./job.repository.js";
import { publisher } from "../../redis/redis.js";

class JobService {

    async createJob(jobData, idempotencyKey) {
        if (!jobData.type) {
            throw new Error("Job type is required");
        }
        if (!jobData.payload) {
            throw new Error("Payload is required");
        }
          const createdJob = await jobRepository.createJob(jobData, idempotencyKey);

        // Immediate jobs -> publish directly
        if (createdJob.scheduled_at==null ) {
            console.log("📤 Publishing immediate job...");
            await publisher.publish("new-job", createdJob.id);
        } else {
            // Delayed jobs -> add to Redis sorted set with epoch ms score
            const score = new Date(jobData.scheduledAt).getTime();
            await schedulerService.addDelayedJob(createdJob.id, score);
        }

        return createdJob;
    }

    async getAllJobs(filters) {
        return await jobRepository.getAllJobs(filters);
    }

    async claimNextJob(workerId) {
        return await jobRepository.claimNextJob(workerId);
    }

    async markCompleted(jobId) {
        return await jobRepository.markCompleted(jobId);
    }

    async retryJob(jobId, attempts) {
        const updatedJob = await jobRepository.retryJob(jobId, attempts);
        await schedulerService.addDelayedJob(updatedJob.id,  new Date(updatedJob.available_at).getTime());
    }

    async moveToDLQ(jobId) {
        return await jobRepository.moveToDLQ(jobId);
    }

    async releaseExpiredJobs() {
        return await jobRepository.releaseExpiredJobs();
    }

    async extendVisibilityTimeout(jobId) {
        return await jobRepository.extendVisibilityTimeout(jobId);
    }

    async addDependency(jobId, dependsOnId) {
        return await jobRepository.addDependency(jobId, dependsOnId);
    }

    async getMetrics() {
        return await jobRepository.getMetrics();
    }

    async getJobById(jobId) {
        return await jobRepository.getJobById(jobId);
    }

    async cancelJob(jobId) {
        return await jobRepository.cancelJob(jobId);
    }

    async retryFailedJob(jobId) {
        return await jobRepository.retryFailedJob(jobId);
    }

    async registerWorker(workerId) {
        return await jobRepository.registerWorker(workerId);
    }

    async heartbeat(workerId) {
        return await jobRepository.heartbeat(workerId);
    }

    async startJob(workerId, jobId) {
        return await jobRepository.startJob(workerId, jobId);
    }

    async finishJob(workerId) {
        return await jobRepository.finishJob(workerId);
    }

    async unregisterWorker(workerId) {
        return await jobRepository.unregisterWorker(workerId);
    }

    async hasAvailableJobs() {
        return await jobRepository.hasAvailableJobs();
    }

    async getInflightJobs() {

        return await jobRepository.getInflightJobs();

    }
}

export default new JobService();