// "use client";
// import { useEffect, useState } from "react";
// import StarryBackground from "@/components/StarryBackground";
// import {
//   FiArrowLeft,
//   FiSearch,
//   FiEdit,
//   FiX,
//   FiActivity,
//   FiFilter,
//   FiPlus,
//   FiMinus,
//   FiPackage,
//   FiBox,
//   FiDollarSign,
//   FiCalendar,
// } from "react-icons/fi";
// import { useRouter } from "next/navigation";
// import BackButton from "@/components/BackButton";
// import { AnimatePresence, motion } from "framer-motion";
// import { TableSkeleton, FormSkeleton } from "@/components/skeleton";

// // Custom Pagination Component
// const Pagination = ({ currentPage, totalPages, onPageChange }) => {
//   return (
//     <div className="flex justify-center p-4 border-t border-gray-700">
//       <div className="flex items-center bg-gray-900 rounded-full px-2 sm:px-6 py-2 shadow-md w-full max-w-xs sm:max-w-md">
//         <button
//           className={`text-gray-400 px-1 sm:px-3 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
//           onClick={() => onPageChange(currentPage - 1)}
//           disabled={currentPage === 1}
//         >
//           {'<'}
//         </button>
//         <div className="flex gap-2 sm:gap-6 mx-2 overflow-x-auto whitespace-nowrap">
//           {Array.from({ length: totalPages }, (_, index) => index + 1).map((num) => (
//             <button
//               key={num}
//               className={`w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-full text-sm sm:text-lg ${
//                 currentPage === num ? 'bg-cyan-600 text-white' : 'text-gray-300'
//               }`}
//               onClick={() => onPageChange(num)}
//             >
//               {num}
//             </button>
//           ))}
//         </div>
//         <button
//           className={`text-gray-400 px-1 sm:px-3 ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
//           onClick={() => onPageChange(currentPage + 1)}
//           disabled={currentPage === totalPages}
//         >
//           {'>'}
//         </button>
//       </div>
//     </div>
//   );
// };

// // Custom Modal Component
// const UpdateStockModal = ({ stock, onClose, onUpdate, userRole }) => {
//   const [formData, setFormData] = useState({
//     quantity: "",
//     price: ""
//   });
//   const [errors, setErrors] = useState({});
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     if (stock) {
//       setLoading(true);
//       // Simulate loading delay
//       const timer = setTimeout(() => {
//         setFormData({
//           quantity: "",
//           price: stock.price_pu || ""
//         });
//         setLoading(false);
//       }, 300);
//       return () => clearTimeout(timer);
//     }
//   }, [stock]);

//   const validateForm = () => {
//     const newErrors = {};
//     if (!formData.quantity || isNaN(formData.quantity) || parseFloat(formData.quantity) <= 0) {
//       newErrors.quantity = "Please enter a valid quantity";
//     }
//     if (!formData.price || isNaN(formData.price) || parseFloat(formData.price) <= 0) {
//       newErrors.price = "Please enter a valid price";
//     }
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (!validateForm()) return;
//     if (userRole?.toLowerCase() !== "admin") {
//       alert("Admin access required to update stock");
//       return;
//     }
//     setIsSubmitting(true);
//     try {
//       onUpdate({
//         stockId: stock.stock_id,
//         quantity: Number(formData.quantity),
//         price: parseFloat(formData.price)
//       });
//     } catch (err) {
//       console.error("Update error:", err);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   const handleIncrement = (field) => {
//     setFormData(prev => ({
//       ...prev,
//       [field]: ((parseFloat(prev[field]) || 0) + 1).toString()
//     }));
//   };

//   const handleDecrement = (field) => {
//     const currentValue = parseFloat(formData[field]) || 0;
//     if (currentValue > 0) {
//       setFormData(prev => ({
//         ...prev,
//         [field]: (currentValue - 1).toString()
//       }));
//     }
//   };

//   if (!stock) return null;

//   return (
//     <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-70 z-50 p-4 overflow-y-auto">
//       <div className="bg-gray-800 rounded-xl border border-gray-700 w-full max-w-md overflow-hidden shadow-2xl">
//         <div className="p-6">
//           <div className="flex justify-between items-center mb-4">
//             <h2 className="text-xl font-bold text-blue-400">Add Stock</h2>
//             <button
//               onClick={onClose}
//               className="text-gray-400 hover:text-white transition-colors"
//             >
//               <FiX size={24} />
//             </button>
//           </div>
//           {loading ? (
//             <FormSkeleton fields={5} />
//           ) : (
//             <>
//               <div className="mb-6 space-y-2">
//                 <div className="flex items-center gap-2">
//                   <span className="text-gray-300 font-medium">Product:</span>
//                   <span className="text-white">{stock.item_name}</span>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <span className="text-gray-300 font-medium">Category:</span>
//                   <span className="text-white">{stock.category_name}</span>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <span className="text-gray-300 font-medium">Current Quantity:</span>
//                   <span className="text-white">{stock.quantity}</span>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <span className="text-gray-300 font-medium">Current Price:</span>
//                   <span className="text-white">₹{stock.price_pu || "0.00"}</span>
//                 </div>
//               </div>
//               <form onSubmit={handleSubmit} className="space-y-4">
//             <div>
//               <label htmlFor="quantity" className="block text-gray-300 mb-2">
//                 Quantity to Add
//               </label>
//               <div className="relative">
//                 <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex gap-2">
//                   <button
//                     type="button"
//                     onClick={() => handleDecrement("quantity")}
//                     className="text-gray-400 hover:text-white"
//                   >
//                     <FiMinus />
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => handleIncrement("quantity")}
//                     className="text-gray-400 hover:text-white"
//                   >
//                     <FiPlus />
//                   </button>
//                 </div>
//                 <input
//                   type="number"
//                   id="quantity"
//                   name="quantity"
//                   value={formData.quantity}
//                   onChange={handleChange}
//                   className="w-full pl-24 pr-4 py-2 bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400"
//                   min="1"
//                   step="1"
//                 />
//               </div>
//               {errors.quantity && (
//                 <p className="mt-1 text-sm text-red-400">{errors.quantity}</p>
//               )}
//             </div>
//             <div>
//               <label htmlFor="price" className="block text-gray-300 mb-2">
//                 New Price per Unit (₹)
//               </label>
//               <div className="relative">
//                 <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex gap-2">
//                   <button
//                     type="button"
//                     onClick={() => handleDecrement("price")}
//                     className="text-gray-400 hover:text-white"
//                   >
//                     <FiMinus />
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => handleIncrement("price")}
//                     className="text-gray-400 hover:text-white"
//                   >
//                     <FiPlus />
//                   </button>
//                 </div>
//                 <input
//                   type="number"
//                   id="price"
//                   name="price"
//                   value={formData.price}
//                   onChange={handleChange}
//                   className="w-full pl-24 pr-4 py-2 bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400"
//                   min="0.01"
//                   step="0.01"
//                 />
//               </div>
//               {errors.price && (
//                 <p className="mt-1 text-sm text-red-400">{errors.price}</p>
//               )}
//             </div>
//             <div className="pt-4 flex gap-3 flex-col sm:flex-row">
//               <button
//                 type="button"
//                 onClick={onClose}
//                 className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-500 transition-colors"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 disabled={isSubmitting}
//                 className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {isSubmitting ? "Updating..." : "Add Stock"}
//               </button>
//             </div>
//           </form>
//             </>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default function StockUpdate() {
//   const router = useRouter();
//   const [userRole, setUserRole] = useState("");
//   const [stocks, setStocks] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [filteredStocks, setFilteredStocks] = useState([]);
//   const [error, setError] = useState("");
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState("all");
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [currentStock, setCurrentStock] = useState(null);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [loading, setLoading] = useState(true);
//   const itemsPerPage = 10;

//   useEffect(() => {
//     const role = localStorage.getItem("userRole") || "";
//     setUserRole(role);
//     fetchData();
//   }, []);

//   const fetchData = async () => {
//     try {
//       setLoading(true);
//       const token = localStorage.getItem("token");
//       if (!token) throw new Error("No token found");

//       const [stocksRes, categoriesRes] = await Promise.all([
//         fetch("/api/stocks", {
//           headers: {
//             "Authorization": `Bearer ${token}`,
//           },
//         }),
//         fetch("/api/categories", {
//           headers: {
//             "Authorization": `Bearer ${token}`,
//           },
//         })
//       ]);

//       if (!stocksRes.ok) throw new Error("Failed to fetch stocks");
//       if (!categoriesRes.ok) throw new Error("Failed to fetch categories");

//       const stocksData = await stocksRes.json();
//       const categoriesData = await categoriesRes.json();

//       // Simulate loading delay (remove in production if not needed)
//       await new Promise(resolve => setTimeout(resolve, 300));

//       setStocks(stocksData);
//       setCategories(categoriesData.categories || []);
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     const filtered = stocks.filter((stock) => {
//       const categoryMatch = selectedCategory === "all" || stock.category_name === selectedCategory;
//       const searchMatch = stock.item_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//                          stock.category_name.toLowerCase().includes(searchTerm.toLowerCase());
//       return categoryMatch && searchMatch;
//     });
//     setFilteredStocks(filtered);
//     setCurrentPage(1); // Reset to first page when filters change
//   }, [stocks, searchTerm, selectedCategory]);

//   const handleUpdateStock = async (updateData) => {
//     try {
//       const token = localStorage.getItem("token");
//       if (!token) throw new Error("No token found");

//       const response = await fetch("/api/updateStock", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           "Authorization": `Bearer ${token}`
//         },
//         body: JSON.stringify(updateData),
//       });

//       const data = await response.json();
//       if (!response.ok) throw new Error(data.message);

//       alert("Stock updated successfully!");
//       fetchData();
//       setIsModalOpen(false);
//     } catch (err) {
//       alert(`Error: ${err.message}`);
//     }
//   };

//   const handlePageChange = (page) => {
//     setCurrentPage(page);
//   };

//   const handleSearchChange = (e) => {
//     setSearchTerm(e.target.value);
//   };

//   const handleCategoryChange = (e) => {
//     setSelectedCategory(e.target.value);
//   };

//   const openModal = (stock) => {
//     if (userRole?.toLowerCase() !== "admin") {
//       alert("Admin access required to update stock");
//       return;
//     }
//     setCurrentStock(stock);
//     setIsModalOpen(true);
//   };

//   const closeModal = () => {
//     setIsModalOpen(false);
//   };

//   const formatDateTime = (dateTime) => {
//     const date = new Date(dateTime);
//     return date.toLocaleString();
//   };

//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const endIndex = startIndex + itemsPerPage;
//   const paginatedStocks = filteredStocks.slice(startIndex, endIndex);
//   const totalPages = Math.ceil(filteredStocks.length / itemsPerPage);

//   return (
//     <div className="min-h-screen bg-black text-gray-100">
//       {/* Header */}
//       <header className="p-4 backdrop-blur-sm shadow-lg sticky top-0 z-10">
//       <div className="hidden sm:flex">
//               <BackButton route="/ims/home" />
//             </div>
//         <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
//           <div className="flex items-center w-full sm:w-auto justify-start">
//             <h1 className="text-lg sm:text-2xl font-bold text-blue-400 text-center sm:text-left w-full sm:w-auto pl-4">
//               Stock Management
//             </h1>
//           </div>
//           <div className="flex-1 w-full sm:w-auto flex justify-end">
//             <button
//               onClick={() => router.push("/ims/view-stock")}
//               className="flex items-center gap-2 hover:text-blue-400 transition-colors text-sm sm:text-base pr-6"
//             >
//               <FiActivity className="text-xl" />
//               <span className="hidden sm:flex">View Inventory</span>
//             </button>
//           </div>
//         </div>
//       </header>

//       {/* Main Content */}
//       <main className="max-w-7xl mx-auto p-4 space-y-6">
//         {/* Search & Filter Row */}
//         <div className="flex flex-col md:flex-row gap-4">
//           <div className="relative flex-1">
//             <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//             <input
//               type="text"
//               placeholder="Search products..."
//               value={searchTerm}
//               onChange={handleSearchChange}
//               className="w-full pl-10 pr-4 py-2 bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400 text-sm sm:text-base"
//             />
//           </div>
//           <div className="relative w-full md:w-64">
//             <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//             <select
//               value={selectedCategory}
//               onChange={handleCategoryChange}
//               className="w-full pl-10 pr-4 py-2 bg-gray-700 rounded-lg text-sm sm:text-base"
//             >
//               <option value="all">All Categories</option>
//               {categories.map((category) => (
//                 <option key={category.category_id} value={category.category_name}>
//                   {category.category_name}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>

//         {/* Stock List */}
//         <section className="rounded-xl bg-black border-2 border-gray-700 overflow-hidden">
//           <div className="p-4 border-b border-gray-700">
//             <h2 className="text-lg sm:text-xl font-semibold flex items-center gap-2">
//               <FiEdit className="text-blue-400" />
//               Update Stock
//             </h2>
//           </div>
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[600px]">
//               <thead className="bg-gray-800">
//                 <tr>
//                   {["Product", "Category", "Qty", "Price", "Total", "Date", "Actions"].map((header, i) => (
//                     <th
//                       key={i}
//                       className={`px-4 py-3 text-xs sm:text-sm font-semibold text-indigo-400 border-b border-gray-700 ${
//                         header === "Product" ? "text-left" : "text-center"
//                       }`}
//                     >
//                       <div className="inline-flex items-center gap-2">
//                         <span className="whitespace-nowrap">{header}</span>
//                       </div>
//                     </th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-700">
//                 {loading ? (
//                   <tr>
//                     <td colSpan="7" className="p-0">
//                       <TableSkeleton rows={5} columns={7} />
//                     </td>
//                   </tr>
//                 ) : paginatedStocks.map((stock) => (
//                   <tr
//                     key={stock.stock_id}
//                     className="hover:bg-gray-800/30 transition-colors duration-200"
//                   >
//                     <td className="px-4 py-3 text-sm font-medium text-white text-left">
//                       <div className="flex items-center gap-3">
//                         <FiPackage className="text-gray-400 flex-shrink-0" />
//                         <span className="truncate max-w-[150px] sm:max-w-none">
//                           {stock.item_name}
//                         </span>
//                       </div>
//                     </td>
//                     <td className="px-6 py-4 text-center">
//                       <span className="px-3 py-1.5 bg-indigo-900/30 text-indigo-400 rounded-full text-xs font-medium border border-indigo-400/20 inline-block">
//                         {stock.category_name}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4 text-center">
//                       <span className={`px-3 py-1 rounded-md text-sm font-medium ${
//                         stock.quantity < 5 ? 'bg-amber-900/30 text-amber-400' : 'bg-green-900/30 text-green-400'
//                       }`}>
//                         {stock.quantity}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4 text-sm text-gray-300 text-center">
//                       ₹{stock.price_pu || "0.00"}
//                     </td>
//                     <td className="px-6 py-4 text-sm font-medium text-white text-center">
//                       ₹{(stock.price_pu * stock.quantity).toFixed(2) || "0.00"}
//                     </td>
//                     <td className="px-6 py-4 text-sm text-gray-400 text-center">
//                       {formatDateTime(stock.updated_at)}
//                     </td>
//                     <td className="px-6 py-4 text-center">
//                       <button
//                         onClick={() => openModal(stock)}
//                         className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
//                           userRole?.toLowerCase() === "admin"
//                             ? "bg-cyan-600 text-white hover:bg-indigo-500 hover:shadow-lg"
//                             : "bg-gray-700 text-gray-400 cursor-not-allowed"
//                         }`}
//                         disabled={userRole?.toLowerCase() !== "admin"}
//                       >
//                         <FiEdit className="w-4 h-4" />
//                         <span>Update</span>
//                       </button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>

//           {/* Empty State */}
//           {filteredStocks.length === 0 && !error && (
//             <div className="p-8 text-center text-gray-400">
//               No matching stock items found
//             </div>
//           )}

//           {/* Pagination */}
//           {filteredStocks.length > 0 && (
//             <Pagination
//               currentPage={currentPage}
//               totalPages={totalPages}
//               onPageChange={handlePageChange}
//             />
//           )}
//         </section>

//         {/* Error Display */}
//         {error && (
//           <div className="p-4 bg-red-900/50 rounded-xl border border-red-700">
//             <div className="flex items-center gap-2 text-red-300">
//               <FiX className="flex-shrink-0" />
//               <span>{error}</span>
//             </div>
//           </div>
//         )}
//       </main>

//       {/* Update Stock Modal */}
//       <AnimatePresence>
//         {isModalOpen && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-70 z-50 p-4"
//             onClick={closeModal}
//           >
//             <motion.div
//               initial={{ scale: 0.9, y: 20 }}
//               animate={{ scale: 1, y: 0 }}
//               exit={{ scale: 0.9, y: 20 }}
//               onClick={(e) => e.stopPropagation()}
//               className="bg-gray-800 rounded-xl border border-gray-700 w-full max-w-md overflow-hidden shadow-2xl"
//             >
//               <UpdateStockModal
//                 stock={currentStock}
//                 onClose={closeModal}
//                 onUpdate={handleUpdateStock}
//                 userRole={userRole}
//               />
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }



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