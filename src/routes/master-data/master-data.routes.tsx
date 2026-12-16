import type { RouteObject } from "react-router-dom";
import UnderConstruction from "@/features/UnderConstruction";
import { profileRoutes } from "./profile.routes";
import { roleRoutes } from "./role.routes";
import { userRoutes } from "./user.routes";
import learningProgramRoutes from "./learning-categorie.routes";
import programRoutes from "./programs.routes";
import modulRoutes from "./modul.routes";
import achievementRoutes from "./achievement.routes";
import testimonialRoutes from "./testimonial.routes";

export const masterDataRoutes: RouteObject[] = [
  ...learningProgramRoutes,
  ...programRoutes,
  ...modulRoutes,
  ...achievementRoutes,
  ...testimonialRoutes,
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
