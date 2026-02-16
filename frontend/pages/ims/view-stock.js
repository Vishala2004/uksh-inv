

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
