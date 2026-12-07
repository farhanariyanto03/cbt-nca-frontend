import Swal from "sweetalert2";

const getSwalThemeOptions = () => {
  const isDark = document.documentElement.classList.contains("dark");
  return isDark
    ? {
        background: "#0f172a",
        color: "#f8fafc",
      }
    : {};
};

const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

export const showSuccessToast = (message: string) => {
  return Toast.fire({
    ...getSwalThemeOptions(),
    icon: "success",
    title: message,
  });
};

export const showErrorToast = (message: string) => {
  return Toast.fire({
    ...getSwalThemeOptions(),
    icon: "error",
    title: message,
  });
};

export const showWarningToast = (message: string) => {
  return Toast.fire({
    ...getSwalThemeOptions(),
    icon: "warning",
    title: message,
  });
};

export const showInfoToast = (message: string) => {
  return Toast.fire({
    ...getSwalThemeOptions(),
    icon: "info",
    title: message,
  });
};

