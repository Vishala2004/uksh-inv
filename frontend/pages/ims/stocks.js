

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
