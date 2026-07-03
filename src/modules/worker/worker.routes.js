import { Router } from "express";
import workerController from "./worker.controller.js";

const router=Router();

router.get("/",workerController.getAllWorkers);

router.get("/:id",workerController.getWorker);

export default router;