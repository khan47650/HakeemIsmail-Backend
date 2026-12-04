const express = require("express");
const router = express.Router();
const {
  getLuckyDrawSettings,
  updateLuckyDrawSettings,
  submitLuckyDrawEntry,
  getAllLuckyDrawEntries,
  deleteLuckyDrawEntry,
  clearAllLuckyDrawEntries,
} = require("../controllers/luckyDrawController.js");

// Public Routes
router.get("/settings", getLuckyDrawSettings);
router.post("/entries", submitLuckyDrawEntry);

router.put("/settings", updateLuckyDrawSettings);
router.get("/entries", getAllLuckyDrawEntries);
router.delete("/entries/:id", deleteLuckyDrawEntry);
router.delete("/entries", clearAllLuckyDrawEntries);

module.exports = router;