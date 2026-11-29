package com.streamshell.core.browser

import com.streamshell.core.media.MediaLayout
import com.streamshell.core.media.MediaScripts
import com.streamshell.core.media.PlaybackService
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** 0.7.6: fixes from 2026-11-29 (ended video out of place, live chat order, notification row, loading screen). */
class Release076Test {
    @Test fun settleLeavesAnEndedVideoAlone() {
        val js = MediaScripts.FULLSCREEN_SETTLE
        assertTrue(js.contains("v.ended||v.paused"))
        assertFalse(js.contains("style.transform")) // YouTube's translates are never touched again
        assertEquals(-354 to -354, MediaScripts.parseSettle("\"moved|-354|-354\""))
    }

    @Test fun chatGoesAboveNewStyleRecommendations() {
        assertTrue(YouTubeLiveChat.RECOMMENDED.split(',').contains("yt-lockup-view-model"))
        assertTrue(YouTubeLiveChat.INSTALL.contains("yt-lockup-view-model"))
    }

    @Test fun notificationRowIsFull() {
        val video = MediaLayout.of(music = false)
        assertFalse(video.trackSlots) // −10 s and +10 s take the left and right places
        assertEquals(listOf(PlaybackService.ACTION_REWIND, PlaybackService.ACTION_FORWARD, PlaybackService.ACTION_NEXT, PlaybackService.ACTION_EXIT), video.custom)
        val music = MediaLayout.of(music = true)
        assertTrue(music.trackSlots) // previous / next track
        assertEquals(listOf(PlaybackService.ACTION_REWIND, PlaybackService.ACTION_EXIT), music.custom)
        // Five places each: left, play, right + the custom ones left over.
        assertEquals(5, 1 + (if (video.trackSlots) 2 else 0) + video.custom.size)
        assertEquals(5, 1 + (if (music.trackSlots) 2 else 0) + music.custom.size)
    }

    @Test fun watchReadyChecksTheRightVideo() {
        val js = MediaScripts.watchReady("aaaaaaaaaaa")
        assertTrue(js.contains("\"aaaaaaaaaaa\""))
        assertTrue(js.contains("closest('ytm-watch')"))
        assertTrue(PlayerOpen.PAGE_READY_MAX_MS in 2000..5000)
    }
}
