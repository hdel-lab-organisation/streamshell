package com.streamshell.core.browser

import com.streamshell.core.media.MediaScripts
import org.junit.Assert.assertTrue
import org.junit.Test

/** 0.8.1: fixes from the log of 2026-11-30 18:55. */
class Release081Test {
    @Test fun closedEndedVideoDoesNotGoOnByItself() {
        val js = MediaScripts.STOP_AUTONAV
        assertTrue(js.contains("if(!v||!v.ended)return 'playing'")) // a video not at its end is left alone
        assertTrue(js.contains("mp.stopVideo()"))
    }

    @Test fun middleSwipeIsTakenEarlyLikeTheSides() {
        // The middle third uses the same early lock (~8 dp): YouTube's own swipe-up panel cannot start.
        val src = java.io.File("src/main/java/com/streamshell/feature/browser/BrowserScreen.kt").readText()
        val middle = src.substringAfter("if (zone == 0) {").substringBefore("if (!locked) {\\n                    // 0.7.3")
        assertTrue(middle.contains("PlayerOpen.swipeLock(dx, dy, lockSlop)"))
        assertTrue(!middle.contains("if (dy < -slop) break"))
        assertTrue(src.contains("testTag(\"mini-guard\")"))
    }
}
