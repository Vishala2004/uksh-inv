import { connectToDB } from "../../lib/db";

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  let db;
  try {
    db = await connectToDB();

    // Fetch all subcategories
    const [rows] = await db.execute("SELECT * FROM subcategories");

    // Return them as JSON
    res.status(200).json(rows);

  } catch (error) {
    console.error("Subcategories API Error:", error);
    res.status(500).json({ error: error.message });
  } finally {
    if (db) db.release();
  }
}