import { useSyncExternalStore } from 'react';

import { Section } from '@/components/ui/Section';
import {
    BUILTIN_DARK_PACK_ID,
    BUILTIN_LIGHT_PACK_ID,
    BUILTIN_THEME_PACKS,
    theme,
} from '@/core/theme';
import { useT } from '@/i18n';

import { ChoiceRow, ControlledChoiceRow, SwitchRow } from './SettingRows';

import type { ThemePreferences } from '@/core/theme';

type DisplayMode = 'system' | 'light' | 'dark';

function subscribeTheme(onChange: () => void): () => void {
    return theme.subscribe(onChange);
}

function getThemeSnapshot(): ThemePreferences {
    return theme.getPreferences();
}

function modeOf(preferences: ThemePreferences): DisplayMode {
    const { selection } = preferences;
    if (selection.kind === 'system') {
        return 'system';
    }
    const pack = [...BUILTIN_THEME_PACKS, ...preferences.packs].find(
        item => item.id === selection.packId,
    );
    return pack?.scheme === 'dark' ? 'dark' : 'light';
}

/** 界面分区：正在播放页的呈现偏好 */
export function InterfaceSection() {
    const t = useT();
    const themePreferences = useSyncExternalStore(
        subscribeTheme,
        getThemeSnapshot,
    );
    const displayMode = modeOf(themePreferences);

    const changeDisplayMode = (next: DisplayMode) => {
        if (next === 'light') {
            theme.selectPack(BUILTIN_LIGHT_PACK_ID);
            return;
        }
        if (next === 'dark') {
            theme.selectPack(BUILTIN_DARK_PACK_ID);
            return;
        }
        const selection = themePreferences.selection;
        if (selection.kind === 'fixed') {
            const pack = [
                ...BUILTIN_THEME_PACKS,
                ...themePreferences.packs,
            ].find(item => item.id === selection.packId);
            // 自定义固定主题仍留在与其明暗属性相符的系统槽位，不删除用户主题。
            theme.selectSystemPacks(
                pack?.scheme === 'dark'
                    ? BUILTIN_LIGHT_PACK_ID
                    : selection.packId,
                pack?.scheme === 'dark'
                    ? selection.packId
                    : BUILTIN_DARK_PACK_ID,
            );
            return;
        }
        theme.selectSystemPacks(selection.dayPackId, selection.nightPackId);
    };

    return (
        <Section title={t('settings.interface.section')}>
            <ChoiceRow
                configKey="app.fontSize"
                label={t('settings.interface.fontSize')}
                options={[
                    {
                        value: 'small',
                        label: t('settings.interface.fontSizeOption.small'),
                    },
                    {
                        value: 'standard',
                        label: t('settings.interface.fontSizeOption.standard'),
                    },
                    {
                        value: 'large',
                        label: t('settings.interface.fontSizeOption.large'),
                    },
                    {
                        value: 'xlarge',
                        label: t('settings.interface.fontSizeOption.xlarge'),
                    },
                ]}
            />
            <ControlledChoiceRow
                label={t('settings.interface.displayMode')}
                options={[
                    {
                        value: 'system',
                        label: t('settings.interface.displayModeOption.system'),
                    },
                    {
                        value: 'light',
                        label: t('settings.interface.displayModeOption.light'),
                    },
                    {
                        value: 'dark',
                        label: t('settings.interface.displayModeOption.dark'),
                    },
                ]}
                value={displayMode}
                onChange={changeDisplayMode}
            />
            <ChoiceRow
                configKey="musicDetail.defaultView"
                label={t('settings.interface.defaultView')}
                options={[
                    {
                        value: 'cover',
                        label: t('settings.interface.defaultViewOption.cover'),
                    },
                    {
                        value: 'lyric',
                        label: t('settings.interface.defaultViewOption.lyric'),
                    },
                ]}
            />
            <SwitchRow
                configKey="basic.musicDetailAwake"
                label={t('settings.interface.keepScreenAwake')}
            />
        </Section>
    );
}
