import {
  Bell,
  ChevronRight,
  HandHelping,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessagesSquare,
  Package,
  Shield,
  ShoppingBag,
  Sparkles,
  Users,
  Wallet,
  Warehouse,
  X,
} from 'lucide-react';

import { useEffect, useRef, useState } from 'react';
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
} from 'react-router-dom';

import { notificationApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LABELS } from '../lib/constants';
import { classNames } from '../lib/format';
import Brand from './Brand';
import Dialog from './Dialog';

const NAV_GROUPS = [
  {
    label: 'Hoạt động cộng đồng',
    items: [
      {
        to: '/',
        icon: LayoutDashboard,
        label: 'Tổng quan',
        end: true,
      },
      {
        to: '/campaigns',
        icon: Megaphone,
        label: 'Chiến dịch',
      },
      {
        to: '/donations',
        icon: HeartHandshake,
        label: 'Quyên góp',
      },
      {
        to: '/volunteers',
        icon: Users,
        label: 'Tình nguyện viên',
      },
      {
        to: '/community',
        icon: MessagesSquare,
        label: 'Cộng đồng',
        adminOnly: true,
      },
      {
        to: '/support',
        icon: HandHelping,
        label: 'Yêu cầu hỗ trợ',
      },
    ],
  },
  {
    label: 'Cửa hàng gây quỹ',
    items: [
      {
        to: '/products',
        icon: Package,
        label: 'Sản phẩm',
      },
      {
        to: '/inventory',
        icon: Warehouse,
        label: 'Kho & tồn',
      },
      {
        to: '/orders',
        icon: ShoppingBag,
        label: 'Đơn hàng',
      },
      {
        to: '/payments',
        icon: Wallet,
        label: 'Thanh toán',
      },
      {
        to: '/ai',
        icon: Sparkles,
        label: 'AI đánh giá',
      },
    ],
  },
  {
    label: 'Quản lý',
    items: [
      {
        to: '/users',
        icon: Shield,
        label: 'Người dùng',
        adminOnly: true,
      },
      {
        to: '/notifications',
        icon: Bell,
        label: 'Thông báo',
      },
    ],
  },
];

function Sidebar({
  user,
  isAdmin,
  unread,
  logout,
  onNavigate,
  mobile = false,
}) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-20 shrink-0 items-center justify-between border-b border-border-subtle px-5">
        <Brand />

        {mobile ? (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Đóng menu"
            className="icon-button"
          >
            <X size={20} aria-hidden="true" />
          </button>
        ) : (
          <span className="rounded-md bg-primary-soft px-2 py-1 text-xs font-medium text-primary">
            Quản trị
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav
        aria-label="Điều hướng chính"
        className="flex-1 space-y-5 overflow-y-auto px-3 py-5"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-xs font-semibold text-muted-foreground">
              {group.label}
            </p>

            <div className="space-y-1">
              {group.items
                .filter(
                  (item) => !item.adminOnly || isAdmin
                )
                .map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      classNames(
                        'flex min-h-11 items-center gap-3 rounded-control border px-3 py-2 text-sm transition-colors',
                        isActive
                          ? 'border-p-s200 bg-p-s100 font-semibold text-p-s700'
                          : 'border-transparent text-muted-foreground hover:bg-primary-soft hover:text-primary'
                      )
                    }
                  >
                    <item.icon
                      size={18}
                      aria-hidden="true"
                    />

                    <span className="flex-1">
                      {item.label}
                    </span>

                    {item.to === '/notifications' &&
                    unread > 0 ? (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-white">
                        {unread}
                        <span className="sr-only">
                          {' '}
                          thông báo chưa đọc
                        </span>
                      </span>
                    ) : null}
                  </NavLink>
                ))}
            </div>
          </div>
        ))}
      </nav>

      {/* User Profile */}
      <div className="shrink-0 border-t border-border-subtle p-3">
        <Link
          to="/profile"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-control p-2 transition-colors hover:bg-primary-soft"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white"
          >
            {user?.fullName?.charAt(0).toUpperCase() ||
              'R'}
          </span>

          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">
              {user?.fullName}
            </span>

            <span className="block text-xs text-muted-foreground">
              {LABELS.role[user?.role] || user?.role}
            </span>
          </span>

          <ChevronRight
            size={16}
            aria-hidden="true"
            className="text-muted-foreground"
          />
        </Link>

        <button
          type="button"
          onClick={logout}
          className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-border-subtle bg-n-s50 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted"
        >
          <LogOut size={16} aria-hidden="true" />
          Đăng xuất
        </button>
      </div>
    </div>
  );
}

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const { pathname } = useLocation();

  const mainRef = useRef(null);
  const previousPath = useRef(pathname);

  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  const current = NAV_GROUPS
    .flatMap((group) => group.items)
    .find((item) =>
      item.end
        ? pathname === item.to
        : pathname === item.to ||
          pathname.startsWith(item.to + '/')
    );

  const pageTitle =
    pathname === '/profile'
      ? 'Hồ sơ'
      : current?.label || 'Quản trị';

  const isDetail = Boolean(
    current && pathname !== current.to
  );

  // Load unread notifications
  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await notificationApi.list({
          unread: 'true',
        });

        if (active) {
          setUnread(
            res.data.notifications?.length || 0
          );
        }
      } catch {
        if (active) {
          setUnread(0);
        }
      }
    }

    load();

    const timer = setInterval(load, 30000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [pathname]);

  // Update page title and focus
  useEffect(() => {
    document.title = pageTitle + ' · ReGive Admin';

    if (previousPath.current !== pathname) {
      mainRef.current?.focus({
        preventScroll: true,
      });

      window.scrollTo({
        top: 0,
        behavior: 'instant',
      });

      previousPath.current = pathname;
    }
  }, [pathname, pageTitle]);

  // Close mobile sidebar on desktop
  useEffect(() => {
    const desktop = window.matchMedia(
      '(min-width: 1024px)'
    );

    function closeOnDesktop(event) {
      if (event.matches) {
        setOpen(false);
      }
    }

    desktop.addEventListener(
      'change',
      closeOnDesktop
    );

    return () =>
      desktop.removeEventListener(
        'change',
        closeOnDesktop
      );
  }, []);

  const sidebarProps = {
    user,
    isAdmin,
    unread,
    logout,
    onNavigate: () => setOpen(false),
  };

  return (
    <div className="min-h-dvh bg-bg-main">
      <a href="#main-content" className="skip-link">
        Bỏ qua điều hướng, tới nội dung chính
      </a>

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border-subtle bg-surface lg:block">
        <Sidebar {...sidebarProps} />
      </aside>

      {/* Mobile Sidebar */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        className="sidebar-dialog"
        id="mobile-navigation"
        aria-label="Menu điều hướng"
      >
        <Sidebar {...sidebarProps} mobile />
      </Dialog>

      {/* Main Layout */}
      <div className="min-w-0 lg:pl-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-3 border-b border-border-subtle bg-surface px-4 sm:px-6 lg:px-8">

          {/* Breadcrumb */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="icon-button lg:hidden"
              aria-label="Mở menu điều hướng"
              aria-expanded={open}
              aria-controls="mobile-navigation"
            >
              <Menu size={20} aria-hidden="true" />
            </button>

            <nav
              aria-label="Đường dẫn"
              className="flex min-w-0 items-center gap-2 text-sm"
            >
              <Link
                to="/"
                className="hidden rounded text-muted-foreground hover:text-primary sm:inline"
              >
                Quản trị
              </Link>

              <ChevronRight
                size={14}
                aria-hidden="true"
                className="hidden shrink-0 text-placeholder sm:block"
              />

              {isDetail ? (
                <Link
                  to={current.to}
                  className="truncate rounded text-muted-foreground hover:text-primary"
                >
                  {pageTitle}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className="truncate font-medium"
                >
                  {pageTitle}
                </span>
              )}

              {isDetail ? (
                <>
                  <ChevronRight
                    size={14}
                    aria-hidden="true"
                    className="shrink-0 text-placeholder"
                  />

                  <span
                    aria-current="page"
                    className="truncate font-medium"
                  >
                    {pathname.endsWith('/new')
                      ? 'Tạo mới'
                      : 'Chi tiết'}
                  </span>
                </>
              ) : null}
            </nav>
          </div>

          {/* Header Actions */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <Link
              to="/notifications"
              aria-label={
                unread
                  ? 'Thông báo: ' +
                    unread +
                    ' chưa đọc'
                  : 'Thông báo'
              }
              className="icon-button relative border border-border-subtle"
            >
              <Bell size={19} aria-hidden="true" />

              {unread > 0 ? (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 min-w-5 rounded-full bg-primary px-1 text-center text-xs font-semibold leading-5 text-white"
                >
                  {unread > 99 ? '99+' : unread}
                </span>
              ) : null}
            </Link>

            <span
              aria-hidden="true"
              className="h-8 w-px bg-border-subtle"
            />

            <Link
              to="/profile"
              aria-label="Xem hồ sơ của bạn"
              className="flex items-center gap-2.5 rounded-control"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-p-s200 bg-primary-soft text-sm font-semibold text-primary"
              >
                {user?.fullName
                  ?.charAt(0)
                  .toUpperCase() || 'R'}
              </span>

              <span className="hidden sm:block">
                <span className="block max-w-40 truncate text-sm font-semibold">
                  {user?.fullName}
                </span>

                <span className="block text-xs text-muted-foreground">
                  {LABELS.role[user?.role] ||
                    user?.role}
                </span>
              </span>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          className="mx-auto min-w-0 max-w-[1600px] p-4 outline-none sm:p-6 lg:p-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}