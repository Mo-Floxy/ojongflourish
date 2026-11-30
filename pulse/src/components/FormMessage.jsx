import { AlertCircle, CheckCircle2 } from 'lucide-react'

export default function FormMessage({ error, success, details }) {
  if (error) {
    return (
      <div className="form-message form-message--error" role="alert">
        <AlertCircle size={18} aria-hidden="true" />
        <div>
          <strong>{error}</strong>
          {Array.isArray(details) && details.length > 0 && (
            <ul>
              {details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="form-message form-message--success" role="status">
        <CheckCircle2 size={18} aria-hidden="true" />
        <span>{success}</span>
      </div>
    )
  }

  return null
}
