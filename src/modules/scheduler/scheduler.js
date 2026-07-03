import {publisher} from "../../redis/redis.js";
import jobService from "../job/job.service.js";
import schedulerService from "./scheduler.service.js";
import { initRedis } from "../../redis/redis.js";

await initRedis();

console.log("Scheduler Started");

(async () => {
    while (true) {
        try {
            await schedulerService.processDelayedJobs();
        } catch (err) {
            console.log(err.message);
        }

        await new Promise(resolve => setTimeout(resolve, 1000));
    }
})();