package `fun`.upup.musicfree.audio

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class FadeCurveTest {
    @Test
    fun endpointsAndMonotonicity() {
        for (curve in FadeCurve.entries) {
            assertEquals(0.0, curve.gain(0.0), 1e-12)
            assertEquals(1.0, curve.gain(1.0), 1e-12)
            assertEquals(0.0, curve.gain(-1.0), 1e-12)
            assertEquals(1.0, curve.gain(2.0), 1e-12)
            for (i in 1..100) {
                assertTrue(curve.gain(i / 100.0) >= curve.gain((i - 1) / 100.0))
            }
        }
    }

    @Test
    fun midpointAndDurationExamples() {
        assertEquals(0.5, FadeCurve.LINEAR.gain(0.5), 1e-12)
        assertEquals(0.3535533905932738, FadeCurve.GENTLE.gain(0.5), 1e-12)
        assertEquals(0.25, FadeCurve.STRONG.gain(0.5), 1e-12)
        assertEquals(1.0 / 9.0, FadeCurve.STRONG.gain(20.0 / 60.0), 1e-12)
        for (i in 1..99) {
            val p = i / 100.0
            assertTrue(FadeCurve.STRONG.gain(p) < FadeCurve.GENTLE.gain(p))
            assertTrue(FadeCurve.GENTLE.gain(p) < FadeCurve.LINEAR.gain(p))
        }
        assertEquals(FadeCurve.LINEAR, FadeCurve.fromSetting("unknown"))
        assertEquals(FadeCurve.GENTLE, FadeCurve.fromSetting("gentle"))
        assertEquals(FadeCurve.STRONG, FadeCurve.fromSetting("strong"))
    }
}
