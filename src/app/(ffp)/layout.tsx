import { FfpShell } from "@/components/site/shells";

export default function FfpLayout({ children }: { children: React.ReactNode }) {
  return <FfpShell>{children}</FfpShell>;
}
