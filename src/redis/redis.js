import { createClient } from "redis";
import dotenv from "dotenv";

dotenv.config();

const publisher = createClient({
    url:process.env.REDIS_URL
});

const subscriber = publisher.duplicate();

const schedulerClient = publisher.duplicate();

publisher.on("error",(err)=>{
    console.error("Redis Publisher Error: ",err.message);
});

subscriber.on("error",(err)=>{
    console.error("Redis Subscriber Error: ",err.message);
});

schedulerClient.on("error", (err) => {
    console.error("Redis Scheduler Error:", err.message);
});

export async function initRedis() {
    await publisher.connect();
    await subscriber.connect();
    await schedulerClient.connect();
    console.log("✅ Redis Connected");
    await publisher.set("queueforge_test", "hello");
}


export {publisher,subscriber,schedulerClient};
