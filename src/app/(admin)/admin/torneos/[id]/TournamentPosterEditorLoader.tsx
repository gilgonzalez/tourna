"use client";

import dynamic from "next/dynamic";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const TournamentPosterEditor = dynamic(() => import("./TournamentPosterEditor"), {
  ssr: false,
  loading: () => null,
});

type TournamentPosterEditorLoaderProps = {
  title: string;
  description: string;
  loadingLabel: string;
  tournamentName: string;
  dateLabel: string;
  cityLabel: string | null;
  posterUrl: string | null;
};

export default function TournamentPosterEditorLoader(props: TournamentPosterEditorLoaderProps) {
  if (!props.tournamentName) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{props.loadingLabel}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-[var(--muted)]">{props.description}</CardContent>
      </Card>
    );
  }

  return <TournamentPosterEditor {...props} />;
}
