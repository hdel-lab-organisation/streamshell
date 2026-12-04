package com.streamshell.core.browser

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** 0.7.8: fixes from the log of 2026-11-29 20:47. */
class Release078Test {
    @Test fun aCheckForAVideoTheUserLeftIsDropped() {
        assertTrue(PlayerOpen.movedOn("uV50dFJxmFc", "StWLdiOOkt8")) // tapped a recommendation meanwhile: no reload of the old one
        assertFalse(PlayerOpen.movedOn("StWLdiOOkt8", "StWLdiOOkt8"))
        assertFalse(PlayerOpen.movedOn(null, "StWLdiOOkt8")) // the page has no video address (yet): the check decides
    }

    @Test fun pauseAfterAnAdIsRespected() {
        val js = YouTubeAutoplay.INSTALL
        assertTrue(js.contains("if(v.paused){if(!userPause)go(v);return;}"))
        assertTrue(js.contains("Date.now()-tapAt<" + YouTubeAutoplay.USER_PAUSE_MS))
    }

    @Test fun previousVideosPageDoesNotCountAsDrawn() {
        val js = com.streamshell.core.media.MediaScripts.watchReady("aaaaaaaaaaa")
        assertTrue(js.contains("getVideoData().title") && js.contains("document.title"))
    }
}
