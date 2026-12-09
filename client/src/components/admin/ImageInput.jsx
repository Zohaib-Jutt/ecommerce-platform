import { useEffect, useState } from 'react';
import { uploadUrl } from '../../lib/format';

/** File input with a preview of the current image and of the newly chosen file. */
export default function ImageInput({ id, label, current, file, onChange, required = false, hint, currentIsPublicPath = false }) {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const currentUrl = current ? (currentIsPublicPath ? current : uploadUrl(current)) : null;

  return (
    <div className="form-group">
      {label && <label htmlFor={id}>{label}</label>}
      {(preview || currentUrl) && (
        <div className="mb-2">
          <img src={preview || currentUrl} alt="" className="img-preview" />
          {preview && <small className="text-muted ms-2">New image (not saved yet)</small>}
        </div>
      )}
      <input
        type="file"
        id={id}
        className="form-control"
        accept="image/*"
        required={required}
        onChange={(e) => onChange(e.target.files[0] || null)}
      />
      {hint && <small className="form-text text-muted">{hint}</small>}
    </div>
  );
}
