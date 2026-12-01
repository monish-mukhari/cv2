import { notFound } from "next/navigation";
import Portfolio from "@/components/Portfolio";
import { projects } from "@/lib/projects";
export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  return project
    ? {
        title: `${project.name} | Monish Mukhari`,
        description: project.description,
      }
    : {};
}
export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  return <Portfolio route="project" project={project} />;
}
