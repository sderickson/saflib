import type { FileSpecialty } from "@saflib/imports";

/** One export of a package, as the analyzer saw it at a commit. */
export interface AnalyzedExport {
  package_name: string;
  file_path: string;
  name: string;
  kind: FileSpecialty["exports"][number]["kind"];
  signature: string | null;
  docstring: string | null;
}

/** One test case, and the symbol it was linked to (when one could be). */
export interface AnalyzedTestCase {
  package_name: string;
  file_path: string;
  full_name: string;
  subject_name: string | null;
  subject_signature: string | null;
  subject_docstring: string | null;
  subject_file_path: string | null;
  subject_confidence: "adjacent" | "package" | null;
}
