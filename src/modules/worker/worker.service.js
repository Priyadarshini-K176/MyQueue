import workerRepository from "./worker.repository.js";

class WorkerService{

    async getAllWorkers(){
        return await workerRepository.getAllWorkers();
    }

    async getWorker(id){
        return await workerRepository.getWorker(id);
    }

}

export default new WorkerService();