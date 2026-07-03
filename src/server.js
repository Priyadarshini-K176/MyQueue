import app from "./app.js";
import dotenv from "dotenv";
import pool from "./database/postgres.js";
import { initRedis } from "./redis/redis.js";



dotenv.config();

const PORT= process.env.PORT||3000


async function startServer(){
    try{
        await initRedis();
        await pool.query("SELECT NOW()");
        console.log("PostgreSQL connected");
        
          // Start scheduler loop

        app.listen(PORT,()=>{
            console.log(`Server running on port ${PORT}`);
        });
    }catch(err){
        console.error("Database connection failed");
        console.error(err.message);
    }
}

startServer();

