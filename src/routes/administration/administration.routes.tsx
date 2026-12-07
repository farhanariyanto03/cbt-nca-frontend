import type { RouteObject } from "react-router-dom";
import { bankAccountRoutes } from "./bank-account.routes";
import { invoiceRoutes } from "./invoice.routes";
import { cashFlowRoutes } from "./cash-flow.routes";
import { payrollRoutes } from "./payroll.routes";

export const administrationRoutes: RouteObject[] = [
    ...bankAccountRoutes,
    ...invoiceRoutes,
    ...cashFlowRoutes,
    ...payrollRoutes,
];
