import { Moldura } from "./moldura";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <Moldura>{children}</Moldura>;
}
