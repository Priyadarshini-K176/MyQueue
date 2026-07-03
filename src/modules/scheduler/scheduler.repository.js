import {schedulerClient} from "../../redis/redis.js";


class SchedulerRepository{

    async addDelayedJob(jobId,score){
        console.log("Adding delayed job");
    console.log(jobId);
    console.log(score);
    console.log(Date.now());
    
      await schedulerClient.zAdd("delayed_jobs", [
        {
            score,
            value: jobId
        }
    ]);
    }

    async getReadyJobs(){
        const now=Date.now();
         const jobs=await schedulerClient.zRangeByScore(
            "delayed_jobs",
            0,
            now
        );
        
    return jobs;
    }

    async removeDelayedJobs(jobIds){
        if(jobIds.length===0)return;
        await schedulerClient.zRem("delayed_jobs",...jobIds);
    }
}


export default new SchedulerRepository();