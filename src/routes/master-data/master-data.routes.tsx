import type { RouteObject } from "react-router-dom";
import UnderConstruction from "@/features/UnderConstruction";
import { bimbelRoutes } from "./bimbel.routes";
import { profileRoutes } from "./profile.routes";
import { roleRoutes } from "./role.routes";
import { userRoutes } from "./user.routes";
import learningProgramRoutes from "./learning-categorie.routes";
import programRoutes from "./programs.routes";
import modulRoutes from "./modul.routes";

export const masterDataRoutes: RouteObject[] = [
  ...bimbelRoutes,
  ...learningProgramRoutes,
  ...programRoutes,
  ...modulRoutes,
  ...profileRoutes,
  ...roleRoutes,
  ...userRoutes,
  {
    path: "master-data/departemen",
    element: <UnderConstruction title="Departemen" />,
  },
  {
    path: "master-data/warehouse",
    element: <UnderConstruction title="Warehouse" />,
  },
  {
    path: "master-data/item-category",
    element: <UnderConstruction title="Kategori Barang" />,
  },
  {
    path: "master-data/item-parent",
    element: <UnderConstruction title="Induk Barang" />,
  },
  {
    path: "master-data/item-unit",
    element: <UnderConstruction title="Satuan" />,
  },
  {
    path: "master-data/taxes",
    element: <UnderConstruction title="Pajak" />,
  },
  {
    path: "master-data/jenis-program",
    element: <UnderConstruction title="Jenis Program" />,
  },
];
