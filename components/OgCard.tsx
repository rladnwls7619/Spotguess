/**
 * OG 썸네일 카드 (1200×630).
 * satori 로 그려지므로 flexbox 만 쓰고, 색·간격은 전부 인라인 스타일로 둔다.
 * 폰트는 lib/og.ts 에서 넣는 Noto Sans KR 하나뿐이라 fontWeight 는 400 으로 맞춘다.
 */

const FONT = "NotoKR";

const chipStyle = {
  display: "flex",
  alignItems: "center",
  borderRadius: 999,
  border: "1px solid rgba(255,255,255,0.28)",
  backgroundColor: "rgba(255,255,255,0.12)",
  padding: "10px 20px",
  fontSize: 24,
  color: "#ffffff",
} as const;

function BrandChip({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        borderRadius: 999,
        backgroundColor: tone === "dark" ? "rgba(20,20,43,0.55)" : "rgba(255,255,255,0.16)",
        border: `1px solid ${tone === "dark" ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.28)"}`,
        padding: "10px 22px",
        fontSize: 26,
        color: "#ffffff",
      }}
    >
      <div
        style={{
          display: "flex",
          width: 14,
          height: 14,
          borderRadius: 999,
          backgroundColor: "#B4E61F",
        }}
      />
      <div style={{ display: "flex" }}>SpotGuess</div>
    </div>
  );
}

/** 제목 길이에 따라 글자를 줄여 3줄 안에 들어가게 한다. */
function titleFontSize(title: string): number {
  if (title.length > 34) return 46;
  if (title.length > 24) return 54;
  return 62;
}

/** 문제 링크 공유용 카드: 사진 + 제목 + 도전 문구 */
export function ChallengeOgCard({ title, image }: { title: string; image: string | null }) {
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#1b1440",
        fontFamily: FONT,
        color: "#ffffff",
      }}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          width={1200}
          height={630}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      ) : null}

      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background:
            "linear-gradient(180deg, rgba(20,20,43,0.30) 0%, rgba(20,20,43,0.12) 38%, rgba(20,20,43,0.86) 78%, rgba(20,20,43,0.96) 100%)",
        }}
      />

      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 44,
          left: 48,
          right: 48,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <BrandChip />
        <div style={{ ...chipStyle, backgroundColor: "rgba(180,230,31,0.18)", borderColor: "rgba(180,230,31,0.55)" }}>
          <div style={{ display: "flex", color: "#D6FF6B" }}>친구와 대결 · Beat your friends</div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          position: "absolute",
          left: 48,
          right: 48,
          bottom: 46,
          flexDirection: "column",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#B4E61F", letterSpacing: -0.5 }}>
          이 사진, 어디일까요? · Where is this?
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 12,
            fontSize: titleFontSize(title),
            lineHeight: 1.22,
            letterSpacing: -1.8,
            maxWidth: 1020,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", marginTop: 20, gap: 12 }}>
          <div style={chipStyle}>4지선다 100P</div>
          <div style={chipStyle}>지도 핀 1,000P</div>
          <div style={chipStyle}>당신은 몇 티어?</div>
        </div>
      </div>
    </div>
  );
}

/** 홈(서비스 소개) 공유용 카드 */
export function HomeOgCard() {
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 62,
        fontFamily: FONT,
        color: "#ffffff",
        background: "linear-gradient(140deg, #4B3BF0 0%, #3B2BD6 42%, #241A93 100%)",
      }}
    >
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: -140,
          right: -80,
          width: 420,
          height: 420,
          borderRadius: 999,
          backgroundColor: "rgba(180,230,31,0.22)",
        }}
      />
      <div
        style={{
          display: "flex",
          position: "absolute",
          bottom: -180,
          left: -120,
          width: 460,
          height: 460,
          borderRadius: 999,
          backgroundColor: "rgba(255,255,255,0.10)",
        }}
      />

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <BrandChip />
        <div style={{ display: "flex", fontSize: 26, color: "rgba(255,255,255,0.72)" }}>
          사진으로 떠나는 위치 추리 게임
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 76, lineHeight: 1.2, letterSpacing: -2.4 }}>
          당신의 눈썰미,
        </div>
        <div style={{ display: "flex", fontSize: 76, lineHeight: 1.2, letterSpacing: -2.4 }}>
          <div style={{ display: "flex", color: "#D6FF6B" }}>몇 티어</div>
          <div style={{ display: "flex" }}>일까요?</div>
        </div>
        <div style={{ display: "flex", marginTop: 18, fontSize: 32, color: "rgba(255,255,255,0.8)" }}>
          한 장의 사진으로 친구와 붙어 보세요 · Guess it, then beat your friends
        </div>
      </div>

      <div style={{ display: "flex", gap: 12 }}>
        <div style={chipStyle}>4지선다 100P</div>
        <div style={chipStyle}>지도 핀 1,000P</div>
        <div style={{ ...chipStyle, backgroundColor: "rgba(180,230,31,0.18)", borderColor: "rgba(180,230,31,0.55)" }}>
          <div style={{ display: "flex", color: "#D6FF6B" }}>친구 점수 이기기</div>
        </div>
      </div>
    </div>
  );
}
