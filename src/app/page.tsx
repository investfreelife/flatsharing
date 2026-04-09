import Link from "next/link";
import { CalendarDays, FileText, MessageCircle, Home as HomeIcon, ArrowRight, CheckCircle2 } from "lucide-react";

const features = [
  {
    icon: CalendarDays,
    title: "Единый календарь",
    description:
      "Синхронизируйте занятость с Airbnb, Booking.com и Авито в режиме реального времени. Никаких двойных бронирований.",
  },
  {
    icon: FileText,
    title: "Автодоговор",
    description:
      "Договор аренды формируется автоматически по данным бронирования. Подписание онлайн за пару минут.",
  },
  {
    icon: MessageCircle,
    title: "Чат с гостями",
    description:
      "Единый мессенджер для общения с гостями из всех площадок. Шаблоны ответов и автоматические уведомления.",
  },
];

const perks = [
  "Бесплатно навсегда",
  "Без скрытых платежей",
  "Настройка за 5 минут",
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased">

      {/* ── Header ── */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
              <HomeIcon className="h-4 w-4 text-white" />
            </span>
            <span>
              flat<span className="text-[#2563EB]">sharing</span>
            </span>
          </a>
          <Link
            href="/login"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            Войти
          </Link>
        </div>
      </header>

      <main>

        {/* ── Hero ── */}
        <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 to-white py-24 sm:py-32">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(37,99,235,0.12),transparent)]" />
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
              Полностью бесплатно
            </span>
            <h1 className="mb-6 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-6xl">
              Управляйте арендой{" "}
              <span className="text-[#2563EB]">бесплатно</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-slate-500 sm:text-xl">
              Синхронизируйте календарь с Airbnb, Booking.com и Авито в один клик.
              Принимайте бронирования, формируйте договоры и общайтесь с гостями —
              всё в одном месте.
            </p>

            <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link
                href="/login"
                className="flex items-center gap-2 rounded-xl bg-[#2563EB] px-8 py-4 text-base font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:bg-blue-700 hover:shadow-blue-500/40 active:scale-[0.98]"
              >
                Добавить квартиру бесплатно
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button className="rounded-xl border border-slate-200 px-8 py-4 text-base font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50">
                Смотреть демо
              </button>
            </div>

            <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2">
              {perks.map((perk) => (
                <li key={perk} className="flex items-center gap-1.5 text-sm text-slate-500">
                  <CheckCircle2 className="h-4 w-4 text-[#2563EB]" />
                  {perk}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Platform logos ── */}
        <section className="border-y border-slate-100 py-10">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <p className="mb-6 text-xs font-semibold uppercase tracking-widest text-slate-400">
              Синхронизация с популярными площадками
            </p>
            <div className="flex flex-wrap items-center justify-center gap-8">
              {["Airbnb", "Booking.com", "Авито", "Циан", "Суточно.ру"].map((name) => (
                <span key={name} className="text-base font-semibold text-slate-300">
                  {name}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section className="py-24 sm:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-16 text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Всё необходимое для арендодателя
              </h2>
              <p className="mt-4 text-lg text-slate-500">
                Три ключевых инструмента, которые экономят ваше время каждый день
              </p>
            </div>

            <div className="grid gap-8 sm:grid-cols-3">
              {features.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="group rounded-2xl border border-slate-100 bg-white p-8 shadow-sm transition-all hover:border-blue-100 hover:shadow-md hover:shadow-blue-50"
                >
                  <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] transition-colors group-hover:bg-[#2563EB] group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-3 text-lg font-bold text-slate-900">{title}</h3>
                  <p className="text-sm leading-relaxed text-slate-500">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA banner ── */}
        <section className="py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-3xl bg-[#2563EB] px-8 py-16 text-center shadow-2xl shadow-blue-500/30">
              <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_120%,rgba(255,255,255,0.15),transparent)]" />
              <h2 className="mb-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Начните прямо сейчас — это бесплатно
              </h2>
              <p className="mb-8 text-blue-100">
                Подключите первую квартиру за 5 минут и избавьтесь от ручной работы
              </p>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-base font-semibold text-[#2563EB] shadow-lg transition-all hover:bg-blue-50 active:scale-[0.98]"
              >
                Добавить квартиру бесплатно
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-100 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-400 sm:flex-row sm:px-6">
          <span className="font-semibold text-slate-700">
            flat<span className="text-[#2563EB]">sharing</span>
          </span>
          <span>© {new Date().getFullYear()} Flatsharing. Все права защищены.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-600">Политика конфиденциальности</a>
            <a href="#" className="hover:text-slate-600">Поддержка</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
