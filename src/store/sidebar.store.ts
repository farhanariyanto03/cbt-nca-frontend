import { create } from "zustand";

interface SidebarState {
  isOpen: boolean; // Mobile open state
  isCollapsed: boolean; // Desktop collapsed state
  setIsOpen: (isOpen: boolean) => void;
  toggleIsOpen: () => void;
  setIsCollapsed: (isCollapsed: boolean) => void;
  toggleIsCollapsed: () => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  isOpen: false,
  isCollapsed: false,
  setIsOpen: (isOpen) => set({ isOpen }),
  toggleIsOpen: () => set((state) => ({ isOpen: !state.isOpen })),
  setIsCollapsed: (isCollapsed) => set({ isCollapsed }),
  toggleIsCollapsed: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
}));
