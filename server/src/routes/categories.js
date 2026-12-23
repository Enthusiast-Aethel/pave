import { Router } from "express";
import Category from "../models/Category.js";
import { CATEGORIES, DEFAULT_STYLES } from "../utils/defaultCategories.js";

const router = Router();

// GET /api/categories - returns user's custom categories merged with defaults
router.get("/", async (req, res) => {
  try {
    const custom = await Category.find({ user: req.userId }).lean();
    const hidden = new Set(custom.filter((c) => c.hidden).map((c) => c.name));
    const renamed = new Map(
      custom.filter((c) => c.hidden === false && c.renamed).map((c) => [c.name, c])
    );

    // Build merged lists
    const result = { Income: [], Expenses: [], Savings: [] };
    for (const type of Object.keys(CATEGORIES)) {
      for (const name of CATEGORIES[type]) {
        const c = renamed.get(name);
        result[type].push({
          name: c ? c.label : name,
          original: name,
          hidden: hidden.has(name),
          icon: c ? c.icon : DEFAULT_STYLES[name] ? DEFAULT_STYLES[name][0] : "Shapes",
          isCustom: false,
        });
      }
    }

    // Add fully custom categories (including hidden ones so they can be toggled back on)
    for (const c of custom.filter((x) => !x.renamed)) {
      if (!result[c.type]) continue;
      const existingIdx = result[c.type].findIndex(
        (x) => x.name.trim().toLowerCase() === c.label.trim().toLowerCase()
      );
      if (existingIdx >= 0) {
        result[c.type][existingIdx] = {
          ...result[c.type][existingIdx],
          isCustom: true,
          hidden: Boolean(c.hidden),
          _id: c._id,
          icon: c.icon || result[c.type][existingIdx].icon || "Shapes",
        };
      } else {
        result[c.type].push({
          name: c.label,
          original: c.label,
          hidden: Boolean(c.hidden),
          icon: c.icon || "Shapes",
          isCustom: true,
          _id: c._id,
        });
      }
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/categories - add a custom category (or unhide/restore if it already existed)
router.post("/", async (req, res) => {
  try {
    const rawName = (req.body.name || "").trim();
    const { type, icon } = req.body;

    if (!rawName || !type) {
      return res.status(400).json({ message: "Name and type required" });
    }
    if (!["Income", "Expenses", "Savings"].includes(type)) {
      return res.status(400).json({ message: "Invalid type" });
    }

    const exists = await Category.findOne({
      user: req.userId,
      type,
      label: { $regex: new RegExp(`^${rawName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    });

    if (exists) {
      if (exists.hidden) {
        exists.hidden = false;
        if (icon) exists.icon = icon;
        await exists.save();
        return res.status(200).json(exists);
      }
      return res.status(400).json({ message: "Category already exists" });
    }

    const cat = await Category.create({
      user: req.userId,
      label: rawName,
      type,
      icon: icon || "Shapes",
      hidden: false,
    });
    res.status(201).json(cat);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/categories/:id - rename or hide
router.put("/:id", async (req, res) => {
  try {
    const { name, label, hidden, icon } = req.body;
    const cat = await Category.findOne({ _id: req.params.id, user: req.userId });
    if (!cat) return res.status(404).json({ message: "Not found" });

    // Accept either `label` or `name` from the frontend
    const nextLabel = label ?? name;
    if (nextLabel !== undefined) cat.label = String(nextLabel).trim();
    if (hidden !== undefined) cat.hidden = hidden;
    if (icon !== undefined) cat.icon = icon;

    await cat.save();
    res.json(cat);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/categories/:id
router.delete("/:id", async (req, res) => {
  try {
    await Category.deleteOne({ _id: req.params.id, user: req.userId });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;