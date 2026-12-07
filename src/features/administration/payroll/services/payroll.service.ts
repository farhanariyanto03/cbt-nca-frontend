import { api } from "@/lib/axios";
import type {
  Payroll,
  PayrollApiResponse,
  PayrollQueryParams,
  PreviewPayrollParams,
  PreviewPayrollResult,
  GeneratePayrollPayload,
  UpdatePayrollPayload,
  PayPayrollPayload,
} from "../types/payroll.types";

// GET ALL PAYROLLS
export const getAllPayrolls = async (
  params?: PayrollQueryParams
): Promise<PayrollApiResponse<Payroll[]>> => {
  const response = await api.get("/payrolls", { params });
  return response.data;
};

// PREVIEW PAYROLL CALCULATION
export const getPayrollPreview = async (
  params: PreviewPayrollParams
): Promise<PayrollApiResponse<PreviewPayrollResult>> => {
  const response = await api.get("/payrolls/preview", { params });
  return response.data;
};

// GET PAYROLL BY ID
export const getPayrollById = async (
  id: string
): Promise<PayrollApiResponse<Payroll>> => {
  const response = await api.get(`/payrolls/${id}`);
  return response.data;
};

// GENERATE NEW PAYROLL (DRAFT)
export const generatePayroll = async (
  payload: GeneratePayrollPayload
): Promise<PayrollApiResponse<Payroll>> => {
  const response = await api.post("/payrolls", payload);
  return response.data;
};

// UPDATE PAYROLL ADJUSTMENTS (BONUS/DEDUCTIONS)
export const updatePayroll = async (
  id: string,
  payload: UpdatePayrollPayload
): Promise<PayrollApiResponse<Payroll>> => {
  const response = await api.patch(`/payrolls/${id}`, payload);
  return response.data;
};

// PAY PAYROLL & RECORD CASHFLOW
export const payPayroll = async (
  id: string,
  payload: PayPayrollPayload
): Promise<PayrollApiResponse<Payroll>> => {
  const formData = new FormData();
  formData.append("payment_method", payload.payment_method);

  if (payload.bimbel_bank_account_id) {
    formData.append("bimbel_bank_account_id", payload.bimbel_bank_account_id);
  }

  if (payload.payment_date) {
    formData.append("payment_date", payload.payment_date);
  }

  if (payload.payment_proof) {
    formData.append("payment_proof", payload.payment_proof);
  }

  if (payload.notes) {
    formData.append("notes", payload.notes);
  }

  const response = await api.post(`/payrolls/${id}/pay`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

// DELETE PAYROLL
export const deletePayroll = async (
  id: string
): Promise<PayrollApiResponse<null>> => {
  const response = await api.delete(`/payrolls/${id}`);
  return response.data;
};

// FETCH SECURE PAYMENT PROOF IMAGE BLOB (PRIVATE DISK)
export const getPayrollProofBlob = async (payrollId: string): Promise<string> => {
  const response = await api.get(`/payrolls/proof/${payrollId}`, {
    responseType: "blob",
  });
  return URL.createObjectURL(response.data);
};

// OPEN PROOF IMAGE IN NEW TAB
export const openPayrollProof = async (payrollId: string): Promise<void> => {
  const blobUrl = await getPayrollProofBlob(payrollId);
  window.open(blobUrl, "_blank");
};

