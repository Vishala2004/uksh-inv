
import { connectToDB } from "../../lib/db";

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: "Stock ID is required" });
  }

  let db;
  try {
    db = await connectToDB();
    
    // Uses rate_id as the primary identifier
    const [result] = await db.execute("DELETE FROM rates WHERE rate_id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Item not found or already deleted" });
    }

    res.status(200).json({ message: "Stock deleted successfully" });
  } catch (error) {
    console.error("Delete Error:", error);
    res.status(500).json({ error: "Database error: " + error.message });
  } finally {
    if (db) db.release();
  }
}