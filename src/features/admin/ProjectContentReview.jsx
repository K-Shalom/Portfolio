import { useState } from 'react';
import { cmsPayload } from '../../services/cmsPayload.js';
import { projectContentReview } from './projectContentReview.js';
import ProjectPresentation from '../projects/ProjectPresentation.jsx';

export default function ProjectContentReview({ values, pending }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const review = projectContentReview(values);
  let preview, error;
  if (previewOpen) {
    try { preview = cmsPayload('projects', values); }
    catch { error = 'Correct the numeric fields before opening this preview.'; }
  }
  return <section className="project-content-review" aria-label="Case-study content review">
    <h4>Before saving this case study</h4>
    <p>{values.published === false ? 'This record is a private draft. It stays hidden from public visitors after Save.' : 'This record is published. Save changes updates the public portfolio immediately.'}</p>
    {review.missing.length > 0 ? <p>Content still to supply: {review.missing.join(', ')}.</p> : <p>The main storytelling fields are filled. This does not verify the accuracy or implementation of any claim.</p>}
    <p>{review.declaredImages} declared screenshot/prototype image(s); {review.placeholders} placeholder(s). Image labels are supplied by the editor, not independent evidence.</p>
    {review.imageIssues.length > 0 && <p role="status">Add a valid URL and descriptive alt text for: {review.imageIssues.join(', ')}.</p>}
    <p>Missing authentic screenshots may remain labeled placeholders. Review project status, repository ownership and privacy before publication. Never include student identities, biometric templates or credentials.</p>
    <button type="button" className="button button-secondary" aria-expanded={previewOpen} disabled={pending} onClick={() => setPreviewOpen(previous => !previous)}>{previewOpen ? 'Hide unsaved case-study preview' : 'Preview unsaved case study'}</button>
    {previewOpen && <div className="cms-case-preview" aria-label="Unsaved case-study preview">
      <p className="eyebrow">UNSAVED PREVIEW · NOT A SAVE OR PUBLICATION</p>
      <h2>{values.title || 'Untitled project'}</h2>
      {error ? <p role="alert">{error}</p> : <ProjectPresentation project={preview} />}
    </div>}
  </section>;
}
