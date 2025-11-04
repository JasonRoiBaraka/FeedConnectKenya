// Seed script to populate FeedConnect database with initial data
import { db } from "./db";
import { users, feedProducts } from "@shared/schema";

async function seed() {
  console.log("🌱 Seeding database...");

  try {
    // Create sample supplier users
    const suppliers = [
      {
        id: "supplier-1",
        email: "supplier1@feedconnect.ke",
        firstName: "Jane",
        lastName: "Wanjiru",
        role: "supplier" as const,
        phoneNumber: "+254712345678",
        location: "Nairobi",
        approvalStatus: "approved" as const,
      },
      {
        id: "supplier-2",
        email: "supplier2@feedconnect.ke",
        firstName: "David",
        lastName: "Mwangi",
        role: "supplier" as const,
        phoneNumber: "+254723456789",
        location: "Nakuru",
        approvalStatus: "approved" as const,
      },
    ];

    for (const supplier of suppliers) {
      await db.insert(users).values(supplier).onConflictDoNothing();
    }

    console.log("✓ Created supplier users");

    // Create sample feed products
    const products = [
      {
        supplierId: "supplier-1",
        name: "Premium Dairy Mix",
        nameKiswahili: "Mchanganyiko wa Juu wa Maziwa",
        description:
          "High-protein dairy feed blend for increased milk production. Contains vitamins A, D, and E.",
        descriptionKiswahili:
          "Mchanganyiko wa protini ya juu wa chakula cha ng'ombe wa maziwa kwa uzalishaji wa maziwa uliozidi. Ina vitamini A, D, na E.",
        category: "Dairy",
        price: "450.00",
        unit: "25kg bag",
        stockQuantity: 150,
        nutritionalInfo: "Protein: 18%, Fat: 5%, Fiber: 8%",
        isActive: 1,
      },
      {
        supplierId: "supplier-1",
        name: "Poultry Layer Feed",
        nameKiswahili: "Chakula cha Kuku wa Mayai",
        description:
          "Complete nutrition for laying hens. Improves egg production and quality.",
        descriptionKiswahili:
          "Lishe kamili kwa kuku wa mayai. Inaboresha uzalishaji na ubora wa mayai.",
        category: "Poultry",
        price: "380.00",
        unit: "20kg bag",
        stockQuantity: 200,
        nutritionalInfo: "Protein: 16%, Calcium: 3.5%, Energy: 2700 kcal/kg",
        isActive: 1,
      },
      {
        supplierId: "supplier-2",
        name: "Goat Fattening Pellets",
        nameKiswahili: "Vidonge vya Kunenepesha Mbuzi",
        description:
          "Specially formulated pellets for rapid goat weight gain. Rich in energy and protein.",
        descriptionKiswahili:
          "Vidonge vilivyotengenezwa maalum kwa kuongeza uzito wa mbuzi haraka. Tajiri katika nishati na protini.",
        category: "Goat",
        price: "420.00",
        unit: "20kg bag",
        stockQuantity: 120,
        nutritionalInfo: "Protein: 14%, Energy: 2600 kcal/kg",
        isActive: 1,
      },
      {
        supplierId: "supplier-2",
        name: "Calf Starter Mix",
        nameKiswahili: "Mchanganyiko wa Kuanza Ndama",
        description:
          "Nutritious starter feed for calves aged 0-3 months. Supports healthy growth.",
        descriptionKiswahili:
          "Chakula cha kuanza chenye lishe kwa ndama wa umri wa miezi 0-3. Inasaidia ukuaji mzuri.",
        category: "Dairy",
        price: "550.00",
        unit: "25kg bag",
        stockQuantity: 80,
        nutritionalInfo: "Protein: 20%, Fat: 6%, Vitamins & Minerals",
        isActive: 1,
      },
      {
        supplierId: "supplier-1",
        name: "Broiler Finisher",
        nameKiswahili: "Chakula cha Kukamilisha Kuku wa Nyama",
        description:
          "High-energy feed for broiler chickens 4-6 weeks old. Promotes rapid growth.",
        descriptionKiswahili:
          "Chakula cha nishati ya juu kwa kuku wa nyama wa wiki 4-6. Inasaidia ukuaji wa haraka.",
        category: "Poultry",
        price: "400.00",
        unit: "20kg bag",
        stockQuantity: 180,
        nutritionalInfo: "Protein: 19%, Energy: 3100 kcal/kg",
        isActive: 1,
      },
      {
        supplierId: "supplier-2",
        name: "Sheep Maintenance Mix",
        nameKiswahili: "Mchanganyiko wa Kudumisha Kondoo",
        description:
          "Balanced nutrition for adult sheep. Maintains health and productivity.",
        descriptionKiswahili:
          "Lishe sawa kwa kondoo wazima. Inahifadhi afya na uzalishaji.",
        category: "Sheep",
        price: "390.00",
        unit: "25kg bag",
        stockQuantity: 100,
        nutritionalInfo: "Protein: 12%, Fiber: 10%, Minerals",
        isActive: 1,
      },
    ];

    for (const product of products) {
      await db.insert(feedProducts).values(product).onConflictDoNothing();
    }

    console.log("✓ Created feed products");
    console.log("🎉 Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
