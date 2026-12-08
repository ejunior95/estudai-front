import type { Metadata } from "next";
import { QuizView } from "@/components/quiz/quiz-view";

export const metadata: Metadata = {
  title: "Simulado",
};

export default function SimuladoPage() {
  return <QuizView />;
}
