import Modal from '../../components/ui/Modal';
import ProjectPresentation from './ProjectPresentation';
export default function ProjectDetails({ project, onClose }) {
  return <Modal title={project.title} onClose={onClose} className="case-dialog">
    <ProjectPresentation project={project} />
  </Modal>;
}