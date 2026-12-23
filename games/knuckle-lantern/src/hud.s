; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

; Text and bars for the top eight rows of the first screen, written straight into the frame's queue.
; The big line of text over the sky makes its two rows of tiles only when they go out, one a frame.

.export _banner, _banner_off, _ban_row, _hud_put, _hud_text, _hud_bar
.exportzp _hud_at, _hud_n
.include "gfx_bg.inc"
.import _gfx_big_top, _gfx_big_bot
.import scn_shift, _scn_block
.import _pc_vbuf, _jobs, _ban_t, _tb, _bar_tile
.importzp _pc_vbuf_len, ptr1, tmp1, tmp2

WIDTH    = 16                   ; the next three as in gfx_bg.h and game.h
ROW      = 6
COL      = 12
J_BAN    = $03
BLANK    = $20
BAR_L    = $06                  ; as in gfx_bg.h
BAR_R    = $07
RESTORE  = $ff

.segment "ZEROPAGE"
_hud_at: .res 1                 ; row * 32 + column
_hud_n:  .res 1

.segment "XBSS"
text:   .res 2
from:   .res 1                  ; the first cell the text fills, or RESTORE for the sky
past:   .res 1
column: .res 1

.segment "CODE"

; Starts an entry at _hud_at: X = where its first tile goes. The length comes last, from finish.
start:
    ldx _pc_vbuf_len
    lda #$20
    sta _pc_vbuf,x
    lda _hud_at
    sta _pc_vbuf+1,x
    inx
    inx
    inx
    rts

; X = just after the last tile, A = how many there are.
finish:
    ldy _pc_vbuf_len
    sta _pc_vbuf+2,y
    lda #$00
    sta _pc_vbuf,x
    stx _pc_vbuf_len
    rts

; void __fastcall__ hud_put(unsigned char n): the first n tiles of tb.
_hud_put:
    sta _hud_n
    jsr start
    ldy #$00
@tile:
    lda _tb,y
    sta _pc_vbuf,x
    inx
    iny
    cpy _hud_n
    bne @tile
    tya
    jmp finish

; void __fastcall__ hud_text(const char *text)
_hud_text:
    sta ptr1
    stx ptr1+1
    jsr start
    ldy #$00
@tile:
    lda (ptr1),y
    beq @end
    sta _pc_vbuf,x
    inx
    iny
    bne @tile
@end:
    tya
    jmp finish

; void __fastcall__ hud_bar(unsigned char level): hud_n tiles of four steps each between two ends.
_hud_bar:
    sta tmp1
    jsr start
    lda #BAR_L
    sta _pc_vbuf,x
    inx
    lda _hud_n
    sta tmp2
@tile:
    lda tmp1
    cmp #4
    bcc @last
    sbc #4
    sta tmp1
    ldy #4
    bne @put
@last:
    tay
    lda #0
    sta tmp1
@put:
    lda _bar_tile,y
    sta _pc_vbuf,x
    inx
    dec tmp2
    bne @tile
    lda #BAR_R
    sta _pc_vbuf,x
    inx
    lda _hud_n
    clc
    adc #2
    bne finish

; void __fastcall__ banner(const char *text): text must stay as it is until both rows are out.
_banner:
    sta text
    sta ptr1
    stx text+1
    stx ptr1+1
    ldy #$ff
@length:
    iny
    lda (ptr1),y
    bne @length
    sty tmp1
    lda #WIDTH
    sec
    sbc tmp1
    lsr a
    sta from
    clc
    adc tmp1
    sta past
    ldx #COL
    lda scn_shift+1             ; a walk leaves the sky moved: write where it now shows in the middle
    beq @rest
    ldx _scn_block+GFX_SC_BANNER_COL
@rest:
    stx column
show:
    lda #$00
    sta _ban_t
    lda _jobs
    ora #J_BAN
    sta _jobs
    rts

_banner_off:
    lda #RESTORE
    sta from
    bne show

; void __fastcall__ ban_row(unsigned char lower): queues one row of the banner.
_ban_row:
    sta tmp1
    lsr a
    ror a
    ror a
    ror a
    ora #ROW * 32
    ora column
    sta _hud_at
    jsr start
    lda from
    bmi @sky
    lda text
    sec
    sbc from
    sta ptr1
    lda text+1
    sbc #$00
    sta ptr1+1
    ldy #$00
@cell:
    lda #BLANK
    cpy from
    bcc @put
    cpy past
    bcs @put
    lda (ptr1),y
    sty tmp2
    sbc #$1f                    ; carry is clear
    tay
    lda tmp1
    bne @lower
    lda _gfx_big_top,y
    jmp @glyph
@lower:
    lda _gfx_big_bot,y
@glyph:
    ldy tmp2
@put:
    sta _pc_vbuf,x
    inx
    iny
    cpy #WIDTH
    bne @cell
@end:
    lda #WIDTH
    jmp finish

@sky:
    ldy column
    lda tmp1
    beq @upper
    tya
    ora #32
    tay
@upper:
    lda #WIDTH
    sta tmp2
@tile:
    lda _scn_block+GFX_SC_BANNER_RESTORE,y
    sta _pc_vbuf,x
    inx
    iny
    dec tmp2
    bne @tile
    beq @end
