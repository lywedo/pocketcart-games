; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; Who touches whom, in places on the screen: half of each list in each frame. A boss's part (kind FOE_PART and up) is
; as wide on each side as its foe_mem[0] and as high as its foe_mem[1].

.include "engine.inc"
.include "gen_data.inc"
.include "tune.inc"

.export _hits_step
.export _hit_foe, _hero_hit, _hero_hit_by, _boss_hits, _boss_hit_dir

.import _shot_on, _shot_kind, _shot_y, _shot_vx, _shot_vy, shot_sx
.import _fshot_on, _fshot_kind, _fshot_y, _fshot_t
.import _foe_kind, _foe_flags, _foe_face, _foe_y, _foe_mem, foe_sx, foe_sxh
.import _foe_tab, _seed_tab
.import _hero_x, _hero_y, _hero_st, _hero_safe
.import _weak_x, _weak_y, _weak_w, _weak_h
.import _sfx_play, fx_here, _pc_switch
.importzp cam, pt_x
.importzp tmp1, tmp2

SEED_SIZE  = 4                  ; added on each side of what a seed can hit
HERO_HALF  = 5
SHOT_HALF  = 3
BURST      = 12

.segment "ZEROPAGE"
shot:       .res 1
foe:        .res 1
first:      .res 1              ; 0 or 1: which half of the lists it is this time
reach:      .res 1

.segment "BSS"
_hit_foe:      .res FOES
_hero_hit:     .res 1
_hero_hit_by:  .res 1
_boss_hits:    .res 1
_boss_hit_dir: .res 1

.segment "XBSS"
half:       .res FOES           ; 0 for an enemy that cannot be touched
high:       .res FOES
hero_sx:    .res 1
hero_top:   .res 1
from_back:  .res 1

.segment "CODE"

_hits_step:
    lda #$00
    ldx #FOES - 1
@clear:
    sta _hit_foe,x
    dex
    bpl @clear
    sta _hero_hit
    sta _boss_hits
    lda first
    eor #$01
    and #$01
    sta first
    lda _weak_w
    beq @all
    jsr weak
@all:
    ldx #FOES - 1
    bne enemy

to_part:
    txa
    sta tmp1
    asl a
    adc tmp1
    tay
    lda _foe_mem+1,y
    sta high,x
    lda _foe_mem,y
    jmp sized
to_none:
    lda #$00
    sta half,x
next_enemy:
    dex
    bpl enemy
    lda _hero_safe
    bne @safe
    jmp her
@safe:
    rts

enemy:
    ldy _foe_kind,x
    beq to_none
    lda foe_sxh,x
    bne to_none
    lda _foe_flags,x
    and #FF_SAFE
    bne to_none
    cpy #FOE_KINDS
    bcs to_part
    lda _foe_tab+FT_HEIGHT,y
    sta high,x
    lda _foe_tab+FT_HALF_W,y
sized:
    sta half,x
    clc
    adc #SEED_SIZE
    sta reach
    ldy first
.repeat SHOTS / 2, n
    .scope
    lda _shot_on+2*n,y
    beq miss
    lda shot_sx+2*n,y
    sec
    sbc foe_sx,x
    bcs ahead
    eor #$ff
    adc #$01
ahead:
    cmp reach
    bcs miss
    lda _shot_y+2*n,y
    cmp _foe_y,x
    bcs miss
    adc high,x
    adc #SEED_SIZE
    bcs hit
    cmp _foe_y,x
    bcc miss
hit:
    lda #2 * n
    jsr struck
miss:
    .endscope
.endrepeat
    jmp next_enemy

; Seed first + A meets enemy X. Keeps X, and leaves first in Y.
struck:
    clc
    adc first
    stx foe
    tax
    ldy foe
    stx shot
    lda #$00
    sta _shot_on,x
    sta from_back
    lda _shot_vx,x
    beq @from_above
    asl a
    lda #$00
    rol a                       ; the way the seed goes, 0 right, 1 left, as in foe_face
    cmp _foe_face,y
    bne @front
@from_above:
    lda #HIT_BACK
    sta from_back
    bne @hurt
@front:
    lda _foe_flags,y
    and #FF_ARMOUR
    beq @hurt
    lda _pc_switch+SW_ONE_POP
    bne @hurt
    jsr spark
    lda #SFX_CLANG
    jsr _sfx_play
    jmp @back
@hurt:
    lda _shot_kind,x
    cmp #SEED_GOURD
    beq @burst
    tax
    lda _seed_tab+SD_DAMAGE,x
    jsr hurt
    ldx shot
@spark:
    jsr spark
@back:
    ldx foe
    ldy first
    rts
@burst:                         ; a gourd reaches every enemy near it
    ldy #FOES - 1
@near:
    lda _foe_kind,y
    beq @far
    lda half,y
    beq @far
    clc
    adc #BURST
    sta reach
    lda foe_sx,y
    sec
    sbc shot_sx,x
    bcs @ahead
    eor #$ff
    adc #$01
@ahead:
    cmp reach
    bcs @far
    lda _foe_y,y
    clc
    adc #BURST
    cmp _shot_y,x
    bcc @far
    sbc high,y
    sbc #SEED_SIZE + 2 * BURST
    cmp _shot_y,x
    bcs @far
    lda _seed_tab+SD_DAMAGE+SEED_GOURD
    jsr hurt
@far:
    dey
    bpl @near
    ldy foe                     ; the seeds that are still to come need the enemy's own reach again
    lda half,y
    clc
    adc #SEED_SIZE
    sta reach
    bne @spark

hurt:
    clc
    adc _hit_foe,y
    ora from_back
    sta _hit_foe,y
    rts

; The boss's weak box takes its seeds first.
weak:
    lda _weak_x
    sec
    sbc cam
    sta tmp1
    lda _weak_x+1
    sbc cam+1
    bne @done
    ldx first
@seed:
    lda _shot_on,x
    beq @next
    lda shot_sx,x
    sec
    sbc tmp1
    bcc @next
    cmp _weak_w
    bcs @next
    lda _shot_y,x
    sec
    sbc _weak_y
    bcc @next
    cmp _weak_h
    bcs @next
    lda #$00
    sta _shot_on,x
    lda #HD_LEVEL
    ldy _shot_vy,x
    beq @way
    bmi @up
    lda #HD_DOWN
    bne @way
@up:
    lda #HD_UP
@way:
    sta _boss_hit_dir
    ldy _shot_kind,x
    lda _seed_tab+SD_DAMAGE,y
    clc
    adc _boss_hits
    sta _boss_hits
    stx shot
    jsr spark
    ldx shot
@next:
    inx
    inx
    cpx #SHOTS
    bcc @seed
@done:
    rts

; A puff where seed X is.
spark:
    lda shot_sx,x
    clc
    adc cam
    sta pt_x
    lda #$00
    adc cam+1
    sta pt_x+1
    lda _shot_y,x
    sta tmp2
    lda #BIT_PUFF
    jmp fx_here

; Enemies and their shots against Tansy.
her:
    lda _hero_x
    sec
    sbc cam
    sta hero_sx
    lda #HERO_HEIGHT
    ldx _hero_st
    cpx #HS_DUCK
    bne @tall
    lda #HERO_DUCK_HEIGHT
@tall:
    eor #$ff
    sec
    adc _hero_y
    sta hero_top

    ldx first
@foe:
    lda half,x
    beq @next
    lda foe_sx,x
    sec
    sbc hero_sx
    bcs @right
    eor #$ff
    adc #$01
@right:
    sbc #HERO_HALF - 1          ; C may be clear: one pixel does not matter
    bcc @close
    cmp half,x
    bcs @next
@close:
    lda _foe_y,x
    cmp hero_top
    bcc @next
    sbc high,x
    cmp _hero_y
    bcs @next
    stx _hero_hit_by
    ldy #HH_FOE
    lda _foe_kind,x
    cmp #FOE_MAGPIE
    bne @not_thief
    ldy #HH_THIEF
@not_thief:
    cmp #FOE_KINDS
    bcc @told
    ldy #HH_BOSS
@told:
    sty _hero_hit
    rts
@next:
    inx
    inx
    cpx #FOES
    bcc @foe

    ldx first
@shot:
    lda _fshot_on,x
    beq @other
    lda _fshot_t,x              ; until its first step, shot_sx is still the place of the shot before it
    beq @other
    lda shot_sx+SHOTS,x
    sec
    sbc hero_sx
    bcs @east
    eor #$ff
    adc #$01
@east:
    cmp #HERO_HALF + SHOT_HALF
    bcs @other
    lda _fshot_y,x
    cmp hero_top
    bcc @other
    cmp _hero_y
    bcs @other
    stx _hero_hit_by
    lda #HH_SHOT
    sta _hero_hit
    lda _fshot_kind,x
    cmp #FSH_HAT
    beq @stays
    lda #$00
    sta _fshot_on,x
@stays:
    rts
@other:
    inx
    inx
    cpx #FSHOTS
    bcc @shot
    rts
