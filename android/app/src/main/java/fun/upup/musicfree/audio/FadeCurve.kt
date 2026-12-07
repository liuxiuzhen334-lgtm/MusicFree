package `fun`.upup.musicfree.audio

import kotlin.math.sqrt

/** 归一化振幅曲线；两个端点保持 0 和 1，时长仍由播放时间轴决定。 */
internal enum class FadeCurve {
    LINEAR,
    GENTLE,
    STRONG;

    fun gain(progress: Double): Double {
        val t = progress.coerceIn(0.0, 1.0)
        return when (this) {
            LINEAR -> t
            GENTLE -> t * sqrt(t)
            STRONG -> t * t
        }
    }

    companion object {
        fun fromSetting(value: String): FadeCurve = when (value) {
            "gentle" -> GENTLE
            "strong" -> STRONG
            else -> LINEAR
        }
    }
}
