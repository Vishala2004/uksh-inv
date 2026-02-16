
import { connectToDB } from "../../lib/db";

export default async function handler(req, res) {
  if (req.method !== "PUT" && req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { stock_id, item_name, quantity, price_pu, gst_percentage } = req.body;

  if (!stock_id) {
    return res.status(400).json({ error: "Stock ID is required" });
  }

  let db;
  try {
    db = await connectToDB();

    const qty = parseInt(quantity);
    const price = parseFloat(price_pu);
    const gst = parseFloat(gst_percentage ?? 18);

    if (isNaN(qty) || isNaN(price)) {
      return res.status(400).json({ error: "Invalid quantity or price" });
    }

    const [result] = await db.execute(
      `
      UPDATE stock 
      SET item_name = ?, 
          quantity = ?, 
          price_pu = ?, 
          gst_percentage = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE stock_id = ?
      `,
      [item_name, qty, price, gst, stock_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Item not found in database" });
    }

    res.status(200).json({ message: "Stock updated successfully" });

  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ error: error.message });
  } finally {
    if (db) db.release();
  }
}
