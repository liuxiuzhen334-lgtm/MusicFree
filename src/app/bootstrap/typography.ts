import { config } from '@/core/config';
import { setFontScale } from '@/design';

import type { ConfigSchema } from '@/core/config';

type AppFontSize = ConfigSchema['app.fontSize'];

const FONT_SCALE_BY_SIZE: Readonly<Record<AppFontSize, number>> = {
    small: 0.9,
    standard: 1,
    large: 1.15,
    xlarge: 1.25,
};

/** 首屏前恢复全局字号，并在设置变化时即时同步到 design。 */
function activateTypography(): void {
    const sync = () => {
        const size = config.get('app.fontSize') ?? 'standard';
        setFontScale(FONT_SCALE_BY_SIZE[size]);
    };
    sync();
    // 与 App 同寿命；配置切换需要即时反映到当前所有文字。
    config.subscribe(['app.fontSize'], sync);
}

export { activateTypography, FONT_SCALE_BY_SIZE };
