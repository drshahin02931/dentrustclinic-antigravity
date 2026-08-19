import { createInsertSchema } from "drizzle-zod";
import {
  boolean,
  date,
  integer,
  numeric,
  pgTable,
  text,
  time,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { z } from "zod/v4";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const branchesTable = pgTable("branches", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  phone: text("phone"),
  createdAt: timestamps.createdAt,
  updatedAt: timestamps.updatedAt,
});

export const patientsTable = pgTable("patients", {
  id: uuid("id").primaryKey().defaultRandom(),
  nationalId: text("national_id").notNull().unique(),
  passwordHash: text("password_hash"),
  name: text("name").notNull(),
  age: integer("age"),
  dateOfBirth: date("date_of_birth", { mode: "string" }),
  phone: text("phone").notNull(),
  address: text("address"),
  maritalStatus: text("marital_status"),
  registeredBy: text("registered_by").notNull().default("self"),
  branchId: uuid("branch_id").references(() => branchesTable.id),
  profileSlug: text("profile_slug").notNull().unique(),
  createdAt: timestamps.createdAt,
  updatedAt: timestamps.updatedAt,
});

export const specialtiesTable = pgTable("specialties", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description"),
  branchId: uuid("branch_id").references(() => branchesTable.id),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamps.createdAt,
  updatedAt: timestamps.updatedAt,
});

export const doctorsTable = pgTable("doctors", {
  id: uuid("id").primaryKey().defaultRandom(),
  username: text("username").notNull().unique(),
  name: text("name").notNull(),
  photoUrl: text("photo_url"),
  bio: text("bio"),
  specialtyId: uuid("specialty_id")
    .notNull()
    .references(() => specialtiesTable.id),
  branchId: uuid("branch_id")
    .notNull()
    .references(() => branchesTable.id),
  consultationPrice: numeric("consultation_price", {
    precision: 10,
    scale: 2,
  }),
  discountedPrice: numeric("discounted_price", {
    precision: 10,
    scale: 2,
  }),
  sessionDurationMinutes: integer("session_duration_minutes")
    .notNull()
    .default(30),
  roomNumber: text("room_number"),
  averageRating: numeric("average_rating", { precision: 3, scale: 2 })
    .notNull()
    .default("0"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamps.createdAt,
  updatedAt: timestamps.updatedAt,
});

export const appointmentsTable = pgTable("appointments", {
  id: uuid("id").primaryKey().defaultRandom(),
  patientId: uuid("patient_id")
    .notNull()
    .references(() => patientsTable.id),
  doctorId: uuid("doctor_id")
    .notNull()
    .references(() => doctorsTable.id),
  branchId: uuid("branch_id")
    .notNull()
    .references(() => branchesTable.id),
  appointmentDate: date("appointment_date", { mode: "string" }).notNull(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  serviceType: text("service_type").notNull().default("consultation"),
  status: text("status").notNull().default("pending"),
  queuePosition: integer("queue_position"),
  bookedBy: text("booked_by").notNull().default("patient_online"),
  createdAt: timestamps.createdAt,
  updatedAt: timestamps.updatedAt,
});

export const paymentsTable = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  patientId: uuid("patient_id")
    .notNull()
    .references(() => patientsTable.id),
  appointmentId: uuid("appointment_id").references(() => appointmentsTable.id),
  totalDue: numeric("total_due", { precision: 10, scale: 2 }).notNull(),
  paidAmount: numeric("paid_amount", { precision: 10, scale: 2 })
    .notNull()
    .default("0"),
  remaining: numeric("remaining", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: text("payment_method"),
  status: text("status").notNull().default("open"),
  createdAt: timestamps.createdAt,
  updatedAt: timestamps.updatedAt,
});

export const prescriptionsTable = pgTable("prescriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  patientId: uuid("patient_id")
    .notNull()
    .references(() => patientsTable.id),
  doctorId: uuid("doctor_id").references(() => doctorsTable.id),
  type: text("type").notNull().default("open"),
  expiryDate: date("expiry_date", { mode: "string" }),
  printedName: text("printed_name"),
  printedPhone: text("printed_phone"),
  createdAt: timestamps.createdAt,
  updatedAt: timestamps.updatedAt,
});

export const prescriptionItemsTable = pgTable("prescription_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  prescriptionId: uuid("prescription_id")
    .notNull()
    .references(() => prescriptionsTable.id),
  medicationName: text("medication_name").notNull(),
  dosage: text("dosage"),
  instructions: text("instructions"),
  createdAt: timestamps.createdAt,
  updatedAt: timestamps.updatedAt,
});

export const insertBranchSchema = createInsertSchema(branchesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertPatientSchema = createInsertSchema(patientsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertSpecialtySchema = createInsertSchema(specialtiesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertDoctorSchema = createInsertSchema(doctorsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertAppointmentSchema = createInsertSchema(
  appointmentsTable,
).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPaymentSchema = createInsertSchema(paymentsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertPrescriptionSchema = createInsertSchema(
  prescriptionsTable,
).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPrescriptionItemSchema = createInsertSchema(
  prescriptionItemsTable,
).omit({ id: true, createdAt: true, updatedAt: true });

export type Branch = typeof branchesTable.$inferSelect;
export type Patient = typeof patientsTable.$inferSelect;
export type Specialty = typeof specialtiesTable.$inferSelect;
export type Doctor = typeof doctorsTable.$inferSelect;
export type Appointment = typeof appointmentsTable.$inferSelect;
export type Payment = typeof paymentsTable.$inferSelect;
export type Prescription = typeof prescriptionsTable.$inferSelect;
export type PrescriptionItem = typeof prescriptionItemsTable.$inferSelect;
export type InsertBranch = z.infer<typeof insertBranchSchema>;
export type InsertPatient = z.infer<typeof insertPatientSchema>;
export type InsertSpecialty = z.infer<typeof insertSpecialtySchema>;
export type InsertDoctor = z.infer<typeof insertDoctorSchema>;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type InsertPrescription = z.infer<typeof insertPrescriptionSchema>;
export type InsertPrescriptionItem = z.infer<typeof insertPrescriptionItemSchema>;