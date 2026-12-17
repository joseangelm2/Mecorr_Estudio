import type { Project } from "@/types/invitation";
import DressCodePalette from "@/components/DressCodePalette";

interface DressCode {
  colors: string;
  notes?: string;
}

interface Props {
  /** Carpeta base de las imágenes (cada demo usa la suya). Por defecto, la raíz /images. */
  assetBase?: string;
  dressCode?: DressCode;
  project?: Project;
}

export default function VestimentaSection({
  assetBase = "/images",
  dressCode = {
    colors: "Formal",
    notes: "Los colores amarillo y dorado están destinados solo para la Quinceañera",
  },
  project,
}: Props) {
  return (
    <section
      id="vestimenta"
      className="padding-section"
      style={{ backgroundColor: "rgba(255,255,255,.5)" }}
    >
      <div
        className="container"
        style={{ maxWidth: "100%", padding: "0 15px" }}
      >
        <div className="row justify-content-center">
          <div className="col-md-10">
            <div className="mb-10 text-center wow fadeInUp">
              <img src={`${assetBase}/flores-01.png`} width="160" alt="" />
            </div>
            <h1 className="titulo mb-10 color-titulos text-center wow fadeInUp">
              Código de Vestimenta
            </h1>
            <div className="mb-10 text-center wow fadeInUp">
              <img src={`${assetBase}/formal.png`} width="120" alt="Formal" />
            </div>
            <p className="mb-10 color-textos text-center wow fadeInUp">
              {dressCode.colors}
            </p>
            {dressCode.notes ? (
              <p
                className="mb-30 color-textos text-center wow fadeInUp whitespace-pre-wrap"
                style={{ fontSize: "15px", fontStyle: "italic" }}
              >
                {dressCode.notes}
              </p>
            ) : null}
            {project && <DressCodePalette project={project} />}
          </div>
        </div>
      </div>
    </section>
  );
}
