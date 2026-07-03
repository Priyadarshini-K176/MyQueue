import {Router} from "express";
import jobController from "./job.controller.js";

const router=Router();

router.post("/",jobController.createJob);
router .get("/",jobController.getAllJobs);
router.post("/claim",jobController.claimNextJob);
router.post("/dependency",jobController.addDependency);
router.get("/metrics",jobController.getMetrics);
router.get("/inflight", jobController.getInflightJobs);
router.get("/:id",jobController.getJobById);
router.patch("/:id/cancel",jobController.cancelJob);
router.patch("/:id/retry",jobController.retryFailedJob);


export default router;
