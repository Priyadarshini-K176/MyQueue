import express from "express";
import jobRoutes from "./modules/job/job.routes.js";
import healthRoutes from "./modules/health/health.routes.js";
import workerRoutes from "./modules/worker/worker.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import cors from "cors";

const app=express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

app.get("/health",(req,res)=>{
    res.status(200).json({
        success:true,
        message:"MyQueue API is running"
    });
});


app.use("/jobs",jobRoutes);

app.use("/api",healthRoutes);

app.use("/workers",workerRoutes);

app.use("/dashboard", dashboardRoutes);

export default app;