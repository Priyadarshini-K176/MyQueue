import axios from "axios";

const TOTAL_JOBS = 1000;

async function loadTest() {

    console.log(`Submitting ${TOTAL_JOBS} jobs...`);

    const start = Date.now();

    const requests = [];

    for (let i = 0; i < TOTAL_JOBS; i++) {

        requests.push(

            axios.post("http://localhost:3000/jobs", {

                type: "SEND_EMAIL",

                payload: {
                    to: `user${i}@gmail.com`,
                    subject: "QueueForge Load Test"
                }

            })

        );

    }

    await Promise.all(requests);

    const end = Date.now();

    console.log(`Submitted ${TOTAL_JOBS} jobs`);

    console.log(`Submission Time : ${end - start} ms`);

}

loadTest();