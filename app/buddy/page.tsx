import type { Metadata } from "next";
import Buddy from "./Buddy";

export const metadata: Metadata = {
  title: "IU3 Buddy",
  description: "Помощник первокурсника ИУ-3. Задай вопрос, проверь ближайшую пару и пройди первые шаги.",
};

export default function BuddyPage() {
  return <Buddy />;
}
