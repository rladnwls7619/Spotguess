"use client";

import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import SiteFooter from "@/components/SiteFooter";
import { useLang } from "@/components/LangProvider";

const CONTACT = "rladnwls7619@gmail.com";

const content = {
  ko: {
    title: "개인정보처리방침",
    updated: "최종 업데이트: 2026년 12월 2일",
    sections: [
      {
        heading: "1. 어떤 정보를 수집하나요?",
        body: [
          "로그인 정보: 이메일 주소와 비밀번호(비밀번호는 암호화되어 저장되며 원문을 볼 수 없습니다). Google로 계속하기를 쓰면 구글 계정의 이름·이메일 주소를 받습니다.",
          "서비스 이용 정보: 올린 사진, 문제(제목·힌트·정답 지역), 풀이 기록과 점수, 닉네임.",
          "사진을 올릴 때 촬영 위치·기기 정보(EXIF)는 브라우저에서 읽은 뒤 제거하고 저장합니다.",
        ],
      },
      {
        heading: "2. 왜 사용하나요?",
        body: [
          "로그인한 사용자를 구분하고 점수·랭킹을 저장하기 위해 사용합니다.",
          "올린 사진을 다른 사용자가 문제로 풀 수 있게 보여 주기 위해 사용합니다.",
          "서비스 운영과 오류 대응, 부정 이용 방지를 위해서만 사용하며 광고나 판매 목적으로 개인정보를 팔지 않습니다.",
        ],
      },
      {
        heading: "3. 누구와 공유하나요?",
        body: [
          "서비스 운영에 필요한 다음 업체의 서버를 이용합니다: Supabase(로그인·데이터베이스·사진 저장), Vercel(웹 호스팅), Google(구글 로그인, Google AdSense 광고).",
          "랭킹에는 닉네임과 점수가 다른 사용자에게 공개됩니다. 이메일 주소는 공개되지 않습니다.",
          "법령에 따라 요구되는 경우를 제외하고 그 밖의 제3자에게 제공하지 않습니다.",
        ],
      },
      {
        heading: "4. 광고와 쿠키",
        body: [
          "Google AdSense를 통해 광고를 게재하며, Google과 광고 파트너는 쿠키를 사용해 광고를 표시할 수 있습니다.",
          "광고 맞춤설정은 Google 광고 설정(adssettings.google.com)에서 끌 수 있습니다.",
        ],
      },
      {
        heading: "5. 보관 기간과 삭제",
        body: [
          "계정 정보는 회원 탈퇴 시까지 보관합니다. 올린 문제는 프로필 화면에서 직접 삭제할 수 있고, 삭제하면 사진과 풀이 기록이 함께 사라집니다.",
          "계정과 데이터 삭제를 원하시면 아래 연락처로 알려 주세요. 확인 후 지체 없이 삭제합니다.",
        ],
      },
      {
        heading: "6. 이용자의 권리",
        body: [
          "닉네임은 언제든지 프로필에서 바꿀 수 있습니다.",
          "본인 정보의 열람·정정·삭제를 요청할 수 있으며, 아래 연락처로 요청하면 처리합니다.",
        ],
      },
      {
        heading: "7. 아동의 개인정보",
        body: [
          "만 14세 미만 아동을 주 대상으로 하지 않으며, 보호자 동의 없이 아동의 개인정보를 수집하지 않습니다.",
        ],
      },
      {
        heading: "8. 문의",
        body: [`개인정보 관련 문의: ${CONTACT}`],
      },
    ],
  },
  en: {
    title: "Privacy Policy",
    updated: "Last updated: December 2, 2026",
    sections: [
      {
        heading: "1. What we collect",
        body: [
          "Account: your email address and password (stored hashed — we cannot read it). If you continue with Google, we receive your Google account name and email address.",
          "Usage: photos you upload, the spots you create (title, hint, answer place), your guesses and scores, and your nickname.",
          "When you upload a photo, camera location and device metadata (EXIF) are read in the browser and stripped before saving.",
        ],
      },
      {
        heading: "2. Why we use it",
        body: [
          "To identify you when signed in and to store your score and ranking.",
          "To show the photos you upload as spots other players can guess.",
          "Only to run the service, fix errors and prevent abuse. We never sell personal data or use it for advertising profiling.",
        ],
      },
      {
        heading: "3. Who we share it with",
        body: [
          "We rely on these providers to run the service: Supabase (auth, database, photo storage), Vercel (web hosting), and Google (Google sign-in, Google AdSense ads).",
          "The ranking shows your nickname and score to other players. Your email address is never shown publicly.",
          "We do not share data with other third parties except where the law requires it.",
        ],
      },
      {
        heading: "4. Ads and cookies",
        body: [
          "We show ads through Google AdSense; Google and its partners may use cookies to serve them.",
          "You can turn off ad personalization at adssettings.google.com.",
        ],
      },
      {
        heading: "5. Retention and deletion",
        body: [
          "Account data is kept until you delete your account. You can delete any spot you uploaded from your profile; deleting it removes the photo and its guess records.",
          "To delete your account and data, contact us below and we will remove it without delay.",
        ],
      },
      {
        heading: "6. Your choices",
        body: [
          "You can change your nickname from your profile at any time.",
          "You can ask to access, correct or delete your data using the contact below.",
        ],
      },
      {
        heading: "7. Children",
        body: [
          "The service is not directed to children under 14, and we do not knowingly collect their data without guardian consent.",
        ],
      },
      {
        heading: "8. Contact",
        body: [`Privacy questions: ${CONTACT}`],
      },
    ],
  },
} as const;

export default function PrivacyPage() {
  const { lang } = useLang();
  const copy = content[lang];

  return (
    <>
      <Header />
      <main className="px-4 pb-[172px] pt-4">
        <h1 className="text-[20px] font-extrabold text-ink">{copy.title}</h1>
        <p className="mt-1 text-[11.5px] font-semibold text-ink-soft/70">SpotGuess · {copy.updated}</p>

        <div className="mt-3 space-y-3">
          {copy.sections.map((section) => (
            <section key={section.heading} className="rounded-2xl bg-white p-4 ring-1 ring-line/70">
              <h2 className="text-[13px] font-extrabold text-ink">{section.heading}</h2>
              <div className="mt-1.5 space-y-1.5">
                {section.body.map((line) => (
                  <p key={line} className="text-[12px] leading-relaxed text-ink-soft">
                    {line}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <SiteFooter />
      </main>
      <BottomDock withAd />
    </>
  );
}
