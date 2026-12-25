; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; The part of the scene that runs in every frame: the picture's clock, the shake and the shine.

.include "defs.inc"

.export _scene_step, _bands_load, _bands_show
.export _step_seen, _step_held, _step_hold, _step_phase, _step_shake, _step_x
.export _step_upper, _step_lower, _step_upper_mask, _step_lower_mask
.export _shine, _shine_wait, _shine_at, _shine_plain

.import _pc_split_begin, pc_split_add, pc_split_copy, pc_split_reuse, pc_band_x, band_ctrl, pc_band_bank
.import _pc_pal
.importzp _pc_frames, _pc_pal_dirty
.importzp pc_split_xlo, pc_split_xhi, pc_split_bank

FIELD_LINE   = 28
SEAM_LINE    = 132
SHINE_COLOUR = 5
SHINE_STEPS  = 6
SHINE_HOLD   = 5
SHINE_REST   = 210
LEFT         = $fe

.segment "BSS"
_step_seen:       .res 1
_step_held:       .res 1
_step_hold:       .res 1        ; 0: the game picks the phase
_step_phase:      .res 1
_step_shake:      .res 1        ; frames left
_step_x:          .res 1        ; what the field shows: 0, 2 or LEFT
_step_upper:      .res 1        ; first bank of each half
_step_lower:      .res 1
_step_upper_mask: .res 1
_step_lower_mask: .res 1
_shine:           .res SHINE_STEPS
_shine_wait:      .res 1
_shine_at:        .res 1
_shine_plain:     .res 1

.segment "RODATA"
shake_way:        .byte 0, 0, 2, 2, 0, 0, LEFT, LEFT

.segment "CODE"
; void scene_step(void)
_scene_step:
    lda _pc_frames
    tax
    sec
    sbc _step_seen
    clc
    adc _step_held
    sta _step_held
    stx _step_seen

    ldx _step_shake
    beq @still
    dex
    stx _step_shake
    txa
    and #$07
    tax
@still:
    lda shake_way,x
    cmp _step_x
    beq @clock
    sta _step_x
    jmp _bands_show

@clock:
    lda _step_hold
    beq gleam
    lda _step_held
    cmp _step_hold
    bcc gleam
    lda #$00                    ; not the rest: after a pause that would be many steps
    sta _step_held
    inc _step_phase

; void bands_show(void): the two halves of the field with the phase and the shift of now.
_bands_show:
    jsr pc_split_reuse
    lda _step_x
    sta pc_band_x+1,x
    sta pc_band_x+2,x
    asl a                       ; carry: to the left, so scroll bit 8 is set
    lda band_ctrl+1,x
    and #%11111110
    adc #$00
    sta band_ctrl+1,x
    sta band_ctrl+2,x
    lda _step_phase
    and _step_upper_mask
    asl a
    adc _step_upper
    sta pc_band_bank+1,x
    lda _step_phase
    and _step_lower_mask
    asl a
    adc _step_lower
    sta pc_band_bank+2,x
    rts

gleam:
    dec _shine_wait
    bne @done
    ldx _shine_at
    cpx #SHINE_STEPS
    beq @rest
    lda _shine,x
    inc _shine_at
    ldy #SHINE_HOLD
    bne @show
@rest:
    lda #$00
    sta _shine_at
    lda _shine_plain
    ldy #SHINE_REST
@show:
    sta _pc_pal+SHINE_COLOUR
    sty _shine_wait
    lda #$01
    sta _pc_pal_dirty
@done:
    rts

; void bands_load(void). Screen off only: makes both split tables, for phase 0 at rest.
_bands_load:
    jsr _pc_split_begin
    lda #$00
    sta pc_split_xlo
    sta pc_split_xhi
    lda _step_upper
    sta pc_split_bank
    lda #FIELD_LINE
    jsr pc_split_add
    lda _step_lower
    sta pc_split_bank
    lda #SEAM_LINE
    jsr pc_split_add
    jmp pc_split_copy
