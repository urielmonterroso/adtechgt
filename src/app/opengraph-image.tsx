import { ImageResponse } from "next/og";

export const alt = "adtechgt | Tienda de Tecnología en Guatemala";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#09090b",
          padding: "72px",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        {/* Cabecera */}
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              backgroundColor: "#18181b",
              border: "2px solid #2563eb",
              fontSize: "26px",
              fontWeight: 800,
              color: "#60a5fa",
            }}
          >
            AT
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: "34px", fontWeight: 800 }}>
              <span>adtech</span>
              <span style={{ color: "#3b82f6" }}>gt</span>
            </div>
            <span
              style={{
                fontSize: "14px",
                letterSpacing: "4px",
                textTransform: "uppercase",
                color: "#a1a1aa",
              }}
            >
              TECH STORE · GUATEMALA
            </span>
          </div>
        </div>

        {/* Texto principal */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.1,
              maxWidth: "960px",
            }}
          >
            Tecnología de alto rendimiento, sin complicaciones.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "26px",
              color: "#a1a1aa",
              maxWidth: "860px",
            }}
          >
            Laptops, monitores, componentes y periféricos con envío a toda
            Guatemala.
          </div>
        </div>

        {/* Pie */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #27272a",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#60a5fa",
            fontWeight: 600,
          }}
        >
          <span>Compra directa sin cuentas · Transferencia o depósito</span>
          <span style={{ color: "#71717a", fontSize: "18px" }}>
            Powered By: Everest Systems
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}