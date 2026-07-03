// ...existing code...
import { schedulerClient } from "../src/redis/redis.js";

(async () => {
  try {
    console.log('REDIS_URL:', process.env.REDIS_URL);
    console.log('PING:', await schedulerClient.ping());
    console.log('DBSIZE:', await schedulerClient.dbSize());
    console.log('INFO keyspace:', await schedulerClient.info('keyspace'));
    console.log('KEYS *:', await schedulerClient.keys('*'));
    console.log('delayed_jobs exists:', await schedulerClient.exists('delayed_jobs'));
    console.log('delayed_jobs zrange WITHSCORES:', await schedulerClient.sendCommand(['ZRANGE','delayed_jobs','0','-1','WITHSCORES']));
  } catch (err) {
    console.error('error:', err.message || err);
    process.exit(1);
  }
  process.exit(0);
})();