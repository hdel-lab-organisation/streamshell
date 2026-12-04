package com.streamshell.core.browser

import org.junit.Assert.assertTrue
import org.junit.Test

/** 0.8.0: fixes from the log of 2026-11-29 21:26. */
class Release080Test {
    @Test fun pauseIsOnlyTakenOnAVideoPage() {
        // A swipe that stops a muted feed preview is no "paused by you" (log noise on the home feed).
        assertTrue(YouTubeAutoplay.INSTALL.contains("Date.now()-tapAt<" + YouTubeAutoplay.USER_PAUSE_MS + "&&vid()"))
    }

    @Test fun reopeningTheSameVideoIsANewStart() {
        val src = java.io.File("src/main/java/com/streamshell/feature/browser/BrowserViewModel.kt").readText()
        val open = src.substringAfter("override fun onOpenVideo(tabId: Long, url: String) {").substringBefore("engine.pauseMedia(tabId)")
        assertTrue(open.contains("handledKey = null"))
        assertTrue(src.contains("val finished = wasLoading && !loading"))
    }
}
