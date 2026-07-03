import jobService from "../job/job.service.js";
import workerService from "../worker/worker.service.js";

class DashboardService {

    async getDashboard() {

        const metrics = await jobService.getMetrics();

        const metrics_formatted  = {
            pending: Number(metrics.pending),
            processing: Number(metrics.processing),
            completed: Number(metrics.completed),
            failed: Number(metrics.failed)
        };

        const jobs = await jobService.getAllJobs({
            page: 1,
            limit: 10
        });

        const workers = await workerService.getAllWorkers();

        return {
            metrics_formatted,

            workers: {
                online: workers.filter(w => w.status === "ACTIVE").length,
                offline: workers.filter(w => w.status === "OFFLINE").length
            },

            recentJobs: jobs,

            health: {
                api: "UP",
                database: "UP",
                redis: "UP"
            }
        };
    }
}

export default new DashboardService();