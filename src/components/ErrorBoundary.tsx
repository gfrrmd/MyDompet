import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  /** Ganti nilainya (misalnya path halaman) untuk mereset error saat pindah halaman. */
  resetKey?: string;
}

/** Mencegah layar blank total: jika ada error, tampilkan pesannya agar bisa dilaporkan. */
export default class ErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidUpdate(prev: Props) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className="px-6 py-16 text-center">
        <p className="text-base font-bold">Halaman gagal dimuat</p>
        <p className="mt-1 text-sm text-muted">Terjadi kesalahan di aplikasi. Muat ulang, atau kirim pesan di bawah ke pengembang.</p>
        <p className="mt-4 break-words rounded-xl2 bg-card2 p-3 text-left font-mono text-[11px] text-muted">{String(error.message || error)}</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl2 bg-primary px-5 py-3 text-sm font-bold text-onprimary">
          Muat ulang
        </button>
      </div>
    );
  }
}
