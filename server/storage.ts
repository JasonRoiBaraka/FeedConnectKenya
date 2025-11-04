// Reference: Replit Auth integration + PostgreSQL database
import {
  users,
  feedProducts,
  orders,
  orderItems,
  payments,
  deliveries,
  type User,
  type UpsertUser,
  type FeedProduct,
  type InsertFeedProduct,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type Payment,
  type InsertPayment,
  type Delivery,
  type InsertDelivery,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (Required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserApproval(id: string, status: "approved" | "rejected"): Promise<User>;

  // Feed Product operations
  getAllFeeds(): Promise<FeedProduct[]>;
  getFeedById(id: string): Promise<FeedProduct | undefined>;
  getFeedsBySupplier(supplierId: string): Promise<FeedProduct[]>;
  createFeed(feed: InsertFeedProduct): Promise<FeedProduct>;
  updateFeed(id: string, feed: Partial<InsertFeedProduct>): Promise<FeedProduct>;
  deleteFeed(id: string): Promise<void>;

  // Order operations
  createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order>;
  getOrderById(id: string): Promise<Order | undefined>;
  getOrdersByBuyer(buyerId: string): Promise<Order[]>;
  getOrdersBySupplier(supplierId: string): Promise<Order[]>;
  getAllOrders(): Promise<Order[]>;
  updateOrderStatus(id: string, status: Order["status"]): Promise<Order>;

  // Payment operations
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPaymentByOrder(orderId: string): Promise<Payment | undefined>;
  updatePaymentStatus(
    id: string,
    status: Payment["status"],
    receiptNumber?: string
  ): Promise<Payment>;

  // Delivery operations
  createDelivery(delivery: InsertDelivery): Promise<Delivery>;
  getDeliveriesByPartner(partnerId: string): Promise<Delivery[]>;
  getDeliveryByOrder(orderId: string): Promise<Delivery | undefined>;
  updateDeliveryStatus(
    id: string,
    status: Delivery["status"]
  ): Promise<Delivery>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUserApproval(
    id: string,
    status: "approved" | "rejected"
  ): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ approvalStatus: status, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Feed Product operations
  async getAllFeeds(): Promise<FeedProduct[]> {
    return await db
      .select()
      .from(feedProducts)
      .where(eq(feedProducts.isActive, 1))
      .orderBy(desc(feedProducts.createdAt));
  }

  async getFeedById(id: string): Promise<FeedProduct | undefined> {
    const [feed] = await db
      .select()
      .from(feedProducts)
      .where(eq(feedProducts.id, id));
    return feed;
  }

  async getFeedsBySupplier(supplierId: string): Promise<FeedProduct[]> {
    return await db
      .select()
      .from(feedProducts)
      .where(eq(feedProducts.supplierId, supplierId))
      .orderBy(desc(feedProducts.createdAt));
  }

  async createFeed(feed: InsertFeedProduct): Promise<FeedProduct> {
    const [newFeed] = await db
      .insert(feedProducts)
      .values(feed)
      .returning();
    return newFeed;
  }

  async updateFeed(
    id: string,
    feedData: Partial<InsertFeedProduct>
  ): Promise<FeedProduct> {
    const [updated] = await db
      .update(feedProducts)
      .set({ ...feedData, updatedAt: new Date() })
      .where(eq(feedProducts.id, id))
      .returning();
    return updated;
  }

  async deleteFeed(id: string): Promise<void> {
    await db
      .update(feedProducts)
      .set({ isActive: 0 })
      .where(eq(feedProducts.id, id));
  }

  // Order operations
  async createOrder(
    orderData: InsertOrder,
    items: InsertOrderItem[]
  ): Promise<Order> {
    const [order] = await db.insert(orders).values(orderData).returning();

    // Insert order items
    const itemsWithOrderId = items.map((item) => ({
      ...item,
      orderId: order.id,
    }));
    await db.insert(orderItems).values(itemsWithOrderId);

    return order;
  }

  async getOrderById(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrdersByBuyer(buyerId: string): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.buyerId, buyerId))
      .orderBy(desc(orders.createdAt));
  }

  async getOrdersBySupplier(supplierId: string): Promise<Order[]> {
    // Get orders that contain products from this supplier
    const ordersWithSupplierProducts = await db
      .selectDistinct({ order: orders })
      .from(orders)
      .innerJoin(orderItems, eq(orders.id, orderItems.orderId))
      .innerJoin(feedProducts, eq(orderItems.productId, feedProducts.id))
      .where(eq(feedProducts.supplierId, supplierId))
      .orderBy(desc(orders.createdAt));

    return ordersWithSupplierProducts.map((row) => row.order);
  }

  async getAllOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async updateOrderStatus(id: string, status: Order["status"]): Promise<Order> {
    const [updated] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updated;
  }

  // Payment operations
  async createPayment(paymentData: InsertPayment): Promise<Payment> {
    const [payment] = await db
      .insert(payments)
      .values(paymentData)
      .returning();
    return payment;
  }

  async getPaymentByOrder(orderId: string): Promise<Payment | undefined> {
    const [payment] = await db
      .select()
      .from(payments)
      .where(eq(payments.orderId, orderId));
    return payment;
  }

  async updatePaymentStatus(
    id: string,
    status: Payment["status"],
    receiptNumber?: string
  ): Promise<Payment> {
    const [updated] = await db
      .update(payments)
      .set({
        status,
        mpesaReceiptNumber: receiptNumber,
        transactionDate: status === "completed" ? new Date() : undefined,
      })
      .where(eq(payments.id, id))
      .returning();
    return updated;
  }

  // Delivery operations
  async createDelivery(deliveryData: InsertDelivery): Promise<Delivery> {
    const [delivery] = await db
      .insert(deliveries)
      .values(deliveryData)
      .returning();
    return delivery;
  }

  async getDeliveriesByPartner(partnerId: string): Promise<Delivery[]> {
    return await db
      .select()
      .from(deliveries)
      .where(eq(deliveries.deliveryPartnerId, partnerId))
      .orderBy(desc(deliveries.createdAt));
  }

  async getDeliveryByOrder(orderId: string): Promise<Delivery | undefined> {
    const [delivery] = await db
      .select()
      .from(deliveries)
      .where(eq(deliveries.orderId, orderId));
    return delivery;
  }

  async updateDeliveryStatus(
    id: string,
    status: Delivery["status"]
  ): Promise<Delivery> {
    const updateData: any = {
      status,
      updatedAt: new Date(),
    };

    if (status === "delivered") {
      updateData.actualDeliveryDate = new Date();
    }

    const [updated] = await db
      .update(deliveries)
      .set(updateData)
      .where(eq(deliveries.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
