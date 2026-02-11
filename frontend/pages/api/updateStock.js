// import mysql from 'mysql2/promise';
// import jwt from 'jsonwebtoken';

// const dbConfig = {
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
// };

// export default async function handler(req, res) {
//   if (req.method !== 'POST') {
//     return res.status(405).json({ message: 'Method not allowed' });
//   }
//   const token = req.headers.authorization?.split(' ')[1];
//   if (!token) return res.status(401).json({ message: 'Unauthorized' });

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     if (decoded.role.toLowerCase() !== 'admin') {
//       return res.status(403).json({ message: 'Admin access required' });
//     }

//     const { stockId, quantity, price } = req.body;
//     const connection = await mysql.createConnection(dbConfig);

//     // Update stock
//     await connection.execute(
//       `UPDATE stock 
//        SET quantity = quantity + ?, 
//            price_pu = ?,
//            updated_at = NOW()
//        WHERE stock_id = ?`,
//       [Number(quantity), parseFloat(price), stockId]
//     );

//     await connection.end();
//     res.status(200).json({ message: 'Stock updated successfully' });

//   } catch (error) {
//     console.error('Stock update error:', error);
//     res.status(500).json({ 
//       message: error.message || 'Server error' 
//     });
//   }
// }


import { connectToDB } from "../../lib/db";

export default async function handler(req, res) {
  // 1. Check Method
  if (req.method !== 'PUT' && req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  // 2. Get Data
  const { stock_id, item_name, quantity, price_pu, gst_percentage } = req.body;

  if (!stock_id) {
    return res.status(400).json({ error: "Stock ID is required" });
  }

  let db;
  try {
    db = await connectToDB();

    // 3. Parse Numbers
    const qty = parseInt(quantity);
    const price = parseFloat(price_pu);
    const gst = parseFloat(gst_percentage || 18);

    if (isNaN(qty) || isNaN(price)) {
      return res.status(400).json({ error: "Invalid quantity or price" });
    }

    // 4. Calculate Total
    const basicTotal = qty * price;
    const finalTotal = basicTotal + (basicTotal * (gst / 100));

    // 5. Update the 'rates' table
    const [result] = await db.execute(`
      UPDATE rates 
      SET item_name = ?, 
          quantity = ?, 
          price_pu = ?, 
          gst_percentage = ?, 
          total_price = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE rate_id = ?
    `, [item_name, qty, price, gst, finalTotal, stock_id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Item not found in database" });
    }

    res.status(200).json({ message: "Stock updated successfully", total: finalTotal });

  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ error: error.message });
  } finally {
    if (db) db.release();
  }
}