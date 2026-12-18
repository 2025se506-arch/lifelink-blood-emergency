import { Router, type IRouter } from "express";
import healthRouter from "./health";
import bloodRouter from "./blood";
import matchRoomsRouter from "./match-rooms";
import healthAssistantRouter from "./health-assistant";

const router: IRouter = Router();

router.use(healthRouter);
router.use(bloodRouter);
router.use(matchRoomsRouter);
router.use(healthAssistantRouter);

export default router;
