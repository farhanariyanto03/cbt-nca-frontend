import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FolderKanban,
  Layers3,
  LayoutDashboard,
  Settings,
  type LucideIcon,
  Wallet,
  Receipt,
  ArrowLeftRight,
  Calendar,
  Banknote,
  Trophy,
  MessageSquareQuote,
} from "lucide-react";

export type SubMenuItem = {
  title: string;
  href: string;
  permission?: string;
};

export type MenuItem = {
  title: string;
  icon: LucideIcon;
  href?: string;
  permission?: string;
  permissions?: string[];
  subItems?: SubMenuItem[];
};

export type MenuSection = {
  label?: string;
  permission?: string;
  permissions?: string[];
  items: MenuItem[];
};

export const menuSections: MenuSection[] = [
  {
    label: "Dashboard",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "MASTER DATA",
    items: [
      {
        title: "Jenis Program",
        icon: Layers3,
        href: "/master-data/learning-categories",
        permission: "learning-categories.menu",
      },
      {
        title: "Program",
        icon: FolderKanban,
        href: "/master-data/program",
        permission: "programs.menu",
      },
      {
        title: "Modul",
        icon: BookOpen,
        href: "/master-data/modul",
        permission: "moduls.menu",
      },
      {
        title: "Prestasi",
        icon: Trophy,
        href: "/master-data/achievements",
        permission: "achievements.menu",
      },
      {
        title: "Testimoni",
        icon: MessageSquareQuote,
        href: "/master-data/testimonials",
        permission: "testimonials.menu",
      },
      {
        title: "Settings",
        icon: Settings,
        permissions: ["profiles.menu", "roles.menu", "users.menu"],
        subItems: [
          { title: "Role", href: "/master-data/roles", permission: "roles.menu" },
          { title: "Profile", href: "/master-data/profiles", permission: "profiles.menu" },
          { title: "User", href: "/master-data/users", permission: "users.menu" },
        ],
      },
    ],
  },
  {
    label: "ADMINISTRASI",
    permissions: [
      "bank-accounts.menu",
      "invoices.menu",
      "cash-flows.menu",
      "payrolls.menu",
      "payrolls.list",
    ],
    items: [
      {
        title: "Akun Bank",
        icon: Wallet,
        href: "/administrasi/bank-account",
        permission: "bank-accounts.menu",
      },
      {
        title: "Tagihan",
        icon: Receipt,
        href: "/administrasi/invoices",
        permission: "invoices.menu",
      },
      {
        title: "Arus Kas",
        icon: ArrowLeftRight,
        href: "/administrasi/cash-flow",
        permission: "cash-flows.menu",
      },
      {
        title: "Gaji Tentor",
        icon: Banknote,
        href: "/administrasi/payrolls",
        permission: "payrolls.menu",
      },
    ],
  },
  {
    label: "OPERASIONAL",
    items: [
      {
        title: "Jadwal Mengajar",
        icon: Calendar,
        href: "/operasional/schedule",
        permission: "teaching-schedules.menu",
      },
      {
        title: "Bank Soal",
        icon: BookOpen,
        href: "/operasional/question-bank",
        permission: "question-banks.menu",
      },
      {
        title: "Ujian",
        icon: ClipboardCheck,
        href: "/operasional/exam",
        permission: "exams.menu",
      },
    ],
  },
  {
    label: "Rekap",
    items: [
      {
        title: "Rekap Ujian",
        href: "/rekap/exam",
        icon: BarChart3,
      },
      {
        title: "Rekap Latihan Soal",
        href: "/rekap/practice",
        icon: BarChart3,
      }
    ]
  }
];

export const resolveExpandedSection = (pathname: string): string | null => {
  for (const section of menuSections) {
    for (const item of section.items) {
      if (item.subItems?.some((sub) => sub.href === pathname)) {
        return item.title;
      }
    }
  }
  return null;
};
