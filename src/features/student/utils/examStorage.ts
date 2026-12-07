/**
 * Safe local storage utility for CBT Exam state and countdown timers
 */
export const examStorage = {
  getStartTime: (examId: string): string | null => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(`cbt_exam_started_${examId}`);
    } catch (error) {
      console.warn("Gagal membaca start time ujian:", error);
      return null;
    }
  },

  setStartTime: (examId: string, timestamp: string): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(`cbt_exam_started_${examId}`, timestamp);
    } catch (error) {
      console.warn("Gagal menyimpan start time ujian:", error);
    }
  },

  removeStartTime: (examId: string): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(`cbt_exam_started_${examId}`);
    } catch (error) {
      console.warn("Gagal menghapus start time ujian:", error);
    }
  },
};
