import React, { useState, useEffect } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import "./App.css";

const API_URL = "http://localhost:5001/api";

export default function App() {
  const [activeTab, setActiveTab] = useState("createCategory");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  const loadCategories = () => {
    axios
      .get(`${API_URL}/categories`)
      .then((res) => setCategories(res.data))
      .catch(console.error);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleNavigation = (tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="app-layout">
      <div className="mobile-header">
        <h1 className="mobile-logo">📦 Dynamic System</h1>
        <button
          className="hamburger-btn"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? "✖" : "☰"}
        </button>
      </div>
      <nav className={`sidebar ${isMobileMenuOpen ? "open" : ""}`}>
        <h1 className="desktop-logo">📦 Dynamic System</h1>
        <button
          className={`nav-btn ${activeTab === "createCategory" ? "active" : ""}`}
          onClick={() => handleNavigation("createCategory")}
        >
          ⚙️ Create Category
        </button>
        <button
          className={`nav-btn ${activeTab === "addProduct" ? "active" : ""}`}
          onClick={() => handleNavigation("addProduct")}
        >
          ➕ Add Product
        </button>
        <button
          className={`nav-btn ${activeTab === "searchProducts" ? "active" : ""}`}
          onClick={() => handleNavigation("searchProducts")}
        >
          🔍 Search & Filter
        </button>
      </nav>
      <main className="main-content">
        <div className="content-wrapper">
          {activeTab === "createCategory" && (
            <CreateCategory
              loadCategories={loadCategories}
              categories={categories}
            />
          )}
          {activeTab === "addProduct" && <AddProduct categories={categories} />}
          {activeTab === "searchProducts" && (
            <SearchProducts categories={categories} />
          )}
        </div>
      </main>
    </div>
  );
}

function CreateCategory({ loadCategories, categories }) {
  const [name, setName] = useState("");
  const [attributes, setAttributes] = useState([{ name: "", type: "text" }]);

  const handleSave = async () => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      alert("Please enter a category name.");
      return;
    }

    const categoryExists = categories.some(
      (cat) => cat.name.toLowerCase() === trimmedName.toLowerCase(),
    );

    if (categoryExists) {
      alert(`You already have a category named "${trimmedName}"!`);
      return;
    }

    try {
      await axios.post(`${API_URL}/categories`, {
        name: trimmedName,
        attributes_schema: attributes,
      });
      alert("Category Created Successfully!");
      setName("");
      setAttributes([{ name: "", type: "text" }]);
      loadCategories();
    } catch {
      alert("Error creating category");
    }
  };

  return (
    <div>
      <h2 className="page-title">Define New Category</h2>
      <p className="page-subtitle">
        Create a dynamic blueprint for a new product type.
      </p>

      <div className="form-group">
        <label className="form-label">Category Name</label>
        <input
          placeholder="e.g., Smartwatches"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="form-input"
        />
      </div>

      <h3 className="section-title">Dynamic Attributes</h3>

      {attributes.map((attr, index) => (
        <div key={index} className="attr-row">
          <input
            placeholder="e.g., Battery Life"
            value={attr.name}
            onChange={(e) => {
              const newAttr = [...attributes];
              newAttr[index].name = e.target.value;
              setAttributes(newAttr);
            }}
            className="form-input"
          />
          <select
            value={attr.type}
            onChange={(e) => {
              const newAttr = [...attributes];
              newAttr[index].type = e.target.value;
              setAttributes(newAttr);
            }}
            className="form-select"
          >
            <option value="text">Text / String</option>
            <option value="number">Numeric Value</option>
          </select>
        </div>
      ))}

      <div className="btn-row">
        <button
          onClick={() =>
            setAttributes([...attributes, { name: "", type: "text" }])
          }
          className="btn-outline"
        >
          + Add Attribute
        </button>
        <button onClick={handleSave} className="btn-primary">
          Save Blueprint
        </button>
      </div>
    </div>
  );
}

function AddProduct({ categories }) {
  const { register, handleSubmit, reset } = useForm();
  const [selectedCat, setSelectedCat] = useState(null);

  const onSubmit = async (data) => {
    const { name, description, ...dynamicAttributes } = data;
    try {
      await axios.post(`${API_URL}/products`, {
        category_id: selectedCat.id,
        name,
        description,
        attributes: dynamicAttributes,
      });
      alert("Product Published!");
      reset();
    } catch {
      alert("Error adding product");
    }
  };

  return (
    <div>
      <h2 className="page-title">Add Product</h2>
      <p className="page-subtitle">
        Select a category to load its dynamic schema.
      </p>

      <div className="form-group">
        <select
          onChange={(e) => {
            setSelectedCat(
              categories.find((c) => c.id === parseInt(e.target.value)),
            );
            reset();
          }}
          defaultValue=""
          className="form-select"
        >
          <option value="" disabled>
            Select a Category...
          </option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {selectedCat && (
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label className="form-label">Product Name</label>
            <input
              {...register("name")}
              placeholder="e.g., iPhone 15 Pro"
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              {...register("description")}
              rows="4"
              placeholder="Detailed product description..."
              required
              className="form-input"
            />
          </div>

          <div className="dynamic-box">
            <h4 className="section-title" style={{ marginTop: 0 }}>
              {selectedCat.name} Specifications
            </h4>
            {selectedCat.attributes_schema.map((attr, idx) => (
              <div key={idx} className="form-group">
                <label className="form-label">{attr.name}</label>
                <input
                  type={attr.type}
                  {...register(attr.name)}
                  placeholder={`Enter ${attr.name}`}
                  required
                  className="form-input"
                />
              </div>
            ))}
          </div>

          <button type="submit" className="btn-primary">
            Publish Product
          </button>
        </form>
      )}
    </div>
  );
}

function SearchProducts({ categories }) {
  const [products, setProducts] = useState([]);
  const [searchTxt, setSearchTxt] = useState("");
  const [filterCat, setFilterCat] = useState("");

  useEffect(() => {
    axios
      .get(`${API_URL}/products`, {
        params: { search: searchTxt, category_id: filterCat },
      })
      .then((res) => setProducts(res.data))
      .catch(console.error);
  }, [searchTxt, filterCat]);

  return (
    <div>
      <h2 className="page-title">Product Inventory</h2>
      <p className="page-subtitle">
        Search dynamically across all categories and attributes.
      </p>

      <div className="search-bar">
        <input
          placeholder="🔍 Search specifications, names..."
          value={searchTxt}
          onChange={(e) => setSearchTxt(e.target.value)}
          className="form-input"
        />
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="form-select"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="product-grid">
        {products.map((p) => (
          <div key={p.id} className="product-card">
            <div className="product-badge">
              {p.category_name || "Dynamic Product"}
            </div>
            <h3 className="product-title">{p.name}</h3>
            <p className="product-desc">{p.description}</p>
            <div className="product-attributes">
              {Object.entries(p.attributes).map(([key, val]) => (
                <span key={key} className="attribute-pill">
                  <strong>{key}:</strong> {val}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
