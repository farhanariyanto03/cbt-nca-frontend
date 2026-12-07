export interface PaginatedMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta?: PaginatedMeta;
}

export interface PaginationParams {
  page?: number;
  per_page?: number;
  search?: string;
  [key: string]: any;
}
