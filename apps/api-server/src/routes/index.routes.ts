import { Router } from "express";
import authRoutes from "./auth.routes";

const rootRoute = Router();

rootRoute.use("/auth", authRoutes);

export default rootRoute;