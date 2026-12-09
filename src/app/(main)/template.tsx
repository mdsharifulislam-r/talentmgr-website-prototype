/**
 * Templates remount on every navigation (layouts don't), so this fades each
 * page in as you move around the site. Opacity only: a transform here would
 * become the containing block for every position:fixed modal on the page.
 */
export default function MainTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
