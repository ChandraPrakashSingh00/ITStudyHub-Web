import { ExternalLink } from 'lucide-react'
import { fileUrl } from '../api/client'
import Modal from './Modal'
import { previewKind } from '../utils/files'


// Shows a PDF / text / image inside the page
export default function PreviewModal({ resource, onClose }) {
  const url = fileUrl(resource.fileUrl)
  const kind = previewKind(resource)

  return (
    <Modal title={resource.title} onClose={onClose} xl>
      {kind === 'image' ? (
        <div className="modal-body">
          <img className="preview-image" src={url} alt={resource.title} />
        </div>
      ) : (
        <iframe className="preview-frame" src={url} title={`Preview of ${resource.title}`} />
      )}
      <div className="modal-footer">
        <a className="btn btn-secondary" href={url} target="_blank" rel="noreferrer">
          <ExternalLink size={15} /> Open in new tab
        </a>
        <button type="button" className="btn btn-primary" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  )
}
