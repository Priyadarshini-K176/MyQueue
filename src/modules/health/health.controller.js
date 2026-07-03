import healthService from "./health.service.js";


class HealthController{

    async health(req,res){
        const result=await healthService.health();
        res.json(result);
    }

    async ready(req,res){
        const result=await healthService.ready();
        res.status(result.status==="READY"?200:503);
        res.json(result);
    }
}


export default new HealthController();