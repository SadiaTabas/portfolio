"use client";

import dynamic from "next/dynamic";

const IntroJourney = dynamic(() => import("@/components/sections/IntroJourney"), {
  ssr: false,
});

export default function IntroJourneyLoader() {
  return <IntroJourney />;
}
