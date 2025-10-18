import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Dialog from './Dialog';
import TextField from './TextField';
import Button from './Button';
import Spinner from './Spinner';

const defaultValues = {
  name: '',
  description: '',
  price: '',
};

function EditProductDialog({ open, product, onClose, onSubmit }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (open && product) {
      reset({
        name: product.name ?? '',
        description: product.description ?? '',
        price: String(product.price ?? ''),
      });
      setFormError('');
    }
  }, [open, product, reset]);

  const handleDialogClose = () => {
    if (isSubmitting) return;
    setFormError('');
    onClose?.();
  };

  const submitHandler = handleSubmit(async (values) => {
    setFormError('');
    try {
      await onSubmit({
        ...values,
        price: Number(values.price),
      });
    } catch (err) {
      const message = err?.message || 'Unable to update product.';
      setFormError(message);
    }
  });

  return (
    <Dialog
      open={open}
      onClose={handleDialogClose}
      title="Edit product"
      description="Refresh the product details to keep your catalog up to date."
    >
      <form className="space-y-5" onSubmit={submitHandler} noValidate>
        <TextField
          label="Product name"
          placeholder="Awesome gadget"
          required
          autoFocus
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
            validate: (value) =>
              Number.isFinite(Number(value)) || 'Please enter a valid numeric price.',
          })}
          error={errors.price?.message}
        />
        <TextField
          label="Description"
          placeholder="Write a short description"
          multiline
          {...register('description')}
          error={errors.description?.message}
        />

        {formError && (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600 shadow-sm">
            {formError}
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <Button variant="ghost" type="button" onClick={handleDialogClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Spinner className="h-4 w-4" /> Saving
              </>
            ) : (
              'Save changes'
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default EditProductDialog;
