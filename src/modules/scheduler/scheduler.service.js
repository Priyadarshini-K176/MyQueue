import schedulerRepository from "./scheduler.repository.js";
import { publisher } from "../../redis/redis.js";

class SchedulerService{

    async processDelayedJobs(){
        const jobs=await schedulerRepository.getReadyJobs();

        if(jobs.length===0){
            return 0;
        }

        for (const jobId of jobs) {
            console.log("📢 Publishing job:", jobId);

            const res=await publisher.publish("new-job", jobId);
            console.log("📢 Publish result:", res);  // should be 1+ if subscribers listening

        }

        await schedulerRepository.removeDelayedJobs(jobs);

        console.log(`Published ${jobs.length} delayed jobs`);

        return jobs.length;
    }

    async addDelayedJob(jobId,score){
        await schedulerRepository.addDelayedJob(jobId,score);
    }
}

export default new SchedulerService();