import workerService from "./worker.service.js";

class WorkerController{

    async getAllWorkers(req,res){

        try{

            const workers=await workerService.getAllWorkers();

            res.json(workers);

        }catch(err){

            res.status(500).json({
                message:err.message
            });

        }

    }

    async getWorker(req,res){

        try{

            const worker=await workerService.getWorker(req.params.id);

            if(!worker){

                return res.status(404).json({
                    message:"Worker not found"
                });

            }

            res.json(worker);

        }catch(err){

            res.status(500).json({
                message:err.message
            });

        }

    }

}

export default new WorkerController();