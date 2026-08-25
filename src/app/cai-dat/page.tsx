'use client';

import { Database, Download, Palette, PlayCircle, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button, Segmented, SettingRow, Swatch, Toggle } from '@/components/ui/Controls';
import { Modal } from '@/components/ui/Modal';
import { apiCacheSize, clearApiCache } from '@/lib/kkphim';
import { historyKey, useAuthStore } from '@/lib/store/auth';
import { useHistoryStore } from '@/lib/store/history';
import { ACCENT_PRESETS, useSettingsStore } from '@/lib/store/settings';
import { useSearchStore } from '@/lib/store/search';

const QUALITY_OPTIONS = [
  { label: 'Tự động', value: 'auto' as const },
  { label: '360p', value: 360 as const },
  { label: '480p', value: 480 as const },
  { label: '720p', value: 720 as const },
  { label: '1080p', value: 1080 as const },
];

const AUDIO_OPTIONS = [
  { label: 'Không ưu tiên', value: 'none' as const },
  { label: 'Phụ Đề (Vietsub)', value: 'sub' as const },
  { label: 'Thuyết Minh', value: 'dub' as const },
];

export default function SettingsPage() {
  const settings = useSettingsStore();
  const setSetting = useSettingsStore((s) => s.set);
  const reset = useSettingsStore((s) => s.reset);
  const currentUser = useAuthStore((s) => s.currentUser);
  const clearHistory = useHistoryStore((s) => s.clearAll);
  const clearSearch = useSearchStore((s) => s.clear);
  const [confirmClear, setConfirmClear] = useState<null | 'history' | 'search'>(null);
  const [cacheSize, setCacheSize] = useState<number | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const downloadData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: currentUser
        ? { name: currentUser.name, email: currentUser.email, bio: currentUser.bio, avatar: currentUser.avatar, createdAt: currentUser.createdAt }
        : null,
      settings: useSettingsStore.getState(),
      history: useHistoryStore.getState().byUser,
      favorites: useHistoryStore.getState().favorites,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `phim-phiec-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hKey = historyKey(currentUser);

  return (
    <div className="mx-auto max-w-3xl space-y-8 py-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">Cài đặt</h1>
        <p className="mt-1 text-sm text-slate-400">Tinh chỉnh trải nghiệm xem phim — mọi thay đổi lưu ngay lập tức trên thiết bị này.</p>
      </div>

      {/* Playback */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-white">
          <PlayCircle className="h-5 w-5" style={{ color: 'rgb(var(--accent-rgb))' }} /> Phát
        </h2>
        <SettingRow title="Tự động phát tập tiếp" description="Chuyển ngay sang tập kế tiếp khi hết tập hiện tại.">
          <Toggle checked={settings.autoplayNext} onChange={(v) => setSetting('autoplayNext', v)} label="Tự động phát tập tiếp" />
        </SettingRow>
        <SettingRow title="Chất lượng mặc định" description="Áp dụng khi stream có nhiều mức chất lượng.">
          <Segmented options={QUALITY_OPTIONS} value={settings.defaultQuality} onChange={(v) => setSetting('defaultQuality', v)} />
        </SettingRow>
        <SettingRow title="Âm thanh mặc định" description="Ưu tiên chọn nguồn Phụ Đề hoặc Thuyết Minh khi mở phim.">
          <Segmented options={AUDIO_OPTIONS} value={settings.audioPreference} onChange={(v) => setSetting('audioPreference', v)} />
        </SettingRow>
      </section>

      {/* Personalization */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-white">
          <Palette className="h-5 w-5" style={{ color: 'rgb(var(--accent-rgb))' }} /> Cá nhân hóa
        </h2>
        <SettingRow title="Màu nhấn" description="Thay đổi sắc màu kính của toàn bộ giao diện.">
          <div className="flex flex-wrap justify-end gap-2">
            {ACCENT_PRESETS.map((p) => (
              <Swatch
                key={p.rgb}
                hex={p.hex}
                active={settings.accentRgb === p.rgb}
                onClick={() => setSetting('accentRgb', p.rgb)}
              />
            ))}
          </div>
        </SettingRow>
        <SettingRow title="Giảm chuyển động" description="Tắt hiệu ứng động — phù hợp với người nhạy cảm chuyển động.">
          <Toggle checked={settings.reduceMotion} onChange={(v) => setSetting('reduceMotion', v)} label="Giảm chuyển động" />
        </SettingRow>
        <SettingRow title="Chế độ gọn" description="Thu nhỏ thẻ phim để thấy nhiều nội dung hơn trên màn hình.">
          <Toggle checked={settings.compact} onChange={(v) => setSetting('compact', v)} label="Chế độ gọn" />
        </SettingRow>
      </section>

      {/* Data */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-white">
          <Database className="h-5 w-5" style={{ color: 'rgb(var(--accent-rgb))' }} /> Dữ liệu
        </h2>
        <SettingRow
          title="Xóa lịch sử xem"
          description={currentUser ? `Xóa toàn bộ tiến độ xem của ${currentUser.name}.` : 'Xóa tiến độ xem của phiên khách trên thiết bị này.'}
        >
          <Button variant="glass" size="sm" onClick={() => setConfirmClear('history')}>
            <Trash2 className="h-3.5 w-3.5" /> Xóa
          </Button>
        </SettingRow>
        <SettingRow title="Xóa lịch sử tìm kiếm" description="Gỡ toàn bộ từ khóa đã tìm trên thiết bị này.">
          <Button variant="glass" size="sm" onClick={() => setConfirmClear('search')}>
            <Trash2 className="h-3.5 w-3.5" /> Xóa
          </Button>
        </SettingRow>
        <SettingRow
          title="Bộ đệm API (cache)"
          description={cacheSize != null ? `Đang lưu ${cacheSize} phản hồi từ KKPhim.` : 'Nhấn kiểm tra để xem số phản hồi đang được đệm.'}
        >
          <div className="flex gap-2">
            <Button variant="glass" size="sm" onClick={() => setCacheSize(apiCacheSize())}>Kiểm tra</Button>
            <Button
              variant="glass"
              size="sm"
              onClick={() => {
                clearApiCache();
                setCacheSize(0);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Dọn bộ đệm
            </Button>
          </div>
        </SettingRow>
        <SettingRow title="Tải dữ liệu tài khoản" description="Xuất hồ sơ, cài đặt, lịch sử và yêu thích ra file JSON.">
          <Button variant="glass" size="sm" onClick={downloadData}>
            <Download className="h-3.5 w-3.5" /> Tải xuống
          </Button>
        </SettingRow>
      </section>

      <div className="flex justify-end pt-2">
        <Button variant="glass" onClick={() => setResetOpen(true)}>
          <RotateCcw className="h-4 w-4" /> Đặt lại mọi cài đặt
        </Button>
      </div>

      {/* Confirm modals */}
      <Modal open={confirmClear === 'history'} onClose={() => setConfirmClear(null)} title="Xóa toàn bộ lịch sử xem?">
        <p className="text-sm leading-relaxed text-slate-300">
          Hành động này không thể hoàn tác — mọi mốc thời gian xem dở của từng tập sẽ bị xóa vĩnh viễn.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="glass" onClick={() => setConfirmClear(null)}>Hủy</Button>
          <Button
            className="!bg-gradient-to-br !from-red-500 !to-red-700"
            onClick={() => {
              clearHistory(hKey);
              setConfirmClear(null);
            }}
          >
            <Trash2 className="h-4 w-4" /> Xóa vĩnh viễn
          </Button>
        </div>
      </Modal>

      <Modal open={confirmClear === 'search'} onClose={() => setConfirmClear(null)} title="Xóa lịch sử tìm kiếm?">
        <p className="text-sm leading-relaxed text-slate-300">Toàn bộ từ khóa tìm kiếm gần đây sẽ bị gỡ bỏ.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="glass" onClick={() => setConfirmClear(null)}>Hủy</Button>
          <Button
            className="!bg-gradient-to-br !from-red-500 !to-red-700"
            onClick={() => {
              clearSearch();
              setConfirmClear(null);
            }}
          >
            <Trash2 className="h-4 w-4" /> Xóa
          </Button>
        </div>
      </Modal>

      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="Đặt lại cài đặt?">
        <p className="text-sm leading-relaxed text-slate-300">Mọi cài đặt sẽ trở về giá trị mặc định (màu Sky Blue, đầy đủ hiệu ứng).</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="glass" onClick={() => setResetOpen(false)}>Hủy</Button>
          <Button
            onClick={() => {
              reset();
              setResetOpen(false);
            }}
          >
            <RotateCcw className="h-4 w-4" /> Đặt lại
          </Button>
        </div>
      </Modal>
    </div>
  );
}
