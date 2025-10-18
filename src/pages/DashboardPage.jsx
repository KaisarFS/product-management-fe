import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Button from '../components/Button';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import TextField from '../components/TextField';
import EditProductDialog from '../components/EditProductDialog';
import IconButton from '../components/IconButton';
import useAuth from '../hooks/useAuth.js';
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from '../services/apiClient';
import { formatCurrency } from '../utils/format';

const defaultValues = {
  name: '',
  description: '',
  price: '',
};

function DashboardPage() {
  const { user, logout } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues });

  const loadProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      const message = err?.response?.data?.message || 'Unable to load products.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleCreate = async (values) => {
    setError('');
    setStatusMessage('');
    const payload = {
      ...values,
      price: Number(values.price),
    };

    try {
      const created = await createProduct(payload);
      setProducts((prev) => [created, ...prev]);
      setStatusMessage('Product created successfully.');
      reset(defaultValues);
    } catch (err) {
      const message = err?.response?.data?.message || 'Unable to save product.';
      setError(message);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
  };

  const closeEditDialog = () => {
    setEditingProduct(null);
  };

  const handleUpdateProduct = async (values) => {
    if (!editingProduct) return;
    setError('');
    setStatusMessage('');
    const payload = {
      ...values,
      price: Number(values.price),
    };

    try {
      const updated = await updateProduct(editingProduct.id, payload);
      setProducts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setStatusMessage('Product updated successfully.');
      setEditingProduct(null);
    } catch (err) {
      const message = err?.response?.data?.message || 'Unable to save product.';
      setError(message);
      throw new Error(message);
    }
  };

  const handleDelete = async (product) => {
    const shouldDelete = window.confirm(`Delete product "${product.name}"?`);
    if (!shouldDelete) return;

    setDeletingId(product.id);
    setError('');
    setStatusMessage('');

    try {
      await deleteProduct(product.id);
      setProducts((prev) => prev.filter((item) => item.id !== product.id));
      setStatusMessage('Product deleted successfully.');
      if (editingProduct?.id === product.id) {
        closeEditDialog();
      }
    } catch (err) {
      const message = err?.response?.data?.message || 'Unable to delete product.';
      setError(message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200">
      <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-sm font-semibold text-slate-500">Product Management</p>
            <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            {user && (
              <div className="hidden flex-col text-right sm:flex">
                <span className="text-sm font-semibold text-slate-900">{user.username}</span>
                <span className="text-xs text-slate-500">Authenticated</span>
              </div>
            )}
            <Button variant="outline" onClick={logout}>
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden rounded-lg border border-slate-200/80 bg-white/90 p-6 shadow-xl">
          <div className="pointer-events-none absolute inset-0 opacity-80">
            <div className="absolute -left-24 -top-24 h-56 w-56 rounded-full bg-brand/15 blur-3xl" />
            <div className="absolute bottom-0 right-0 h-48 w-48 rounded-full bg-brand-dark/10 blur-3xl" />
          </div>
          <div className="relative z-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Create a new product</h2>
                <p className="text-sm text-slate-500">
                  Fill in the details below to add a fresh item to your catalog.
                </p>
              </div>
              <Button variant="ghost" onClick={loadProducts} disabled={loading}>
                {loading ? (
                  <>
                    <Spinner className="h-4 w-4" /> Refreshing
                  </>
                ) : (
                  'Refresh list'
                )}
              </Button>
            </div>

            <form
              className="mt-6 grid gap-5 md:grid-cols-2"
              onSubmit={handleSubmit(handleCreate)}
              noValidate
            >
              <TextField
                label="Product name"
                placeholder="Awesome gadget"
                required
                {...register('name', { required: 'Product name is required.' })}
                error={errors.name?.message}
              />
              <TextField
                label="Price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder="150000"
                required
                {...register('price', {
                  required: 'Price is required.',
                  min: {
                    value: 0,
                    message: 'Price must be positive.',
                  },
                })}
                error={errors.price?.message}
              />
              <TextField
                className="md:col-span-2"
                label="Description"
                placeholder="Write a short description"
                multiline
                {...register('description')}
                error={errors.description?.message}
              />

              <div className="md:col-span-2 flex items-center gap-3">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Spinner className="h-4 w-4" /> Saving...
                    </>
                  ) : (
                    'Add product'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white/95 p-6 shadow-lg">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Product list</h2>
              <p className="text-sm text-slate-500">
                All products stored in PostgreSQL via the secure API.
              </p>
            </div>
            <span className="text-sm text-slate-400">{products.length} items</span>
          </div>

          <div className="mt-4 space-y-4">
            {statusMessage && (
              <Alert variant="success" title="Success">
                {statusMessage}
              </Alert>
            )}
            {error && (
              <Alert variant="error" title="Something went wrong">
                {error}
              </Alert>
            )}
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white md:overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center gap-3 py-10 text-slate-500">
                <Spinner className="h-5 w-5" /> Loading products...
              </div>
            ) : products.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-500">
                No products yet. Create the first one using the form above.
              </div>
            ) : (
              <>
                <div className="md:hidden">
                  <ul className="divide-y divide-slate-100">
                    {products.map((product) => (
                      <li key={product.id} className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Product
                            </span>
                            <p className="mt-1 text-base font-semibold text-slate-900" title={product.name}>
                              {product.name}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Price
                            </span>
                            <p className="mt-1 text-sm font-medium text-slate-900">
                              {formatCurrency(product.price)}
                            </p>
                          </div>
                        </div>
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Description
                          </span>
                          {product.description ? (
                            <p
                              className="mt-1 text-sm text-slate-600"
                              title={product.description}
                              style={{
                                display: '-webkit-box',
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                wordBreak: 'break-word',
                              }}
                            >
                              {product.description}
                            </p>
                          ) : (
                            <p className="mt-1 text-sm text-slate-400">No description provided</p>
                          )}
                        </div>
                        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                          <IconButton label="Edit product" onClick={() => handleEdit(product)}>
                            <PencilIcon className="h-5 w-5" />
                          </IconButton>
                          <IconButton
                            tone="danger"
                            label={deletingId === product.id ? 'Deleting product' : 'Delete product'}
                            onClick={() => handleDelete(product)}
                            disabled={deletingId === product.id}
                            aria-busy={deletingId === product.id}
                          >
                            {deletingId === product.id ? (
                              <Spinner className="h-4 w-4 text-red-500" />
                            ) : (
                              <TrashIcon className="h-5 w-5" />
                            )}
                          </IconButton>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="hidden md:block">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Name
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Description
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Price
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {products.map((product) => (
                        <tr
                          key={product.id}
                          className="transition-colors duration-150 hover:bg-brand-subtle/40"
                        >
                          <td className="max-w-xs px-4 py-4 text-sm font-medium text-slate-900">
                            <span className="block truncate" title={product.name}>
                              {product.name}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-500">
                            {product.description ? (
                              <span
                                className="block text-slate-600"
                                title={product.description}
                                style={{
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  wordBreak: 'break-word',
                                }}
                              >
                                {product.description}
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-4 py-4 text-sm font-medium text-slate-900">
                            {formatCurrency(product.price)}
                          </td>
                          <td className="px-4 py-4 text-right text-sm">
                            <div className="flex justify-end gap-2">
                              <IconButton label="Edit product" onClick={() => handleEdit(product)}>
                                <PencilIcon className="h-5 w-5" />
                              </IconButton>
                              <IconButton
                                tone="danger"
                                label={deletingId === product.id ? 'Deleting product' : 'Delete product'}
                                onClick={() => handleDelete(product)}
                                disabled={deletingId === product.id}
                                aria-busy={deletingId === product.id}
                              >
                                {deletingId === product.id ? (
                                  <Spinner className="h-4 w-4 text-red-500" />
                                ) : (
                                  <TrashIcon className="h-5 w-5" />
                                )}
                              </IconButton>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      <EditProductDialog
        open={Boolean(editingProduct)}
        product={editingProduct}
        onClose={closeEditDialog}
        onSubmit={handleUpdateProduct}
      />
    </div>
  );
}

function PencilIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16.862 3.487a2.25 2.25 0 0 1 3.182 3.182l-9.78 9.78a2 2 0 0 1-.924.53l-4.042 1.01a.75.75 0 0 1-.912-.912l1.01-4.042a2 2 0 0 1 .53-.924z" />
      <path d="M15 6 18 9" />
    </svg>
  );
}

function TrashIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 7h16" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

export default DashboardPage;
