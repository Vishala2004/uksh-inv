import { connectToDB } from "../../lib/db";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const {
    stock_id,
    quantity_spent,
    used_for,
    recorded_by,
    location,
    remark
  } = req.body;

  if (!stock_id) {
    return res.status(400).json({ error: "Stock ID is required" });
  }

  if (!quantity_spent) {
    return res.status(400).json({ error: "Quantity is required" });
  }

  let db;

  try {
    db = await connectToDB();
    await db.beginTransaction();

    const spendQty = parseInt(quantity_spent);

    if (isNaN(spendQty) || spendQty <= 0) {
      await db.rollback();
      return res.status(400).json({ error: "Invalid quantity" });
    }

    // 🔒 Lock row only for validation
    const [rows] = await db.execute(
      "SELECT quantity FROM stock WHERE stock_id = ? FOR UPDATE",
      [stock_id]
    );

    if (rows.length === 0) {
      await db.rollback();
      return res.status(404).json({ error: "Item not found" });
    }

    const currentQty = parseInt(rows[0].quantity);

    if (currentQty < spendQty) {
      await db.rollback();
      return res.status(400).json({
        error: `Not enough stock! Available: ${currentQty}`
      });
    }

    // ✅ DO NOT UPDATE STOCK HERE
    // Trigger will handle deduction automatically

    await db.execute(
      `INSERT INTO inventory_spent
       (stock_id, quantity_used, used_for, recorded_by, location, remark, spent_at)
       VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [
        stock_id,
        spendQty,
        used_for || null,
        recorded_by || null,
        location || "",
        remark || ""
      ]
    );

    await db.commit();

    return res.status(200).json({
      message: "Stock spent successfully"
    });

  } catch (error) {
    if (db) await db.rollback();
    console.error("Spend Error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  } finally {
    if (db) db.release();
  }
}
