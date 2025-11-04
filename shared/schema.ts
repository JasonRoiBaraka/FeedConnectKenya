// FeedConnect Schema - Bilingual Platform for Kenyan Farmers
// Reference: Replit Auth integration for users table
import { sql } from "drizzle-orm";
import {
  pgTable,
  varchar,
  text,
  integer,
  decimal,
  timestamp,
  index,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

// Enums
export const userRoleEnum = pgEnum("user_role", [
  "farmer",
  "supplier",
  "delivery_partner",
  "admin",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "in_transit",
  "delivered",
  "cancelled",
]);

export const deliveryStatusEnum = pgEnum("delivery_status", [
  "assigned",
  "picked_up",
  "in_transit",
  "delivered",
  "failed",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "processing",
  "completed",
  "failed",
  "refunded",
]);

export const approvalStatusEnum = pgEnum("approval_status", [
  "pending",
  "approved",
  "rejected",
]);

// Users table - Required for Replit Auth with role extension
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").notNull().default("farmer"),
  phoneNumber: varchar("phone_number"),
  location: varchar("location"),
  approvalStatus: approvalStatusEnum("approval_status")
    .notNull()
    .default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  ordersAsBuyer: many(orders, { relationName: "buyer" }),
  productsAsSupplier: many(feedProducts, { relationName: "supplier" }),
  deliveriesAsPartner: many(deliveries, { relationName: "deliveryPartner" }),
}));

export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;

// Feed Products table
export const feedProducts = pgTable("feed_products", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  supplierId: varchar("supplier_id")
    .notNull()
    .references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  nameKiswahili: varchar("name_kiswahili", { length: 255 }),
  description: text("description"),
  descriptionKiswahili: text("description_kiswahili"),
  category: varchar("category", { length: 100 }).notNull(), // e.g., "Dairy", "Poultry", "Mixed"
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  unit: varchar("unit", { length: 50 }).notNull(), // e.g., "kg", "bag", "sack"
  stockQuantity: integer("stock_quantity").notNull().default(0),
  imageUrl: varchar("image_url"),
  nutritionalInfo: text("nutritional_info"),
  isActive: integer("is_active").notNull().default(1), // 1 = active, 0 = inactive
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const feedProductsRelations = relations(feedProducts, ({ one, many }) => ({
  supplier: one(users, {
    fields: [feedProducts.supplierId],
    references: [users.id],
    relationName: "supplier",
  }),
  orderItems: many(orderItems),
}));

export const insertFeedProductSchema = createInsertSchema(feedProducts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type FeedProduct = typeof feedProducts.$inferSelect;
export type InsertFeedProduct = z.infer<typeof insertFeedProductSchema>;

// Orders table
export const orders = pgTable("orders", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  buyerId: varchar("buyer_id")
    .notNull()
    .references(() => users.id),
  status: orderStatusEnum("status").notNull().default("pending"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  deliveryAddress: text("delivery_address").notNull(),
  deliveryPhone: varchar("delivery_phone", { length: 20 }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const ordersRelations = relations(orders, ({ one, many }) => ({
  buyer: one(users, {
    fields: [orders.buyerId],
    references: [users.id],
    relationName: "buyer",
  }),
  items: many(orderItems),
  payment: one(payments),
  delivery: one(deliveries),
}));

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

// Order Items table (junction table for orders and products)
export const orderItems = pgTable("order_items", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  orderId: varchar("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: varchar("product_id")
    .notNull()
    .references(() => feedProducts.id),
  quantity: integer("quantity").notNull(),
  priceAtTime: decimal("price_at_time", { precision: 10, scale: 2 }).notNull(),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
});

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(feedProducts, {
    fields: [orderItems.productId],
    references: [feedProducts.id],
  }),
}));

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

// Payments table
export const payments = pgTable("payments", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  orderId: varchar("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  mpesaReceiptNumber: varchar("mpesa_receipt_number", { length: 100 }),
  status: paymentStatusEnum("status").notNull().default("pending"),
  transactionDate: timestamp("transaction_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id],
  }),
}));

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;

// Deliveries table
export const deliveries = pgTable("deliveries", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  orderId: varchar("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  deliveryPartnerId: varchar("delivery_partner_id").references(() => users.id),
  status: deliveryStatusEnum("status").notNull().default("assigned"),
  pickupAddress: text("pickup_address"),
  deliveryAddress: text("delivery_address").notNull(),
  estimatedDeliveryDate: timestamp("estimated_delivery_date"),
  actualDeliveryDate: timestamp("actual_delivery_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const deliveriesRelations = relations(deliveries, ({ one }) => ({
  order: one(orders, {
    fields: [deliveries.orderId],
    references: [orders.id],
  }),
  deliveryPartner: one(users, {
    fields: [deliveries.deliveryPartnerId],
    references: [users.id],
    relationName: "deliveryPartner",
  }),
}));

export const insertDeliverySchema = createInsertSchema(deliveries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Delivery = typeof deliveries.$inferSelect;
export type InsertDelivery = z.infer<typeof insertDeliverySchema>;
