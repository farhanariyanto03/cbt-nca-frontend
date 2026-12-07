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

export const showSuccessAlert = (
    title: string = "Success!",
    message: string = "Operation completed successfully",
) => {
    return Swal.fire({
        ...getSwalThemeOptions(),
        icon: "success",
        title: title,
        text: message,
        confirmButtonText: "OK",
        confirmButtonColor: "#22c55e",
        timer: 3000,
        timerProgressBar: true,
    });
};

export const showErrorAlert = (
    title: string = "Error!",
    message: string = "Something went wrong",
) => {
    return Swal.fire({
        ...getSwalThemeOptions(),
        icon: "error",
        title: title,
        text: message,
        confirmButtonText: "OK",
        confirmButtonColor: "#ef4444",
    });
};

export const showWarningAlert = (
    title: string = "Warning!",
    message: string = "Please check your action",
) => {
    return Swal.fire({
        ...getSwalThemeOptions(),
        icon: "warning",
        title: title,
        text: message,
        confirmButtonText: "OK",
        confirmButtonColor: "#f59e0b",
    });
};

export const showDeleteConfirmation = async (
    title: string = "Are you sure?",
    message: string = "You won't be able to revert this!",
    confirmButtonText: string = "Yes, delete it!",
    cancelButtonText: string = "Cancel",
) => {
    return await Swal.fire({
        ...getSwalThemeOptions(),
        icon: "warning",
        title: title,
        text: message,
        showCancelButton: true,
        confirmButtonText: confirmButtonText,
        cancelButtonText: cancelButtonText,
        confirmButtonColor: "#ef4444",
        cancelButtonColor: "#6b7280",
        reverseButtons: true,
    });
};

export const showConfirmation = async (
    title: string = "Are you sure?",
    message: string = "Do you want to proceed?",
    confirmButtonText: string = "Yes",
    cancelButtonText: string = "Cancel",
    icon: "warning" | "question" | "info" = "question",
) => {
    return await Swal.fire({
        ...getSwalThemeOptions(),
        icon: icon,
        title: title,
        text: message,
        showCancelButton: true,
        confirmButtonText: confirmButtonText,
        cancelButtonText: cancelButtonText,
        confirmButtonColor: icon === "warning" ? "#ef4444" : "#22c55e",
        cancelButtonColor: "#6b7280",
        reverseButtons: true,
    });
};

export const showLoadingAlert = (message: string = "Please wait...") => {
    Swal.fire({
        ...getSwalThemeOptions(),
        title: message,
        allowOutsideClick: false,
        didOpen: () => {
            Swal.showLoading();
        },
    });
};

export const closeAlert = () => {
    Swal.close();
};

export const showRejectConfirmation = async (
    title: string = "Tolak SPB?",
    message: string = "Masukkan alasan penolakan untuk SPB ini:",
    confirmButtonText: string = "Ya, Tolak!",
    cancelButtonText: string = "Batal",
) => {
    return await Swal.fire({
        ...getSwalThemeOptions(),
        title: title,
        text: message,
        input: "text",
        inputPlaceholder: "Alasan penolakan...",
        inputAttributes: {
            autocapitalize: "off",
        },
        showCancelButton: true,
        confirmButtonText: confirmButtonText,
        cancelButtonText: cancelButtonText,
        confirmButtonColor: "#ef4444",
        cancelButtonColor: "#6b7280",
        reverseButtons: true,
        preConfirm: (reason) => {
            if (!reason) {
                Swal.showValidationMessage("Alasan penolakan wajib diisi!");
                return false;
            }
            return reason;
        },
    });
};

// Re-export toast functions
export {
    showSuccessToast,
    showErrorToast,
    showWarningToast,
    showInfoToast,
} from "./toast";
