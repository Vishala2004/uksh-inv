

import { connectToDB } from "../../lib/db";

export default async function handler(req, res) {
  let db;

  try {
    db = await connectToDB();

    // ====================================
    // ADD OR UPDATE STOCK
    // ====================================
    if (req.method === "POST") {
      const {
        category_id,
        category_name,
        subcategory_id,
        productName,
        quantity,
        price,
        gst_percentage
      } = req.body;

      if ((!category_id && !category_name) || !productName || !quantity || !price) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const parsedQuantity = parseInt(quantity, 10);
      const parsedPrice = parseFloat(price);
      const parsedGst = parseFloat(gst_percentage) || 18.00;

      if (parsedQuantity <= 0 || parsedPrice <= 0) {
        return res.status(400).json({ error: "Quantity and price must be positive" });
      }

      const normalizedProductName = productName.trim();

      // Resolve category ID
      let finalCategoryId = category_id;

      if (!finalCategoryId && category_name) {
        const [[category]] = await db.execute(
          "SELECT category_id FROM category WHERE category_name = ? LIMIT 1",
          [category_name.trim()]
        );

        if (!category) {
          return res.status(400).json({ error: "Category not found" });
        }

        finalCategoryId = category.category_id;
      }

      // Check existing stock
      const [existing] = await db.execute(
        `SELECT stock_id, quantity 
         FROM stock 
         WHERE category_id = ? 
         AND subcategory_id <=> ?
         AND TRIM(LOWER(item_name)) = TRIM(LOWER(?))
         LIMIT 1`,
        [finalCategoryId, subcategory_id || null, normalizedProductName]
      );

      if (existing.length > 0) {
        // UPDATE
        const newQuantity = parseInt(existing[0].quantity) + parsedQuantity;

        await db.execute(
          `UPDATE stock 
           SET quantity = ?, price_pu = ?, gst_percentage = ?
           WHERE stock_id = ?`,
          [newQuantity, parsedPrice, parsedGst, existing[0].stock_id]
        );

        return res.status(200).json({ message: "Stock updated successfully" });

      } else {
        // INSERT
        const [result] = await db.execute(
          `INSERT INTO stock
           (item_name, category_id, subcategory_id, quantity, price_pu, gst_percentage)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            normalizedProductName,
            finalCategoryId,
            subcategory_id || null,
            parsedQuantity,
            parsedPrice,
            parsedGst
          ]
        );

        return res.status(201).json({
          message: "Stock added successfully",
          stockId: result.insertId
        });
      }
    }

    // ====================================
    // FETCH STOCK LIST
    // ====================================
    else if (req.method === "GET") {

      if (req.query.count === "true") {
        const [result] = await db.execute(
          "SELECT COUNT(*) as count FROM stock"
        );
        return res.status(200).json({ count: result[0].count });
      }

      const [stocks] = await db.execute(`
        SELECT 
          s.stock_id,
          s.item_name,
          s.quantity,
          s.price_pu,
          s.gst_percentage,
          c.category_id,
          c.category_name,
          sub.subcategory_id,
          sub.subcategory_name,
          s.updated_at
        FROM stock s
        LEFT JOIN category c ON s.category_id = c.category_id
        LEFT JOIN subcategories sub ON s.subcategory_id = sub.subcategory_id
        ORDER BY s.updated_at DESC
      `);

      return res.status(200).json(stocks);
    }

    else {
      res.setHeader("Allow", ["POST", "GET"]);
      return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }

  } catch (error) {
    console.error("Database error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  } finally {
    if (db) db.release();
  }
}
