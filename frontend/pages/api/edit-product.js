
import { getConnection } from "../../lib/db";

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { stockId, itemName, categoryName } = req.body;

  if (!stockId || !itemName || !categoryName) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  let connection;
  try {
    connection = await getConnection();
    
    // 1. Find the category_id for the given categoryName
    const [catResult] = await connection.query(
      'SELECT category_id FROM category WHERE category_name = ?', 
      [categoryName]
    );

    let categoryId;
    if (catResult.length > 0) {
      categoryId = catResult[0].category_id;
    } else {
      return res.status(400).json({ error: "Invalid Category selected" });
    }

    // 2. Update the Stock Item
    // FIXED: Only update 'item_name' and 'category_id'. 
    // Removed 'category_name' because it does not exist in your database.
    await connection.query(
      'UPDATE stock SET item_name = ?, category_id = ? WHERE stock_id = ?',
      [itemName, categoryId, stockId]
    );

    res.status(200).json({ message: "Product updated successfully" });

  } catch (error) {
    console.error("Edit Product Error:", error);
    res.status(500).json({ error: "Database error: " + error.message });
  } finally {
    if (connection) connection.release();
  }
}