import { connectToDB } from "../../lib/db";

export default async function handler(req, res) {
  if (req.method !== "DELETE") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: "Stock ID is required" });
  }

  let db;

  try {
    db = await connectToDB();
    await db.beginTransaction();

    // 1️⃣ Delete from stock_transactions first
    await db.execute(
      "DELETE FROM stock_transactions WHERE stock_id = ?",
      [id]
    );

    // 2️⃣ Delete from rates
    await db.execute(
      "DELETE FROM rates WHERE item_id = ?",
      [id]
    );

    // 3️⃣ Finally delete from stock
    const [result] = await db.execute(
      "DELETE FROM stock WHERE stock_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      await db.rollback();
      return res.status(404).json({
        error: "Stock not found"
      });
    }

    await db.commit();

    res.status(200).json({
      message: "Stock deleted successfully"
    });

  } catch (error) {
    if (db) await db.rollback();
    console.error("Delete Error:", error);
    res.status(500).json({
      error: "Database error: " + error.message
    });
  } finally {
    if (db) db.release();
  }
}
