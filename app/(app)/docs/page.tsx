import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { ConfirmButton } from "@/components/confirm-button";
import { RelativeTime } from "@/components/relative-time";
import { ReportTypeGuide } from "@/components/report-type-guide";
import { requireUser } from "@/lib/auth";
import { listDocuments, listProjects } from "@/lib/documents";
import { deleteDocument } from "../actions";

export const metadata: Metadata = { title: "Documents · Reportly" };

function param(value: string | string[] | undefined) {
  return typeof value === "string" ? value.trim() : "";
}

export default async function DocsPage({ searchParams }: PageProps<"/docs">) {
  const user = await requireUser();
  const sp = await searchParams;
  const q = param(sp.q);
  const project = param(sp.project);

  const [documents, projects] = await Promise.all([
    listDocuments(user.id, { q: q || undefined, project: project || undefined }),
    listProjects(user.id),
  ]);

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-4xl sm:text-[2.75rem]">Documents</h1>
        <a href="#report-types" className="text-sm text-calm">
          Report types
        </a>
      </div>

      {projects.length === 0 ? (
        <p className="mt-6 text-dim">
          No documents yet. Create a <Link href="/tokens">token</Link> and point your agent at the Reportly skill.
        </p>
      ) : (
        <>
          <Form action="/docs" className="mt-7 flex flex-wrap gap-2">
            <input
              className="field sm:flex-1"
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search title or project"
              aria-label="Search"
            />
            <select className="field flex-1 sm:w-52 sm:flex-none" name="project" defaultValue={project} aria-label="Project">
              <option value="">All projects</option>
              {projects.map((p) => (
                <option key={p.project} value={p.project}>
                  {p.project}
                </option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary min-h-10 px-5">
              Search
            </button>
          </Form>

          {documents.length === 0 ? (
            <p className="mt-6 text-dim">No documents match.</p>
          ) : (
            <ul className="mt-7 divide-y divide-line">
              {documents.map((doc) => (
                <li key={doc.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-5">
                  <div className="min-w-0 flex-[1_1_15rem]">
                    <a
                      href={`/d/${doc.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[1.32rem] leading-tight font-semibold tracking-tight no-underline hover:text-calm sm:text-2xl"
                    >
                      {doc.title}
                    </a>
                    <div className="mt-2 flex flex-wrap items-baseline gap-x-2 text-sm text-dim">
                      <span className="capitalize text-read">{doc.type}</span>
                      <span>·</span>
                      {doc.project}
                      <span>·</span>
                      <RelativeTime ms={doc.updatedAt} />
                      <span className="font-mono text-xs text-faint">v{doc.version}</span>
                      <span className={doc.status === "live" ? "text-calm" : "text-faint"}>
                        {doc.status === "live" ? "Writing" : "Done"}
                      </span>
                    </div>
                  </div>
                  <ConfirmButton action={deleteDocument} id={doc.id} label="Delete" confirmLabel="Yes, delete" />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <ReportTypeGuide />
    </>
  );
}
