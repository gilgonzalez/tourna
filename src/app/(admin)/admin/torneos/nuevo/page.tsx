import { getI18n } from "@/lib/i18n/server";
import CreateTournamentForm from "./CreateTournamentForm";

export default async function AdminNewTournamentPage() {
  const { locale, messages } = await getI18n();

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">{messages.adminTournamentNew.title}</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        {messages.adminTournamentNew.subtitle}
      </p>
      <CreateTournamentForm locale={locale} messages={messages} />
    </div>
  );
}
