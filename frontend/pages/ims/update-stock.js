

"use client";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/router"; 
import { 
  FiSearch, FiFilter, FiEdit2, FiSave, FiX, FiCheckSquare, FiTrash2 
} from "react-icons/fi";
import { TableSkeleton } from "@/components/skeleton";
import BackButton from "@/components/BackButton";

export default function UpdateStock() {
  const router = useRouter();
  
  // Data State
  const [stocks, setStocks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  
  // UI State
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");
  
  // Edit Mode State
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  // --- 1. FETCH DATA ---
  const fetchData = async () => {
    try {
      setLoading(true);
      const [stockRes, catRes, subRes] = await Promise.all([
        fetch("/api/stocks"),
        fetch("/api/categories"),
        fetch("/api/subcategories")
      ]);

      const stocksData = await stockRes.json();
      const catData = await catRes.json();
      const subData = await subRes.json();

      setStocks(Array.isArray(stocksData) ? stocksData : []);
      setCategories(Array.isArray(catData) ? catData : catData.categories || []);
      setSubcategories(subData || []);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- 2. FILTERING LOGIC ---
  const filterDropdownSubcats = useMemo(() => {
    if (selectedCategory === "all") return [];
    const catObj = categories.find(c => c.category_name === selectedCategory);
    return catObj ? subcategories.filter(s => s.category_id === catObj.category_id) : [];
  }, [selectedCategory, categories, subcategories]);

  const filteredStocks = useMemo(() => {
    return stocks.filter(stock => {
      const categoryMatch = selectedCategory === "all" || stock.category_name === selectedCategory;
      const subcategoryMatch = selectedSubcategory === "all" || stock.subcategory_name === selectedSubcategory;
      
      const query = searchQuery.toLowerCase();
      const searchMatch = (stock.item_name || "").toLowerCase().includes(query) || 
                          (stock.subcategory_name || "").toLowerCase().includes(query);
      
      return categoryMatch && subcategoryMatch && searchMatch;
    });
  }, [stocks, selectedCategory, selectedSubcategory, searchQuery]);

  // --- 3. EDIT HANDLERS ---
  const startEdit = (stock) => {
    setEditingId(stock.stock_id);
    setEditForm({ 
      ...stock,
      quantity: stock.quantity || 0,
      price_pu: stock.price_pu || 0,
      gst_percentage: stock.gst_percentage || 18
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async () => {
    try {
      const response = await fetch("/api/updateStock", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stock_id: editForm.stock_id, 
          item_name: editForm.item_name,
          quantity: editForm.quantity,
          price_pu: editForm.price_pu,
          gst_percentage: editForm.gst_percentage
        }),
      });
      
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to update");
      
      alert("Stock updated successfully!");
      setEditingId(null);
      fetchData(); // Refresh data to show updated values
    } catch (error) {
      alert("Error updating: " + error.message);
    }
  };

  // --- 4. DELETE HANDLER ---
  const handleDelete = async (id) => {
    if(!confirm("Are you sure you want to delete this item? This cannot be undone.")) return;
    
    try {
        const response = await fetch(`/api/delete-stock?id=${id}`, { method: 'DELETE' });
        const result = await response.json();
        
        if (!response.ok) throw new Error(result.error || "Failed to delete");
        
        setStocks(prev => prev.filter(s => s.stock_id !== id));
        alert("Item deleted successfully");
    } catch (error) {
        alert("Delete failed: " + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-6">
     <header className="max-w-7xl mx-auto relative flex items-center mb-8">
  
  {/* Back Button Left */}
  <BackButton route="/ims/home" />

  {/* Center Heading */}
  <h1 className="absolute left-1/2 transform -translate-x-1/2 text-2xl font-bold text-purple-500">
    Update / Manage Stock
  </h1>

</header>


      <main className="max-w-7xl mx-auto bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
        {/* TOOLBAR */}
        <div className="p-4 border-b border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <FiCheckSquare className="text-purple-500"/> Manage Items
          </h2>
          <div className="flex gap-3 w-full md:w-auto items-center">
             {/* Search */}
             <div className="relative flex-1">
               <FiSearch className="absolute left-3 top-3 text-gray-500"/>
               <input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm w-full md:w-64 focus:border-purple-500 outline-none" />
             </div>
             
             {/* Category Filter */}
             <div className="relative">
                <FiFilter className="absolute left-3 top-3 text-gray-500"/>
                <select value={selectedCategory} onChange={(e) => { setSelectedCategory(e.target.value); setSelectedSubcategory("all"); }} className="pl-10 pr-8 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm appearance-none focus:border-purple-500 outline-none cursor-pointer">
                  <option value="all">All Categories</option>
                  {categories.map(c => <option key={c.category_id} value={c.category_name}>{c.category_name}</option>)}
                </select>
             </div>
             
             {/* Subcategory Filter */}
             {selectedCategory !== "all" && filterDropdownSubcats.length > 0 && (
                 <div className="relative animate-fade-in-left">
                   <FiFilter className="absolute left-3 top-3 text-cyan-500"/>
                   <select value={selectedSubcategory} onChange={(e) => setSelectedSubcategory(e.target.value)} className="pl-10 pr-8 py-2 bg-gray-800 border border-cyan-500/50 rounded-lg text-sm appearance-none focus:border-cyan-500 outline-none cursor-pointer text-cyan-100">
                      <option value="all">All Subcategories</option>
                      {filterDropdownSubcats.map(sub => <option key={sub.subcategory_id} value={sub.subcategory_name}>{sub.subcategory_name}</option>)}
                   </select>
                 </div>
             )}
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-800 text-gray-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4">Item Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Subcategory</th>
                <th className="p-4 text-center">Qty</th>
                <th className="p-4 text-right">Price (₹)</th>
                <th className="p-4 text-right">GST %</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                <tr><td colSpan="7" className="p-0"><TableSkeleton rows={5} /></td></tr>
              ) : filteredStocks.length === 0 ? (
                <tr><td colSpan="7" className="p-8 text-center text-gray-500">No stocks found matching your filters.</td></tr>
              ) : (
               filteredStocks.map((stock) => (
                  <tr key={stock.stock_id} className="hover:bg-gray-800/50 transition-colors">
                    {editingId === stock.stock_id ? (
                      // --- EDIT MODE ROW ---
                      <>
                        <td className="p-4">
                            <input className="bg-gray-700 text-white p-2 rounded w-full border border-purple-500 outline-none" value={editForm.item_name} onChange={(e) => setEditForm({...editForm, item_name: e.target.value})} />
                        </td>
                        <td className="p-4 text-gray-400">{stock.category_name}</td>
                        <td className="p-4 text-gray-400">
                            {stock.subcategory_name || "-"}
                        </td>
                        <td className="p-4">
                            <input type="number" className="bg-gray-700 text-white p-2 rounded w-20 text-center border border-purple-500 outline-none" value={editForm.quantity} onChange={(e) => setEditForm({...editForm, quantity: e.target.value})} />
                        </td>
                        <td className="p-4 text-right">
                            <input type="number" className="bg-gray-700 text-white p-2 rounded w-24 text-right border border-purple-500 outline-none" value={editForm.price_pu} onChange={(e) => setEditForm({...editForm, price_pu: e.target.value})} />
                        </td>
                        <td className="p-4 text-right">
                            <input type="number" className="bg-gray-700 text-white p-2 rounded w-16 text-right border border-purple-500 outline-none" value={editForm.gst_percentage} onChange={(e) => setEditForm({...editForm, gst_percentage: e.target.value})} />
                        </td>
                        <td className="p-4 flex justify-center gap-2">
                          <button onClick={saveEdit} className="p-2 bg-green-600 rounded hover:bg-green-500 text-white shadow-lg"><FiSave/></button>
                          <button onClick={cancelEdit} className="p-2 bg-gray-600 rounded hover:bg-gray-500 text-white"><FiX/></button>
                        </td>
                      </>
                    ) : (
                      // --- READ MODE ROW ---
                      <>
                        <td className="p-4 font-medium text-white">{stock.item_name}</td>
                        <td className="p-4 text-gray-400">{stock.category_name}</td>
                        <td className="p-4 text-gray-400">{stock.subcategory_name || "-"}</td>
                        <td className="p-4 text-center">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${stock.quantity < 10 ? 'bg-red-900/50 text-red-400' : 'bg-gray-800 text-white'}`}>{stock.quantity}</span>
                        </td>
                        <td className="p-4 text-right">₹{Number(stock.price_pu).toFixed(2)}</td>
                        <td className="p-4 text-right">{stock.gst_percentage}%</td>
                        <td className="p-4 text-center flex justify-center gap-2">
                          <button onClick={() => startEdit(stock)} className="p-2 bg-purple-900/30 text-purple-400 hover:bg-purple-900/50 hover:text-white rounded-lg transition" title="Edit"><FiEdit2 /></button>
                          <button onClick={() => handleDelete(stock.stock_id)} className="p-2 bg-red-900/30 text-red-400 hover:bg-red-900/50 hover:text-white rounded-lg transition" title="Delete"><FiTrash2 /></button>
                        </td>
                      </>
                    )}
                  </tr>
               ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}