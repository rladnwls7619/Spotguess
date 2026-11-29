"use client";

import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import { useLang } from "@/components/LangProvider";
import { CameraIcon, PinIcon, ShieldIcon, UploadIcon } from "@/components/icons";

export default function UploadPage() {
  const { t } = useLang();

  const steps = [
    { Icon: CameraIcon, title: t("upload.step1"), desc: t("upload.step1Desc") },
    { Icon: PinIcon, title: t("upload.step2"), desc: t("upload.step2Desc") },
    { Icon: UploadIcon, title: t("upload.step3"), desc: t("upload.step3Desc") },
  ];

  return (
    <>
      <Header />
      <main className="px-4 pb-[172px] pt-4">
        <h1 className="text-[20px] font-extrabold text-ink">{t("upload.title")}</h1>
        <p className="mt-1 text-[12.5px] text-ink-soft/80">{t("upload.sub")}</p>

        <div className="mt-4 space-y-2.5">
          {steps.map(({ Icon, title, desc }, i) => (
            <div
              key={title}
              className="flex items-start gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-line/70"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-[13.5px] font-bold text-ink">
                  <span className="mr-1.5 text-[11px] font-extrabold text-brand">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {title}
                </p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-soft/85">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5">
          <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-amber-800">
            <ShieldIcon className="h-4 w-4" strokeWidth={2.2} />
            {t("upload.warningTitle")}
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-amber-800/85">
            {t("upload.warning")}
          </p>
        </div>

        <button
          type="button"
          disabled
          className="mt-4 w-full rounded-2xl bg-line py-3.5 text-[14px] font-extrabold text-ink-soft/70"
        >
          {t("upload.step1")} · {t("common.soon")}
        </button>

        <p className="mt-2.5 text-center text-[11px] text-ink-soft/60">{t("upload.soon")}</p>
      </main>
      <BottomDock />
    </>
  );
}
