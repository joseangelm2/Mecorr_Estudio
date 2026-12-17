import type { Project } from "@/types/invitation";

interface Props {
  project: Project
}

export default function MagicalLocations({ project }: Props) {
  return (
    <>
      {project.ceremony && (
        <a
          style={{ marginTop: "5%", marginBottom: "5%" }}
          className="lugar show-p-y iglesia"
          href={project.ceremony.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {project.ceremony.photoUrl && (
            <img className="con-foto" src={project.ceremony.photoUrl} alt="Iglesia" />
          )}
          <h2 className="titulo-lugar">{project.ceremony.title?.trim() || "La Ceremonia será en:"}</h2>
          <h4 className="nombre texto">{project.ceremony.venue}</h4>
          <h4 className="direccion texto">{project.ceremony.address}</h4>
          <h5 className="texto hora">{project.ceremony.time}</h5>
          <div className="button no-print">Ir al Mapa</div>
        </a>
      )}

      {project.reception && (
        <a
          style={{ marginTop: "8%", marginBottom: "5%" }}
          className="lugar show-p-y"
          href={project.reception.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {project.reception.photoUrl && (
            <img className="con-foto" src={project.reception.photoUrl} alt="Salón" />
          )}
          <h2 className="titulo-lugar">{project.reception.title?.trim() || "La Recepción será en:"}</h2>
          <h4 className="nombre texto">{project.reception.venue}</h4>
          <h4 className="direccion texto">{project.reception.address}</h4>
          <h5 className="texto hora">{project.reception.time}</h5>
          <div className="button no-print">Ir al Mapa</div>
        </a>
      )}
    </>
  );
}
