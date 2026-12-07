import { Platform } from 'react-native';

import { showToast } from '@/components/overlay';
import { Section } from '@/components/ui/Section';
import { config, useConfig } from '@/core/config';
import { useT } from '@/i18n';
import { useEqualizerSummary } from '@/widgets/hooks/useEqualizerSummary';
import { showEqualizerPanel } from '@/widgets/overlays/EqualizerPanel';
import { showTextPromptPanel } from '@/widgets/overlays/TextPromptPanel';

import { ActionRow, ChoiceRow, SwitchRow } from './SettingRows';

import type { QualityKey } from '@/types';

/**
 * 音质档位的展示顺序（低→高）
 * 与 utils/media 的 QUALITY_KEYS 排位解耦：那是回退算法与校验的排位，展示顺序由 UI 自定
 */
const QUALITY_ORDER: readonly QualityKey[] = [
    'low',
    'standard',
    'high',
    'super',
];

/**
 * 播放分区：联网与续播行为、失败处置、音质与回退，末尾挂音效入口
 * 音效行恒可点：设备是否支持要等 audioEffect.setup 探测完才知道，
 * 早于探测完成时按不支持渲染会说谎；不支持的解释由面板自己给
 */
export function PlaybackSection() {
    const t = useT();
    const equalizerSummary = useEqualizerSummary();
    const legacyFade = useConfig('basic.fadeDurationSeconds') ?? 0;
    const fadeIn = useConfig('basic.fadeInSeconds') ?? legacyFade;
    const fadeOut = useConfig('basic.fadeOutSeconds') ?? legacyFade;
    const changeFadeDuration = async (edge: 'in' | 'out') => {
        const seconds = await showTextPromptPanel<number>({
            title: t(
                edge === 'in'
                    ? 'settings.playback.fadeIn'
                    : 'settings.playback.fadeOut',
            ),
            message: t('settings.playback.fadeDurationMessage'),
            placeholder: t('settings.playback.fadeDurationPlaceholder'),
            inputMode: 'decimal',
            defaultValue: String(edge === 'in' ? fadeIn : fadeOut),
            selectTextOnFocus: true,
            onSubmit: async value => {
                const parsed = Number(value.trim());
                if (
                    !value.trim() ||
                    !Number.isFinite(parsed) ||
                    parsed < 0 ||
                    parsed > 300
                ) {
                    showToast(t('settings.playback.fadeDurationInvalid'), {
                        type: 'error',
                    });
                    return { ok: false };
                }
                return {
                    ok: true,
                    result: Math.round(parsed * 10) / 10,
                };
            },
        });
        if (seconds !== undefined) {
            config.set(
                edge === 'in' ? 'basic.fadeInSeconds' : 'basic.fadeOutSeconds',
                seconds,
            );
        }
    };
    return (
        <Section title={t('settings.playback.section')}>
            <SwitchRow
                configKey="basic.autoPlayWhenAppStart"
                label={t('settings.playback.autoPlayWhenAppStart')}
            />
            <SwitchRow
                configKey="basic.notInterrupt"
                label={t('settings.playback.mixWithOthers')}
            />
            {Platform.OS === 'android' ? (
                <>
                    <ActionRow
                        label={t('settings.playback.fadeIn')}
                        description={t('settings.playback.fadeInHint')}
                        value={t('settings.playback.fadeDurationValue', {
                            value: fadeIn,
                        })}
                        onPress={() => {
                            changeFadeDuration('in').catch(() => undefined);
                        }}
                    />
                    <ActionRow
                        label={t('settings.playback.fadeOut')}
                        description={t('settings.playback.fadeOutHint')}
                        value={t('settings.playback.fadeDurationValue', {
                            value: fadeOut,
                        })}
                        onPress={() => {
                            changeFadeDuration('out').catch(() => undefined);
                        }}
                    />
                    <ChoiceRow
                        configKey="basic.fadeCurve"
                        label={t('settings.playback.fadeCurve.label')}
                        description={t('settings.playback.fadeCurve.hint')}
                        options={[
                            {
                                value: 'linear',
                                label: t('settings.playback.fadeCurve.linear'),
                            },
                            {
                                value: 'gentle',
                                label: t('settings.playback.fadeCurve.gentle'),
                            },
                            {
                                value: 'strong',
                                label: t('settings.playback.fadeCurve.strong'),
                            },
                        ]}
                    />
                </>
            ) : null}
            <ChoiceRow
                configKey="basic.clickMusicInSearch"
                label={t('settings.playback.clickMusicInSearch')}
                options={[
                    {
                        value: 'playMusic',
                        label: t(
                            'settings.playback.clickMusicInSearchOption.playMusic',
                        ),
                    },
                    {
                        value: 'playMusicAndReplace',
                        label: t(
                            'settings.playback.clickMusicInSearchOption.playMusicAndReplace',
                        ),
                    },
                ]}
            />
            <SwitchRow
                configKey="basic.useCelluarNetworkPlay"
                label={t('settings.playback.cellularNetwork')}
                description={t('settings.playback.cellularNetworkHint')}
            />
            <SwitchRow
                configKey="basic.autoStopWhenError"
                label={t('settings.playback.autoStopWhenError')}
                description={t('settings.playback.autoStopWhenErrorHint')}
            />
            <SwitchRow
                configKey="basic.tryChangeSourceWhenPlayFail"
                label={t('settings.playback.tryChangeSourceWhenPlayFail')}
                description={t(
                    'settings.playback.tryChangeSourceWhenPlayFailHint',
                )}
            />
            <ChoiceRow
                configKey="basic.defaultPlayQuality"
                label={t('settings.playback.quality')}
                options={QUALITY_ORDER.map(quality => ({
                    value: quality,
                    label: t(`media.quality.${quality}`),
                }))}
            />
            <ChoiceRow
                configKey="basic.playQualityOrder"
                label={t('settings.qualityFallback')}
                options={[
                    {
                        value: 'asc',
                        label: t('settings.qualityFallbackOption.asc'),
                    },
                    {
                        value: 'desc',
                        label: t('settings.qualityFallbackOption.desc'),
                    },
                ]}
            />
            <ActionRow
                label={t('equalizerPanel.title')}
                value={equalizerSummary}
                onPress={() => showEqualizerPanel()}
            />
        </Section>
    );
}
