import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const count = { type: Number, required: true, min: 0, validate: Number.isInteger };
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name });

export const User = model('User', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'staff'], default: 'staff' },
}));

export const Product = model('Product', new Schema({
  name: { type: String, required: true, trim: true },
  sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
  quantity: count,
  lowStock: count,
}, { timestamps: true }));

export const Movement = model('Movement', new Schema({
  product: ref('Product'), productName: String, change: Number, user: String,
}, { timestamps: true }));

export const Sale = model('Sale', new Schema({
  product: { ...ref('Product'), required: true },
  productName: { type: String, required: true },
  sku: { type: String, required: true },
  user: { type: String, required: true },
  idempotencyKey: { type: String, required: true, maxlength: 128 },
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
  unitPrice: { type: Number, required: true, min: 0 },
  totalAmount: { type: Number, required: true, min: 0 },
}, { timestamps: true })
  .index({ createdAt: -1 })
  .index(
    { user: 1, idempotencyKey: 1 },
    {
      unique: true,
      partialFilterExpression: {
        user: { $type: 'string' },
        idempotencyKey: { $type: 'string' },
      },
    },
  ));
