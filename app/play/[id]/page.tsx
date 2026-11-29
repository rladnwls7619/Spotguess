import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import PlayClient from "@/components/PlayClient";

export default async function PlayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <>
      <Header back />
      <PlayClient id={id} />
      <BottomDock />
    </>
  );
}
