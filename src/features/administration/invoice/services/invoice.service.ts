import { api } from "@/lib/axios";
import type {
  Invoice,
  Payment,
  InvoiceApiResponse,
  InvoiceStats,
  InvoiceQueryParams,
  CreateInvoicePayload,
  UpdateInvoicePayload,
  GenerateMonthlyInvoicePayload,
  GenerateMonthlyResult,
  SubmitPaymentPayload,
  RecordCashPaymentPayload,
  VerifyPaymentPayload,
} from "../types/invoice.types";

// GET ALL INVOICES
export const getAllInvoices = async (
  params?: InvoiceQueryParams
): Promise<InvoiceApiResponse<Invoice[]>> => {
  const response = await api.get("/invoices", { params });
  return response.data;
};

// GET INVOICE STATS
export const getInvoiceStats = async (
  billing_period?: string
): Promise<InvoiceApiResponse<InvoiceStats>> => {
  const response = await api.get("/invoices/stats", {
    params: billing_period ? { billing_period } : undefined,
  });
  return response.data;
};

// GET INVOICE BY ID
export const getInvoiceById = async (
  id: string
): Promise<InvoiceApiResponse<Invoice>> => {
  const response = await api.get(`/invoices/${id}`);
  return response.data;
};

// CREATE INVOICE
export const createInvoice = async (
  payload: CreateInvoicePayload
): Promise<InvoiceApiResponse<Invoice>> => {
  const response = await api.post("/invoices", payload);
  return response.data;
};

// UPDATE INVOICE
export const updateInvoice = async (
  id: string,
  payload: UpdateInvoicePayload
): Promise<InvoiceApiResponse<Invoice>> => {
  const response = await api.put(`/invoices/${id}`, payload);
  return response.data;
};

// DELETE INVOICE
export const deleteInvoice = async (
  id: string
): Promise<InvoiceApiResponse<{ id?: string } | null>> => {
  const response = await api.delete(`/invoices/${id}`);
  return response.data;
};

// GENERATE MONTHLY INVOICES (MASS BILLING)
export const generateMonthlyInvoices = async (
  payload: GenerateMonthlyInvoicePayload
): Promise<InvoiceApiResponse<GenerateMonthlyResult>> => {
  const response = await api.post("/invoices/generate-monthly", payload);
  return response.data;
};

// SUBMIT PAYMENT PROOF (STUDENT)
export const submitPayment = async (
  payload: SubmitPaymentPayload
): Promise<InvoiceApiResponse<Payment>> => {
  const formData = new FormData();
  if (payload.items && payload.items.length > 0) {
    payload.items.forEach((item, index) => {
      formData.append(`items[${index}][invoice_id]`, item.invoice_id);
      formData.append(`items[${index}][paid_amount]`, String(item.paid_amount));
    });
  } else if (payload.invoice_ids && payload.invoice_ids.length > 0) {
    payload.invoice_ids.forEach((id) => {
      formData.append("invoice_ids[]", id);
    });
  } else if (payload.invoice_id) {
    formData.append("invoice_id", payload.invoice_id);
  }
  formData.append("paid_amount", String(payload.paid_amount));

  if (payload.bimbel_bank_account_id) {
    formData.append("bimbel_bank_account_id", payload.bimbel_bank_account_id);
  }
  if (payload.payment_method) {
    formData.append("payment_method", payload.payment_method);
  }
  if (payload.bank_sender) {
    formData.append("bank_sender", payload.bank_sender);
  }
  if (payload.account_sender_name) {
    formData.append("account_sender_name", payload.account_sender_name);
  }
  if (payload.payment_date) {
    formData.append("payment_date", payload.payment_date);
  }
  if (payload.notes) {
    formData.append("notes", payload.notes);
  }
  if (payload.proof_file) {
    formData.append("proof_file", payload.proof_file);
  }

  const response = await api.post("/payments/submit", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

// RECORD CASH PAYMENT (ADMIN)
export const recordCashPayment = async (
  payload: RecordCashPaymentPayload
): Promise<InvoiceApiResponse<Payment>> => {
  const response = await api.post("/payments/record-cash", payload);
  return response.data;
};

// VERIFY PAYMENT (ADMIN: APPROVE OR REJECT)
export const verifyPayment = async (
  id: string,
  payload: VerifyPaymentPayload
): Promise<InvoiceApiResponse<Payment>> => {
  const response = await api.put(`/payments/${id}/verify`, payload);
  return response.data;
};

// FETCH PAYMENT PROOF BLOB (FOR SECURE ACCESS TO PRIVATE STORAGE)
export const getPaymentProofBlob = async (paymentId: string): Promise<string> => {
  const response = await api.get(`/payments/${paymentId}/proof`, {
    responseType: "blob",
  });
  return URL.createObjectURL(response.data);
};

// OPEN PAYMENT PROOF IN NEW TAB SECURELY VIA BLOB URL
export const openPaymentProof = async (paymentId: string): Promise<void> => {
  const blobUrl = await getPaymentProofBlob(paymentId);
  window.open(blobUrl, "_blank");
};
