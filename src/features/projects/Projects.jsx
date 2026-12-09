import { useState } from "react";
import ProjectGallery from "./ProjectGallery";
import ProjectDetails from "./ProjectDetails";
export default function Projects({ projects = [] }) {
  const [selected, setSelected] = useState(null);
  return (
    <>
      <ProjectGallery projects={projects} onSelect={setSelected} />
      {selected && (
        <ProjectDetails project={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
