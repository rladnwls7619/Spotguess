import { notFound } from "next/navigation";
import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import PlayClient from "@/components/PlayClient";
import { sampleSpots, getSpot } from "@/lib/spots";

export function generateStaticParams() {
  return sampleSpots.map((spot) => ({ id: spot.id }));
}

export default async function PlayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const spot = getSpot(id);
  if (!spot) notFound();

  const nextIndex = (sampleSpots.findIndex((s) => s.id === spot.id) + 1) % sampleSpots.length;
  const nextId = sampleSpots[nextIndex].id;

  return (
    <>
      <Header back />
      <PlayClient spot={spot} nextId={nextId} />
      <BottomDock />
    </>
  );
}
