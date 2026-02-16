

// "use client";
// import { useState, useEffect, useMemo } from "react";
// import { FiArrowLeft, FiFilter, FiDownload, FiSearch, FiFileText } from "react-icons/fi";
// import BackButton from "@/components/BackButton";
// import { TableSkeleton } from "@/components/skeleton";

// export default function InventoryReport() {
//   const [spentItems, setSpentItems] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [subcategories, setSubcategories] = useState([]);
  
//   const [loading, setLoading] = useState(true);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState("all");
//   const [selectedSubcategory, setSelectedSubcategory] = useState("all");

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const [spentRes, catRes, subRes] = await Promise.all([
//           fetch("/api/inventory_spent"),
//           fetch("/api/categories"),
//           fetch("/api/subcategories")
//         ]);
        
//         const spentData = await spentRes.json();
//         const catData = await catRes.json();
//         const subData = await subRes.json();

//         setSpentItems(Array.isArray(spentData) ? spentData : []);
//         setCategories(Array.isArray(catData) ? catData : catData.categories || []);
//         setSubcategories(subData || []);
//       } catch (error) {
//         console.error("Error loading report:", error);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchData();
//   }, []);

//   // --- FILTERING ---
//   const filterDropdownSubcats = useMemo(() => {
//     if (selectedCategory === "all") return [];
//     const catObj = categories.find(c => c.category_name === selectedCategory);
//     return catObj ? subcategories.filter(s => s.category_id === catObj.category_id) : [];
//   }, [selectedCategory, categories, subcategories]);

//   const filteredReport = useMemo(() => {
//     return spentItems.filter(item => {
//       // Note: Ensure your spent items API returns category/subcategory names. 
//       // If not, you might need to join them in the backend query.
//       const categoryMatch = selectedCategory === "all" || item.category_name === selectedCategory;
//       const subcategoryMatch = selectedSubcategory === "all" || item.subcategory_name === selectedSubcategory;
//       const searchMatch = item.item_name.toLowerCase().includes(searchQuery.toLowerCase());
      
//       return categoryMatch && subcategoryMatch && searchMatch;
//     });
//   }, [spentItems, selectedCategory, selectedSubcategory, searchQuery]);



// const handleExportCSV = () => {
//   if (filteredReport.length === 0) {
//     alert("No data to export");
//     return;
//   }

//   const headers = ["Item Name", "Category", "Subcategory", "Qty Spent", "Date"];

//   const rows = filteredReport.map(item => [
//     item.item_name,
//     item.category_name,
//     item.subcategory_name || "-",
//     item.quantity_used,
//     new Date(item.spent_at).toISOString().split("T")[0]
//   ]);

//   const csv =
//     [headers, ...rows]
//       .map(row => row.map(value => `"${value}"`).join(","))
//       .join("\n");

//   const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
//   const url = URL.createObjectURL(blob);

//   const link = document.createElement("a");
//   link.href = url;
//   link.download = "inventory_usage_report.csv";
//   link.click();
// };



//   return (
//     <div className="min-h-screen bg-black text-white p-6">

      
//      <header className="max-w-7xl mx-auto grid grid-cols-3 items-center mb-8">

//   {/* Left */}
//   <div>
//     <BackButton route="/ims/home" />
//   </div>

//   {/* Center */}
//   <div className="text-center">
//     <h1 className="text-2xl font-bold text-red-500">
//       Inventory Usage Report
//     </h1>
//   </div>

//   {/* Right */}
//   <div className="flex justify-end">
//     <button
//       onClick={handleExportCSV}
//       className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg transition"
//     >
//       <FiDownload /> Export CSV
//     </button>
//   </div>

// </header>


//       <main className="max-w-7xl mx-auto bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
//         <div className="p-4 border-b border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
//            <div className="flex items-center gap-2 text-gray-400 text-sm">
//              <FiFileText /> Total Records: {filteredReport.length}
//            </div>
           
//            <div className="flex gap-3 w-full md:w-auto items-center">
//              <div className="relative flex-1">
//                <FiSearch className="absolute left-3 top-3 text-gray-500"/>
//                <input type="text" placeholder="Search report..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm w-full md:w-64 focus:border-red-500 outline-none" />
//              </div>
             
//              {/* Category Filter */}
//              <div className="relative">
//                 <FiFilter className="absolute left-3 top-3 text-gray-500"/>
//                 <select value={selectedCategory} onChange={(e) => { setSelectedCategory(e.target.value); setSelectedSubcategory("all"); }} className="pl-10 pr-8 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm appearance-none focus:border-red-500 outline-none cursor-pointer">
//                   <option value="all">All Categories</option>
//                   {categories.map(c => <option key={c.category_id} value={c.category_name}>{c.category_name}</option>)}
//                 </select>
//              </div>

//              {/* Subcategory Filter */}
//              {selectedCategory !== "all" && filterDropdownSubcats.length > 0 && (
//                  <div className="relative animate-fade-in-left">
//                    <FiFilter className="absolute left-3 top-3 text-cyan-500"/>
//                    <select value={selectedSubcategory} onChange={(e) => setSelectedSubcategory(e.target.value)} className="pl-10 pr-8 py-2 bg-gray-800 border border-cyan-500/50 rounded-lg text-sm appearance-none focus:border-cyan-500 outline-none cursor-pointer text-cyan-100">
//                       <option value="all">All Subcategories</option>
//                       {filterDropdownSubcats.map(sub => <option key={sub.subcategory_id} value={sub.subcategory_name}>{sub.subcategory_name}</option>)}
//                    </select>
//                  </div>
//              )}
//            </div>
//         </div>

//         <div className="overflow-x-auto">
//           <table className="w-full text-left border-collapse">
//             <thead className="bg-gray-800 text-gray-400 text-xs uppercase tracking-wider">
//               <tr>
//                 <th className="p-4">Item Name</th>
//                 <th className="p-4">Category</th>
//                 <th className="p-4">Subcategory</th>
//                 <th className="p-4 text-center">Qty Spent</th>
//                 <th className="p-4 text-right">Date</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-800">
//               {loading ? <tr><td colSpan="5" className="p-0"><TableSkeleton rows={5} /></td></tr> : 
//                filteredReport.map((item, idx) => (
//                   <tr key={idx} className="hover:bg-gray-800/50 transition-colors">
//                     <td className="p-4 text-white">{item.item_name}</td>
//                     <td className="p-4 text-gray-400">{item.category_name}</td>
//                     <td className="p-4 text-gray-400">{item.subcategory_name || "-"}</td>
//                     <td className="p-4 text-center text-red-400 font-bold">-{item.quantity_used}</td>
//                     <td className="p-4 text-right text-gray-500">{new Date(item.spent_at).toLocaleDateString()}</td>
//                   </tr>
//                ))}
//             </tbody>
//           </table>
//         </div>
//       </main>
//     </div>
//   );
// }



"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/router";
import {
  FiFilter,
  FiDownload,
  FiSearch,
  FiFileText
} from "react-icons/fi";
import BackButton from "@/components/BackButton";
import { TableSkeleton } from "@/components/skeleton";

/* ---------------- Pagination Component ---------------- */
const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-center p-4 border-t border-gray-700">
      <div className="flex items-center gap-2">
        <button
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="px-3 py-1 bg-gray-800 rounded disabled:opacity-50"
        >
          {"<"}
        </button>

        <span className="px-3 text-gray-300">
          Page {currentPage} of {totalPages}
        </span>

        <button
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="px-3 py-1 bg-gray-800 rounded disabled:opacity-50"
        >
          {">"}
        </button>
      </div>
    </div>
  );
};

/* ---------------- Main Component ---------------- */

export default function InventoryReport() {
  const router = useRouter();

  const [spentItems, setSpentItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);

  const [sortConfig, setSortConfig] = useState({
    key: "spent_at",
    direction: "desc"
  });

  const [dateFilter, setDateFilter] = useState({
    startDate: null,
    endDate: null,
    active: false
  });

  const itemsPerPage = 10;

  /* ---------------- Data Fetch ---------------- */

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [spentRes, catRes, subRes] = await Promise.all([
          fetch("/api/inventory_spent"),
          fetch("/api/categories"),
          fetch("/api/subcategories")
        ]);

        const spentData = await spentRes.json();
        const catData = await catRes.json();
        const subData = await subRes.json();

        const spentWithDetails = spentData.map((item) => ({
          ...item,
          total_price: (
            item.quantity_used * (item.unit_price || 0)
          ).toFixed(2)
        }));

        setSpentItems(spentWithDetails);
        setCategories(
          Array.isArray(catData) ? catData : catData.categories || []
        );
        setSubcategories(subData || []);
      } catch (error) {
        console.error("Error loading report:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  /* ---------------- Sorting ---------------- */

  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  /* ---------------- Date Filter ---------------- */

  const handleDateFilterChange = (type, value) => {
    setDateFilter((prev) => ({
      ...prev,
      [type]: value,
      active: !!value
    }));
    setCurrentPage(1);
  };

  /* ---------------- Subcategory Filter ---------------- */

  const filterDropdownSubcats = useMemo(() => {
    if (selectedCategory === "all") return [];
    const catObj = categories.find(
      (c) => c.category_name === selectedCategory
    );
    return catObj
      ? subcategories.filter(
          (s) => s.category_id === catObj.category_id
        )
      : [];
  }, [selectedCategory, categories, subcategories]);

  /* ---------------- Filtering + Sorting ---------------- */

  const filteredReport = useMemo(() => {
    let data = [...spentItems];

    data = data.filter(
      (item) =>
        selectedCategory === "all" ||
        item.category_name === selectedCategory
    );

    data = data.filter(
      (item) =>
        selectedSubcategory === "all" ||
        item.subcategory_name === selectedSubcategory
    );

    data = data.filter((item) =>
      item.item_name
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    );

    if (dateFilter.active) {
      data = data.filter((item) => {
        const stockDate = new Date(item.spent_at);
        let match = true;

        if (dateFilter.startDate) {
          const start = new Date(dateFilter.startDate);
          start.setHours(0, 0, 0, 0);
          match = match && stockDate >= start;
        }

        if (dateFilter.endDate) {
          const end = new Date(dateFilter.endDate);
          end.setHours(23, 59, 59, 999);
          match = match && stockDate <= end;
        }

        return match;
      });
    }

    data.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });

    return data;
  }, [
    spentItems,
    selectedCategory,
    selectedSubcategory,
    searchQuery,
    dateFilter,
    sortConfig
  ]);

  /* ---------------- Pagination Logic ---------------- */

  const totalPages = Math.ceil(
    filteredReport.length / itemsPerPage
  );
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedReport = filteredReport.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  /* ---------------- CSV Export ---------------- */

  const handleExportCSV = () => {
    if (filteredReport.length === 0) {
      alert("No data to export");
      return;
    }

    const headers = [
      "Item Name",
      "Category",
      "Subcategory",
      "Qty Spent",
      "Date"
    ];

    const rows = filteredReport.map((item) => [
      item.item_name,
      item.category_name,
      item.subcategory_name || "-",
      item.quantity_used,
      new Date(item.spent_at)
        .toISOString()
        .split("T")[0]
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${v}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "inventory_usage_report.csv";
    link.click();
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <header className="max-w-7xl mx-auto grid grid-cols-3 items-center mb-8">
        <BackButton route="/ims/home" />

        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-500">
            Inventory Usage Report
          </h1>
        </div>

        <div className="flex justify-end gap-3">
          <button
            onClick={() => router.push("/ims/view-stock")}
            className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg"
          >
            View Stocks
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg"
          >
            <FiDownload /> Export CSV
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
<div className="p-6 border-b border-gray-800 bg-gradient-to-r from-gray-900 to-gray-950">

  {/* Top Row */}
  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">

    {/* Left - Total Records */}
    <div className="flex items-center gap-2 text-gray-400 text-sm">
      <FiFileText />
      <span>Total Records: <strong className="text-white">{filteredReport.length}</strong></span>
    </div>

    {/* Right - Search */}
    <div className="relative w-full lg:w-72">
      <FiSearch className="absolute left-3 top-3 text-gray-500" />
      <input
        type="text"
        placeholder="Search by item name..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg w-full focus:border-red-500 outline-none"
      />
    </div>
  </div>

  {/* Second Row - Filters */}
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

    {/* Date From */}
    <input
      type="date"
      value={dateFilter.startDate || ""}
      onChange={(e) => handleDateFilterChange("startDate", e.target.value)}
      className="bg-gray-800 border border-gray-700 px-3 py-2 rounded-lg focus:border-red-500 outline-none"
    />

    {/* Date To */}
    <input
      type="date"
      value={dateFilter.endDate || ""}
      onChange={(e) => handleDateFilterChange("endDate", e.target.value)}
      className="bg-gray-800 border border-gray-700 px-3 py-2 rounded-lg focus:border-red-500 outline-none"
    />

    {/* Category Filter */}
    <select
      value={selectedCategory}
      onChange={(e) => {
        setSelectedCategory(e.target.value);
        setSelectedSubcategory("all");
      }}
      className="bg-gray-800 border border-gray-700 px-3 py-2 rounded-lg focus:border-red-500 outline-none"
    >
      <option value="all">All Categories</option>
      {categories.map((c) => (
        <option key={c.category_id} value={c.category_name}>
          {c.category_name}
        </option>
      ))}
    </select>

    {/* Subcategory Filter */}
    <select
      value={selectedSubcategory}
      onChange={(e) => setSelectedSubcategory(e.target.value)}
      className="bg-gray-800 border border-gray-700 px-3 py-2 rounded-lg focus:border-red-500 outline-none"
      disabled={selectedCategory === "all"}
    >
      <option value="all">All Subcategories</option>
      {filterDropdownSubcats.map((sub) => (
        <option key={sub.subcategory_id} value={sub.subcategory_name}>
          {sub.subcategory_name}
        </option>
      ))}
    </select>

  </div>
</div>


        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-800 text-gray-400">
              <tr>
                <th
                  onClick={() =>
                    requestSort("item_name")
                  }
                  className="p-4 cursor-pointer"
                >
                  Item Name
                </th>
                <th className="p-4">Category</th>
                <th className="p-4">Subcategory</th>
                <th className="p-4 text-center">
                  Qty
                </th>
                <th
                  onClick={() =>
                    requestSort("spent_at")
                  }
                  className="p-4 text-right cursor-pointer"
                >
                  Date
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">
                    <TableSkeleton rows={5} />
                  </td>
                </tr>
              ) : (
                paginatedReport.map(
                  (item, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-gray-800"
                    >
                      <td className="p-4">
                        {item.item_name}
                      </td>
                      <td className="p-4">
                        {item.category_name}
                      </td>
                      <td className="p-4">
                        {item.subcategory_name ||
                          "-"}
                      </td>
                      <td className="p-4 text-center text-red-400">
                        -{item.quantity_used}
                      </td>
                      <td className="p-4 text-right">
                        {new Date(
                          item.spent_at
                        ).toLocaleDateString()}
                      </td>
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </main>
    </div>
  );
}
