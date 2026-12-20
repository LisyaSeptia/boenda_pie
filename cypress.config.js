// Konfigurasi utama Cypress: mengatur baseUrl, timeout, dan task cleanupApiTestData untuk membersihkan database MongoDB Atlas
const { defineConfig } = require("cypress");
const path = require("path");
const mongoose = require("./boenda-pie/backend/node_modules/mongoose");
require("./boenda-pie/backend/node_modules/dotenv").config({
  path: path.join(__dirname, "boenda-pie/backend/.env"),
});

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://localhost:5173",
    specPattern: "cypress/e2e/**/*.cy.{js,jsx,ts,tsx}",
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
    chromeWebSecurity: false,
    defaultCommandTimeout: 15000,
    requestTimeout: 20000,
    pageLoadTimeout: 30000,
    setupNodeEvents(on, config) {
      on("task", {
        async cleanupApiTestData(payload = {}) {
          const {
            productIds = [],
            materialIds = [],
            userIds = [],
            productionIds = [],
            productionNumbers = [],
            invoiceNumbers = [],
            customerPhones = [],
          } = payload;

          const mongoUri = process.env.MONGO_URI;
          if (!mongoUri) {
            return { skipped: true, reason: "MONGO_URI not set" };
          }

          let connectedHere = false;
          try {
            if (mongoose.connection.readyState !== 1) {
              await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 8000 });
              connectedHere = true;
            }

            const db = mongoose.connection.db;
            const toObjectIds = (ids) =>
              ids
                .filter((id) => mongoose.Types.ObjectId.isValid(id))
                .map((id) => new mongoose.Types.ObjectId(id));

            const prodOids = toObjectIds(productIds);
            const matOids = toObjectIds(materialIds);
            const userOids = toObjectIds(userIds);
            const prdOids = toObjectIds(productionIds);
            const allItemOids = [...prodOids, ...matOids];

            if (prodOids.length > 0) {
              await db.collection("products").deleteMany({ _id: { $in: prodOids } });
            }
            if (matOids.length > 0) {
              await db.collection("materials").deleteMany({ _id: { $in: matOids } });
            }
            if (userOids.length > 0) {
              await db.collection("users").deleteMany({
                _id: { $in: userOids },
                username: { $nin: ["admin", "kasir", "lisya"] },
              });
            }
            if (prdOids.length > 0) {
              await db.collection("productions").deleteMany({ _id: { $in: prdOids } });
              await db.collection("materialusages").deleteMany({ productionId: { $in: prdOids } });
            }
            if (invoiceNumbers.length > 0) {
              await db.collection("transactions").deleteMany({ invoiceNumber: { $in: invoiceNumbers } });
            }
            if (customerPhones.length > 0) {
              await db.collection("customers").deleteMany({ phone: { $in: customerPhones } });
            }

            const smOrConditions = [];
            if (allItemOids.length > 0) {
              smOrConditions.push({ itemId: { $in: allItemOids } });
            }
            const refNos = [...invoiceNumbers, ...productionNumbers];
            if (refNos.length > 0) {
              smOrConditions.push({ referenceNo: { $in: refNos } });
            }
            if (smOrConditions.length > 0) {
              await db.collection("stockmovements").deleteMany({ $or: smOrConditions });
            }

            return { cleaned: true };
          } catch (err) {
            return { cleaned: false, error: err.message };
          } finally {
            if (connectedHere && mongoose.connection.readyState === 1) {
              await mongoose.disconnect();
            }
          }
        },
      });

      return config;
    },
  },
});
