import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Youssef Ashraf — full-stack developer and digital maker";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

async function loadFont(file: string) {
  return readFile(path.join(process.cwd(), "src", "assets", "fonts", file));
}

export default async function OpengraphImage() {
  const [serif, mono] = await Promise.all([
    loadFont("InstrumentSerif-Regular.ttf"),
    loadFont("IBMPlexMono-Regular.ttf"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#f2efe7",
          color: "#17150f",
          padding: "52px 64px 44px",
          fontFamily: "IBM Plex Mono",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #d8d1c1",
            paddingBottom: "22px",
            fontSize: 19,
            letterSpacing: "0.32em",
            textTransform: "uppercase",
            color: "#6e695b",
          }}
        >
          <span style={{ color: "#17150f" }}>YA / Portfolio</span>
          <span>2026</span>
        </div>

        <div
          style={{
            display: "flex",
            flex: 1,
            flexDirection: "column",
            justifyContent: "center",
            paddingTop: "10px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontFamily: "Instrument Serif",
              fontSize: 142,
              lineHeight: 0.92,
              letterSpacing: "-0.04em",
            }}
          >
            Youssef Ashraf
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "18px",
              marginTop: "14px",
              fontFamily: "Instrument Serif",
              fontSize: 54,
              fontStyle: "italic",
              color: "#d84a24",
            }}
          >
            <span>builds things that actually work.</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            borderTop: "1px solid #d8d1c1",
            paddingTop: "22px",
            fontSize: 17,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#6e695b",
          }}
        >
          <span>Full-stack · Games · AI</span>
          <span>Cairo, Egypt</span>
        </div>

        <div
          style={{
            position: "absolute",
            top: "52px",
            right: "64px",
            width: "18px",
            height: "18px",
            backgroundColor: "#d84a24",
          }}
        />
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Instrument Serif",
          data: serif,
          style: "normal",
          weight: 400,
        },
        {
          name: "IBM Plex Mono",
          data: mono,
          style: "normal",
          weight: 400,
        },
      ],
    },
  );
}
