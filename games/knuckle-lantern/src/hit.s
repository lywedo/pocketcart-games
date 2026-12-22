; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

.export _hit_scan, _can_hit, _fighter_clear
.importzp _u, _d, _e, _t, _mv, _att, _vic, _w, _fi, _f_dodge
.import _f_on, _f_st, _f_freeze, _f_mv, _f_t, _f_hitm, _f_face, _f_x, _f_y, _f_z, _f_inv, _f_ko, _f_jug
.import _f_vx, _f_vz, _f_armor, _f_dz, _f_flash, _f_air
.import _mv_a0, _mv_a1, _mv_reach, _mv_zhi, _bit_tab, _bao_src, _jug_max
.import _hit_land, _crate_scan

; Must match the enums in game.h.
S_ATK  = 4
S_SLAM = 7
S_AIR  = 9
S_DOWN = 10
M_PIN1 = 20
NF     = 3

.segment "BSS"
vend:   .res 1

.segment "FIXED"

; unsigned char can_hit(void): may the fighter vic be hit now?
_can_hit:
    ldx _vic
    lda _f_on,x
    beq @no
    lda _f_inv,x
    ora _f_ko,x
    bne @no
    lda _f_st,x
    cmp #S_DOWN
    bcs @no
    cmp #S_SLAM
    beq @no
    cmp #S_AIR
    bne @yes
    lda _f_jug,x
    cmp _jug_max
    bcs @no
@yes:
    ldx #0
    lda #1
    rts
@no:
    ldx #0
    txa
    rts

_hit_scan:
    lda #0
    sta _att
attacker:
    ldx _att
    lda _f_on,x
    beq @skip
    lda _f_st,x
    cmp #S_ATK
    bne @skip
    lda _f_freeze,x
    bne @skip
    ldy _f_mv,x
    sty _mv
    lda _f_t,x
    sta _t
    cmp _mv_a0,y
    bcc @skip
    lda _mv_a1,y
    cmp _t
    bcs @active
@skip:
    jmp next_attacker
@active:
    lda _mv_reach,y
    sta _w
    lda #0
    ldy #1
    cpx #0
    bne @sides
    lda #1
    ldy #NF
@sides:
    sta _bao_src
    sta _vic
    sty vend
victim:
    ldx _vic
    cpx vend
    bcc @try
    jmp @done
@try:
    ldy _att
    lda _bit_tab,x
    and _f_hitm,y
    bne @miss
    jsr _can_hit
    cmp #0
    beq @miss
    ldx _vic
    ldy _att
    lda _f_face,y
    beq @right
    lda _f_x,y
    sec
    sbc _f_x,x
    jmp @ahead
@right:
    lda _f_x,x
    sec
    sbc _f_x,y
@ahead:
    clc
    adc #6
    cmp _w
    beq @depth
    bcs @miss
@depth:
    lda _f_y,y
    sec
    sbc _f_y,x
    clc
    adc #12
    cmp #25
    bcs @miss
    ldy _mv
    cpy #M_PIN1
    bcs @height
    cmp #2
    bcc @miss
    cmp #23
    bcs @miss
@height:
    lda _f_z,x
    sta _d
    lda _mv_zhi,y
    sta _e
    ldy _att
    lda _f_z,y
    beq @ground
    sta _u
    lda _d
    clc
    adc _e
    cmp _u
    bcc @miss
    lda _u
    clc
    adc #24
    cmp _d
    bcc @miss
    bcs @land
@ground:
    lda _e
    cmp _d
    bcc @miss
@land:
    jsr _hit_land
@miss:
    inc _vic
    jmp victim
@done:
    lda _att
    bne next_attacker
    jsr _crate_scan
next_attacker:
    inc _att
    lda _att
    cmp #NF
    beq @end
    jmp attacker
@end:
    rts

; Puts fighter fi's leftovers from the last fight to 0.
_fighter_clear:
    ldx _fi
    lda #0
    sta _f_z,x
    sta _f_vx,x
    sta _f_vz,x
    sta _f_ko,x
    sta _f_inv,x
    sta _f_jug,x
    sta _f_armor,x
    sta _f_dz,x
    sta _f_freeze,x
    sta _f_flash,x
    sta _f_air,x
    sta _f_dodge,x
    rts
