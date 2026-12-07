import { z } from "zod";

export const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const recurringDaySchema = z.object({
  day: z.string().min(1, "Hari wajib dipilih"),
  start_time: z
    .string()
    .min(1, "Jam mulai wajib diisi")
    .regex(timeRegex, "Format HH:mm (contoh: 08:30)"),
  end_time: z
    .string()
    .min(1, "Jam selesai wajib diisi")
    .regex(timeRegex, "Format HH:mm (contoh: 10:00)"),
  class_type: z.enum(["offline", "online"]).optional(),
  room_or_link: z.string().max(500).optional().nullable().or(z.literal("")),
});

export const batchScheduleSchema = z.object({
  teaching_date: z.string().min(1, "Tanggal wajib diisi"),
  start_time: z
    .string()
    .min(1, "Jam mulai wajib diisi")
    .regex(timeRegex, "Format HH:mm (contoh: 08:30)"),
  end_time: z
    .string()
    .min(1, "Jam selesai wajib diisi")
    .regex(timeRegex, "Format HH:mm (contoh: 10:00)"),
  class_type: z.enum(["offline", "online"]).optional(),
  room_or_link: z.string().max(500).optional().nullable().or(z.literal("")),
  title: z.string().max(255).optional().nullable().or(z.literal("")),
});

export const teachingScheduleFormSchema = z
  .object({
    schedule_mode: z.enum(["single", "recurring", "batch"]),
    tentor_id: z.string().min(1, "Tentor wajib dipilih"),
    program_id: z.string().min(1, "Program wajib dipilih"),
    modul_id: z.string().optional().nullable().or(z.literal("")),
    title: z
      .string()
      .min(1, "Judul jadwal mengajar wajib diisi")
      .max(255, "Judul tidak boleh melebihi 255 karakter"),
    class_type: z.enum(["offline", "online"], {
      message: "Tipe kelas wajib dipilih (offline/online)",
    }),
    room_or_link: z
      .string()
      .max(500, "Ruang atau tautan maksimal 500 karakter")
      .optional()
      .nullable()
      .or(z.literal("")),
    status: z.enum(["scheduled", "ongoing", "completed", "cancelled"]),
    notes: z.string().optional().nullable().or(z.literal("")),

    // Mode: Single
    teaching_date: z.string().optional().nullable().or(z.literal("")),
    start_time: z.string().optional().nullable().or(z.literal("")),
    end_time: z.string().optional().nullable().or(z.literal("")),

    // Mode: Recurring (pola mingguan / hari)
    start_date: z.string().optional().nullable().or(z.literal("")),
    end_date: z.string().optional().nullable().or(z.literal("")),
    days: z.array(recurringDaySchema),

    // Mode: Batch (daftar beberapa tanggal)
    schedules: z.array(batchScheduleSchema),

    // Edit option: update recurring group
    update_group: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.schedule_mode === "single") {
      if (!data.teaching_date || data.teaching_date.trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Tanggal mengajar wajib diisi",
          path: ["teaching_date"],
        });
      }
      if (!data.start_time || !timeRegex.test(data.start_time)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Format jam mulai harus HH:mm (contoh: 08:30)",
          path: ["start_time"],
        });
      }
      if (!data.end_time || !timeRegex.test(data.end_time)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Format jam selesai harus HH:mm (contoh: 10:00)",
          path: ["end_time"],
        });
      }
      if (
        data.start_time &&
        data.end_time &&
        timeRegex.test(data.start_time) &&
        timeRegex.test(data.end_time) &&
        data.end_time <= data.start_time
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Jam selesai harus setelah jam mulai",
          path: ["end_time"],
        });
      }
    } else if (data.schedule_mode === "recurring") {
      if (!data.start_date || data.start_date.trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Tanggal awal periode wajib diisi",
          path: ["start_date"],
        });
      }
      if (!data.end_date || data.end_date.trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Tanggal akhir periode wajib diisi",
          path: ["end_date"],
        });
      }
      if (
        data.start_date &&
        data.end_date &&
        data.end_date < data.start_date
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Tanggal akhir harus sama atau setelah tanggal awal",
          path: ["end_date"],
        });
      }
      if (!data.days || data.days.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Pilih minimal 1 hari mengajar untuk jadwal berulang",
          path: ["days"],
        });
      } else {
        data.days.forEach((dayItem, index) => {
          if (
            dayItem.start_time &&
            dayItem.end_time &&
            dayItem.end_time <= dayItem.start_time
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `Jam selesai hari ${dayItem.day} harus setelah jam mulai`,
              path: ["days", index, "end_time"],
            });
          }
        });
      }
    } else if (data.schedule_mode === "batch") {
      if (!data.schedules || data.schedules.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Tambahkan minimal 1 baris jadwal",
          path: ["schedules"],
        });
      } else {
        data.schedules.forEach((item, index) => {
          if (!item.teaching_date) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Tanggal wajib diisi",
              path: ["schedules", index, "teaching_date"],
            });
          }
          if (
            item.start_time &&
            item.end_time &&
            item.end_time <= item.start_time
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `Jam selesai baris ke-${index + 1} harus setelah jam mulai`,
              path: ["schedules", index, "end_time"],
            });
          }
        });
      }
    }
  });

export type TeachingScheduleFormValues = z.infer<typeof teachingScheduleFormSchema>;
export type CreateTeachingScheduleValues = TeachingScheduleFormValues;
export type UpdateTeachingScheduleValues = TeachingScheduleFormValues;
