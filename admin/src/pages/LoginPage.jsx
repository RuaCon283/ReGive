import { ArrowRight, Eye, EyeOff, HeartHandshake, Package, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Brand from '../components/Brand';
import { Button, ErrorBox, Field, Input } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { DEMO_ACCOUNTS, LABELS } from '../lib/constants';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => { document.title = 'Đăng nhập · ReGive Admin'; }, []);

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) { setError(err); }
    finally { setLoading(false); }
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <section aria-label="ReGive quản trị" className="hidden flex-col justify-between bg-primary p-10 text-white lg:flex xl:p-14">
        <div className="flex items-center gap-3">
          <HeartHandshake size={30} aria-hidden="true" className="text-sec-s300" />
          <span className="text-2xl font-semibold tracking-tight">ReGive</span>
          <span className="ml-2 rounded-md border border-white/30 px-2 py-1 text-xs">Quản trị</span>
        </div>
        <div className="my-16 max-w-lg">
          <span className="mb-6 block h-1 w-12 rounded-full bg-accent" aria-hidden="true" />
          <h2 className="text-3xl font-semibold leading-snug xl:text-4xl">Cùng vận hành<br />những điều tốt đẹp.</h2>
          <p className="mt-5 max-w-md text-base leading-7 text-white/85">Kết nối nguồn lực, đồng hành cùng cộng đồng và trao thêm giá trị cho những món đồ đã qua sử dụng.</p>
          <div className="mt-10 space-y-5 border-t border-white/25 pt-8">
            <div className="flex items-start gap-3"><HeartHandshake size={20} aria-hidden="true" className="mt-1 shrink-0 text-sec-s300" /><div><p className="text-sm font-semibold">Đồng hành cùng cộng đồng</p><p className="mt-1 text-sm text-white/85">Quản lý chiến dịch, quyên góp và tình nguyện viên.</p></div></div>
            <div className="flex items-start gap-3"><Package size={20} aria-hidden="true" className="mt-1 shrink-0 text-sec-s300" /><div><p className="text-sm font-semibold">Tiếp nối vòng đời sản phẩm</p><p className="mt-1 text-sm text-white/85">Tiếp nhận, đánh giá và quản lý cửa hàng gây quỹ.</p></div></div>
          </div>
        </div>
        <p className="text-sm text-white/85">ReGive · Trao đi giá trị, nhận lại yêu thương.</p>
      </section>
      <main className="flex flex-col items-center justify-center bg-bg-main px-4 py-10 sm:px-8">
        <div className="mb-8 lg:hidden"><Brand /></div>
        <div className="w-full max-w-md rounded-card border border-border-subtle bg-surface p-6 sm:p-8">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-p-s200 bg-primary-soft px-3 py-1 text-xs font-medium text-primary"><ShieldCheck size={15} aria-hidden="true" /> Không gian quản trị</span>
          <h1 className="text-2xl font-semibold tracking-tight text-n-s900">Chào mừng trở lại</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Đăng nhập bằng tài khoản quản trị hoặc nhân viên để tiếp tục.</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-5">
            <ErrorBox error={error} />
            <Field label="Email" required>
              <Input type="email" value={email} disabled={loading} onChange={(event) => setEmail(event.target.value)} required autoComplete="username" placeholder="Nhập email của bạn" />
            </Field>
            <Field label="Mật khẩu" required>
              <div className="relative">
                <Input type={showPassword ? 'text' : 'password'} className="pr-12" value={password} disabled={loading} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" placeholder="Nhập mật khẩu" />
                <button type="button" disabled={loading} className="icon-button absolute right-0.5 top-0.5" aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} aria-pressed={showPassword} onClick={() => setShowPassword((value) => !value)}>
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </Field>
            <Button type="submit" className="w-full" loading={loading}>{loading ? 'Đang đăng nhập…' : 'Đăng nhập'}{!loading ? <ArrowRight size={17} aria-hidden="true" /> : null}</Button>
          </form>
          <div className="mt-6 border-t border-border-subtle pt-5">
            <p className="text-xs text-muted-foreground">Điền email tài khoản demo</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <Button key={account.email} variant="outline" disabled={loading} aria-label={'Dùng tài khoản demo ' + LABELS.role[account.role]} onClick={() => { setEmail(account.email); setPassword(''); setError(null); }}>{LABELS.role[account.role]}</Button>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-6 max-w-md text-center text-xs leading-5 text-muted-foreground">Dành cho đội ngũ vận hành ReGive.</p>
      </main>
    </div>
  );
}
