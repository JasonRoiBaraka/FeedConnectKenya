// Reference: Replit Auth integration
import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertFeedProductSchema, insertOrderSchema, insertPaymentSchema, insertDeliverySchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // ==================== Feed Products Routes ====================
  
  // Get all feeds (public for farmers)
  app.get("/api/feeds", isAuthenticated, async (req, res) => {
    try {
      const feeds = await storage.getAllFeeds();
      res.json(feeds);
    } catch (error) {
      console.error("Error fetching feeds:", error);
      res.status(500).json({ message: "Failed to fetch feeds" });
    }
  });

  // Get feeds by supplier
  app.get("/api/feeds/my-products", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "supplier") {
        return res.status(403).json({ message: "Only suppliers can access this endpoint" });
      }

      const feeds = await storage.getFeedsBySupplier(userId);
      res.json(feeds);
    } catch (error) {
      console.error("Error fetching supplier products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  // Create feed product (suppliers only)
  app.post("/api/feeds", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "supplier") {
        return res.status(403).json({ message: "Only suppliers can create products" });
      }

      const feedData = insertFeedProductSchema.parse({
        ...req.body,
        supplierId: userId,
      });

      const feed = await storage.createFeed(feedData);
      res.json(feed);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating feed:", error);
      res.status(500).json({ message: "Failed to create feed" });
    }
  });

  // Update feed product
  app.patch("/api/feeds/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const feedId = req.params.id;
      
      const feed = await storage.getFeedById(feedId);
      if (!feed || feed.supplierId !== userId) {
        return res.status(404).json({ message: "Feed not found or not authorized" });
      }

      const updated = await storage.updateFeed(feedId, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating feed:", error);
      res.status(500).json({ message: "Failed to update feed" });
    }
  });

  // ==================== Order Routes ====================

  // Get user's orders (farmers)
  app.get("/api/orders/my-orders", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const orders = await storage.getOrdersByBuyer(userId);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Get supplier's orders
  app.get("/api/orders/supplier-orders", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "supplier") {
        return res.status(403).json({ message: "Only suppliers can access this endpoint" });
      }

      const orders = await storage.getOrdersBySupplier(userId);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching supplier orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Create order
  app.post("/api/orders", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const { items, ...orderData } = req.body;
      
      const orderToInsert = insertOrderSchema.parse({
        ...orderData,
        buyerId: userId,
      });

      const order = await storage.createOrder(orderToInsert, items || []);
      res.json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Update order status
  app.patch("/api/orders/:id/status", isAuthenticated, async (req: any, res) => {
    try {
      const orderId = req.params.id;
      const { status } = req.body;

      const updated = await storage.updateOrderStatus(orderId, status);
      res.json(updated);
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  // ==================== Payment Routes ====================

  // Create M-Pesa payment
  app.post("/api/payments/mpesa", isAuthenticated, async (req: any, res) => {
    try {
      const paymentData = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment(paymentData);

      // Simulate STK push - in production, this would call Daraja API
      setTimeout(async () => {
        const receiptNumber = `MPE${Math.random().toString(36).substring(2, 11).toUpperCase()}`;
        await storage.updatePaymentStatus(payment.id, "completed", receiptNumber);
      }, 3000);

      res.json(payment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating payment:", error);
      res.status(500).json({ message: "Failed to create payment" });
    }
  });

  // Get payment status
  app.get("/api/payments/order/:orderId", isAuthenticated, async (req, res) => {
    try {
      const payment = await storage.getPaymentByOrder(req.params.orderId);
      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      console.error("Error fetching payment:", error);
      res.status(500).json({ message: "Failed to fetch payment" });
    }
  });

  // ==================== Delivery Routes ====================

  // Get deliveries assigned to partner
  app.get("/api/deliveries/assigned", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "delivery_partner") {
        return res.status(403).json({ message: "Only delivery partners can access this endpoint" });
      }

      const deliveries = await storage.getDeliveriesByPartner(userId);
      res.json(deliveries);
    } catch (error) {
      console.error("Error fetching deliveries:", error);
      res.status(500).json({ message: "Failed to fetch deliveries" });
    }
  });

  // Create delivery
  app.post("/api/deliveries", isAuthenticated, async (req: any, res) => {
    try {
      const deliveryData = insertDeliverySchema.parse(req.body);
      const delivery = await storage.createDelivery(deliveryData);
      res.json(delivery);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating delivery:", error);
      res.status(500).json({ message: "Failed to create delivery" });
    }
  });

  // Update delivery status
  app.patch("/api/deliveries/:id/status", isAuthenticated, async (req: any, res) => {
    try {
      const deliveryId = req.params.id;
      const { status } = req.body;

      const updated = await storage.updateDeliveryStatus(deliveryId, status);
      
      // Update order status when delivery is completed
      if (status === "delivered") {
        const delivery = await storage.getDeliveryByOrder(updated.orderId);
        if (delivery) {
          await storage.updateOrderStatus(updated.orderId, "delivered");
        }
      }

      res.json(updated);
    } catch (error) {
      console.error("Error updating delivery status:", error);
      res.status(500).json({ message: "Failed to update delivery status" });
    }
  });

  // ==================== Admin Routes ====================

  // Get all users (admin only)
  app.get("/api/admin/users", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Get all orders (admin only)
  app.get("/api/admin/orders", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const orders = await storage.getAllOrders();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Approve or reject user
  app.patch("/api/admin/users/:id/approval", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const targetUserId = req.params.id;
      const { status } = req.body; // 'approved' or 'rejected'

      if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid approval status" });
      }

      const updated = await storage.updateUserApproval(targetUserId, status);
      res.json(updated);
    } catch (error) {
      console.error("Error updating user approval:", error);
      res.status(500).json({ message: "Failed to update user approval" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
