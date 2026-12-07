import type { RouteObject } from "react-router-dom";
import questionBankRoutes from "./question-bank.routes";
import examRoutes from "./exam.routes";
import teachingScheduleRoutes from "./teaching-schedule.routes";

export const operasionalRoutes: RouteObject[] = [
  ...teachingScheduleRoutes,
  ...questionBankRoutes,
  ...examRoutes,
];

export default operasionalRoutes;
