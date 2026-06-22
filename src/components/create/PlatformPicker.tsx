'use client';

import { PLATFORM_LABELS, type PlatformId } from '@/types';
import { usePipelineStore } from '@/lib/store/pipeline';
import { cn } from '@/lib/utils';

const PLATFORM_ICONS: Record<PlatformId, string> = {
  xiaohongshu: '📕',
  douyin: '🎵',
  wechat: '💬',
  weibo: '🔥',
  zhihu: '💡',
  twitter: '🐦',
};

export function PlatformPicker() {
  const platform = usePipelineStore((s) => s.platform);
  const setPlatform = usePipelineStore((s) => s.setPlatform);
  const status = usePipelineStore((s) => s.status);

  const disabled = status === 'running';

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {(Object.entries(PLATFORM_LABELS) as [PlatformId, string][]).map(
        ([id, label]) => (
          <button
            key={id}
            onClick={() => setPlatform(id)}
            disabled={disabled}
            className={cn(
              'flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all',
              'hover:bg-muted/50 disabled:pointer-events-none disabled:opacity-50',
              platform === id
                ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary/20'
                : 'border-border text-muted-foreground'
            )}
          >
            <span className="text-base">{PLATFORM_ICONS[id]}</span>
            {label}
          </button>
        )
      )}
    </div>
  );
}
