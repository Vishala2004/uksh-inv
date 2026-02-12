// "use client";
// import { useState, useEffect, useRef, useCallback,useMemo  } from "react";
// import { useRouter } from "next/navigation";
// import { motion, AnimatePresence } from "framer-motion";
// import dynamic from "next/dynamic";
// import ScrollToTopButton from "@/components/scrollup";
// import {
//   FiShoppingCart, FiActivity, FiSearch, FiX,
//   FiUser, FiMapPin, FiAlertTriangle, FiAlertCircle, FiPackage, FiBox, FiCheckCircle, FiTag, FiDollarSign,
//   FiFilter, FiUpload, FiDownload, FiMenu
// } from "react-icons/fi";
// import Papa from "papaparse";
// import BackButton from "@/components/BackButton";
// import { TableSkeleton, FormSkeleton } from "@/components/skeleton";

// export default function StockDetails() {
//   const router = useRouter();
//   const [stocks, setStocks] = useState([]);
//   const [projects, setProjects] = useState([]);
//   const [employees, setEmployees] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState("all");
//   const [loading, setLoading] = useState(true);
//   const [errors, setErrors] = useState([]);
//   const [notifications, setNotifications] = useState([]);
//   const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
//   const [csvData, setCsvData] = useState([]);
//   const [csvErrors, setCsvErrors] = useState([]);
//   const [uploadProgress, setUploadProgress] = useState(0);
//   const [isUploading, setIsUploading] = useState(false);
//   const fileInputRef = useRef(null);
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

//   // Modal State
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [selectedStock, setSelectedStock] = useState(null);
//   const [spendQty, setSpendQty] = useState("");
//   const [selectedProject, setSelectedProject] = useState("");
//   const [selectedEmployee, setSelectedEmployee] = useState("");
//   const [location, setLocation] = useState("");
//   const [remark, setRemark] = useState("");
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const StarryBackground = dynamic(
//     () => import("@/components/StarryBackground"),
//     { ssr: false }
//   );

//   // Memoized fetch function
//   const fetchData = useCallback(async () => {
//     try {
//       setLoading(true);
//       const [stockRes, projRes, empRes, catRes] = await Promise.all([
//         fetch("/api/stocks"),
//         fetch("/api/projects"),
//         fetch("/api/employees"),
//         fetch("/api/categories")
//       ]);

//       if (!stockRes.ok || !projRes.ok || !empRes.ok || !catRes.ok) {
//         throw new Error("Failed to fetch data");
//       }

//       const [stockData, projData, empData, catData] = await Promise.all([
//         stockRes.json(),
//         projRes.json(),
//         empRes.json(),
//         catRes.json()
//       ]);

//       setStocks(stockData);
//       setProjects(projData);
//       setEmployees(empData.employees || []);
//       setCategories(catData.categories || []);
//       setErrors([]);

//       // Update notifications
//       setNotifications(prev => [
//         ...prev.filter(n => n.type === 'success'),
//         ...stockData
//           .filter(stock => stock.quantity <= 2)
//           .map(stock => ({
//             id: stock.stock_id,
//             type: stock.quantity === 0 ? 'error' : 'warning',
//             message: `${stock.item_name} - ${stock.quantity === 0 ? 'Stock depleted!' : 'Low stock warning!'}`,
//             quantity: stock.quantity
//           }))
//       ]);
//     } catch (error) {
//       console.error("Fetch error:", error);
//       setErrors(["Failed to load data: " + error.message]);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchData();
//   }, [fetchData]);

//   // Memoized filtered stocks
//   const filteredStocks = useMemo(() => {
//     return stocks.filter(stock => {
//       const categoryMatch = selectedCategory === "all" || stock.category_name === selectedCategory;
//       const searchString = `${stock.item_name} ${stock.category_name}`.toLowerCase();
//       const searchMatch = searchString.includes(searchQuery.toLowerCase());
//       return categoryMatch && searchMatch;
//     });
//   }, [stocks, selectedCategory, searchQuery]);

//   // Modal handlers
//   const openModal = useCallback((stock) => {
//     setSelectedStock(stock);
//     setIsModalOpen(true);
//     setErrors([]);
//     setSpendQty("");
//     setSelectedProject("");
//     setSelectedEmployee("");
//     setLocation("");
//     setRemark("");
//     setIsSubmitting(false); // Reset submission state
//   }, []);

//   const closeModal = useCallback(() => {
//     setIsModalOpen(false);
//   }, []);

//   // CSV handling
//   const handleFileUpload = useCallback((event) => {
//     const file = event.target.files[0];
//     if (!file) return;

//     setCsvErrors([]);
//     setUploadProgress(0);

//     Papa.parse(file, {
//       header: true,
//       complete: (results) => {
//         if (results.errors.length > 0) {
//           setCsvErrors(results.errors.map(err => `Row ${err.row}: ${err.message}`));
//           return;
//         }

//         const validationErrors = [];
//         const validatedData = results.data.map((row, index) => {
//           const rowErrors = [];

//           if (!row['product name']) rowErrors.push("Product name is required");
//           if (!row.quantity || isNaN(row.quantity)) rowErrors.push("Valid quantity is required");
//           if (!row['project name']) rowErrors.push("Project name is required");
//           if (!row['employee name']) rowErrors.push("Employee name is required");
//           if (!row.location) rowErrors.push("Location is required");

//           if (rowErrors.length > 0) {
//             validationErrors.push(`Row ${index + 2}: ${rowErrors.join(", ")}`);
//             return null;
//           }

//           const stockItem = stocks.find(s =>
//             s.item_name.toLowerCase() === row['product name'].toLowerCase().trim()
//           );

//           const projectItem = projects.find(p =>
//             p.pname.toLowerCase() === row['project name'].toLowerCase().trim()
//           );

//           const employeeItem = employees.find(e =>
//             e.name.toLowerCase() === row['employee name'].toLowerCase().trim()
//           );

//           if (!stockItem) {
//             validationErrors.push(`Row ${index + 2}: Product not found - ${row['product name']}`);
//             return null;
//           }

//           if (!projectItem) {
//             validationErrors.push(`Row ${index + 2}: Project not found - ${row['project name']}`);
//             return null;
//           }

//           if (!employeeItem) {
//             validationErrors.push(`Row ${index + 2}: Employee not found - ${row['employee name']}`);
//             return null;
//           }

//           return {
//             stockId: stockItem.stock_id,
//             productName: stockItem.item_name,
//             spentQty: parseFloat(row.quantity),
//             used_for: projectItem.pid,
//             projectName: projectItem.pname,
//             recorded_by: employeeItem.id,
//             employeeName: employeeItem.name,
//             location: row.location,
//             remark: row.remarks || ""
//           };
//         }).filter(Boolean);

//         if (validationErrors.length > 0) {
//           setCsvErrors(validationErrors);
//           return;
//         }

//         setCsvData(validatedData);
//       },
//       error: (error) => {
//         setCsvErrors([`Error parsing CSV: ${error.message}`]);
//       }
//     });
//   }, [stocks, projects, employees]);

//   const handleBulkSpend = useCallback(async () => {
//     if (csvData.length === 0) {
//       setCsvErrors(["No valid data to upload"]);
//       return;
//     }

//     setIsUploading(true);
//     setUploadProgress(0);

//     try {
//       const batchSize = 5;
//       let successfulCount = 0;
//       let failedItems = [];

//       for (let i = 0; i < csvData.length; i += batchSize) {
//         const batch = csvData.slice(i, i + batchSize);

//         try {
//           const response = await fetch("/api/spend/bulk", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({ items: batch })
//           });

//           const result = await response.json();

//           if (response.ok) {
//             successfulCount += result.successful.length;
//             failedItems = [...failedItems, ...result.failed];
//           } else {
//             throw new Error(result.error || "Bulk upload failed");
//           }
//         } catch (error) {
//           failedItems = [...failedItems, ...batch.map(item => ({
//             ...item,
//             error: error.message
//           }))];
//         }

//         setUploadProgress(Math.min(100, ((i + batchSize) / csvData.length) * 100));
//       }

//       const notificationId = Date.now();
//       setNotifications(prev => [
//         ...prev,
//         {
//           id: notificationId,
//           type: 'success',
//           message: `Bulk upload completed: ${successfulCount} successful, ${failedItems.length} failed`,
//           timeoutId: setTimeout(() => {
//             setNotifications(prev => prev.filter(n => n.id !== notificationId));
//           }, 10000)
//         }
//       ]);

//       if (failedItems.length > 0) {
//         setCsvErrors(failedItems.map(item =>
//           `${item.productName}: ${item.error || "Unknown error"}`
//         ));
//       } else {
//         closeBulkModal();
//         fetchData();
//       }
//     } catch (error) {
//       setCsvErrors([`Bulk upload failed: ${error.message}`]);
//     } finally {
//       setIsUploading(false);
//     }
//   }, [csvData, fetchData]);

//   const closeBulkModal = useCallback(() => {
//     setIsBulkModalOpen(false);
//     setCsvData([]);
//     setCsvErrors([]);
//     setUploadProgress(0);
//     if (fileInputRef.current) fileInputRef.current.value = "";
//   }, []);

//   const downloadTemplate = useCallback(() => {
//     const template = [{
//       'product name': 'Wrench',
//       'quantity': '5',
//       'project name': 'Greenhouse Automation',
//       'employee name': 'John Doe',
//       'location': 'Main Warehouse',
//       'remarks': 'For assembly'
//     }];

//     const csv = Papa.unparse(template);
//     const blob = new Blob([csv], { type: "text/csv" });
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement("a");
//     link.href = url;
//     link.download = "spend_stock_template.csv";
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   }, []);

//   const handleSpendStock = useCallback(async () => {
//     // Prevent double submission
//     if (isSubmitting) {
//       console.log("Already submitting, ignoring duplicate call");
//       return;
//     }

//     const newErrors = [];

//     if (!selectedProject) newErrors.push("Project is required");
//     if (!selectedEmployee) newErrors.push("Employee is required");
//     if (!spendQty || spendQty <= 0) newErrors.push("Valid quantity is required");

//     const availableQty = Number(selectedStock?.quantity);
//     const requestedQty = Number(spendQty);

//     if (requestedQty > availableQty) {
//       newErrors.push(`Quantity exceeds available stock (${availableQty})`);
//     }

//     if (!location) newErrors.push("Location is required");

//     if (newErrors.length > 0) {
//       setErrors(newErrors);
//       return;
//     }

//     try {
//       setIsSubmitting(true);
//       console.log("Starting spend operation for:", {
//         stockId: selectedStock.stock_id,
//         spentQty: requestedQty,
//         itemName: selectedStock.item_name
//       });

//       const response = await fetch("/api/spend", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           stockId: selectedStock.stock_id,
//           spentQty: requestedQty,
//           used_for: Number(selectedProject),
//           recorded_by: Number(selectedEmployee),
//           location,
//           remark
//         })
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.error || "Failed to update stock");
//       }

//       console.log("Spend operation successful:", data);

//       await fetchData();
//       closeModal();

//       const notificationId = Date.now();
//       setNotifications(prev => [
//         ...prev,
//         {
//           id: notificationId,
//           type: 'success',
//           message: `${requestedQty} ${selectedStock.item_name} spent successfully`,
//           timeoutId: setTimeout(() => {
//             setNotifications(prev => prev.filter(n => n.id !== notificationId));
//           }, 15000)
//         }
//       ]);

//     } catch (error) {
//       console.error("Spend operation failed:", error);
//       setErrors([error.message]);
//     } finally {
//       setIsSubmitting(false);
//     }
//   }, [selectedStock, selectedProject, selectedEmployee, spendQty, location, remark, fetchData, closeModal, isSubmitting]);

//   // Remove expired notifications
//   useEffect(() => {
//     const interval = setInterval(() => {
//       setNotifications(prev =>
//         prev.filter(n => n.type === 'error' || n.type === 'warning')
//       );
//     }, 30000);

//     return () => clearInterval(interval);
//   }, []);

//   return (
//       <div className="min-h-screen bg-black text-gray-100">
//         <ScrollToTopButton />

//         {/* Notifications Container */}
//         <div className="fixed z-50">
//           <div className="fixed top-4 right-4 w-80 space-y-2">
//             <AnimatePresence>
//               {notifications.filter(n => n.type === 'success').map(notification => (
//                 <motion.div
//                   key={notification.id}
//                   initial={{ opacity: 0, y: -20 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   exit={{ opacity: 0, x: 100 }}
//                   className="p-4 rounded-xl flex items-start transition duration-300 ease-in-out cursor-pointer shadow-xl
//                             bg-emerald-600/90 backdrop-blur-sm border border-emerald-400/20
//                             text-emerald-50 hover:bg-emerald-600"
//                   onClick={() => {
//                     clearTimeout(notification.timeoutId);
//                     setNotifications(prev => prev.filter(n => n.id !== notification.id));
//                   }}
//                 >
//                   <FiCheckCircle className="h-6 w-6 flex-shrink-0 text-emerald-200 mt-0.5" />
//                   <div className="ml-3">
//                     <p className="text-sm font-medium">{notification.message}</p>
//                   </div>
//                 </motion.div>
//               ))}
//             </AnimatePresence>
//           </div>

//           <div className="fixed bottom-4 right-4 w-80 space-y-2">
//             <AnimatePresence>
//               {notifications.filter(n => n.type !== 'success').map(notification => (
//                 <motion.div
//                   key={notification.id}
//                   initial={{ opacity: 0, x: 100 }}
//                   animate={{ opacity: 1, x: 0 }}
//                   exit={{ opacity: 0, x: 100 }}
//                   className={`p-4 rounded-xl flex items-start transition duration-300 ease-in-out cursor-pointer shadow-xl
//                     backdrop-blur-sm border ${
//                       notification.type === 'error'
//                       ? 'bg-red-600/90 border-red-400/20 text-red-50 hover:bg-red-600'
//                       : 'bg-amber-600/90 border-amber-400/20 text-amber-50 hover:bg-amber-600'
//                     }`}
//                   onClick={() => {
//                     setNotifications(prev => prev.filter(n => n.id !== notification.id));
//                   }}
//                 >
//                   <FiAlertCircle className={`h-6 w-6 flex-shrink-0 mt-0.5 ${
//                     notification.type === 'error' ? 'text-red-200' : 'text-amber-200'
//                   }`} />
//                   <div className="ml-3">
//                     <p className="text-sm font-medium">{notification.message}</p>
//                     {notification.quantity !== undefined && (
//                       <p className="text-xs mt-1 opacity-80">Current quantity: {notification.quantity}</p>
//                     )}
//                   </div>
//                 </motion.div>
//               ))}
//             </AnimatePresence>
//           </div>
//         </div>

//         <header className="p-4 backdrop-blur-sm shadow-lg sticky top-0 z-10">
//   <div className="max-w-7xl mx-auto flex justify-between items-center">
//     {/* Left Section - Back Button */}
//     <div className="flex-1">
//       <BackButton route="/ims/home" />
//     </div>

//     {/* Center Section - Heading */}
//     <div className="flex-1 flex justify-center">
//       <h1 className="text-2xl font-bold text-blue-400 text-center">
//         Spend Inventory
//       </h1>
//     </div>

//     {/* Right Section - Desktop Buttons & Mobile Menu */}
//     <div className="flex-1 flex justify-end items-center gap-4 mr-8">
//       {/* Desktop Buttons */}
//       <div className="hidden sm:flex items-center gap-4">
//         <button
//           onClick={() => setIsBulkModalOpen(true)}
//           className="flex items-center gap-2 hover:text-blue-400 transition-colors"
//         >
//           <FiUpload className="text-xl" />
//           <span className="font-semibold">Bulk Upload</span>
//         </button>
//         <button
//           onClick={() => router.push("/ims/inventory-spent")}
//           className="flex items-center gap-2 hover:text-blue-400 transition-colors"
//         >
//           <FiActivity className="text-xl" />
//           <span className="font-semibold">View Inventory Spent</span>
//         </button>
//       </div>

//       {/* Mobile Menu */}
//       <div className="sm:hidden relative">
//         <button
//           onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
//           className="flex items-center hover:text-blue-400 transition-colors"
//         >
//           <FiMenu className="text-xl" />
//         </button>

//         <AnimatePresence>
//           {isMobileMenuOpen && (
//             <motion.div
//               initial={{ opacity: 0, y: -10 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: -10 }}
//               className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-lg z-50 overflow-hidden"
//             >
//               <div className="p-2">
//                 <button
//                   onClick={() => {
//                     setIsMobileMenuOpen(false);
//                     setIsBulkModalOpen(true);
//                   }}
//                   className="w-full flex items-center gap-2 px-4 py-2 text-sm text-white hover:bg-gray-700 rounded-lg transition-all"
//                 >
//                   <FiUpload className="text-lg" />
//                   <span>Bulk Upload</span>
//                 </button>
//                 <button
//                   onClick={() => {
//                     setIsMobileMenuOpen(false);
//                     router.push("/ims/inventory-spent");
//                   }}
//                   className="w-full flex items-center gap-2 px-4 py-2 text-sm text-white hover:bg-gray-700 rounded-lg transition-all mt-2"
//                 >
//                   <FiActivity className="text-lg" />
//                   <span>View Inventory Spent</span>
//                 </button>
//               </div>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </div>
//     </div>
//   </div>
// </header>

//         <main className="max-w-7xl mx-auto p-4 space-y-8">
//           <section className="rounded-xl bg-black backdrop-blur-sm border border-gray-700">
//             <div className="p-4 border-b border-gray-700 flex flex-col md:flex-row items-center justify-between gap-4">
//               <h2 className="text-xl font-semibold flex items-center gap-3">
//                 <FiPackage className="text-blue-400" />
//                 <span>Current Stock List</span>
//               </h2>
//               <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
//                 <div className="relative flex items-center w-full md:w-72">
//                   <FiSearch className="absolute left-3 text-gray-400" />
//                   <input
//                     type="text"
//                     placeholder="Search products or categories..."
//                     className="pl-10 pr-4 py-2.5 bg-gray-700 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:outline-none"
//                     value={searchQuery}
//                     onChange={(e) => setSearchQuery(e.target.value)}
//                   />
//                 </div>
//                 <div className="relative flex items-center w-full md:w-60">
//                   <FiFilter className="absolute left-3 text-gray-400" />
//                   <select
//                     className="pl-10 pr-4 py-2.5 bg-gray-700 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:outline-none appearance-none"
//                     value={selectedCategory}
//                     onChange={(e) => setSelectedCategory(e.target.value)}
//                   >
//                     <option value="all">All Categories</option>
//                     {categories.map((category) => (
//                       <option key={category.category_id} value={category.category_name}>
//                         {category.category_name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//               </div>
//             </div>

//             <div className="overflow-x-auto rounded-lg border border-gray-700 bg-gray-850">
//   <table className="w-full">
//     <thead className="bg-gray-850">
//       <tr>
//         {["Product", "Category", "Quantity", "Unit Price", "Total Value", "Actions"].map((header, i) => (
//           <th
//             key={i}
//             className="px-6 py-4 text-left text-sm font-semibold text-indigo-400 border-b border-gray-700"
//           >
//             {{
//               'Product': <><FiTag className="inline-block mr-2 -mt-1" /> {header}</>,
//               'Category': <><FiBox className="inline-block mr-2 -mt-1 "/> {header}</>,
//               'Unit Price': <><FiDollarSign className="inline-block mr-2 -mt-1" /> {header}</>,
//               'Actions': <><FiShoppingCart className="inline-block mr-2 -mt-1 "/> {header}</>
//             }[header] || header}
//           </th>
//         ))}
//       </tr>
//     </thead>

//     <tbody className="divide-y divide-gray-700">
//       {loading ? (
//         <tr>
//           <td colSpan="6" className="p-0">
//             <TableSkeleton rows={5} columns={6} />
//           </td>
//         </tr>
//       ) : filteredStocks.length === 0 ? (
//         <tr>
//           <td colSpan="6" className="px-6 py-6 text-center text-gray-500">
//             No matching stock items found
//           </td>
//         </tr>
//       ) : (
//         filteredStocks.map((stock) => (
//           <tr
//             key={stock.stock_id}
//             className={`hover:bg-gray-800/30 transition-colors duration-200 ${
//               stock.quantity === 0
//                 ? "bg-red-900/20"
//                 : stock.quantity <= 2 && "bg-amber-900/20"
//             }`}
//           >
//             <td className="px-6 py-4 text-sm font-medium text-white">
//               <div className="flex items-center gap-3">
//                 <FiPackage className="text-gray-400" />
//                 <div>
//                   {stock.item_name}
//                   {stock.quantity === 0 && (
//                     <span className="text-xs text-red-400 mt-1 flex items-center gap-1">
//                       <FiAlertCircle /> Out of Stock
//                     </span>
//                   )}
//                   {stock.quantity > 0 && stock.quantity <= 2 && (
//                     <span className="text-xs text-amber-400 mt-1 flex items-center gap-1">
//                       <FiAlertTriangle /> Low Stock
//                     </span>
//                   )}
//                 </div>
//               </div>
//             </td>

//             <td className="px-6 py-4">
//               <span className="px-3 py-1.5 bg-indigo-900/30 text-indigo-400 rounded-full text-xs font-medium border border-indigo-400/20">
//                 {stock.category_name}
//               </span>
//             </td>

//             <td className="px-6 py-4">
//               <span className={`px-2 py-1 rounded-md text-sm font-medium ${
//                 stock.quantity < 10 ? 'bg-red-900/30 text-red-400' : 'bg-green-900/30 text-green-400'
//               }`}>
//                 {stock.quantity}
//               </span>
//             </td>

//             <td className="px-6 py-4 text-sm text-gray-300">
//               ₹{stock.price_pu}
//             </td>

//             <td className="px-6 py-4 text-sm font-medium text-white">
//               ₹{(stock.quantity * stock.price_pu).toFixed(2)}
//             </td>

//             <td className="px-6 py-4">
//               <button
//                 onClick={() => openModal(stock)}
//                 className={`px-4 py-2.5 rounded-lg flex items-center gap-2 transition-all ${
//                   stock.quantity === 0
//                     ? "bg-gray-600 text-gray-400 cursor-not-allowed"
//                     : "bg-indigo-600 hover:bg-indigo-500 text-white"
//                 }`}
//                 disabled={stock.quantity === 0}
//               >
//                 <FiShoppingCart className="text-lg" />
//                 <span>Spend</span>
//               </button>
//             </td>
//           </tr>
//         ))
//       )}
//     </tbody>
//   </table>
// </div>
//             </section>

//         {/* Bulk Upload Modal */}
//         <AnimatePresence>
//           {isBulkModalOpen && (
//             <div
//               className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
//               onClick={closeBulkModal}
//             >
//               <motion.div
//                 initial={{ scale: 0.95, opacity: 0 }}
//                 animate={{ scale: 1, opacity: 1 }}
//                 exit={{ scale: 0.95, opacity: 0 }}
//                 className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl p-6 relative"
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 <div className="flex justify-between items-center mb-6">
//                   <h2 className="text-2xl font-bold text-blue-400">
//                     Bulk Spend Stocks
//                   </h2>
//                   <button
//                     onClick={closeBulkModal}
//                     className="text-gray-400 hover:text-white transition-colors"
//                   >
//                     <FiX className="w-6 h-6" />
//                   </button>
//                 </div>

//                 <div className="space-y-6">
//                   <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center">
//                     <div className="flex flex-col items-center justify-center gap-3">
//                       <FiUpload className="w-12 h-12 text-blue-400" />
//                       <p className="text-gray-300">
//                         Upload a CSV file with stock spending details
//                       </p>
//                       <button
//                         onClick={() => fileInputRef.current?.click()}
//                         className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
//                       >
//                         Select CSV File
//                       </button>
//                       <input
//                         type="file"
//                         ref={fileInputRef}
//                         onChange={handleFileUpload}
//                         accept=".csv"
//                         className="hidden"
//                       />
//                       <button
//                         onClick={downloadTemplate}
//                         className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm"
//                       >
//                         <FiDownload className="w-4 h-4" />
//                         Download CSV Template
//                       </button>
//                     </div>
//                   </div>

//                   {csvData.length > 0 && (
//                     <div>
//                       <h3 className="text-lg font-medium text-gray-300 mb-3">
//                         Preview ({csvData.length} items)
//                       </h3>
//                       <div className="overflow-auto max-h-60">
//                         <table className="w-full text-sm">
//                           <thead className="bg-gray-700">
//                             <tr>
//                               <th className="p-2">Product</th>
//                               <th className="p-2">Quantity</th>
//                               <th className="p-2">Project</th>
//                               <th className="p-2">Employee</th>
//                               <th className="p-2">Location</th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             {csvData.slice(0, 5).map((item, i) => (
//                               <tr key={i} className="border-b border-gray-700">
//                                 <td className="p-2">{item.productName}</td>
//                                 <td className="p-2">{item.spentQty}</td>
//                                 <td className="p-2">{item.projectName}</td>
//                                 <td className="p-2">{item.employeeName}</td>
//                                 <td className="p-2">{item.location}</td>
//                               </tr>
//                             ))}
//                             {csvData.length > 5 && (
//                               <tr>
//                                 <td colSpan="5" className="p-2 text-center text-gray-400">
//                                   + {csvData.length - 5} more items
//                                 </td>
//                               </tr>
//                             )}
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                   )}

//                   {isUploading && (
//                     <div className="space-y-2">
//                       <div className="flex justify-between text-sm text-gray-300">
//                         <span>Uploading...</span>
//                         <span>{Math.round(uploadProgress)}%</span>
//                       </div>
//                       <div className="w-full bg-gray-700 rounded-full h-2.5">
//                         <div
//                           className="bg-blue-600 h-2.5 rounded-full"
//                           style={{ width: `${uploadProgress}%` }}
//                         ></div>
//                       </div>
//                     </div>
//                   )}

//                   {csvErrors.length > 0 && (
//                     <div className="p-3 bg-red-900/20 rounded-lg text-red-400 text-sm space-y-1 max-h-40 overflow-auto">
//                       <h4 className="font-medium">Validation Errors:</h4>
//                       {csvErrors.map((error, i) => (
//                         <p key={i} className="flex items-start">
//                           <FiAlertTriangle className="flex-shrink-0 mt-0.5 mr-1.5" />
//                           <span>{error}</span>
//                         </p>
//                       ))}
//                     </div>
//                   )}

//                   <div className="flex gap-4">
//                     <button
//                       onClick={handleBulkSpend}
//                       disabled={csvData.length === 0 || isUploading}
//                       className={`flex-1 py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 ${
//                         csvData.length === 0 || isUploading
//                           ? "bg-gray-600 text-gray-400 cursor-not-allowed"
//                           : "bg-blue-600 hover:bg-blue-700 text-white"
//                       }`}
//                     >
//                       {isUploading ? (
//                         <>
//                           <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                             <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                             <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                           </svg>
//                           Processing...
//                         </>
//                       ) : (
//                         "Confirm Bulk Spend"
//                       )}
//                     </button>
//                     <button
//                       onClick={closeBulkModal}
//                       disabled={isUploading}
//                       className={`flex-1 py-3 px-6 rounded-lg transition-colors ${
//                         isUploading
//                           ? "bg-gray-700 text-gray-500 cursor-not-allowed"
//                           : "bg-gray-700 hover:bg-gray-600 text-gray-300"
//                       }`}
//                     >
//                       Cancel
//                     </button>
//                   </div>
//                 </div>
//               </motion.div>
//             </div>
//           )}
//         </AnimatePresence>

//         {/* Spend Stock Modal */}
//         <AnimatePresence>
//           {isModalOpen && (
//             <div
//               className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
//               onClick={closeModal}
//             >
//               <motion.div
//                 initial={{ scale: 0.95, opacity: 0 }}
//                 animate={{ scale: 1, opacity: 1 }}
//                 exit={{ scale: 0.95, opacity: 0 }}
//                 className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6 relative"
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 <div className="flex justify-between items-center mb-6">
//                   <h2 className="text-2xl font-bold text-blue-400">
//                     Spend {selectedStock?.item_name}
//                   </h2>
//                   <button
//                     onClick={closeModal}
//                     className="text-gray-400 hover:text-white transition-colors"
//                   >
//                     <FiX className="w-6 h-6" />
//                   </button>
//                 </div>

//                 <div className="space-y-4">
//                   {loading ? (
//                     <FormSkeleton fields={5} />
//                   ) : (
//                     <>
//                       <div>
//                         <label className="block text-sm font-medium text-gray-300 mb-2">
//                           Project
//                         </label>
//                         <select
//                           className="w-full bg-gray-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
//                           value={selectedProject}
//                           onChange={(e) => setSelectedProject(e.target.value)}
//                         >
//                           <option value="">Select Project</option>
//                           {projects.map(proj => (
//                             <option key={proj.pid} value={proj.pid}>
//                               {proj.pname}
//                             </option>
//                           ))}
//                         </select>
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-gray-300 mb-2">
//                           <FiUser className="inline mr-2" />
//                           Recorded By
//                         </label>
//                         <select
//                           className="w-full bg-gray-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
//                           value={selectedEmployee}
//                           onChange={(e) => setSelectedEmployee(e.target.value)}
//                         >
//                           <option value="">Select Employee</option>
//                           {employees.map(employee => (
//                             <option key={employee.id} value={employee.id}>
//                               {employee.name}
//                             </option>
//                           ))}
//                         </select>
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-gray-300 mb-2">
//                           Quantity (Available: {selectedStock?.quantity})
//                         </label>
//                         <input
//                           type="number"
//                           min="1"
//                           max={selectedStock?.quantity}
//                           value={spendQty}
//                           onChange={(e) => setSpendQty(Number(e.target.value))}
//                           className="w-full bg-gray-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
//                           placeholder="Enter quantity"
//                         />
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-gray-300 mb-2">
//                           <FiMapPin className="inline mr-2" />
//                           Location
//                         </label>
//                         <input
//                           type="text"
//                           value={location}
//                           onChange={(e) => setLocation(e.target.value)}
//                           className="w-full bg-gray-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
//                           placeholder="Enter location where stock is being used"
//                           required
//                         />
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-gray-300 mb-2">
//                           Remarks
//                         </label>
//                         <textarea
//                           value={remark}
//                           onChange={(e) => setRemark(e.target.value)}
//                           className="w-full bg-gray-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
//                           placeholder="Additional notes (optional)"
//                           rows="3"
//                         />
//                       </div>
//                     </>
//                   )}

//                   {errors.length > 0 && (
//                     <div className="p-3 bg-red-900/20 rounded-lg text-red-400 text-sm space-y-1">
//                       {errors.map((error, i) => (
//                         <p key={i} className="flex items-start">
//                           <FiAlertTriangle className="flex-shrink-0 mt-0.5 mr-1.5" />
//                           <span>{error}</span>
//                         </p>
//                       ))}
//                     </div>
//                   )}

//                   <div className="mt-6 flex gap-4">
//                     <button
//                       onClick={handleSpendStock}
//                       disabled={isSubmitting}
//                       className={`flex-1 font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 ${
//                         isSubmitting
//                           ? "bg-gray-600 cursor-not-allowed text-gray-300"
//                           : "bg-blue-600 hover:bg-blue-700 text-white"
//                       }`}
//                     >
//                       {isSubmitting ? (
//                         <>
//                           <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                             <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                             <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                           </svg>
//                           Processing...
//                         </>
//                       ) : (
//                         <>
//                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
//                           </svg>
//                           Confirm Spend
//                         </>
//                       )}
//                     </button>
//                     <button
//                       onClick={closeModal}
//                       className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 font-medium py-3 px-6 rounded-lg transition-colors"
//                     >
//                       Cancel
//                     </button>
//                   </div>
//                 </div>
//               </motion.div>
//             </div>
//           )}
//         </AnimatePresence>
//       </main>
//     </div>
//   );
// }


// "use client";
// import { useState, useEffect, useMemo } from "react";
// import { useRouter } from "next/router";
// import { 
//   FiSearch, FiFilter, FiShoppingCart, FiTrash2, FiUpload, FiX, FiCheck, FiMapPin, FiUser, FiBriefcase, FiFileText
// } from "react-icons/fi";
// import { TableSkeleton } from "@/components/skeleton";
// import BackButton from "@/components/BackButton";

// export default function ViewStock() {
//   const router = useRouter();
//   const [stocks, setStocks] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [subcategories, setSubcategories] = useState([]);
  
//   // UI State
//   const [loading, setLoading] = useState(true);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState("all");
//   const [selectedSubcategory, setSelectedSubcategory] = useState("all");

//   // --- DETAILED SPEND MODAL STATE ---
//   const [isSpendModalOpen, setIsSpendModalOpen] = useState(false);
//   const [spendItem, setSpendItem] = useState(null);
  
//   // Form State
//   const [spendForm, setSpendForm] = useState({
//     quantity: "",
//     used_for: "",    // Project ID/Name
//     recorded_by: "", // Employee ID/Name
//     location: "",
//     remark: ""
//   });

//   // --- FETCH DATA ---
//   const fetchData = async () => {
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
//       setCategories(Array.isArray(catData) ? catData : catData.categories || []);
//       setSubcategories(subData || []);
//     } catch (error) {
//       console.error("Error loading data:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchData();
//   }, []);

//   // --- FILTERING LOGIC ---
//   const filteredStocks = useMemo(() => {
//     return stocks.filter(stock => {
//       const categoryMatch = selectedCategory === "all" || stock.category_name === selectedCategory;
//       const subcategoryMatch = selectedSubcategory === "all" || stock.subcategory_name === selectedSubcategory;
//       const query = searchQuery.toLowerCase();
//       const searchMatch = 
//         String(stock?.item_name || '').toLowerCase().includes(query) ||
//         String(stock?.subcategory_name || '').toLowerCase().includes(query);
//       return categoryMatch && subcategoryMatch && searchMatch;
//     });
//   }, [stocks, selectedCategory, selectedSubcategory, searchQuery]);

//   // --- SPEND ACTIONS ---
//   const openSpendModal = (stock) => {
//     setSpendItem(stock);
//     setSpendForm({ quantity: "", used_for: "", recorded_by: "", location: "", remark: "" });
//     setIsSpendModalOpen(true);
//   };

//   const confirmSpend = async (e) => {
//     e.preventDefault();
//     if (!spendForm.quantity || parseInt(spendForm.quantity) <= 0) {
//       alert("Please enter a valid quantity.");
//       return;
//     }
    
//     if (parseInt(spendForm.quantity) > parseInt(spendItem.quantity)) {
//       alert(`Error: You only have ${spendItem.quantity} in stock!`);
//       return;
//     }

//     try {
//       const response = await fetch("/api/spend", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           stock_id: spendItem.stock_id,
//           quantity_spent: spendForm.quantity,
//           used_for: spendForm.used_for,
//           recorded_by: spendForm.recorded_by,
//           location: spendForm.location,
//           remark: spendForm.remark
//         }),
//       });

//       const result = await response.json();
//       if (!response.ok) throw new Error(result.error || "Failed to spend stock");

//       alert("Success! Usage recorded.");
//       setIsSpendModalOpen(false);
//       fetchData(); 
//     } catch (error) {
//       alert("Error: " + error.message);
//     }
//   };

//   const handleDelete = async (id) => {
//     if(!confirm("Are you sure?")) return;
//     await fetch(`/api/delete-stock?id=${id}`, { method: 'DELETE' });
//     setStocks(prev => prev.filter(s => s.stock_id !== id));
//   };

//   return (
//     <div className="min-h-screen bg-black text-white p-6">
//       <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
//         <div className="flex items-center gap-4 w-full md:w-auto">
//           <BackButton route="/ims/home" />
//           <h1 className="text-2xl font-bold text-blue-500">Spend Inventory</h1>
//         </div>
//         <div className="flex gap-3">
//            <button onClick={() => router.push("/ims/stocks")} className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg transition">
//              <FiUpload /> <span className="hidden sm:inline">Bulk Upload</span>
//            </button>
//         </div>
//       </header>

//       <main className="max-w-7xl mx-auto bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
//         {/* Toolbar & Search (Same as before) */}
//         <div className="p-4 border-b border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
//           <h2 className="text-lg font-bold flex items-center gap-2">
//             <div className="p-2 bg-blue-500/20 rounded-lg"><FiShoppingCart className="text-blue-500"/></div>
//             Current Stock List
//           </h2>
//           <div className="flex gap-3 w-full md:w-auto items-center">
//              <div className="relative flex-1">
//                <FiSearch className="absolute left-3 top-3 text-gray-500"/>
//                <input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm w-full md:w-64 focus:border-blue-500 outline-none" />
//              </div>
//           </div>
//         </div>

//         {/* Table */}
//         <div className="overflow-x-auto">
//           <table className="w-full text-left border-collapse">
//             <thead className="bg-gray-800 text-gray-400 text-xs uppercase tracking-wider">
//               <tr>
//                 <th className="p-4">Product</th>
//                 <th className="p-4">Category</th>
//                 <th className="p-4 text-center">Qty</th>
//                 <th className="p-4 text-right">Unit Price</th>
//                 <th className="p-4 text-center">Actions</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-800">
//               {loading ? (
//                 <tr><td colSpan="5" className="p-0"><TableSkeleton rows={5} /></td></tr>
//               ) : filteredStocks.length === 0 ? (
//                 <tr><td colSpan="5" className="p-8 text-center text-gray-500">No stock found.</td></tr>
//               ) : (
//                 filteredStocks.map((stock) => (
//                   <tr key={stock.stock_id} className="hover:bg-gray-800/50 transition-colors">
//                     <td className="p-4 font-medium text-white">{stock.item_name}</td>
//                     <td className="p-4"><span className="bg-indigo-900/50 text-indigo-300 px-2 py-1 rounded text-xs border border-indigo-800">{stock.category_name}</span></td>
//                     <td className="p-4 text-center"><span className={`font-bold ${stock.quantity < 10 ? 'text-red-400' : 'text-green-400'}`}>{stock.quantity}</span></td>
//                     <td className="p-4 text-right text-gray-300">₹{Number(stock.price_pu).toFixed(2)}</td>
//                     <td className="p-4 flex justify-center gap-2">
//                       <button onClick={() => openSpendModal(stock)} className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition shadow-lg shadow-blue-900/20" title="Spend Item"><FiShoppingCart /></button>
//                       <button onClick={() => handleDelete(stock.stock_id)} className="p-2 bg-red-900/30 hover:bg-red-900/50 text-red-400 border border-red-900 rounded-lg transition" title="Delete Item"><FiTrash2 /></button>
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       </main>

//       {/* --- DETAILED SPEND MODAL --- */}
//       {isSpendModalOpen && spendItem && (
//         <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
//           <div className="bg-gray-900 border border-gray-700 rounded-xl w-full max-w-lg p-6 shadow-2xl relative">
//             <button onClick={() => setIsSpendModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><FiX size={24}/></button>
            
//             <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
//               <span className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><FiShoppingCart/></span>
//               Spend Item: <span className="text-blue-400">{spendItem.item_name}</span>
//             </h2>

//             <form onSubmit={confirmSpend} className="space-y-4">
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="col-span-2">
//                    <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Quantity (Available: {spendItem.quantity})</label>
//                    <input type="number" required autoFocus value={spendForm.quantity} onChange={(e) => setSpendForm({...spendForm, quantity: e.target.value})} className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white text-lg outline-none focus:border-blue-500 transition" placeholder="0" />
//                 </div>

//                 <div>
//                    <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1 flex gap-1"><FiBriefcase/> Project ID / Name</label>
//                    <input type="text" value={spendForm.used_for} onChange={(e) => setSpendForm({...spendForm, used_for: e.target.value})} className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white outline-none focus:border-blue-500 transition" placeholder="Project A" />
//                 </div>

//                 <div>
//                    <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1 flex gap-1"><FiUser/> Recorded By</label>
//                    <input type="text" value={spendForm.recorded_by} onChange={(e) => setSpendForm({...spendForm, recorded_by: e.target.value})} className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white outline-none focus:border-blue-500 transition" placeholder="Employee Name" />
//                 </div>

//                 <div className="col-span-2">
//                    <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1 flex gap-1"><FiMapPin/> Location / Site</label>
//                    <input type="text" value={spendForm.location} onChange={(e) => setSpendForm({...spendForm, location: e.target.value})} className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white outline-none focus:border-blue-500 transition" placeholder="Site Location" />
//                 </div>

//                 <div className="col-span-2">
//                    <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1 flex gap-1"><FiFileText/> Remark</label>
//                    <textarea value={spendForm.remark} onChange={(e) => setSpendForm({...spendForm, remark: e.target.value})} className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white outline-none focus:border-blue-500 transition h-20 resize-none" placeholder="Any additional notes..." />
//                 </div>
//               </div>

//               <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold py-3 rounded-lg mt-4 flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg">
//                 <FiCheck /> Confirm Usage
//               </button>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// "use client";
// import { useState, useEffect, useMemo } from "react";
// import { useRouter } from "next/router";
// import { 
//   FiSearch, FiFilter, FiShoppingCart, FiTrash2, FiUpload, FiX, FiCheck, FiMapPin, FiUser, FiBriefcase, FiFileText
// } from "react-icons/fi";
// import { TableSkeleton } from "@/components/skeleton";
// import BackButton from "@/components/BackButton";

// export default function ViewStock() {
//   const router = useRouter();
//   const [stocks, setStocks] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [subcategories, setSubcategories] = useState([]);
  
//   // UI State
//   const [loading, setLoading] = useState(true);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState("all");
//   const [selectedSubcategory, setSelectedSubcategory] = useState("all");

//   // --- SPEND MODAL STATE ---
//   const [isSpendModalOpen, setIsSpendModalOpen] = useState(false);
//   const [spendItem, setSpendItem] = useState(null);
  
//   const [spendForm, setSpendForm] = useState({
//     quantity: "",
//     used_for: "",    
//     recorded_by: "", 
//     location: "",
//     remark: ""
//   });

//   // --- FETCH DATA ---
//   const fetchData = async () => {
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
//       // Handle different API response structures for categories
//       setCategories(Array.isArray(catData) ? catData : catData.categories || []);
//       setSubcategories(Array.isArray(subData) ? subData : subData.subcategories || []);
//     } catch (error) {
//       console.error("Error loading data:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchData();
//   }, []);

//   // --- SMART MAPPING HELPERS (Fixes your issue) ---
//   // If stock has ID but no name, we find the name from the lists
//   const getStockCategoryName = (stock) => {
//     if (stock.category_name) return stock.category_name;
//     const cat = categories.find(c => c.category_id === stock.category_id);
//     return cat ? cat.category_name : "Uncategorized";
//   };

//   const getStockSubcategoryName = (stock) => {
//     if (stock.subcategory_name) return stock.subcategory_name;
//     const sub = subcategories.find(s => s.subcategory_id === stock.subcategory_id);
//     return sub ? sub.subcategory_name : "-";
//   };

//   // --- FILTERING LOGIC ---
//   const filterDropdownSubcats = useMemo(() => {
//     if (selectedCategory === "all") return [];
//     // Find ID of selected category name
//     const catObj = categories.find(c => c.category_name === selectedCategory);
//     if (!catObj) return [];
//     // Filter subcats that match that ID
//     return subcategories.filter(s => s.category_id === catObj.category_id);
//   }, [selectedCategory, categories, subcategories]);

//   const filteredStocks = useMemo(() => {
//     return stocks.filter(stock => {
//       // Resolve Names
//       const catName = getStockCategoryName(stock);
//       const subName = getStockSubcategoryName(stock);

//       const categoryMatch = selectedCategory === "all" || catName === selectedCategory;
//       const subcategoryMatch = selectedSubcategory === "all" || subName === selectedSubcategory;
      
//       const query = searchQuery.toLowerCase();
//       const searchMatch = 
//         String(stock?.item_name || '').toLowerCase().includes(query) ||
//         String(subName || '').toLowerCase().includes(query);

//       return categoryMatch && subcategoryMatch && searchMatch;
//     });
//   }, [stocks, selectedCategory, selectedSubcategory, searchQuery, categories, subcategories]);

//   // --- ACTIONS ---
//   const openSpendModal = (stock) => {
//     setSpendItem(stock);
//     setSpendForm({ quantity: "", used_for: "", recorded_by: "", location: "", remark: "" });
//     setIsSpendModalOpen(true);
//   };

//   const confirmSpend = async (e) => {
//     e.preventDefault();
//     if (!spendForm.quantity || parseInt(spendForm.quantity) <= 0) return alert("Invalid quantity");
//     if (parseInt(spendForm.quantity) > parseInt(spendItem.quantity)) return alert("Not enough stock!");

//     try {
//       const response = await fetch("/api/spend", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           stock_id: spendItem.rate_id || spendItem.stock_id, // Handle both ID types
//           quantity_spent: spendForm.quantity,
//           used_for: spendForm.used_for,
//           recorded_by: spendForm.recorded_by,
//           location: spendForm.location,
//           remark: spendForm.remark
//         }),
//       });

//       if (!response.ok) throw new Error("Failed to spend stock");
//       alert("Success! Usage recorded.");
//       setIsSpendModalOpen(false);
//       fetchData(); 
//     } catch (error) {
//       alert("Error: " + error.message);
//     }
//   };

//   const handleDelete = async (id) => {
//     if(!confirm("Are you sure?")) return;
//     await fetch(`/api/delete-stock?id=${id}`, { method: 'DELETE' });
//     setStocks(prev => prev.filter(s => (s.rate_id || s.stock_id) !== id));
//   };

//   return (
//     <div className="min-h-screen bg-black text-white p-6">
//       <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
//         <div className="flex items-center gap-4 w-full md:w-auto">
//           <BackButton route="/ims/home" />
//           <h1 className="text-2xl font-bold text-blue-500">Spend Inventory</h1>
//         </div>
//         <div className="flex gap-3">
//            <button onClick={() => router.push("/ims/stocks")} className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg transition">
//              <FiUpload /> <span className="hidden sm:inline">Bulk Upload</span>
//            </button>
//         </div>
//       </header>

//       <main className="max-w-7xl mx-auto bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
//         {/* Toolbar */}
//         <div className="p-4 border-b border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
//           <h2 className="text-lg font-bold flex items-center gap-2">
//             <div className="p-2 bg-blue-500/20 rounded-lg"><FiShoppingCart className="text-blue-500"/></div>
//             Stock List
//           </h2>
//           <div className="flex gap-3 w-full md:w-auto items-center flex-wrap">
//              <div className="relative flex-1 min-w-[200px]">
//                <FiSearch className="absolute left-3 top-3 text-gray-500"/>
//                <input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm w-full focus:border-blue-500 outline-none" />
//              </div>
             
//              {/* Category Filter */}
//              <div className="relative">
//                 <FiFilter className="absolute left-3 top-3 text-gray-500"/>
//                 <select value={selectedCategory} onChange={(e) => { setSelectedCategory(e.target.value); setSelectedSubcategory("all"); }} className="pl-10 pr-8 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm appearance-none focus:border-blue-500 outline-none cursor-pointer">
//                   <option value="all">All Categories</option>
//                   {categories.map(c => <option key={c.category_id} value={c.category_name}>{c.category_name}</option>)}
//                 </select>
//              </div>

//              {/* Subcategory Filter (Only shows when needed) */}
//              {selectedCategory !== "all" && filterDropdownSubcats.length > 0 && (
//                  <div className="relative animate-fade-in-left">
//                    <FiFilter className="absolute left-3 top-3 text-cyan-500"/>
//                    <select value={selectedSubcategory} onChange={(e) => setSelectedSubcategory(e.target.value)} className="pl-10 pr-8 py-2 bg-gray-800 border border-cyan-500/50 rounded-lg text-sm appearance-none focus:border-cyan-500 outline-none cursor-pointer text-cyan-100">
//                       <option value="all">All Subcategories</option>
//                       {filterDropdownSubcats.map(sub => <option key={sub.subcategory_id} value={sub.subcategory_name}>{sub.subcategory_name}</option>)}
//                    </select>
//                  </div>
//              )}
//           </div>
//         </div>

//         {/* Table */}
//         <div className="overflow-x-auto">
//           <table className="w-full text-left border-collapse">
//             <thead className="bg-gray-800 text-gray-400 text-xs uppercase tracking-wider">
//               <tr>
//                 <th className="p-4">Product</th>
//                 <th className="p-4">Category</th>
//                 <th className="p-4">Subcategory</th>
//                 <th className="p-4 text-center">Qty</th>
//                 <th className="p-4 text-right">Unit Price</th>
//                 <th className="p-4 text-center">Actions</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-800">
//               {loading ? (
//                 <tr><td colSpan="6" className="p-0"><TableSkeleton rows={5} /></td></tr>
//               ) : filteredStocks.length === 0 ? (
//                 <tr><td colSpan="6" className="p-8 text-center text-gray-500">No stock found.</td></tr>
//               ) : (
//                 filteredStocks.map((stock) => {
//                   const subName = getStockSubcategoryName(stock);
//                   const catName = getStockCategoryName(stock);
//                   const sId = stock.rate_id || stock.stock_id;

//                   return (
//                     <tr key={sId} className="hover:bg-gray-800/50 transition-colors">
//                       <td className="p-4 font-medium text-white">{stock.item_name}</td>
//                       <td className="p-4"><span className="bg-indigo-900/50 text-indigo-300 px-2 py-1 rounded text-xs border border-indigo-800">{catName}</span></td>
//                       <td className="p-4">{subName !== "-" ? <span className="bg-gray-800 text-gray-300 px-2 py-1 rounded text-xs border border-gray-700">{subName}</span> : <span className="text-gray-600">-</span>}</td>
//                       <td className="p-4 text-center"><span className={`font-bold ${stock.quantity < 10 ? 'text-red-400' : 'text-green-400'}`}>{stock.quantity}</span></td>
//                       <td className="p-4 text-right text-gray-300">₹{Number(stock.price_pu).toFixed(2)}</td>
//                       <td className="p-4 flex justify-center gap-2">
//                         <button onClick={() => openSpendModal(stock)} className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition shadow-lg shadow-blue-900/20" title="Spend Item"><FiShoppingCart /></button>
//                         <button onClick={() => handleDelete(sId)} className="p-2 bg-red-900/30 hover:bg-red-900/50 text-red-400 border border-red-900 rounded-lg transition" title="Delete Item"><FiTrash2 /></button>
//                       </td>
//                     </tr>
//                   );
//                 })
//               )}
//             </tbody>
//           </table>
//         </div>
//       </main>

//       {/* MODAL (Same as before) */}
//       {isSpendModalOpen && spendItem && (
//         <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
//           <div className="bg-gray-900 border border-gray-700 rounded-xl w-full max-w-lg p-6 shadow-2xl relative">
//             <button onClick={() => setIsSpendModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><FiX size={24}/></button>
//             <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
//               <span className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><FiShoppingCart/></span>
//               Spend Item: <span className="text-blue-400">{spendItem.item_name}</span>
//             </h2>
//             <form onSubmit={confirmSpend} className="space-y-4">
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="col-span-2">
//                    <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Quantity (Available: {spendItem.quantity})</label>
//                    <input type="number" required autoFocus value={spendForm.quantity} onChange={(e) => setSpendForm({...spendForm, quantity: e.target.value})} className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white text-lg outline-none focus:border-blue-500 transition" placeholder="0" />
//                 </div>
//                 <div>
//                    <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1 flex gap-1"><FiBriefcase/> Project</label>
//                    <input type="text" value={spendForm.used_for} onChange={(e) => setSpendForm({...spendForm, used_for: e.target.value})} className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white outline-none focus:border-blue-500 transition" placeholder="Project Name" />
//                 </div>
//                 <div>
//                    <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1 flex gap-1"><FiUser/> Employee</label>
//                    <input type="text" value={spendForm.recorded_by} onChange={(e) => setSpendForm({...spendForm, recorded_by: e.target.value})} className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white outline-none focus:border-blue-500 transition" placeholder="Name" />
//                 </div>
//                 <div className="col-span-2">
//                    <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1 flex gap-1"><FiMapPin/> Location</label>
//                    <input type="text" value={spendForm.location} onChange={(e) => setSpendForm({...spendForm, location: e.target.value})} className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white outline-none focus:border-blue-500 transition" placeholder="Site Location" />
//                 </div>
//                 <div className="col-span-2">
//                    <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1 flex gap-1"><FiFileText/> Remark</label>
//                    <textarea value={spendForm.remark} onChange={(e) => setSpendForm({...spendForm, remark: e.target.value})} className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white outline-none focus:border-blue-500 transition h-20 resize-none" placeholder="Notes..." />
//                 </div>
//               </div>
//               <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold py-3 rounded-lg mt-4 flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg">
//                 <FiCheck /> Confirm Usage
//               </button>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }










"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiShoppingCart,
  FiSearch,
  FiX,
  FiUser,
  FiPackage,
  FiActivity,
  FiAlertTriangle,
  FiFilter
} from "react-icons/fi";
import BackButton from "@/components/BackButton";

export default function StockDetails() {
  const router = useRouter();

  // ---------------- DATA ----------------
  const [stocks, setStocks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);

  // ---------------- UI ----------------
const [searchQuery, setSearchQuery] = useState("");
const [selectedCategory, setSelectedCategory] = useState("all");
const [selectedSubcategory, setSelectedSubcategory] = useState("all");
const [loading, setLoading] = useState(true);


  // ---------------- MODAL ----------------
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [spendQty, setSpendQty] = useState("");
  const [location, setLocation] = useState("");
  const [remark, setRemark] = useState("");
  const [errors, setErrors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ---------------- FETCH ----------------
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const [stockRes, catRes, projRes, empRes] = await Promise.all([
        fetch("/api/stocks"),
        fetch("/api/categories"),
        fetch("/api/projects"),
        fetch("/api/employees")
      ]);

      const stockData = await stockRes.json();
      const catData = await catRes.json();
      const projData = await projRes.json();
      const empData = await empRes.json();

      setStocks(Array.isArray(stockData) ? stockData : []);
      setCategories(catData.categories || []);
      setProjects(projData || []);
      setEmployees(empData.employees || []);

    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

useEffect(() => {
  fetchData();
}, [fetchData]);

useEffect(() => {
  setSelectedSubcategory("all");
}, [selectedCategory]);


  // ---------------- FILTER ----------------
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

  // ---------------- MODAL ----------------
  const openModal = (stock) => {
    setSelectedStock(stock);
    setSelectedProject("");
    setSelectedEmployee("");
    setSpendQty("");
    setLocation("");
    setRemark("");
    setErrors([]);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  // ---------------- SPEND ----------------
  const handleSpendStock = async () => {

    if (isSubmitting) return;

    const newErrors = [];

    if (!selectedProject) newErrors.push("Project is required");
    if (!selectedEmployee) newErrors.push("Employee is required");
    if (!spendQty || spendQty <= 0)
      newErrors.push("Valid quantity required");
    if (!location) newErrors.push("Location required");

    if (Number(spendQty) > Number(selectedStock.quantity))
      newErrors.push("Quantity exceeds available stock");

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await fetch("/api/spend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stock_id: selectedStock.stock_id,
          quantity_spent: Number(spendQty),
          used_for: Number(selectedProject),
          recorded_by: Number(selectedEmployee),
          location,
          remark
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Spend failed");
      }

      await fetchData();
      closeModal();

    } catch (err) {
      setErrors([err.message]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-gray-100">

      {/* Header */}
      <header className="p-4 border-b border-gray-700 flex justify-between items-center">
        <BackButton route="/ims/home" />
        <h1 className="text-2xl font-bold text-blue-400">
          Spend Inventory
        </h1>
        <button
          onClick={() => router.push("/ims/inventory-spent")}
          className="flex items-center gap-2 hover:text-blue-400"
        >
          <FiActivity /> View Inventory Spent
        </button>
      </header>

    {/* FILTER BAR */}
<div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-wrap items-center gap-4 mx-6 mt-6">

  {/* Search */}
  <div className="relative">
    <FiSearch className="absolute left-3 top-3 text-gray-400" />
    <input
      type="text"
      placeholder="Search..."
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm w-64 focus:border-blue-500 outline-none"
    />
  </div>

  {/* Category Filter */}
  <div className="relative">
    <FiFilter className="absolute left-3 top-3 text-gray-400" />
    <select
      value={selectedCategory}
      onChange={(e) => {
        setSelectedCategory(e.target.value);
        setSelectedSubcategory("all");
      }}
      className="pl-10 pr-8 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm appearance-none focus:border-blue-500 outline-none cursor-pointer"
    >
      <option value="all">All Categories</option>
      {categories.map((cat) => (
        <option key={cat.category_id} value={cat.category_name}>
          {cat.category_name}
        </option>
      ))}
    </select>
  </div>

  {/* Subcategory Filter */}
  {selectedCategory !== "all" && (
    <div className="relative">
      <FiFilter className="absolute left-3 top-3 text-cyan-400" />
      <select
        value={selectedSubcategory}
        onChange={(e) => setSelectedSubcategory(e.target.value)}
        className="pl-10 pr-8 py-2 bg-gray-800 border border-cyan-500/50 rounded-lg text-sm appearance-none focus:border-cyan-500 outline-none cursor-pointer text-cyan-100"
      >
        <option value="all">All Subcategories</option>

        {stocks
          .filter(
            (s) =>
              selectedCategory === "all" ||
              s.category_name === selectedCategory
          )
          .map((s) => s.subcategory_name)
          .filter((v, i, arr) => v && arr.indexOf(v) === i)
          .map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
      </select>
    </div>
  )}
</div>


      {/* Table */}
      <div className="px-6 pb-10">
        <table className="w-full">
          <thead className="bg-gray-800">
            <tr>
              <th className="p-3 text-left">Product</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-left">Subcategory</th>
              <th className="p-3 text-left">Qty</th>
              <th className="p-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredStocks.map((stock) => (
              <tr key={stock.stock_id} className="border-b border-gray-700">
                <td className="p-3">{stock.item_name}</td>
                <td className="p-3">{stock.category_name}</td>
                <td className="p-3">
                  {stock.subcategory_name || "-"}
                </td>
                <td className="p-3">{stock.quantity}</td>
                <td className="p-3">
                  <button
                    onClick={() => openModal(stock)}
                    className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-lg flex items-center gap-2"
                  >
                    <FiShoppingCart /> Spend
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      <AnimatePresence>
        {isModalOpen && selectedStock && (
          <div
            className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center"
            onClick={closeModal}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-gray-900 p-6 rounded-xl w-full max-w-md border border-gray-700"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between mb-4">
                <h2 className="text-lg font-bold text-blue-400">
                  🛒 Spend {selectedStock.item_name}
                </h2>
                <button onClick={closeModal}>
                  <FiX />
                </button>
              </div>

              <div className="space-y-4">

                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="w-full bg-gray-800 p-3 rounded-lg"
                >
                  <option value="">Select Project</option>
                  {projects.map((p) => (
                    <option key={p.pid} value={p.pid}>
                      {p.pname}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedEmployee}
                  onChange={(e) =>
                    setSelectedEmployee(e.target.value)
                  }
                  className="w-full bg-gray-800 p-3 rounded-lg"
                >
                  <option value="">Select Employee</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  placeholder={`Quantity (Available: ${selectedStock.quantity})`}
                  className="w-full bg-gray-800 p-3 rounded-lg"
                  value={spendQty}
                  onChange={(e) => setSpendQty(e.target.value)}
                />

                <input
                  type="text"
                  placeholder="Location"
                  className="w-full bg-gray-800 p-3 rounded-lg"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />

                <textarea
                  placeholder="Remarks"
                  className="w-full bg-gray-800 p-3 rounded-lg"
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                />

                {errors.length > 0 && (
                  <div className="text-red-400 text-sm">
                    {errors.map((err, i) => (
                      <div key={i}>
                        <FiAlertTriangle className="inline mr-2" />
                        {err}
                      </div>
                    ))}
                  </div>
                )}

                <button
                  onClick={handleSpendStock}
                  disabled={isSubmitting}
                  className="w-full bg-blue-600 hover:bg-blue-500 p-3 rounded-lg"
                >
                  {isSubmitting ? "Processing..." : "Confirm Spend"}
                </button>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
