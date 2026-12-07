import { atom, useAtomValue } from 'jotai';

import { atomStore } from '@/utils/atomStore';

/**
 * 全局界面文字缩放。真相源在 core/config，这里只保存 design 层可直接消费的运行态投影。
 * 限幅防止意外调用把固定高度的导航与按钮撑到不可操作。
 */
const fontScaleAtom = atom(1);

function setFontScale(value: number): void {
    if (!Number.isFinite(value)) {
        return;
    }
    atomStore.set(fontScaleAtom, Math.min(1.25, Math.max(0.9, value)));
}

function useFontScale(): number {
    return useAtomValue(fontScaleAtom);
}

export { fontScaleAtom, setFontScale, useFontScale };
