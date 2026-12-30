export function NotFound({ onHome }: { onHome: () => void }) {
  return (
    <main id="main" tabIndex={-1} className="layout-root not-found">
      <p className="nf-kicker">Filch has found you out</p>
      <h1>This page is not on the map</h1>
      <p>Whatever you were looking for is not here, or never was. I solemnly swear it was not me.</p>
      <a className="nf-home" href="/" onClick={e => { e.preventDefault(); onHome(); }}>Mischief managed. Take me home</a>
    </main>
  );
}
