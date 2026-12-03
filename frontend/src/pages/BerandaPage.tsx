import Link from '../components/Link';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/authContext';
import { menuFor } from '../lib/menu';
import { accessSummary, roleLabels } from '../lib/permissions';
import { cardBase, noteBox } from '../lib/styles';

/** SCR-02 Beranda: kartu pintasan sesuai hak akses (FSD-2.2). */
export default function BerandaPage() {
  const { user } = useAuth();
  if (!user) return null;
  const shortcuts = menuFor(user).filter((item) => item.to !== '/beranda');

  return (
    <>
      <div className="mb-8 flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <PageHeader title="Beranda" subtitle="Pilih menu yang ingin Anda buka" />
        <div className={`${cardBase} min-w-[16rem] px-6 py-4 xl:w-[30rem]`}>
          <p className="text-lg font-bold text-text">{user.nama_lengkap}</p>
          <p className="mt-1 text-sm text-text-muted">{roleLabels[user.peran]}</p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {shortcuts.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`${cardBase} group flex min-h-[11rem] flex-col justify-between px-6 py-6 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-dialog focus-visible:outline-2 focus-visible:outline-primary`}
          >
            <h2 className="text-lg font-bold leading-snug text-text">{item.label}</h2>
            <div>
              <p className="text-text-muted">{item.description}</p>
              <p className="mt-2 text-sm font-bold text-primary group-hover:underline">Buka halaman ›</p>
            </div>
          </Link>
        ))}
      </div>

      <p className={`${noteBox} mt-8 px-5 py-4`}>
        {accessSummary(user.peran)}
      </p>
    </>
  );
}
