import { randomUUID } from "crypto";
import jobService from "./modules/job/job.service.js";
import handlers from "./handlers/index.js";
import { subscriber } from "./redis/redis.js";
import { initRedis } from "./redis/redis.js";

await initRedis();

const workerId = randomUUID();

console.log(`Worker Started : ${workerId}`);

let isProcessing = false;
let shuttingDown = false;
let workerHeartbeat;
let hasPendingNotification = false;

async function startWorker() {

    await jobService.registerWorker(workerId);

    workerHeartbeat = setInterval(async () => {
        try {
            await jobService.heartbeat(workerId);
        } catch (err) {
            console.error("Worker heartbeat failed:", err.message);
        }
    }, 10000);

    console.log(`Worker ${workerId} registered`);

    console.log("Subscribing to new-job...");

    console.log(subscriber.isOpen);
    console.log(subscriber.isReady);

    await subscriber.subscribe("new-job", async (message) => {
        // console.log("Receive:", message);

        if (isProcessing) {
            //console.log("yes");
            hasPendingNotification = true;
            return;
        }

        isProcessing = true;

        try {

            do {

                hasPendingNotification = false;

                await processJobs();

            } while (hasPendingNotification);

        } finally {

            isProcessing = false;

        }

    });



}


async function processSingleJob(job) {

    const BENCHMARK = true;

    const handler = handlers[job.type];
    if (!handler) {
        console.log(`No handler found for ${job.type}`);
        return;
    }

    let heartbeat;

    try {
        await jobService.startJob(workerId, job.id);
        if (!BENCHMARK){
        heartbeat = setInterval(async () => {
            await jobService.extendVisibilityTimeout(job.id);
            console.log(`❤️  Heartbeat : ${job.id}`);
        }, 10000);
    }

        await handler.execute(job.payload);
        clearInterval(heartbeat);
        await jobService.markCompleted(job.id);
        //console.log(`Job ${job.id} Completed`);

    } catch (err) {
        console.log(`❌ Job ${job.id} failed`);
        clearInterval(heartbeat);
        if (job.attempts + 1 >= job.max_attempts) {
            await jobService.moveToDLQ(job.id);
            console.log(`Job ${job.id} moved to DLQ`);
        } else {
            await jobService.retryJob(job.id, job.attempts + 1);
            console.log("Job scheduled for retry");
        }
    } finally {
        clearInterval(heartbeat);
        await jobService.finishJob(workerId);
    }

}

async function processJobs() {
    while (!shuttingDown) {



        setInterval(async () => {
            await jobService.releaseExpiredJobs();
        }, 5000);



        const job = await jobService.claimNextJob(workerId);



        if (!job) {
            return;
        }

        await processSingleJob(job);

    }
    if (shuttingDown) {

        await shutdownWorker();

    }

}

async function shutdownWorker() {

    clearInterval(workerHeartbeat);

    await jobService.unregisterWorker(workerId);

    console.log("Worker stopped");

    process.exit(0);

}


startWorker().catch(err => {
    console.error("Worker startup failed:", err);
});

process.on("SIGINT", async () => {

    shuttingDown = true;

    if (!isProcessing) {

        await shutdownWorker();

    }

});

