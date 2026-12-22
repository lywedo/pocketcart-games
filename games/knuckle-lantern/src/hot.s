; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

.export _set_st, _friction, _clamp_x, _air_step, _phys, _fx_spawn, _fx_keep, _fx_hint
.importzp _fi
.import _f_st, _f_t, _f_vx, _f_x, _f_vz, _f_z, _f_zs, _phys_move, _phys_x
.import _fx_t, _fx_age, _fx_x, _fx_xs, _fx_y, _fx_ys, _fx_vx, _fx_vy, _fx_v, _fx_img, _fx_fl
.import _fxt_base, _fxt_fl, _ex, _ey, _ev, _efl, _evx, _evy

X_MIN = 24
X_MAX = 232
GRAV  = 4
NFX   = 12
FX_RSV = 3

.segment "BSS"
_fx_hint: .res 1
lo:       .res 1

.segment "CODE"

; Returns the slot, or $FF when all are busy; the optional ev/efl/evx/evy inputs are cleared either way.
; Slots below FX_RSV are kept for _fx_keep, so decoration can never starve crates, buns or the glow.
; The search resumes below the last slot found this frame; the game resets _fx_hint once a frame.
_fx_keep:
    ldx #0
    beq spawn
_fx_spawn:
    ldx #FX_RSV
spawn:
    stx lo
    tay
    ldx _fx_hint
    bmi @none
@find:
    cpx lo
    bcc @none
    lda _fx_t,x
    beq @found
    dex
    bpl @find
@none:
    lda #$ff
    bne @clear
@found:
    tya
    sta _fx_t,x
    lda #0
    sta _fx_age,x
    lda _ex
    sta _fx_x,x
    lda _ey
    sta _fx_y,x
    lda #8
    sta _fx_xs,x
    sta _fx_ys,x
    lda _evx
    sta _fx_vx,x
    lda _evy
    sta _fx_vy,x
    lda _ev
    sta _fx_v,x
    clc
    adc _fxt_base,y
    sta _fx_img,x
    lda _fxt_fl,y
    ora _efl
    sta _fx_fl,x
    txa
    dex
    stx _fx_hint
@clear:
    ldx #0
    stx _ev
    stx _evx
    stx _evy
    stx _efl
    rts

_set_st:
    ldx _fi
    sta _f_st,x
    lda #0
    sta _f_t,x
    rts

_friction:
    ldx _fi
    lda _f_vx,x
    bmi @neg
    cmp #3
    bcc @zero
    sbc #2
    sta _f_vx,x
    rts
@neg:
    cmp #$fe
    bcs @zero
    adc #2
    sta _f_vx,x
    rts
@zero:
    lda #0
    sta _f_vx,x
    rts

_clamp_x:
    ldx _fi
    lda _f_x,x
    cmp #X_MIN
    bcs @hi
    lda #X_MIN
    sta _f_x,x
    rts
@hi:
    cmp #X_MAX+1
    bcc @ok
    lda #X_MAX
    sta _f_x,x
@ok:
    rts

; Falling speed is capped near 6.5 px a frame, inside what phys_move can add.
_air_step:
    ldx _fi
    lda _f_vz,x
    bpl @g
    cmp #$9c
    bcc @nog
@g:
    sec
    sbc #GRAV
    sta _f_vz,x
@nog:
    txa
    jsr _phys_move
    ldx _fi
    lda _f_z,x
    cmp #$c0
    bcc @air
    lda #0
    sta _f_z,x
    sta _f_zs,x
    lda #1
    ldx #0
    rts
@air:
    lda #0
    tax
    rts

_phys:
    ldx _fi
    jmp _phys_x
