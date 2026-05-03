import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import {
  usersTable, companiesTable, driversTable, vehiclesTable,
  trailersTable, loadsTable, customersTable, maintenanceOrdersTable,
  subscriptionsTable,
} from "@workspace/db";

const router = Router();

router.get("/admin-init", async (req: any, res: any) => {
  try {
    const bcrypt = await import("bcryptjs");
    const hash = await bcrypt.hash("password", 10);
    const existing = await db.select().from(usersTable).limit(1);
    if (existing.length === 0) {
      await db.insert(usersTable).values({
        email: "admin@biterlogistics.com",
        passwordHash: hash,
        firstName: "System",
        lastName: "Admin",
        role: "admin",
        isActive: true,
      });
      return res.json({ ok: true, created: true, message: "Admin user created: admin@biterlogistics.com / password" });
    }
    return res.json({ ok: true, created: false, message: "Users already exist" });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req: any, res: any) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: "Unauthorized" });

  try {
    const hash = await bcrypt.hash("password", 10);

    // Upsert admin only if no users exist
    const existing = await db.select().from(usersTable).limit(1);
    if (existing.length === 0) {
      await db.insert(usersTable).values({
        email: "admin@biterlogistics.com",
        passwordHash: hash,
        firstName: "System",
        lastName: "Admin",
        role: "admin",
        isActive: true,
      });
    }

    // Companies
    const [company1] = await db.insert(companiesTable).values([
      {
        name: "BITER Logistics Inc.",
        address: "123 Freight Ave, Chicago, IL 60601",
        phone: "+1-312-555-0100",
        email: "ops@biterlogistics.com",
        dotNumber: "DOT-3421987",
        mcNumber: "MC-821456",
      },
      {
        name: "Global Haul Partners",
        address: "456 Transport Blvd, Dallas, TX 75201",
        phone: "+1-214-555-0200",
        email: "info@globalhaul.com",
        dotNumber: "DOT-2987654",
        mcNumber: "MC-654321",
      },
    ]).onConflictDoNothing().returning();

    const companyId = company1?.id ?? 1;

    // Drivers
    await db.insert(driversTable).values([
      { firstName: "Marcus",  lastName: "Johnson",   email: "m.johnson@biterlogistics.com",  phone: "+1-312-555-0301", licenseNumber: "IL-CDL-441892", licenseClass: "A", licenseExpiry: "2026-08-15", status: "active",   companyId },
      { firstName: "Sarah",   lastName: "Williams",  email: "s.williams@biterlogistics.com", phone: "+1-312-555-0302", licenseNumber: "TX-CDL-229874", licenseClass: "A", licenseExpiry: "2025-12-31", status: "active",   companyId },
      { firstName: "Carlos",  lastName: "Mendez",    email: "c.mendez@biterlogistics.com",   phone: "+1-312-555-0303", licenseNumber: "CA-CDL-887312", licenseClass: "A", licenseExpiry: "2027-03-20", status: "active",   companyId },
      { firstName: "Aisha",   lastName: "Rahman",    email: "a.rahman@biterlogistics.com",   phone: "+1-312-555-0304", licenseNumber: "FL-CDL-554219", licenseClass: "B", licenseExpiry: "2026-06-30", status: "active",   companyId },
      { firstName: "James",   lastName: "Okafor",    email: "j.okafor@biterlogistics.com",   phone: "+1-312-555-0305", licenseNumber: "NY-CDL-772813", licenseClass: "A", licenseExpiry: "2026-11-14", status: "on_duty",  companyId },
      { firstName: "Elena",   lastName: "Petrova",   email: "e.petrova@biterlogistics.com",  phone: "+1-312-555-0306", licenseNumber: "OH-CDL-334521", licenseClass: "A", licenseExpiry: "2025-09-30", status: "off_duty", companyId },
      { firstName: "David",   lastName: "Kim",       email: "d.kim@biterlogistics.com",      phone: "+1-312-555-0307", licenseNumber: "WA-CDL-991234", licenseClass: "A", licenseExpiry: "2027-01-15", status: "active",   companyId },
      { firstName: "Fatima",  lastName: "Al-Rashid", email: "f.alrashid@biterlogistics.com", phone: "+1-312-555-0308", licenseNumber: "GA-CDL-662108", licenseClass: "A", licenseExpiry: "2026-04-22", status: "active",   companyId },
    ]).onConflictDoNothing();

    // Vehicles — use currentMileage (not mileage)
    await db.insert(vehiclesTable).values([
      { make: "Peterbilt",     model: "579",      year: 2023, vin: "1XPBDP9X4ND123456",  licensePlate: "IL-TRK-8821", status: "active",      companyId, currentMileage: 124500 },
      { make: "Kenworth",      model: "T680",     year: 2022, vin: "2XKJD69X3MK234567",  licensePlate: "TX-TRK-5512", status: "active",      companyId, currentMileage: 198700 },
      { make: "Freightliner",  model: "Cascadia", year: 2023, vin: "3AKJGLD56NSGJ8901",  licensePlate: "CA-TRK-4430", status: "active",      companyId, currentMileage: 87200  },
      { make: "Volvo",         model: "VNL860",   year: 2021, vin: "4V4NC9EH3LN456789",  licensePlate: "FL-TRK-3317", status: "maintenance", companyId, currentMileage: 312400 },
      { make: "International", model: "LT",       year: 2022, vin: "1HSXSAPR9NH567890",  licensePlate: "NY-TRK-9905", status: "active",      companyId, currentMileage: 156800 },
      { make: "Mack",          model: "Anthem",   year: 2023, vin: "1M1AN4GY9NM678901",  licensePlate: "OH-TRK-7743", status: "active",      companyId, currentMileage: 63400  },
    ]).onConflictDoNothing();

    // Trailers — use trailerNumber + trailerType (both NOT NULL)
    await db.insert(trailersTable).values([
      { trailerNumber: "TRL-0011", trailerType: "dry_van", length: 53, vin: "1JJV532W1NL100001", licensePlate: "IL-TRL-0011", status: "active",    companyId },
      { trailerNumber: "TRL-0022", trailerType: "reefer",  length: 48, vin: "1GRAA0622MB100002", licensePlate: "TX-TRL-0022", status: "active",    companyId },
      { trailerNumber: "TRL-0033", trailerType: "flatbed", length: 48, vin: "1UYVS2537PM100003", licensePlate: "CA-TRL-0033", status: "active",    companyId },
      { trailerNumber: "TRL-0044", trailerType: "dry_van", length: 53, vin: "1DW1A2325LB100004", licensePlate: "FL-TRL-0044", status: "available", companyId },
      { trailerNumber: "TRL-0055", trailerType: "tanker",  length: 40, vin: "1HTMMAAM5LH100005", licensePlate: "NY-TRL-0055", status: "active",    companyId },
    ]).onConflictDoNothing();

    // Customers — use companyName (not name)
    await db.insert(customersTable).values([
      { companyName: "Amazon Freight Partners",  type: "shipper",           email: "freight@amazon.com",    phone: "+1-206-555-1000", city: "Seattle",     state: "WA", country: "US", creditLimit: "500000.00" },
      { companyName: "Walmart Transportation",   type: "shipper",           email: "transport@walmart.com", phone: "+1-479-555-2000", city: "Bentonville", state: "AR", country: "US", creditLimit: "750000.00" },
      { companyName: "Coyote Logistics",         type: "broker",            email: "ops@coyote.com",        phone: "+1-312-555-3000", city: "Chicago",     state: "IL", country: "US", creditLimit: "200000.00" },
      { companyName: "Echo Global Logistics",    type: "broker",            email: "carrier@echo.com",      phone: "+1-312-555-4000", city: "Chicago",     state: "IL", country: "US", creditLimit: "150000.00" },
      { companyName: "Home Depot Distribution",  type: "consignee",         email: "dc@homedepot.com",      phone: "+1-770-555-5000", city: "Atlanta",     state: "GA", country: "US", creditLimit: "0.00"      },
      { companyName: "Target Corporation",       type: "shipper",           email: "freight@target.com",    phone: "+1-612-555-6000", city: "Minneapolis", state: "MN", country: "US", creditLimit: "400000.00" },
      { companyName: "FedEx Freight",            type: "broker",            email: "ops@fedexfreight.com",  phone: "+1-901-555-7000", city: "Memphis",     state: "TN", country: "US", creditLimit: "300000.00" },
      { companyName: "Maersk Logistics USA",     type: "freight_forwarder", email: "usa@maersk.com",        phone: "+1-201-555-8000", city: "New York",    state: "NY", country: "US", creditLimit: "600000.00" },
    ] as any[]).onConflictDoNothing();

    // Loads — use originCity + destinationCity (NOT NULL), split city/state
    await db.insert(loadsTable).values([
      { loadNumber: "BL-2025-0001", status: "delivered",  originCity: "Chicago",      originState: "IL", destinationCity: "Atlanta",       destinationState: "GA", rate: "3200.00", miles: "716",  weight: "42000", commodity: "Consumer Electronics",    companyId },
      { loadNumber: "BL-2025-0002", status: "in_transit", originCity: "Dallas",       originState: "TX", destinationCity: "Los Angeles",   destinationState: "CA", rate: "4800.00", miles: "1437", weight: "38500", commodity: "Auto Parts",               companyId },
      { loadNumber: "BL-2025-0003", status: "assigned",   originCity: "New York",     originState: "NY", destinationCity: "Miami",         destinationState: "FL", rate: "2900.00", miles: "1281", weight: "44000", commodity: "Grocery & Food Products",   companyId },
      { loadNumber: "BL-2025-0004", status: "pending",    originCity: "Seattle",      originState: "WA", destinationCity: "Phoenix",       destinationState: "AZ", rate: "3600.00", miles: "1421", weight: "36000", commodity: "Medical Devices",           companyId },
      { loadNumber: "BL-2025-0005", status: "in_transit", originCity: "Houston",      originState: "TX", destinationCity: "Chicago",       destinationState: "IL", rate: "2400.00", miles: "1092", weight: "45000", commodity: "Industrial Equipment",      companyId },
      { loadNumber: "BL-2025-0006", status: "delivered",  originCity: "Los Angeles",  originState: "CA", destinationCity: "Denver",        destinationState: "CO", rate: "3100.00", miles: "1016", weight: "39500", commodity: "Retail Merchandise",        companyId },
      { loadNumber: "BL-2025-0007", status: "pending",    originCity: "Atlanta",      originState: "GA", destinationCity: "New York",      destinationState: "NY", rate: "2700.00", miles: "863",  weight: "41000", commodity: "Pharmaceutical Products",   companyId },
      { loadNumber: "BL-2025-0008", status: "assigned",   originCity: "Minneapolis",  originState: "MN", destinationCity: "Kansas City",   destinationState: "MO", rate: "1800.00", miles: "440",  weight: "43500", commodity: "Agricultural Products",     companyId },
      { loadNumber: "BL-2025-0009", status: "in_transit", originCity: "Phoenix",      originState: "AZ", destinationCity: "San Francisco", destinationState: "CA", rate: "2200.00", miles: "751",  weight: "37000", commodity: "Construction Materials",    companyId },
      { loadNumber: "BL-2025-0010", status: "delivered",  originCity: "Memphis",      originState: "TN", destinationCity: "Chicago",       destinationState: "IL", rate: "1900.00", miles: "533",  weight: "44500", commodity: "Apparel & Footwear",        companyId },
    ]).onConflictDoNothing();

    // Maintenance Orders — use workOrderNumber, totalCost, shopName, technicianName
    await db.insert(maintenanceOrdersTable).values([
      { vehicleId: 1, workOrderNumber: "WO-2025-0001", type: "Preventive Maintenance", status: "completed",   priority: "normal", description: "Oil change, air filter, tire rotation",    scheduledDate: "2025-04-15", completedDate: "2025-04-15", totalCost: "485.00",  shopName: "Bob's Truck Service",    technicianName: "Mike Torres"   },
      { vehicleId: 2, workOrderNumber: "WO-2025-0002", type: "Repair",                 status: "in_progress", priority: "high",   description: "Brake pad replacement — front axle",       scheduledDate: "2025-05-01", completedDate: null,         totalCost: "1200.00", shopName: "Highway Truck Repair",   technicianName: "John Davis"    },
      { vehicleId: 3, workOrderNumber: "WO-2025-0003", type: "Preventive Maintenance", status: "scheduled",   priority: "normal", description: "100,000 mile service — full inspection",   scheduledDate: "2025-05-20", completedDate: null,         totalCost: "850.00",  shopName: "Freightliner Dealer",    technicianName: "Luis Garcia"   },
      { vehicleId: 4, workOrderNumber: "WO-2025-0004", type: "Repair",                 status: "in_progress", priority: "urgent", description: "Engine overhaul — injector replacement",   scheduledDate: "2025-04-28", completedDate: null,         totalCost: "8500.00", shopName: "Volvo Certified Center", technicianName: "Alex Chen"     },
      { vehicleId: 5, workOrderNumber: "WO-2025-0005", type: "Inspection",             status: "completed",   priority: "normal", description: "DOT annual safety inspection",             scheduledDate: "2025-04-10", completedDate: "2025-04-10", totalCost: "220.00",  shopName: "DOT Certified Inspector", technicianName: "Sam Wilson"   },
    ]).onConflictDoNothing();

    // Subscriptions — use monthlyRate (not amount), no billingCycle field
    await db.insert(subscriptionsTable).values([
      { companyId, plan: "enterprise", status: "active", monthlyRate: "999.00", startDate: "2025-01-01", nextBillingDate: "2025-06-01", maxDrivers: 200, maxVehicles: 200 },
    ]).onConflictDoNothing();

    res.json({
      success: true,
      message: "BITERLOGISTICS demo data seeded successfully",
      seeded: {
        companies: 2,
        drivers: 8,
        vehicles: 6,
        trailers: 5,
        customers: 8,
        loads: 10,
        maintenance: 5,
        subscriptions: 1,
      },
    });
  } catch (err: any) {
    req.log?.error(err);
    res.status(500).json({ error: err.message || "Seed failed" });
  }
});

export default router;
