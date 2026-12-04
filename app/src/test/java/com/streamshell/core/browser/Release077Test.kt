package com.streamshell.core.browser

import com.streamshell.core.media.MediaScripts
import com.streamshell.core.media.PlayerScripts
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** 0.7.7: fixes from the log of 2026-11-29 19:51 (live chat order, slow start, page drawn only on touch, Shorts). */
class Release077Test {
    @Test fun noPlayerDataMeansTheSwitchDidNotTake() {
        assertTrue(PlayerOpen.noPlayerYet(PlayerOpen.parse("\"|-9\""))) // "no player data yet" for 2.5 s in the log
        assertTrue(PlayerOpen.noPlayerYet(PlayerOpen.parse(null)))
        assertFalse(PlayerOpen.noPlayerYet(PlayerOpen.parse("\"raKR1tKFtu0|3\"")))
        assertFalse(PlayerOpen.noPlayerYet(PlayerOpen.parse("\"oldvideo123|1\""))) // the old video: the 2.5 s check decides
        assertTrue(PlayerOpen.EARLY_CHECK_MS < 2500)
    }

    @Test fun sameQualityIsNotRequestedAgain() {
        assertTrue(PlayerScripts.quality("hd1080").contains("getPlaybackQuality()===q)return 'same'"))
    }

    @Test fun nudgeAndChatPlacement() {
        assertTrue(MediaScripts.NUDGE.contains("dispatchEvent(new Event('scroll'))"))
        assertTrue(PlayerOpen.NUDGE_AFTER_MS < PlayerOpen.PAGE_READY_MAX_MS)
        val chat = YouTubeLiveChat.INSTALL
        assertTrue(chat.contains("function misplaced()"))
        assertTrue(chat.contains("inside(ds[i],'" + YouTubeLiveChat.RECOMMENDED + "')")) // nothing inside a tile is the description
    }

    @Test fun shortsAreShorts() {
        assertTrue(PageKind.of("https://m.youtube.com/shorts/aaaaaaaaaaa") == "shorts")
    }
}
