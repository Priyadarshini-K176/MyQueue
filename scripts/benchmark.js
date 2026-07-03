import axios from "axios";



const TOTAL_JOBS = 10000;

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function submitJobs() {

    console.log(`Submitting ${TOTAL_JOBS} jobs...\n`);

    const start = Date.now();

    const requests = [];

    const BATCH_SIZE = 100;

for (let i = 0; i < TOTAL_JOBS; i += BATCH_SIZE) {

    const batch = [];

    for (
        let j = i;
        j < Math.min(i + BATCH_SIZE, TOTAL_JOBS);
        j++
    ) {

        batch.push(

            axios.post("http://localhost:3000/jobs", {

                type: "SEND_EMAIL",

                payload: {
                    to: `user${j}@gmail.com`,
                    subject: "Benchmark"
                }

            })

        );

    }

    await Promise.all(batch);

}
    

    return Date.now() - start;

}

async function waitUntilQueueEmpty() {

    const start = Date.now();

    while (true) {

        const res = await axios.get(`http://localhost:3000/jobs/metrics`);

        const metrics = res.data;

        const pending = Number(metrics.pending);
        const processing = Number(metrics.processing);

        process.stdout.write(
            `\rPending: ${pending} | Processing: ${processing}`
        );

        if (pending === 0 && processing === 0) {

            break;

        }

        await sleep(1000);

    }

    return Date.now() - start;

}

async function benchmark() {

    const submissionTime = await submitJobs();

    console.log("\n\nWaiting for queue to drain...\n");

    const processingTime = await waitUntilQueueEmpty();

    const throughput = (
        TOTAL_JOBS /
        (processingTime / 1000)
    ).toFixed(2);

    const { data: metrics } = await axios.get(`http://localhost:3000/jobs/metrics`);

    console.log("\n");

    console.log("======================================");
    console.log("      QueueForge Benchmark");
    console.log("======================================");

    console.log(`Jobs Submitted    : ${TOTAL_JOBS}`);

    console.log(
        `Submission Time  : ${(submissionTime / 1000).toFixed(2)} sec`
    );

    console.log(
        `Processing Time  : ${(processingTime / 1000).toFixed(2)} sec`
    );

    console.log(`Throughput        : ${throughput} jobs/sec`);

    console.log(
        `Completed         : ${metrics.completed}`
    );

    console.log(
        `Failed            : ${metrics.failed}`
    );

    console.log("======================================");

}

benchmark();