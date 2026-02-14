import { connectToDB } from "../../lib/db";

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

  let db;
  try {
    db = await connectToDB();
    const { stocks } = req.body; 

    if (!stocks || !Array.isArray(stocks)) {
      return res.status(400).json({ error: "Invalid data format" });
    }

    let addedCount = 0;
    let updatedCount = 0;

    console.log("--- BULK UPLOAD TO STOCK TABLE STARTED ---");
    
    for (const rawRow of stocks) {
      // 1. CLEAN KEYS
      const row = {};
      Object.keys(rawRow).forEach(key => {
        const cleanKey = key.trim().replace(/^\uFEFF/, '');
        row[cleanKey] = rawRow[key];
      });

      // 2. Normalize Data
      const itemName = row['Item Name'] || row['item_name'] || row['Product Name'] || row['Item'];
      const categoryName = row['Category'] || row['category'] || row['Category Name'];
      const subcategoryName = row['Subcategory'] || row['subcategory'] || row['Sub Category']; 
      
      const qty = parseInt(row['Quantity'] || row['quantity'] || row['Qty'] || 0);
      const price = parseFloat(row['Price'] || row['Unit Price'] || row['price_pu'] || row['Rate'] || 0);
      const gst = parseFloat(row['GST'] || row['gst_percentage'] || row['GST %'] || 18); 

      // 3. Skip invalid rows
      if (!itemName || !categoryName) {
        continue; 
      }

      // 4. Resolve Category ID (Corrected table name 'category' singular)
      const [catResult] = await db.execute(
        "SELECT category_id FROM category WHERE TRIM(LOWER(category_name)) = TRIM(LOWER(?)) LIMIT 1",
        [categoryName.trim()]
      );
      
      let categoryId;
      if (catResult.length > 0) {
        categoryId = catResult[0].category_id;
      } else {
        // Option: Auto-create category if missing? For now, we skip.
        console.log(`SKIPPING: Category '${categoryName}' not found.`);
        continue; 
      }

      // 5. Resolve Subcategory ID
      let subcategoryId = null;
      if (subcategoryName) {
        const [subResult] = await db.execute(
          "SELECT subcategory_id FROM subcategories WHERE TRIM(LOWER(subcategory_name)) = TRIM(LOWER(?)) AND category_id = ? LIMIT 1",
          [subcategoryName.trim(), categoryId]
        );
        if (subResult.length > 0) {
          subcategoryId = subResult[0].subcategory_id;
        }
      }

      // 6. Check Existing Stock in 'stock' table (NOT rates)
      // We look for same Item Name + Category + Subcategory
      const [existing] = await db.execute(
        `SELECT stock_id, quantity FROM stock 
         WHERE item_name = ? AND category_id = ? AND (subcategory_id = ? OR (? IS NULL AND subcategory_id IS NULL))
         LIMIT 1`,
        [itemName.trim(), categoryId, subcategoryId, subcategoryId]
      );

      if (existing.length > 0) {
        // --- UPDATE LOGIC ---
        const newQty = existing[0].quantity + qty; // Add new stock to old stock
        
        // FIX: We update 'stock' table. We do NOT save total_price (it's calculated on read).
        await db.execute(
          "UPDATE stock SET quantity = ?, price_pu = ?, gst_percentage = ? WHERE stock_id = ?",
          [newQty, price, gst, existing[0].stock_id]
        );
        updatedCount++;
      } else {
        // --- INSERT LOGIC ---
        // FIX: Insert into 'stock' table.
        await db.execute(
          `INSERT INTO stock 
           (item_name, category_id, subcategory_id, quantity, price_pu, gst_percentage) 
           VALUES (?, ?, ?, ?, ?, ?)`,
          [itemName.trim(), categoryId, subcategoryId, qty, price, gst]
        );
        addedCount++;
      }
    }
    
    console.log(`--- FINISHED: Added ${addedCount}, Updated ${updatedCount} ---`);
    res.status(200).json({ message: "Upload complete", added: addedCount, updated: updatedCount });

  } catch (error) {
    console.error("Bulk upload error:", error);
    res.status(500).json({ error: error.message });
  } finally {
    if (db) db.release();
  }
}