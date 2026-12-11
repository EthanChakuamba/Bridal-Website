import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Package,
  Search,
  AlertTriangle,
  X,
  Save,
} from "lucide-react";
import { api } from "../../api/client.js";
import { Spinner, Modal, Badge, EmptyState } from "../../components/ui.jsx";
import { formatPrice, stockInfo } from "../../utils/format.js";

const CATEGORIES_BRIDAL = ["Wedding Gown", "Bridesmaid Dress", "Bridal Accessory"];
const CATEGORIES_CASUAL = ["Dress", "Top", "Set", "Loungewear"];
const CASUAL_SIZES = ["S", "M", "L", "XL"];
const BRIDAL_SIZES = ["2", "4", "6", "8", "10", "12", "14", "16", "18", "20"];

export default function InventoryManager() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [editing, setEditing] = useState(null); // product or {} for new
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    api
      .listProducts()
      .then(setProducts)
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  const filtered = products.filter((p) => {
    if (typeFilter && p.type !== typeFilter) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function openNew() {
    setEditing({
      id: null,
      name: "",
      type: "casual",
      category: "Dress",
      description: "",
      price: "",
      image_url: "",
      silhouette: "",
      fabric: "",
      color: "",
      variants: [{ size: "S", color: "", stock: 0 }],
    });
  }

  function openEdit(p) {
    setEditing({
      ...p,
      price: String(p.price),
      variants: p.variants.map((v) => ({ size: v.size, color: v.color, stock: v.stock })),
    });
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const body = {
        name: editing.name,
        type: editing.type,
        category: editing.category,
        description: editing.description,
        price: Number(editing.price) || 0,
        image_url: editing.image_url || null,
        silhouette: editing.type === "bridal" ? editing.silhouette : null,
        fabric: editing.fabric || null,
        color: editing.color || null,
        variants: editing.variants
          .filter((v) => v.size && v.color)
          .map((v) => ({ size: v.size, color: v.color, stock: Number(v.stock) || 0 })),
      };
      if (editing.id) {
        await api.updateProduct(editing.id, body);
        if (body.variants.length > 0) {
          await api.updateVariants(editing.id, { variants: body.variants });
        }
      } else {
        await api.createProduct(body);
      }
      setEditing(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(p) {
    if (!confirm(`Remove "${p.name}" from the storefront? (Can be reactivated later.)`)) return;
    try {
      await api.deleteProduct(p.id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Spinner label="Loading inventory…" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl text-ink">Inventory</h1>
          <p className="text-sm text-taupe-500">Manage products and per-size/color stock.</p>
        </div>
        <button onClick={openNew} className="btn-primary">
          <Plus size={16} /> Add product
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe-400" />
          <input className="input pl-9" placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input max-w-[10rem]" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All types</option>
          <option value="bridal">Bridal</option>
          <option value="casual">Casual</option>
        </select>
      </div>

      {error && <p className="text-sm text-rose-600 bg-rose-50 rounded-sm px-3 py-2">{error}</p>}

      {filtered.length === 0 ? (
        <EmptyState icon={Package} title="No products found" subtitle="Add your first product or adjust filters." action={<button onClick={openNew} className="btn-primary"><Plus size={16} /> Add product</button>} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-cream-100 text-taupe-500 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {filtered.map((p) => {
                  const info = stockInfo(p);
                  return (
                    <tr key={p.id} className="hover:bg-cream-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.image_url} alt="" className="w-10 h-12 object-cover rounded-sm bg-cream-200 shrink-0" />
                          <div>
                            <p className="font-medium text-ink">{p.name}</p>
                            <p className="text-xs text-taupe-500">{p.variants.length} variants</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge color={p.type === "bridal" ? "blush" : "slate"}>{p.type}</Badge>
                      </td>
                      <td className="px-4 py-3 text-taupe-600">{p.category}</td>
                      <td className="px-4 py-3 text-ink font-serif">{formatPrice(p.price)}</td>
                      <td className="px-4 py-3">
                        <span className={info.color === "rose" ? "text-rose-600 font-medium" : info.color === "amber" ? "text-amber-600 font-medium" : "text-taupe-700"}>
                          {p.total_stock}
                        </span>
                        {info.color === "rose" && <Badge color="rose">Out</Badge>}
                        {info.color === "amber" && <Badge color="amber">Low</Badge>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <button onClick={() => openEdit(p)} className="btn-ghost p-2"><Pencil size={15} /></button>
                          <button onClick={() => remove(p)} className="btn-ghost p-2 text-rose-600 hover:bg-rose-50"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && (
        <Modal
          open
          onClose={() => setEditing(null)}
          title={editing.id ? "Edit product" : "New product"}
          wide
          footer={
            <>
              <button onClick={() => setEditing(null)} className="btn-outline">Cancel</button>
              <button onClick={save} disabled={saving} className="btn-primary">
                <Save size={16} /> {saving ? "Saving…" : "Save product"}
              </button>
            </>
          }
        >
          <ProductForm editing={editing} setEditing={setEditing} error={error} />
        </Modal>
      )}
    </div>
  );
}

function ProductForm({ editing, setEditing, error }) {
  const set = (k, v) => setEditing((e) => ({ ...e, [k]: v }));
  const categories = editing.type === "bridal" ? CATEGORIES_BRIDAL : CATEGORIES_CASUAL;
  const sizes = editing.type === "bridal" ? BRIDAL_SIZES : CASUAL_SIZES;

  function setVariant(i, patch) {
    setEditing((e) => ({
      ...e,
      variants: e.variants.map((v, idx) => (idx === i ? { ...v, ...patch } : v)),
    }));
  }
  function addVariant() {
    setEditing((e) => ({ ...e, variants: [...e.variants, { size: sizes[0], color: "", stock: 0 }] }));
  }
  function removeVariant(i) {
    setEditing((e) => ({ ...e, variants: e.variants.filter((_, idx) => idx !== i) }));
  }

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="label">Name</label>
          <input className="input" value={editing.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div>
          <label className="label">Type</label>
          <select className="input" value={editing.type} onChange={(e) => set("type", e.target.value)}>
            <option value="casual">Casual</option>
            <option value="bridal">Bridal</option>
          </select>
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={editing.category} onChange={(e) => set("category", e.target.value)}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Price ($)</label>
          <input type="number" step="0.01" min="0" className="input" value={editing.price} onChange={(e) => set("price", e.target.value)} />
        </div>
        <div>
          <label className="label">Image URL</label>
          <input className="input" value={editing.image_url} onChange={(e) => set("image_url", e.target.value)} placeholder="/images/products/..." />
        </div>
        {editing.type === "bridal" && (
          <div>
            <label className="label">Silhouette</label>
            <input className="input" value={editing.silhouette || ""} onChange={(e) => set("silhouette", e.target.value)} placeholder="A-line, Mermaid…" />
          </div>
        )}
        <div>
          <label className="label">Fabric</label>
          <input className="input" value={editing.fabric || ""} onChange={(e) => set("fabric", e.target.value)} placeholder="Lace, Cotton…" />
        </div>
        <div>
          <label className="label">Base color</label>
          <input className="input" value={editing.color || ""} onChange={(e) => set("color", e.target.value)} placeholder="Ivory, Sage…" />
        </div>
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input" rows={2} value={editing.description || ""} onChange={(e) => set("description", e.target.value)} />
      </div>

      {/* Variants editor */}
      <div className="rounded-sm border border-cream-200 p-3">
        <div className="flex items-center justify-between mb-2">
          <p className="label mb-0">Variants (size / color / stock)</p>
          <button onClick={addVariant} className="btn-ghost text-xs px-2 py-1"><Plus size={12} /> Add</button>
        </div>
        <div className="space-y-2">
          {editing.variants.map((v, i) => (
            <div key={i} className="grid grid-cols-[6rem_1fr_6rem_2rem] gap-2 items-center">
              <select className="input py-1.5 text-xs" value={v.size} onChange={(e) => setVariant(i, { size: e.target.value })}>
                {sizes.map((s) => <option key={s}>{s}</option>)}
                {!sizes.includes(v.size) && v.size && <option value={v.size}>{v.size}</option>}
              </select>
              <input className="input py-1.5 text-xs" placeholder="Color" value={v.color} onChange={(e) => setVariant(i, { color: e.target.value })} />
              <input type="number" min="0" className="input py-1.5 text-xs" placeholder="Stock" value={v.stock} onChange={(e) => setVariant(i, { stock: e.target.value })} />
              <button onClick={() => removeVariant(i)} className="btn-ghost p-1 text-rose-500"><X size={14} /></button>
            </div>
          ))}
          {editing.variants.length === 0 && (
            <p className="text-xs text-taupe-400 py-2">No variants yet — add at least one size/color.</p>
          )}
        </div>
        {editing.variants.some((v) => Number(v.stock) <= 2 && v.color) && (
          <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
            <AlertTriangle size={12} /> Some variants are low or out of stock.
          </p>
        )}
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}
    </div>
  );
}
