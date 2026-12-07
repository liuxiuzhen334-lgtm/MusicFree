/**
 * 倍速选择器：底部 action sheet 列出倍率档，勾选当前档，点选即写 player
 * 供正在播放页封面工具行与单曲「更多」面板复用（避免各自内联重复）
 */
import { showToast } from '@/components/overlay';
import { player } from '@/core/player';
import { t } from '@/i18n';
import { showActionSheetPanel } from '@/widgets/overlays/ActionSheetPanel';
import { showTextPromptPanel } from '@/widgets/overlays/TextPromptPanel';

import type { ActionSheetItem } from '@/widgets/overlays/ActionSheetPanel';

/** 可选倍率档 */
const RATE_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;
export const MIN_PLAYBACK_RATE = 0.25;
export const MAX_PLAYBACK_RATE = 4;

/** 倍率数字 → 展示（整数省略小数：1→1、1.25→1.25、1.5→1.5） */
function formatRate(rate: number): string {
    return rate.toFixed(2).replace(/0$/, '');
}

/** 倍率 → 带 × 的标签（如 1.5×），供工具按钮 / 列表行展示当前值 */
export function formatPlaybackRate(rate: number): string {
    return `${formatRate(rate)}×`;
}

/** 打开倍速选择器；current 用于勾选当前档 */
export function showPlaybackRatePicker(current: number): void {
    const items: ActionSheetItem[] = RATE_OPTIONS.map(option => ({
        label: `${formatRate(option)}×`,
        selected: option === current,
        onPress: () => {
            player.setPlaybackRate(option).catch(() => {});
        },
    }));
    items.push({
        label: t('playbackRatePicker.custom'),
        selected: !RATE_OPTIONS.some(option => option === current),
        separatorBefore: true,
        onPress: () => {
            showCustomPlaybackRate(current).catch(() => undefined);
        },
    });
    showActionSheetPanel({ title: t('media.playbackRate'), items });
}

async function showCustomPlaybackRate(current: number): Promise<void> {
    const rate = await showTextPromptPanel<number>({
        title: t('playbackRatePicker.customTitle'),
        message: t('playbackRatePicker.customMessage', {
            min: MIN_PLAYBACK_RATE,
            max: MAX_PLAYBACK_RATE,
        }),
        placeholder: t('playbackRatePicker.customPlaceholder'),
        inputMode: 'decimal',
        defaultValue: formatRate(current),
        selectTextOnFocus: true,
        onSubmit: async value => {
            const parsed = Number(value.trim());
            if (
                !Number.isFinite(parsed) ||
                parsed < MIN_PLAYBACK_RATE ||
                parsed > MAX_PLAYBACK_RATE
            ) {
                showToast(
                    t('playbackRatePicker.customInvalid', {
                        min: MIN_PLAYBACK_RATE,
                        max: MAX_PLAYBACK_RATE,
                    }),
                    { type: 'error' },
                );
                return { ok: false };
            }
            return { ok: true, result: Math.round(parsed * 100) / 100 };
        },
    });
    if (rate !== undefined) {
        await player.setPlaybackRate(rate).catch(() => undefined);
    }
}
