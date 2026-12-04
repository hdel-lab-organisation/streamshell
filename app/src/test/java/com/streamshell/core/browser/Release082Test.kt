package com.streamshell.core.browser

import com.streamshell.core.diag.DiagnosticsSummary
import com.streamshell.core.media.MediaScripts
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** 0.8.2: fixes from the log of 2026-12-04 (unfolded phone). */
class Release082Test {
    @Test fun videoWithoutDataAfterAdsIsStartedAgain() {
        val js = YouTubeAutoplay.INSTALL
        assertTrue(js.contains("autoplay: no data after ad, pause + play"))
        assertTrue(js.contains("lm.loadVideoById({videoId:id"))
        assertTrue(js.contains("since>=" + YouTubeAutoplay.NO_DATA_MS))
    }

    @Test fun fullscreenSizeIsChecked() {
        assertEquals("690x590 of 760x650", MediaScripts.parseSize("\"small|690x590|760x650\""))
        assertNull(MediaScripts.parseSize("\"ok\""))
        assertNull(MediaScripts.parseSize("\"none\""))
        assertTrue(MediaScripts.FULLSCREEN_SIZE.contains("dispatchEvent(new Event('resize'))"))
    }

    @Test fun resizeObserverNoticeIsNoError() {
        val s = DiagnosticsSummary.of(listOf("18:44:30.168 tab 7 · page error: ResizeObserver loop completed with undelivered notifications."))
        assertTrue(s, s.contains("errors 0"))
    }
}
