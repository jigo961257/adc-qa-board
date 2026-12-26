import { SurveyForm, type SurveyInitial } from "@/components/SurveyForm";
import { getDeviceId } from "@/lib/device";
import { getMySurvey } from "@/lib/queries";

/** Async server component: loads this device's earlier answers so the form can be pre-filled. */
export async function SurveyPanel() {
  const mine = await getMySurvey(await getDeviceId());

  const initial: SurveyInitial = {
    exists: mine !== null,
    role: mine?.role ?? "",
    organisation: mine?.organisation ?? "",
    work: mine?.work ?? "",
    name: mine?.name ?? "",
    email: mine?.email ?? "",
    emailOptIn: mine?.emailOptIn ?? false,
    tools: mine?.tools ?? [],
  };

  return <SurveyForm initial={initial} />;
}
