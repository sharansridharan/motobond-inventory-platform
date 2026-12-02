import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { INITIAL_PRODUCTS } from "../../../src/data/catalogSeed.js";
import { INITIAL_VENDORS } from "../../../src/data/vendorSeed.js";
import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { getEnvConfig } from "../config/env.js";
import {
  RollModel,
  TapeProductModel,
  UserModel,
  VendorModel,
} from "../models/index.js";
import { parseRollLengthMetres } from "../utils/inventoryMath.js";

export interface SeedOptions {
  adminEmail?: string;
  adminPassword?: string;
  employeeEmail?: string;
  employeePassword?: string;
}

export async function seedDatabase(options: SeedOptions = {}) {
  const env = getEnvConfig();

  const adminEmail = (options.adminEmail ?? env.seedAdminEmail).trim().toLowerCase();
  const adminPassword = (options.adminPassword ?? env.seedAdminPassword).trim();
  const employeeEmail = (options.employeeEmail ?? env.seedEmployeeEmail).trim().toLowerCase();
  const employeePassword = (options.employeePassword ?? env.seedEmployeePassword).trim();

  // 1. Seed Users (Admin "Sharan" + Employee Operator) safely from env / caller options
  let usersCreated = 0;
  if (adminEmail && adminPassword) {
    const exists = await UserModel.findOne({ email: adminEmail });
    if (!exists) {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      await UserModel.create({
        name: "Sharan",
        email: adminEmail,
        passwordHash,
        role: "Admin",
        status: "Active",
      });
      usersCreated += 1;
    }
  } else {
    const adminCount = await UserModel.countDocuments({ role: "Admin" });
    if (adminCount === 0) {
      throw new Error(
        "No Admin user exists. Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in server/.env before running the seed script.",
      );
    }
  }

  if (employeeEmail && employeePassword) {
    const exists = await UserModel.findOne({ email: employeeEmail });
    if (!exists) {
      const passwordHash = await bcrypt.hash(employeePassword, 12);
      await UserModel.create({
        name: "Inventory Operator",
        email: employeeEmail,
        passwordHash,
        role: "Employee",
        status: "Active",
      });
      usersCreated += 1;
    }
  } else {
    const empCount = await UserModel.countDocuments({ role: "Employee" });
    if (empCount === 0) {
      throw new Error(
        "No Employee user exists. Set SEED_EMPLOYEE_EMAIL and SEED_EMPLOYEE_PASSWORD in server/.env before running the seed script.",
      );
    }
  }

  // 2. Seed TapeProducts once when collection is empty; never reset if count < 200 or overwrite edits
  const existingProductCount = await TapeProductModel.countDocuments();
  let productsInserted = 0;

  if (existingProductCount === 0) {
    const docs = INITIAL_PRODUCTS.map((p) => ({
      productId: p.id,
      name: p.name,
      sku: p.sku.trim().toUpperCase(),
      category: p.category,
      tapeType: p.tapeType,
      width: p.width,
      thickness: p.thickness,
      brand: p.brand,
      standardLength: p.standardLength,
      purchasePrice: p.purchasePrice,
      sellingPrice: p.sellingPrice,
      minimumStockLevel: p.minimumStockLevel,
      rolls: p.rolls,
      metres: p.metres,
      unitValue: p.unitValue,
      minimumMetres: p.minimumMetres,
      status: p.status,
      imageKey: p.imageKey,
      application: p.application,
      adhesiveSystem: p.adhesiveSystem,
      tempResistance: p.tempResistance,
      linerType: p.linerType,
    }));
    const inserted = await TapeProductModel.insertMany(docs, { ordered: false });
    productsInserted = inserted.length;
  }

  // 3. Seed physical Roll records once when rolls collection is empty
  let rollsInserted = 0;
  const existingRollCount = await RollModel.countDocuments();
  if (existingRollCount === 0) {
    const allProducts = await TapeProductModel.find();
    const rollDocs: Array<{
      rollId: string;
      product: mongoose.Types.ObjectId;
      sku: string;
      originalLength: number;
      remainingLength: number;
      status: "Available";
      receivedDate: Date;
    }> = [];

    allProducts.forEach((product, idx) => {
      if (product.rolls <= 0 || product.metres <= 0) return;
      const rollLen = parseRollLengthMetres(product.standardLength);
      const count = Math.min(product.rolls, 3);
      for (let r = 0; r < count; r += 1) {
        const suffix = 240100 + idx * 10 + r;
        rollDocs.push({
          rollId: `RL-${suffix}`,
          product: product._id as mongoose.Types.ObjectId,
          sku: product.sku,
          originalLength: rollLen,
          remainingLength: rollLen,
          status: "Available",
          receivedDate: new Date("2026-11-20T09:00:00.000Z"),
        });
      }
    });

    if (rollDocs.length > 0) {
      const insertedRolls = await RollModel.insertMany(rollDocs, { ordered: false });
      rollsInserted = insertedRolls.length;
    }
  }

  // 4. Seed Vendors idempotently without overwriting edits
  let vendorsInserted = 0;
  for (const v of INITIAL_VENDORS) {
    const linked = v.associatedProductSkus.length
      ? await TapeProductModel.find(
          { sku: { $in: v.associatedProductSkus.map((s) => s.toUpperCase()) } },
          { _id: 1 },
        )
      : [];
    const res = await VendorModel.updateOne(
      { vendorId: v.vendorId.toUpperCase() },
      {
        $setOnInsert: {
          vendorId: v.vendorId.toUpperCase(),
          companyName: v.companyName,
          contactPerson: v.contactPerson,
          phone: v.phone,
          email: v.email,
          address: v.address,
          gstNumber: v.gstNumber.toUpperCase(),
          paymentTerms: v.paymentTerms,
          status: v.status,
          notes: v.notes,
          associatedProducts: linked.map((p) => p._id),
          associatedProductSkus: v.associatedProductSkus,
        },
      },
      { upsert: true },
    );
    if (res.upsertedCount > 0) vendorsInserted += 1;
  }

  return {
    usersCreated,
    productsInserted,
    totalProducts: await TapeProductModel.countDocuments(),
    rollsInserted,
    vendorsInserted,
    totalVendors: await VendorModel.countDocuments(),
  };
}

const isDirectExecution =
  process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("/seed.ts");

if (isDirectExecution) {
  connectDatabase()
    .then(() => seedDatabase())
    .then((stats) => {
      console.log("[seed] Completed successfully:", stats);
      return disconnectDatabase();
    })
    .then(() => process.exit(0))
    .catch(async (err) => {
      console.error("[seed] Failed:", err instanceof Error ? err.message : err);
      await disconnectDatabase().catch(() => undefined);
      process.exit(1);
    });
}
