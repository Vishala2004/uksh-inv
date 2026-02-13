// "use client";
// import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import Papa from "papaparse";
// import { FiUploadCloud, FiFilePlus, FiShoppingCart, FiX, FiTag, FiBox, FiDollarSign , FiFile, FiUpload, FiActivity, FiSearch, FiCheckCircle, FiFilter } from "react-icons/fi";
// import ScrollToTopButton from "@/components/scrollup";
// import BackButton from "@/components/BackButton";
// import { TableSkeleton, FormSkeleton } from "@/components/skeleton";

// export default function StockDetails() {
//   const router = useRouter();
//   const [stocks, setStocks] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [formData, setFormData] = useState({ categoryName: "", productName: "", quantity: "", price: "" });
//   const [csvData, setCsvData] = useState([]);
//   const [uploadProgress, setUploadProgress] = useState(0);
//   const [errors, setErrors] = useState([]);
//   const [isDragging, setIsDragging] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState("all");
//   const [startDate, setStartDate] = useState("");
//   const [endDate, setEndDate] = useState("");

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const [catRes, stockRes] = await Promise.all([
//           fetch("/api/categories"),
//           fetch("/api/stocks")
//         ]);

//         const [categoriesData, stocksData] = await Promise.all([
//           catRes.json(),
//           stockRes.json()
//         ]);

//         setCategories(categoriesData.categories || []);
//         setStocks((stocksData || []).sort((a, b) => b.stock_id - a.stock_id));
//       } catch (error) {
//         setErrors(["Failed to load initial data"]);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchData();
//   }, []);

//   // Apply category filter
//   const filteredStocks = stocks.filter(stock => {
//     const categoryMatch = selectedCategory === "all" || stock.category_name === selectedCategory;
//     const itemName = String(stock?.item_name || '').toLowerCase();
//     const searchTerm = String(searchQuery || '').toLowerCase();
//     const searchMatch = itemName.includes(searchTerm);

//     // Filter by date range
//     const createdAt = new Date(stock.created_at);
//     const startDateMatch = startDate ? createdAt >= new Date(startDate) : true;
//     const endDateMatch = endDate ? createdAt <= new Date(endDate) : true;

//     return categoryMatch && searchMatch && startDateMatch && endDateMatch;
//   });

//   // Enhanced drag & drop handlers
//   const handleDrag = (e) => {
//     e.preventDefault();
//     e.stopPropagation();
//     setIsDragging(e.type === 'dragover');
//   };

//   const handleDrop = (e) => {
//     e.preventDefault();
//     e.stopPropagation();
//     setIsDragging(false);

//     const files = e.dataTransfer.files;
//     if (files && files.length > 0) {
//       const file = files[0];
//       if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
//         handleFileUpload({ target: { files } });
//       } else {
//         setErrors(["Only CSV files are allowed"]);
//       }
//     }
//   };

//   const handleFileUpload = (e) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     Papa.parse(file, {
//       header: true,
//       skipEmptyLines: true,
//       transformHeader: (header) => {
//         const lowerHeader = header.toLowerCase().trim();
//         const headerMap = {
//           'category': 'category',
//           'cat': 'category',
//           'category name': 'category',
//           'product': 'product',
//           'product name': 'product',
//           'item': 'product',
//           'quantity': 'quantity',
//           'qty': 'quantity',
//           'price': 'price',
//           'unit price': 'price',
//           'unitprice': 'price'
//         };
//         return headerMap[lowerHeader] || lowerHeader;
//       },
//       dynamicTyping: true,
//       complete: (results) => {
//         const validEntries = [];
//         const invalidEntries = [];

//         results.data.forEach((row, index) => {
//           const quantity = Number(row.quantity) || 0;
//           const price = Number(row.price) || 0;
//           const category = (row.category || '').toString().trim();
//           const product = (row.product || '').toString().trim();

//           const errors = [];
//           if (!category) errors.push("Missing category");
//           if (!product) errors.push("Missing product name");
//           if (isNaN(quantity) || quantity <= 0) errors.push("Invalid quantity");
//           if (isNaN(price) || price <= 0) errors.push("Invalid price");

//           if (errors.length === 0) {
//             validEntries.push({
//               categoryName: category,
//               productName: product,
//               quantity: quantity,
//               price: price
//             });
//           } else {
//             invalidEntries.push({
//               row: index + 2,
//               errors: errors,
//               data: row
//             });
//           }
//         });

//         setCsvData(validEntries);

//         if (validEntries.length === 0) {
//           setErrors([
//             "No valid entries found. Common issues:",
//             ...invalidEntries.slice(0, 5).map(entry =>
//               `Row ${entry.row}: ${entry.errors.join(', ')}`
//             )
//           ]);
//         } else if (invalidEntries.length > 0) {
//           setErrors([
//             `Found ${validEntries.length} valid entries (${invalidEntries.length} invalid):`,
//             ...invalidEntries.slice(0, 5).map(entry =>
//               `Row ${entry.row}: ${entry.errors.join(', ')}`
//             )
//           ]);
//         } else {
//           setErrors([]);
//         }
//       },
//       error: (error) => {
//         setErrors([`CSV Error: ${error.message}`]);
//       }
//     });
//   };

//   const handleBulkUpload = async () => {
//     if (!csvData.length) {
//       setErrors(["Please select a valid CSV file first"]);
//       return;
//     }

//     try {
//       setUploadProgress(10);
//       setErrors([]);

//       const response = await fetch("/api/upload-stocks", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ stocks: csvData }),
//       });

//       const contentType = response.headers.get("content-type");
//       const result = contentType?.includes("application/json")
//         ? await response.json()
//         : null;

//       if (!response.ok) {
//         const errorMessage = result?.error ||
//                             result?.message ||
//                             `HTTP Error ${response.status}: ${await response.text()}`;
//         throw new Error(errorMessage);
//       }

//       setUploadProgress(70);
//       const updatedStocks = result.processedStocks.map(stock => ({
//         ...stock,
//         price_pu: Number(stock.price_pu)
//       }));

//       setStocks(prev => [...updatedStocks, ...prev]);
//       setUploadProgress(100);

//       setTimeout(() => {
//         setCsvData([]);
//         setUploadProgress(0);
//       }, 1500);

//     } catch (error) {
//       setUploadProgress(0);
//       setErrors([error.message]);
//       console.error("Upload error:", {
//         error: error.message,
//         stack: error.stack,
//         csvData: csvData.slice(0, 3)
//       });
//     }
//     window.location.reload();
//   };

//   const handleAddStock = async (e) => {
//     e.preventDefault();
//     const { categoryName, productName, quantity, price } = formData;

//     try {
//       const response = await fetch("/api/stocks", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           category_name: categoryName,
//           productName,
//           quantity: Number(quantity),
//           price: Number(price)
//         })
//       });
//       window.location.reload();
//       const result = await response.json();

//       if (!response.ok) {
//         throw new Error(result.error || "Failed to add stock");
//       }

//       setStocks(prev => [{
//         stock_id: result.stockId || Date.now(),
//         item_name: productName,
//         category_name: categoryName,
//         quantity: Number(quantity),
//         price_pu: Number(price),
//         created_at: new Date().toISOString()
//       }, ...prev]);

//       setFormData({ categoryName: "", productName: "", quantity: "", price: "" });
//     } catch (error) {
//       setErrors([error.message]);
//     }
//   };
//   const formatDateTime = (dateTime) => {
//     const date = new Date(dateTime);
//     return date.toLocaleString();
//   };

//   return (
//     <div className="min-h-screen bg-black text-gray-100">
//       <ScrollToTopButton/>
//       <header className="p-4 backdrop-blur-sm shadow-lg sticky top-0 z-10">
//         <div className="max-w-7xl mx-auto flex items-center justify-between">
//         <div className="pr-4">
//           <BackButton route="/ims/home"/>
//           </div>
//           <div className="flex-1 text-center pr-4">
//             <h1 className="text-2xl font-bold text-cyan-600">Stock Management</h1>
//           </div>

//           <button
//             onClick={() => router.push("/ims/view-stock")}
//             className="flex items-center gap-2 hover:text-cyan-400 transition-colors mr-8"
//           >
//             <FiActivity className="text-xl" />
//             <span className="font-semibold">View Inventory</span>
//           </button>
//         </div>
//       </header>

//       <main className="max-w-7xl mx-auto p-4 space-y-8">
//         <section className="grid md:grid-cols-2 gap-6">
//           <div
//             className={`relative group p-8 rounded-2xl bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-lg border-2 ${
//               isDragging ? 'border-blue-400/80' : 'border-gray-700'
//             } transition-all duration-300 shadow-xl hover:shadow-blue-500/10`}
//             onDragOver={handleDrag}
//             onDragLeave={handleDrag}
//             onDrop={handleDrop}
//           >
//             <div className="flex flex-col items-center space-y-6">
//               <div className="relative">
//                 <div className="absolute -inset-2 bg-blue-500/10 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
//                 <FiUploadCloud className="text-4xl text-blue-400 transform group-hover:scale-110 transition-transform" />
//               </div>

//               <div className="text-center space-y-2">
//                 <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
//                   Bulk Data Upload
//                 </h2>
//                 <p className="text-gray-400 text-sm">
//                   Supported format: CSV (Max 100 records)
//                 </p>
//               </div>

//               <label className="w-full cursor-pointer">
//                 <input
//                   type="file"
//                   accept=".csv"
//                   onChange={handleFileUpload}
//                   className="hidden"
//                 />
//                 <div className={`p-6 border-2 border-dashed rounded-xl flex flex-col items-center space-y-3
//                   ${isDragging ? 'border-blue-400 bg-blue-500/10' : 'border-gray-600 hover:border-blue-400'}
//                   transition-all duration-200`}>
//                   {csvData.length > 0 ? (
//                     <>
//                       <FiCheckCircle className="text-3xl text-green-400 animate-pulse" />
//                       <div className="text-center">
//                         <p className="font-medium">{csvData.length} records loaded</p>
//                         <p className="text-sm text-gray-400 mt-1">Click to change file</p>
//                       </div>
//                     </>
//                   ) : (
//                     <>
//                       <FiFile className="text-3xl text-blue-400" />
//                       <div className="text-center">
//                         <p className="font-medium">Drag & drop files</p>
//                         <p className="text-gray-400 text-sm mt-1">or click to browse</p>
//                       </div>
//                     </>
//                   )}
//                 </div>
//               </label>

//               {uploadProgress > 0 && (
//                 <div className="w-full space-y-2">
//                   <div className="flex justify-between text-sm text-gray-400">
//                     <span>Progress:</span>
//                     <span>{uploadProgress}%</span>
//                   </div>
//                   <div className="w-full bg-gray-700 rounded-full h-3">
//                     <div
//                       className="bg-gradient-to-r from-blue-400 to-purple-400 h-3 rounded-full transition-all duration-500 ease-out"
//                       style={{ width: `${uploadProgress}%` }}
//                     />
//                   </div>
//                 </div>
//               )}

//               <button
//                 onClick={handleBulkUpload}
//                 disabled={!csvData.length}
//                 className={`w-full py-3.5 px-6 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-2
//                   ${csvData.length ?
//                     'bg-blue-600 hover:bg-blue-500 text-white shadow-lg hover:shadow-blue-500/30' :
//                     'bg-gray-700 text-gray-400 cursor-not-allowed'}
//                   ${uploadProgress === 100 && 'bg-green-500 hover:bg-green-400'}`}
//               >
//                 {uploadProgress === 100 ? (
//                   <>
//                     <FiCheckCircle className="text-xl" />
//                     <span>Upload Complete!</span>
//                   </>
//                 ) : (
//                   <>
//                     <FiUpload className="text-xl" />
//                     <span>Process Data</span>
//                   </>
//                 )}
//               </button>
//             </div>

//             <div className="absolute inset-0 -z-10">
//               <div className="absolute top-0 left-1/4 w-24 h-24 bg-purple-500/10 rounded-full blur-xl animate-float"></div>
//               <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-blue-500/10 rounded-full blur-xl animate-float-delayed"></div>
//             </div>
//           </div>

//           {/* Manual Entry Form */}
//           <div className="p-6 rounded-xl bg-gray-800/50 backdrop-blur-sm border-2 border-gray-700">
//             <div className="flex flex-col items-center space-y-4">
//               <FiFilePlus className="text-4xl text-green-400" />
//               <h2 className="text-xl font-semibold">Add Stock Manually</h2>

//               {loading ? (
//                 <div className="w-full">
//                   <FormSkeleton fields={4} />
//                 </div>
//               ) : (
//                 <form onSubmit={handleAddStock} className="w-full space-y-4">
//                   <select
//                     value={formData.categoryName}
//                     onChange={(e) => setFormData({ ...formData, categoryName: e.target.value })}
//                     className="w-full p-3 bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400"
//                     required
//                   >
//                     <option value="">Select Category</option>
//                     {categories.map(category => (
//                       <option key={category.category_id} value={category.category_name}>
//                         {category.category_name}
//                       </option>
//                     ))}
//                   </select>

//                   <input
//                     type="text"
//                     placeholder="Product Name"
//                     value={formData.productName}
//                     onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
//                     className="w-full p-3 bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400"
//                     required
//                   />

//                   <div className="grid grid-cols-2 gap-4">
//                     <input
//                       type="number"
//                       placeholder="Quantity"
//                       value={formData.quantity}
//                       onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
//                       className="p-3 bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400"
//                       min="1"
//                       required
//                     />
//                     <input
//                       type="number"
//                       step="0.01"
//                       placeholder="Price"
//                       value={formData.price}
//                       onChange={(e) => setFormData({ ...formData, price: e.target.value })}
//                       className="p-3 bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-400"
//                       min="0.01"
//                       required
//                     />
//                   </div>

//                   <button
//                     type="submit"
//                     className="w-full py-2 px-4 bg-green-600 rounded-lg font-medium hover:bg-green-500 transition-colors"
//                   >
//                     Add Stock Item
//                   </button>
//                 </form>
//               )}
//             </div>
//           </div>
//         </section>


//         <section className="rounded-xl bg-gray-800/50 backdrop-blur-sm border-2 border-gray-700">
//           {/* Filters */}
//           <div className="p-4 border-b border-gray-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
//             <h2 className="text-lg sm:text-xl font-semibold flex items-center gap-2">
//               <FiShoppingCart className="text-blue-400" />
//               Current Stock List
//             </h2>

//             <div className="w-full sm:w-auto flex flex-col sm:flex-row gap-4">
//               {/* Date Filters */}
//               <div className="grid grid-cols-2 gap-2 w-full sm:w-64">
//                 <input
//                   type="date"
//                   value={startDate}
//                   onChange={(e) => setStartDate(e.target.value)}
//                   className="p-2 text-sm rounded bg-gray-800 text-white"
//                 />
//                 <input
//                   type="date"
//                   value={endDate}
//                   onChange={(e) => setEndDate(e.target.value)}
//                   className="p-2 text-sm rounded bg-gray-800 text-white"
//                 />
//               </div>

//               {/* Search */}
//               <div className="relative flex items-center w-full sm:w-64">
//                 <FiSearch className="absolute left-3 text-blue-400" />
//                 <input
//                   type="text"
//                   placeholder="Search products..."
//                   className="p-2 pl-8 text-sm bg-gray-700 rounded-lg w-full"
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                 />
//               </div>

//               {/* Category Filter */}
//               <div className="relative flex items-center w-full sm:w-64">
//                 <FiFilter className="absolute left-3 text-blue-400" />
//                 <select
//                   className="pl-10 pr-4 py-2 text-sm bg-gray-700 rounded-lg w-full"
//                   value={selectedCategory}
//                   onChange={(e) => setSelectedCategory(e.target.value)}
//                 >
//                   <option value="all">All Categories</option>
//                   {categories.map((category) => (
//                     <option key={category.category_id} value={category.category_name}>
//                       {category.category_name}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//           </div>

//           {/* Table */}
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[1000px]">
//               <thead className="bg-gray-850">
//                 <tr>
//                   <th className="px-6 py-4 text-left text-sm font-semibold text-indigo-400 border-b border-gray-700">
//                     <FiTag className="inline-block mr-2 -mt-1" />
//                     Product
//                   </th>
//                   <th className="px-6 py-4 text-left text-sm font-semibold text-indigo-400 border-b border-gray-700">
//                     <FiBox className="inline-block mr-2 -mt-1" />
//                     Category
//                   </th>
//                   <th className="px-6 py-4 text-left text-sm font-semibold text-indigo-400 border-b border-gray-700">
//                     Quantity
//                   </th>
//                   <th className="px-6 py-4 text-left text-sm font-semibold text-indigo-400 border-b border-gray-700">
//                     <FiDollarSign className="inline-block mr-2 -mt-1" />
//                     Unit Price
//                   </th>
//                   <th className="px-6 py-4 text-left text-sm font-semibold text-indigo-400 border-b border-gray-700">
//                     Total Value
//                   </th>
//                   <th className="px-6 py-4 text-left text-sm font-semibold text-indigo-400 border-b border-gray-700">
//                     Date Added
//                   </th>
//                 </tr>
//               </thead>

//               <tbody className="divide-y divide-gray-700">
//                 {loading ? (
//                   <tr>
//                     <td colSpan="6" className="p-0">
//                       <TableSkeleton rows={5} columns={6} />
//                     </td>
//                   </tr>
//                 ) : filteredStocks.length === 0 ? (
//                   <tr>
//                     <td colSpan="6" className="px-6 py-6 text-center text-gray-500">
//                       No matching stock items found
//                     </td>
//                   </tr>
//                 ) : (
//                   filteredStocks.map((stock) => (
//                     <tr
//                       key={stock.stock_id}
//                       className="hover:bg-gray-850/50 transition-colors duration-200"
//                     >
//                       <td className="px-6 py-4 text-sm font-medium text-white">
//                         {stock.item_name}
//                       </td>
//                       <td className="px-6 py-4">
//                         <span className="px-3 py-1.5 bg-indigo-900/30 text-indigo-400 rounded-full text-xs font-medium border border-indigo-400/20">
//                           {stock.category_name}
//                         </span>
//                       </td>
//                       <td className="px-6 py-4">
//                         <span className={`px-2 py-1 rounded-md text-sm font-medium ${
//                           stock.quantity < 10 ? 'bg-red-900/30 text-red-400' : 'bg-green-900/30 text-green-400'
//                         }`}>
//                           {stock.quantity}
//                         </span>
//                       </td>
//                       <td className="px-6 py-4 text-sm text-gray-300">
//                         ₹{stock.price_pu}
//                       </td>
//                       <td className="px-6 py-4 text-sm font-medium text-white">
//                         ₹{(stock.quantity * stock.price_pu).toFixed(2)}
//                       </td>
//                       <td className="px-6 py-4 text-sm text-gray-400">
//                         {formatDateTime(stock.created_at)}
//                       </td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </section>

//         {errors.length > 0 && (
//           <div className="p-4 bg-red-900/50 rounded-xl border border-red-700">
//             {errors.map((error, i) => (
//               <div key={i} className="flex items-center gap-2 text-red-300">
//                 <FiX className="flex-shrink-0" />
//                 <span>{error}</span>
//               </div>
//             ))}
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }


// "use client";
// import { useState, useEffect, useRef, useCallback, useMemo } from "react";
// import { useRouter } from "next/navigation";
// import Papa from "papaparse";
// import { motion, AnimatePresence } from "framer-motion"; 
// import { 
//   FiShoppingCart, FiX, FiUpload, FiActivity, 
//   FiSearch, FiFilter, FiTrash2, FiFileText, FiFilePlus, FiChevronRight
// } from "react-icons/fi";
// import ScrollToTopButton from "@/components/scrollup";
// import BackButton from "@/components/BackButton";
// import { TableSkeleton, FormSkeleton } from "@/components/skeleton";

// export default function StockDetails() {
//   const router = useRouter();
//   const [stocks, setStocks] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [subcategories, setSubcategories] = useState([]);
  
//   // For the Add Stock Form
//   const [filteredFormSubcats, setFilteredFormSubcats] = useState([]); 

//   // UI State for Filtering
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState("all");
//   const [selectedSubcategory, setSelectedSubcategory] = useState("all"); // New State for Filter

//   const [loading, setLoading] = useState(true);
//   const [errors, setErrors] = useState([]);

//   // Form Data State
//   const [formData, setFormData] = useState({ 
//     category_id: "", 
//     subcategory_id: "", 
//     item_name: "", 
//     quantity: "", 
//     price_pu: "",
//     gst_percentage: "18"
//   });
  
//   // Bulk Upload State
//   const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
//   const [isUploading, setIsUploading] = useState(false);
//   const fileInputRef = useRef(null);

//   // --- DATA FETCHING ---
//   const fetchData = useCallback(async () => {
//     try {
//       setLoading(true);
//       const [stockRes, catRes, subRes] = await Promise.all([
//         fetch("/api/stocks"),
//         fetch("/api/categories"),
//         fetch("/api/subcategories")
//       ]);

//       const stocksData = await stockRes.json();
//       const catData = await catRes.json();
//       const subData = await subRes.json();

//       setStocks(Array.isArray(stocksData) ? stocksData : []);
//       // Handle case where API returns object { categories: [...] } or array
//       setCategories(Array.isArray(catData) ? catData : catData.categories || []);
//       setSubcategories(subData || []);
//     } catch (error) {
//       console.error("Error loading data:", error);
//       setErrors(["Failed to load data"]);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchData();
//   }, [fetchData]);

//   // --- FORM HANDLERS ---
//   const handleFormCategoryChange = (e) => {
//     const selectedCatId = e.target.value;
//     // Filter subcategories for the ADD FORM
//     const relevant = subcategories.filter(sub => sub.category_id === parseInt(selectedCatId));
//     setFilteredFormSubcats(relevant);
//     setFormData({ ...formData, category_id: selectedCatId, subcategory_id: "" });
//   };

//   const handleAddStock = async (e) => {
//     e.preventDefault();
//     setErrors([]);
//     try {
//       const response = await fetch("/api/stocks", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           category_id: formData.category_id,
//           subcategory_id: formData.subcategory_id,
//           productName: formData.item_name,
//           quantity: formData.quantity,
//           price: formData.price_pu,
//           gst_percentage: formData.gst_percentage
//         })
//       });
//       const result = await response.json();
//       if (!response.ok) throw new Error(result.error || "Failed to add stock");
//       alert("Stock Added Successfully!");
//       setFormData({ category_id: "", subcategory_id: "", item_name: "", quantity: "", price_pu: "", gst_percentage: "18" });
//       fetchData();
//     } catch (error) {
//       setErrors([error.message]);
//     }
//   };

//   const handleDeleteStock = async (stockId) => {
//     if (!window.confirm("Are you sure you want to delete this item?")) return;
//     try {
//       const response = await fetch(`/api/delete-stock?id=${stockId}`, { method: 'DELETE' });
//       if (!response.ok) throw new Error("Failed to delete");
//       setStocks(prev => prev.filter(item => item.stock_id !== stockId));
//     } catch (error) {
//       alert(error.message);
//     }
//   };

//   // --- UPDATED FILTER LOGIC (Cascading) ---
  
//   // 1. Get subcategories specifically for the *Filter* dropdown (based on selectedCategory)
//   const filterDropdownSubcats = useMemo(() => {
//     if (selectedCategory === "all") return [];
//     // Find ID of selected category name
//     const catObj = categories.find(c => c.category_name === selectedCategory);
//     if (!catObj) return [];
//     return subcategories.filter(s => s.category_id === catObj.category_id);
//   }, [selectedCategory, categories, subcategories]);

//   // 2. Filter the Table Data
//   const filteredStocks = useMemo(() => {
//     return stocks.filter(stock => {
//       // Category Filter
//       const categoryMatch = selectedCategory === "all" || stock.category_name === selectedCategory;
      
//       // Subcategory Filter (Only active if a subcategory is selected)
//       const subcategoryMatch = selectedSubcategory === "all" || stock.subcategory_name === selectedSubcategory;

//       // Search Text Filter (Checks Name OR Subcategory)
//       const query = searchQuery.toLowerCase();
//       const searchMatch = 
//         String(stock?.item_name || '').toLowerCase().includes(query) ||
//         String(stock?.subcategory_name || '').toLowerCase().includes(query);

//       return categoryMatch && subcategoryMatch && searchMatch;
//     });
//   }, [stocks, selectedCategory, selectedSubcategory, searchQuery]);


//   // --- BULK UPLOAD HANDLER ---
//   const handleFileUpload = (event) => {
//     const file = event.target.files[0];
//     if (!file) return;
//     setIsUploading(true);
//     Papa.parse(file, {
//       header: true,
//       skipEmptyLines: true,
//       complete: async (results) => {
//         try {
//           const response = await fetch("/api/bulk-upload-stocks", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({ stocks: results.data }),
//           });
//           const result = await response.json();
//           if (!response.ok) throw new Error(result.error || "Bulk upload failed");
          
//           alert(`Success! ${result.added} items added, ${result.updated} updated.`);
//           setIsBulkModalOpen(false);
//           fetchData();
//         } catch (error) {
//           alert("Upload Error: " + error.message);
//         } finally {
//           setIsUploading(false);
//           if (fileInputRef.current) fileInputRef.current.value = "";
//         }
//       },
//     });
//   };

//   return (
//     <div className="min-h-screen bg-black text-gray-100">
//       <ScrollToTopButton/>
//       <header className="p-4 backdrop-blur-sm shadow-lg sticky top-0 z-10 border-b border-gray-800">
//         <div className="max-w-7xl mx-auto flex items-center justify-between">
//           <div className="pr-4"><BackButton route="/ims/home"/></div>
//           <h1 className="text-2xl font-bold text-cyan-500 flex-1 text-center">Inventory Management</h1>
//           <div className="flex gap-4">
//              <button onClick={() => setIsBulkModalOpen(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition-colors"><FiUpload /> <span className="hidden sm:inline">Bulk Upload</span></button>
//              <button onClick={() => router.push("/ims/view-stock")} className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300"><FiActivity /> <span className="hidden sm:inline">View Stock</span></button>
//           </div>
//         </div>
//       </header>

//       <main className="max-w-7xl mx-auto p-4 space-y-8">
//         {/* ADD FORM */}
//         <section className="p-6 rounded-xl bg-gray-900 border border-gray-800 shadow-xl">
//           <div className="flex items-center gap-3 mb-6 border-b border-gray-800 pb-4">
//             <FiFilePlus className="text-3xl text-green-500" />
//             <h2 className="text-xl font-semibold text-white">Add New Stock</h2>
//           </div>
//           {loading ? <FormSkeleton fields={4} /> : (
//             <form onSubmit={handleAddStock} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
//               <div className="space-y-1">
//                 <label className="text-xs text-gray-400">Category *</label>
//                 <select value={formData.category_id} onChange={handleFormCategoryChange} className="w-full p-3 bg-gray-800 rounded-lg border border-gray-700 focus:border-cyan-500 outline-none transition-all" required>
//                   <option value="">Select Category</option>
//                   {categories.map(cat => <option key={cat.category_id} value={cat.category_id}>{cat.category_name}</option>)}
//                 </select>
//               </div>
//               <div className="space-y-1">
//                 <label className="text-xs text-gray-400">Subcategory</label>
//                 <select value={formData.subcategory_id} onChange={(e) => setFormData({...formData, subcategory_id: e.target.value})} className={`w-full p-3 bg-gray-800 rounded-lg border border-gray-700 outline-none ${!formData.category_id ? 'opacity-50 cursor-not-allowed' : 'focus:border-cyan-500'}`} disabled={!formData.category_id}>
//                   <option value="">{filteredFormSubcats.length > 0 ? "Select Subcategory" : "None Available"}</option>
//                   {filteredFormSubcats.map(sub => <option key={sub.subcategory_id} value={sub.subcategory_id}>{sub.subcategory_name}</option>)}
//                 </select>
//               </div>
//               <div className="space-y-1"><label className="text-xs text-gray-400">Item Name *</label><input type="text" placeholder="e.g. 4 inch Pipe" value={formData.item_name} onChange={(e) => setFormData({...formData, item_name: e.target.value})} className="w-full p-3 bg-gray-800 rounded-lg border border-gray-700 focus:border-cyan-500 outline-none" required /></div>
//               <div className="space-y-1"><label className="text-xs text-gray-400">Quantity *</label><input type="number" placeholder="0" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} className="w-full p-3 bg-gray-800 rounded-lg border border-gray-700 focus:border-cyan-500 outline-none" min="1" required /></div>
//               <div className="space-y-1"><label className="text-xs text-gray-400">Unit Price *</label><input type="number" placeholder="0.00" value={formData.price_pu} onChange={(e) => setFormData({...formData, price_pu: e.target.value})} className="w-full p-3 bg-gray-800 rounded-lg border border-gray-700 focus:border-cyan-500 outline-none" min="0" step="0.01" required /></div>
//               <div className="space-y-1"><label className="text-xs text-gray-400">GST %</label><input type="number" placeholder="18" value={formData.gst_percentage} onChange={(e) => setFormData({...formData, gst_percentage: e.target.value})} className="w-full p-3 bg-gray-800 rounded-lg border border-gray-700 focus:border-cyan-500 outline-none" min="0" step="0.1" /></div>
//               <div className="md:col-span-2 lg:col-span-3 pt-2"><button type="submit" className="w-full bg-gradient-to-r from-green-600 to-green-500 text-white font-bold py-3 rounded-lg shadow-lg active:scale-95 transition-all">Add to Inventory</button></div>
//             </form>
//           )}
//         </section>

//         {/* STOCK TABLE */}
//         <section className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-xl">
//           <div className="p-4 border-b border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
//              <h3 className="text-lg font-bold text-white flex items-center gap-2"><FiShoppingCart className="text-blue-500"/> Stock List</h3>
//              <div className="flex gap-3 w-full md:w-auto items-center">
               
//                {/* Search Bar */}
//                <div className="relative flex-1">
//                  <FiSearch className="absolute left-3 top-3 text-gray-500"/>
//                  <input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm w-full md:w-64 focus:border-blue-500 outline-none" />
//                </div>
               
//                {/* Category Filter */}
//                <div className="relative">
//                  <FiFilter className="absolute left-3 top-3 text-gray-500"/>
//                  <select 
//                     value={selectedCategory} 
//                     onChange={(e) => {
//                         setSelectedCategory(e.target.value);
//                         setSelectedSubcategory("all"); // Reset subcat on category change
//                     }} 
//                     className="pl-10 pr-8 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm appearance-none focus:border-blue-500 outline-none cursor-pointer"
//                  >
//                     <option value="all">All Categories</option>
//                     {categories.map(c => <option key={c.category_id} value={c.category_name}>{c.category_name}</option>)}
//                  </select>
//                </div>

//                {/* Subcategory Filter (Cascading: Only shows if category has subcats) */}
//                {selectedCategory !== "all" && filterDropdownSubcats.length > 0 && (
//                    <div className="relative animate-fade-in-left">
//                      <FiFilter className="absolute left-3 top-3 text-cyan-500"/>
//                      <select 
//                         value={selectedSubcategory} 
//                         onChange={(e) => setSelectedSubcategory(e.target.value)} 
//                         className="pl-10 pr-8 py-2 bg-gray-800 border border-cyan-500/50 rounded-lg text-sm appearance-none focus:border-cyan-500 outline-none cursor-pointer text-cyan-100"
//                      >
//                         <option value="all">All {selectedCategory}</option>
//                         {filterDropdownSubcats.map(sub => (
//                             <option key={sub.subcategory_id} value={sub.subcategory_name}>{sub.subcategory_name}</option>
//                         ))}
//                      </select>
//                    </div>
//                )}

//              </div>
//           </div>

//           <div className="overflow-x-auto">
//             <table className="w-full text-left border-collapse">
//               <thead className="bg-gray-800 text-gray-400 text-xs uppercase tracking-wider">
//                 <tr><th className="p-4">Item Name</th><th className="p-4">Category</th><th className="p-4">Subcategory</th><th className="p-4 text-center">Qty</th><th className="p-4 text-right">Unit Price</th><th className="p-4 text-right">GST %</th><th className="p-4 text-right">Total Price</th><th className="p-4 text-center">Action</th></tr>
//               </thead>
//               <tbody className="divide-y divide-gray-800">
//                 {loading ? (
//                    <tr><td colSpan="8" className="p-0"><TableSkeleton rows={5} /></td></tr>
//                 ) : filteredStocks.length === 0 ? (
//                    <tr><td colSpan="8" className="p-8 text-center text-gray-500">No matching stocks found.</td></tr>
//                 ) : (
//                   filteredStocks.map((stock) => (
//                     <tr key={stock.stock_id} className="hover:bg-gray-800/50 transition-colors">
//                       <td className="p-4 font-medium text-white">{stock.item_name}</td>
//                       <td className="p-4 text-gray-400">{stock.category_name}</td>
//                       <td className="p-4 text-gray-400">{stock.subcategory_name ? <span className="px-2 py-1 rounded bg-gray-800 text-xs border border-gray-700">{stock.subcategory_name}</span> : "-"}</td>
//                       <td className="p-4 text-center"><span className={`px-2 py-1 rounded text-xs font-bold ${stock.quantity < 10 ? 'bg-red-900/50 text-red-400' : 'bg-green-900/50 text-green-400'}`}>{stock.quantity}</span></td>
//                       <td className="p-4 text-right text-gray-300">₹{Number(stock.price_pu).toFixed(2)}</td>
//                       <td className="p-4 text-right text-gray-400">{stock.gst_percentage}%</td>
//                       <td className="p-4 text-right font-bold text-green-400">₹{Number(stock.total_price).toFixed(2)}</td>
//                       <td className="p-4 text-center"><button onClick={() => handleDeleteStock(stock.stock_id)} className="p-2 text-red-400 hover:text-red-300 rounded-lg transition-colors"><FiTrash2 /></button></td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </section>
//       </main>

//       {/* BULK UPLOAD MODAL */}
//       <AnimatePresence>
//           {isBulkModalOpen && (
//              <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
//                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-gray-900 rounded-xl border border-gray-700 w-full max-w-lg shadow-2xl overflow-hidden">
//                      <div className="p-6">
//                          <div className="flex justify-between items-center mb-6">
//                              <h2 className="text-xl font-bold text-white flex flex-col items-center w-full"><FiUpload className="mb-2 text-blue-500 text-3xl"/> Bulk Data Upload</h2>
//                              <button onClick={() => setIsBulkModalOpen(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white"><FiX size={24}/></button>
//                          </div>
//                          <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 mb-6 space-y-2">
//                             <div className="flex items-center gap-2 text-orange-400 font-bold text-sm border-b border-gray-700 pb-2"><FiFileText /> Import File Format</div>
//                             {/* UPDATED MESSAGE HERE */}
//                             <p className="text-xs text-gray-400"><span className="text-green-400 font-semibold">Headers:</span> Item Name, Category, Subcategory, Quantity, Price, GST</p>
//                          </div>
//                          <div className="border-2 border-dashed border-gray-700 bg-gray-800/50 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 transition-all group" onClick={() => fileInputRef.current?.click()}>
//                              <input type="file" accept=".csv" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
//                              <div className="p-4 bg-gray-800 rounded-full mb-3 group-hover:scale-110 transition-transform"><FiFileText className="text-blue-500 text-2xl" /></div>
//                              <p className="text-gray-300 font-medium">Click to browse or drag file here</p><p className="text-gray-500 text-xs mt-1">CSV files only</p>
//                          </div>
//                          {isUploading && <p className="text-center text-blue-400 mt-4 animate-pulse">Processing...</p>}
//                      </div>
//                  </motion.div>
//              </div>
//           )}
//       </AnimatePresence>
//     </div>
//   );
// }





"use client";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import {
  FiTrash2,
  FiActivity
} from "react-icons/fi";
import ScrollToTopButton from "@/components/scrollup";
import BackButton from "@/components/BackButton";
import { TableSkeleton, FormSkeleton } from "@/components/skeleton";

export default function StockDetails() {
  const router = useRouter();

  const [stocks, setStocks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [filteredFormSubcats, setFilteredFormSubcats] = useState([]);

const [searchQuery, setSearchQuery] = useState("");
const [selectedCategory, setSelectedCategory] = useState("all");
const [selectedSubcategory, setSelectedSubcategory] = useState("all");


  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);

  const [formData, setFormData] = useState({
    category_id: "",
    subcategory_id: "",
    item_name: "",
    quantity: "",
    price_pu: "",
    gst_percentage: ""
  });

const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
const [isUploading, setIsUploading] = useState(false);


  const fileInputRef = useRef(null);

  // ================= FETCH =================
  const fetchData = useCallback(async () => {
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
      setSubcategories(Array.isArray(subData) ? subData : []);

    } catch (error) {
      console.error(error);
      setErrors(["Failed to load data"]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ================= FORM =================
  const handleFormCategoryChange = (e) => {
    const selectedCatId = parseInt(e.target.value);

    const relevant = subcategories.filter(
      (sub) => sub.category_id === selectedCatId
    );

    setFilteredFormSubcats(relevant);
    setFormData({
      ...formData,
      category_id: selectedCatId,
      subcategory_id: ""
    });
  };

  const handleAddStock = async (e) => {
    e.preventDefault();
    setErrors([]);

    try {
      const response = await fetch("/api/stocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category_id: formData.category_id,
          subcategory_id: formData.subcategory_id || null,
          productName: formData.item_name,
          quantity: formData.quantity,
          price: formData.price_pu,
          gst_percentage: formData.gst_percentage || null
        })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error);

      alert("Stock Added Successfully!");

      setFormData({
        category_id: "",
        subcategory_id: "",
        item_name: "",
        quantity: "",
        price_pu: "",
        gst_percentage: ""
      });

      fetchData();
    } catch (error) {
      setErrors([error.message]);
    }
  };

  const handleDeleteStock = async (stockId) => {
  if (!confirm("Delete this item?")) return;

  try {
    const res = await fetch(`/api/delete-stock?id=${stockId}`, {
      method: "DELETE",
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error);
    }

    fetchData(); // refresh after success

  } catch (error) {
    alert(error.message);
  }
};




// ================= BULK UPLOAD =================
const handleFileUpload = (event) => {
  const file = event.target.files[0];
  if (!file) return;

  setIsUploading(true);

  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: async (results) => {
      try {
        const response = await fetch("/api/bulk-upload-stocks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stocks: results.data }),
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.error);

        alert(`Success! ${result.added} added, ${result.updated} updated.`);
        setIsBulkModalOpen(false);
        fetchData();
      } catch (error) {
        alert("Upload Error: " + error.message);
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    },
  });
};



  // ================= FILTER =================
  const filterDropdownSubcats = useMemo(() => {
    if (selectedCategory === "all") return [];

    const catObj = categories.find(
      (c) => c.category_name === selectedCategory
    );

    if (!catObj) return [];

    return subcategories.filter(
      (s) => s.category_id === catObj.category_id
    );
  }, [selectedCategory, categories, subcategories]);

  const filteredStocks = useMemo(() => {
  return stocks.filter((stock) => {

    const categoryMatch =
      selectedCategory === "all" ||
      stock.category_name === selectedCategory;

    const subcategoryMatch =
      selectedSubcategory === "all" ||
      stock.subcategory_name === selectedSubcategory;

    const searchMatch =
      stock.item_name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    return categoryMatch && subcategoryMatch && searchMatch;

  });
}, [stocks, selectedCategory, selectedSubcategory, searchQuery]);

  // ================= UI =================
  return (
    <div className="min-h-screen bg-black text-gray-100">
      <ScrollToTopButton />

      <header className="p-4 border-b border-gray-800 flex justify-between items-center">
  <BackButton route="/ims/home" />

  <h1 className="text-2xl font-bold text-cyan-500">
    Inventory Management
  </h1>

  <div className="flex gap-3">
    <button
      onClick={() => setIsBulkModalOpen(true)}
      className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg"
    >
      Bulk Upload
    </button>

    <button
      onClick={() => router.push("/ims/view-stock")}
      className="flex items-center gap-2 text-cyan-400"
    >
      <FiActivity /> View Stock
    </button>
  </div>
</header>

      <main className="max-w-7xl mx-auto p-6 space-y-8">

        {/* ADD STOCK */}
        <section className="bg-gray-900 p-6 rounded-xl border border-gray-800">
          <h2 className="text-lg font-semibold mb-4 text-white">
            Add New Stock
          </h2>

          {loading ? (
            <FormSkeleton fields={4} />
          ) : (
            <form
              onSubmit={handleAddStock}
              className="grid md:grid-cols-3 gap-4"
            >
              <select
                value={formData.category_id}
                onChange={handleFormCategoryChange}
                className="bg-gray-800 p-3 rounded-lg"
                required
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.category_id} value={cat.category_id}>
                    {cat.category_name}
                  </option>
                ))}
              </select>

              <select
                value={formData.subcategory_id}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    subcategory_id: e.target.value
                  })
                }
                className="bg-gray-800 p-3 rounded-lg"
              >
                <option value="">Select Subcategory</option>
                {filteredFormSubcats.map((sub) => (
                  <option key={sub.subcategory_id} value={sub.subcategory_id}>
                    {sub.subcategory_name}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Item Name"
                value={formData.item_name}
                onChange={(e) =>
                  setFormData({ ...formData, item_name: e.target.value })
                }
                className="bg-gray-800 p-3 rounded-lg"
                required
              />

              <input
                type="number"
                placeholder="Quantity"
                value={formData.quantity}
                onChange={(e) =>
                  setFormData({ ...formData, quantity: e.target.value })
                }
                className="bg-gray-800 p-3 rounded-lg"
                required
              />

              <input
                type="number"
                placeholder="Unit Price"
                value={formData.price_pu}
                onChange={(e) =>
                  setFormData({ ...formData, price_pu: e.target.value })
                }
                className="bg-gray-800 p-3 rounded-lg"
                required
              />

              <input
                type="number"
                placeholder="GST % (Optional)"
                value={formData.gst_percentage}
                onChange={(e) =>
                  setFormData({ ...formData, gst_percentage: e.target.value })
                }
                className="bg-gray-800 p-3 rounded-lg"
              />

              <button className="bg-green-600 col-span-full py-3 rounded-lg font-bold">
                Add Stock
              </button>
            </form>
          )}
        </section>




<div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-wrap items-center gap-4 mb-6">

  {/* Search */}
  <input
    type="text"
    placeholder="Search..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="bg-gray-800 p-2 rounded-lg"
  />

  {/* Category */}
  <select
    value={selectedCategory}
    onChange={(e) => {
      setSelectedCategory(e.target.value);
      setSelectedSubcategory("all");
    }}
    className="bg-gray-800 p-2 rounded-lg"
  >
    <option value="all">All Categories</option>
    {categories.map((cat) => (
      <option key={cat.category_id} value={cat.category_name}>
        {cat.category_name}
      </option>
    ))}
  </select>

  {/* Subcategory */}
  {selectedCategory !== "all" && (
    <select
      value={selectedSubcategory}
      onChange={(e) => setSelectedSubcategory(e.target.value)}
      className="bg-gray-800 p-2 rounded-lg"
    >
      <option value="all">All Subcategories</option>

      {stocks
        .filter((s) => s.category_name === selectedCategory)
        .map((s) => s.subcategory_name)
        .filter((v, i, arr) => v && arr.indexOf(v) === i)
        .map((sub) => (
          <option key={sub} value={sub}>
            {sub}
          </option>
        ))}
    </select>
  )}

</div>



        {/* TABLE */}
        <section className="bg-gray-900 rounded-xl border border-gray-800 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800 text-gray-400 text-sm">
              <tr>
                <th className="p-4 text-left">Item</th>
                <th className="p-4">Category</th>
                <th className="p-4">Subcategory</th>
                <th className="p-4">Qty</th>
                <th className="p-4">Unit Price</th>
                <th className="p-4">GST %</th>
                <th className="p-4">Total</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8">
                    <TableSkeleton rows={5} />
                  </td>
                </tr>
              ) : filteredStocks.map((stock) => (
                <tr key={stock.stock_id} className="border-b border-gray-800">
                  <td className="p-4">{stock.item_name}</td>
                  <td className="p-4">{stock.category_name}</td>
                  <td className="p-4">
                    {stock.subcategory_name || "-"}
                  </td>
                  <td className="p-4">{stock.quantity}</td>

                  <td className="p-4">
                    ₹{Number(stock.price_pu || 0).toFixed(2)}
                  </td>

                  <td className="p-4">
                    {stock.gst_percentage !== null &&
                    stock.gst_percentage !== undefined
                      ? Number(stock.gst_percentage).toFixed(2)
                      : "0.00"}%
                  </td>

                  <td className="p-4 text-green-400 font-bold">
                    ₹{(
                      Number(stock.quantity || 0) *
                      Number(stock.price_pu || 0) *
                      (1 + Number(stock.gst_percentage || 0) / 100)
                    ).toFixed(2)}
                  </td>

                  <td className="p-4">
                    <button
                      onClick={() => handleDeleteStock(stock.stock_id)}
                      className="text-red-400"
                    >
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>


{/* BULK UPLOAD MODAL */}
{isBulkModalOpen && (
  <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
    <div className="bg-gray-900 p-6 rounded-xl border border-gray-700 w-full max-w-md">
      
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-white">
          Bulk Upload Stocks
        </h2>
        <button
          onClick={() => setIsBulkModalOpen(false)}
          className="text-gray-400 hover:text-white"
        >
          ✕
        </button>
      </div>

      <div
        className="border-2 border-dashed border-gray-700 p-6 text-center rounded-lg cursor-pointer hover:border-blue-500 transition"
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          type="file"
          accept=".csv"
          ref={fileInputRef}
          className="hidden"
          onChange={handleFileUpload}
        />
        <p className="text-gray-400">
          Click to upload CSV file
        </p>
        <p className="text-xs text-gray-500 mt-2">
          Format: Item Name, Category, Subcategory, Quantity, Price, GST
        </p>
      </div>

      {isUploading && (
        <p className="text-blue-400 mt-4 text-center">
          Uploading...
        </p>
      )}
    </div>
  </div>
)}


    </div>
  );
}
