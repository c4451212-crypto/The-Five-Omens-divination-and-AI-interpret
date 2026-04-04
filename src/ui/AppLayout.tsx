import { Link, NavLink, Outlet } from 'react-router-dom';

const navLinkClassName = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-md px-3 py-2 text-sm transition-colors',
    isActive ? 'bg-ink text-paper' : 'text-ink/80 hover:bg-ink/5 hover:text-ink'
  ].join(' ');

export function AppLayout() {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-ink/10 bg-paper/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="font-semibold tracking-wide">
            <span className="text-cinnabar">AI</span> 五兆排盘
          </Link>
          <nav className="flex items-center gap-2">
            <NavLink to="/" className={navLinkClassName} end>
              起卦
            </NavLink>
            <NavLink to="/history" className={navLinkClassName}>
              历史
            </NavLink>
            <NavLink to="/profile" className={navLinkClassName}>
              我的
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
      {import.meta.env.PROD ? (
        <footer className="border-t border-ink/5 py-2 text-center text-[10px] text-ink/35">
          构建 {__APP_BUILD__}
        </footer>
      ) : null}
    </div>
  );
}

