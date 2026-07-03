import jobService from "./job.service.js";

class JobController{
    async createJob(req,res){
        const idempotencyKey = req.header("Idempotency-Key");
        try{
            const job=await jobService.createJob(req.body,idempotencyKey);
            res.status(201).json(job);
        }catch(err){
            res.status(400).json({message:err.message});
        }
    }

    async getAllJobs(req,res){
        try{
            const jobs = await jobService.getAllJobs(req.query);
            res.status(200).json(jobs);
        }catch(err){
            res.status(500).json({
                message:err.message
            });
        }
    }

    async claimNextJob(req,res){
        try{
            const {workerId}=req.body;
            const job=await jobService.claimNextJob(workerId);
            if(!job){
                return res.status(404).json({
                    message:"No jobs available"
                });
            }
            res.status(200).json(job);
        }
        catch(err){
            res.status(500).json({
                message:err.message
            });
        }
    }

    async addDependency(req,res){
        try{
        const {jobId,dependsOnJobId}=req.body;

        const dependency=await jobService.addDependency(jobId,dependsOnJobId);
        res.status(201).json(dependency);
        }catch(err){
            res.status(500).json({message:err.message});
        }
    }

    async getMetrics(req,res){
        const metrics = await jobService.getMetrics();
        res.json({
            pending: Number(metrics.pending),
            processing: Number(metrics.processing),
            completed: Number(metrics.completed),
            failed: Number(metrics.failed)
        });
    }

    async getJobById(req,res){
        const job=await jobService.getJobById(req.params.id);
        if(!job){
            return res.status(404).json({
                message:"Job not found"
            });
        }
        res.json(job);
    }

    async cancelJob(req,res){
        const job=await jobService.cancelJob(req.params.id);
        if(!job){
            return res.status(400).json({
                message:"Job cannot be cancelled"
            });
        }
        res.json(job);
    }

    async retryFailedJob(req,res){
        const job=await jobService.retryFailedJob(req.params.id);
        if(!job){
            return res.status(400).json({
                message:"Job cannot be retired"
            });
        }
        res.json(job);

    }

     async getInflightJobs(req, res) {

        try {

            const jobs = await jobService.getInflightJobs();

            res.status(200).json(jobs);

        }

        catch (err) {

            res.status(500).json({
                message: err.message
            });

        }

    }
}

export default new JobController();