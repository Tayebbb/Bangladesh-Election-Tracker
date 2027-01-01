export default function UnofficialNotice() {
  return (
    <div
      role="status"
      className="border-b border-amber-300 bg-amber-50 px-4 py-3 text-amber-950 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-50"
    >
      <p className="mx-auto max-w-7xl text-center text-sm font-medium leading-relaxed">
        Unofficial volunteer-built tracker, January 2027. This site is not affiliated with the
        Bangladesh Election Commission. Results were entered manually and may contain errors.
        Check official sources.
      </p>
    </div>
  );
}
