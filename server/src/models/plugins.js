// Shared schema options: timestamps, and JSON output with `id` instead of `_id`/`__v`.
function transform(_doc, ret) {
  if (ret._id !== undefined) {
    ret.id = String(ret._id);
    delete ret._id;
  }
  delete ret.__v;
  return ret;
}

export const schemaOptions = {
  timestamps: true,
  toJSON: { virtuals: true, transform },
  toObject: { virtuals: true, transform },
};

export const subSchemaOptions = {
  toJSON: { transform },
  toObject: { transform },
};
