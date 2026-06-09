import { Router, type IRouter } from "express";
import healthRouter from "./health";
import charactersRouter from "./characters";
import episodesRouter from "./episodes";
import moralsRouter from "./morals";

const router: IRouter = Router();

router.use(healthRouter);
router.use(charactersRouter);
router.use(episodesRouter);
router.use(moralsRouter);

export default router;
