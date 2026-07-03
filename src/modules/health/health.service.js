import pool from "../../database/postgres.js";
import { publisher } from "../../redis/redis.js";

class HealthService{

    async health(){
        return {
            status:"UP"
        };
    }

    async ready(){
        const result={
            status:"READY",
            postgres:"UP",
            redis:"UP"
        };

        try{
            await pool.query("SELECT 1");
        }catch(err){
            result.status="NOT_READY";
            result.postgres="DOWN";
        }

        try{
            await publisher.ping();
        }catch(err){
            result.status="NOT_READY";
            result.redis="DOWN";
        }


        return result;
    }

}

export default new HealthService();

