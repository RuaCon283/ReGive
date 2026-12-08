import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Brand() {
  return (
    <Link to="/" aria-label="ReGive — Tổng quan quản trị" className="inline-flex items-center gap-2.5 rounded-control">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
        <Heart size={20} aria-hidden="true" className="fill-white text-white" />
      </span>
      <span className="text-xl font-bold tracking-tight text-n-s900">Re<span className="text-primary">Give</span></span>
    </Link>
  );
}
