import Portfolio from "@/components/Portfolio";
export function generateStaticParams() {
  return ["experience", "projects", "pull-requests", "contact", "resume"].map(
    (route) => ({ route }),
  );
}
export const dynamicParams = false;
export async function generateMetadata({
  params,
}: {
  params: Promise<{ route: string }>;
}) {
  const { route } = await params;
  return route === "resume" ? { title: "Resume | Monish Mukhari" } : {};
}
export default async function Page({
  params,
}: {
  params: Promise<{ route: string }>;
}) {
  const { route } = await params;
  return <Portfolio route={route} />;
}
