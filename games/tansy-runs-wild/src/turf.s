; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; The enemies that only stage 3 has, the Drencher, the Edger and Clip, and what a Rolly does on baize.
; In assembly for the room in the stage's piece. foes.h says what f, kind, mem and the helpers are.

.include "engine.inc"
.include "gen_data.inc"
.macpack longbranch

.export _lawn_think, _lawn_shot, _lawn_gone, rolly_comes

.import crack_here, bank_frame, map_ring, popa, pusha, start_foe
.import _foe_kind, _thing_col, _thing_row
.import _block_kind, _plant_at, _plant_add, _plant_cut, _sfx_play, _foe_shoot, _foe_turn
.import _warns, _time_up, _face_her
.import _stage_at, _stage_block, _hero_x, _foe_tab, _plant_on, _fshot_x, _fshot_y, _fshot_vx
.import _foe_st, _foe_t, _foe_hp, _foe_pic, _foe_face, _foe_bump, _foe_plant
.import _foe_xl, _foe_xh, _foe_y, _foe_vxl, _foe_vxh, _foe_vyl, _foe_vyh
.importzp _f, _kind, _mem, tmp1, tmp3
.importzp what, cell, col, row, line, rolly_t, _crack

; mem[1] of an enemy that is held, as in foes.h
BUSY_CUTS    = 1
SITS         = 6
DAZED        = 7
SKIDS        = 8

ROLLY_SEES   = 128
ROLLY_DAZED  = 42
ROLLY_SKIDS  = 15
ROLLY_LANDS  = 12
ROLLY_TURNS  = 64               ; when she is so far behind it
SHELF_ROW    = 2
WALL         = 89               ; the column, in data/stage-lawn.txt, of the wall that asks for a Rolly's crack
WALL_TOP     = 0
WALL_NEAR    = 13
WALL_FOOT    = ((WALL - 3) & 31) * 8 + 6        ; a bud in the last three columns before the wall carries her over
FACES_LEFT   = $80

DROPS        = 3
DROP_FIRST   = 40               ; frames until the first pour
DROP_X       = 10
DROP_UP      = 8
DROP_SPEED   = 40               ; 1/16 pixel, the third drop; the others are 8 and 16 slower

CLIP_SEES    = 64
CLIP_RESTS   = 15
CLIP_LEAPS   = 1408

CELL_FOR     = 5                ; thoughts for one block

; As in gen_data.h
TIP          = 1
POUR         = 2
STUCK        = 4
WAKE         = 1
STAND        = 2
LEAP         = 3
LAND         = 4

.segment "STAGE3"

beside:     .byte 0, <(-1), 1, <(-2), 2, <(-3)

; Right, down, left, up: the part of x is one place behind the part of y.
way:        .byte 0, 1, 0, <(-1), 0
way_lo:     .byte 0, $11, 0, $ef, 0             ; 16 pixels in the 15 frames of five thoughts
way_hi:     .byte 0, $01, 0, $fe, 0

; unsigned char lawn_think(void)
_lawn_think:
    ldx _f
    lda _foe_st,x
    ldy _kind
    cpy #FOE_ROLLY
    beq rolly
    cpy #FOE_DRENCHER
    bne @others
    jmp drencher
@others:
    cpy #FOE_EDGER
    bne @clip
    jmp edger
@clip:
    cpy #FOE_CLIP
    bne go_on
    jmp clip
go_on:
    lda #$00
    tax
    rts

; ---- Rolly ----

rolly:
    cmp #FS_HELD
    bne @moves
    ldy #$01
    lda (_mem),y
    cmp #SITS
    bne @busy
    jsr how_far
    cmp #ROLLY_SEES
    jcs done
    jsr _face_her
    lda _foe_tab+FT_WARN+FOE_ROLLY
    jsr _warns
    jmp done
@busy:
    jsr _time_up
    tay
    jeq done
    jsr how_far
    cmp #ROLLY_SEES
    bcs sits
    ldx _f
    lda #FS_WALK
    sta _foe_st,x
    jsr _face_her
    jmp done
@moves:
    cmp #FS_WALK
    bne go_on
    ldy #$00
    lda (_mem),y
    beq sits
    lda _foe_bump,x
    and #BUMP_WALL | BUMP_LAND
    beq @rolls
    sta what
    lda #$00
    sta _foe_bump,x
    jsr its_column
    jsr ground_under
    jsr crack_here
    lsr what
    lda #SKIDS
    ldy #ROLLY_LANDS
    bcc hold
    lda _f
    jsr _foe_turn               ; its nose stays at the wall and its back is open
    lda #DAZED
    ldy #ROLLY_DAZED
    bne hold
@rolls:
    lda _foe_vyl,x
    ora _foe_vyh,x
    bne go_on
    jsr how_far
    cmp #ROLLY_TURNS
    jcc go_on
    tya
    ldx _f
    cmp _foe_face,x
    jeq go_on
    lda #SKIDS
    ldy #ROLLY_SKIDS
    bne hold

; An enemy that waits until she is near.
sits:
    ldy #$00
    lda #$01
    sta (_mem),y
    lda #SITS

; Enemy f stands for Y frames; A = why.
hold:
    ldx _f
    sta tmp1
    tya
    sta _foe_t,x
    lda #FS_HELD
    sta _foe_st,x
    lda tmp1
    ldy #$01
    sta (_mem),y
done:
    ldx #$00
    lda #$01
    rts

; ---- Drencher ---- walks, tips, and lobs three drops of different reach in three thoughts

drencher:
    ldy #$00
    lda (_mem),y
    bne @awake
    lda #$01
    sta (_mem),y
    lda #DROP_FIRST
    sta _foe_t,x
    bne done
@awake:
    jsr _time_up
    tay
    beq done
    ldx _f
    lda _foe_st,x
    bne @pours
    jsr _face_her
    lda _foe_tab+FT_WARN+FOE_DRENCHER
    jsr _warns
    ldy #$02
    lda #DROPS
    sta (_mem),y
    lda #TIP
    bne poses
@pours:
    lda #FS_SHOOT
    sta _foe_st,x
    ldy #$02
    lda (_mem),y
    beq @empty
    sec
    sbc #$01
    sta (_mem),y
    asl a
    asl a
    asl a
    eor #$ff
    adc #DROP_SPEED + 1
    sta what
    lda _f
    jsr pusha
    lda #FSH_DROP
    jsr pusha
    ldx _f
    lda _foe_face,x
    jsr _foe_shoot
    tax
    beq @poured
    lda _fshot_y-1,x
    sec
    sbc #DROP_UP
    sta _fshot_y-1,x
    ldy _f
    lda _foe_face,y
    beq @right
    lda #$00
    sec
    sbc what
    sta _fshot_vx-1,x
    txa
    asl a
    tax
    lda _fshot_x-2,x
    sec
    sbc #DROP_X
    sta _fshot_x-2,x
    bcs @poured
    dec _fshot_x-1,x
    bcc @poured
@right:
    lda what
    sta _fshot_vx-1,x
    txa
    asl a
    tax
    lda _fshot_x-2,x
    adc #DROP_X
    sta _fshot_x-2,x
    bcc @poured
    inc _fshot_x-1,x
@poured:
    lda #POUR
    bne poses
@empty:
    sta _foe_st,x
    lda _foe_tab+FT_WAIT+FOE_DRENCHER
    sta _foe_t,x
    lda #$00

poses:
    ldx _f
    sta _foe_pic,x
    jmp done

; ---- Clip ---- a bush until she is near, then one bound after the other

clip:
    cmp #FS_WALK
    bne @still
    ldy #$00
    lda (_mem),y
    jeq sits
    lda _foe_bump,x
    and #BUMP_LAND
    beq @flies
    lda #STAND
    sta _foe_pic,x
    lda #SKIDS
    ldy #CLIP_RESTS
    jmp hold
@flies:
    lda #LAND
    ldy _foe_vyh,x
    bpl poses
    lda #LEAP
    bne poses
@still:
    cmp #FS_HELD
    bne @counts
    ldy #$01
    lda (_mem),y
    cmp #SITS
    bne @counts
    lda _foe_hp,x
    cmp _foe_tab+FT_HP+FOE_CLIP
    bne @wakes
    jsr how_far
    cmp #CLIP_SEES
    bcs @done
@wakes:
    lda _foe_tab+FT_WARN+FOE_CLIP
    jsr _warns
    lda #WAKE
    bne poses
@counts:
    jsr _time_up
    tay
    beq @done
    jsr _face_her
    ldx _f
    lda #$00
    sta _foe_bump,x
    sta _foe_st,x
    lda #<(-CLIP_LEAPS)
    sta _foe_vyl,x
    lda #>(-CLIP_LEAPS)
    sta _foe_vyh,x
    lda #LEAP
    bne poses
@done:
    jmp done

; ---- Edger ---- from the middle of one block to the next, its right hand at the wall. mem[2] = the way it goes

edger:
    cmp #FS_HELD
    bne @rolls
    jsr _time_up
    tay
    bne @free
@done:
    jmp done
@free:
    ldx _f
    lda #FS_WALK
    sta _foe_st,x
    ldy _foe_plant,x
    beq @gone
    lda _plant_on-1,y
    beq @gone
    dey
    tya
    jsr _plant_cut
    lda #SFX_WILT
    jsr _sfx_play
@gone:
    ldy #$00
    lda #$01
    sta (_mem),y
@rolls:
    jsr its_column
    lda bank_frame
    lsr a
    and #$03
    sta _foe_pic,x
    lda _foe_y,x
    sec
    sbc #$08
    lsr a
    lsr a
    lsr a
    lsr a
    sec
    sbc #ROW_FIRST
    sta row
    ldy #$00
    lda (_mem),y
    bne @knows
    lda #$01
    sta (_mem),y
    inc row
    jsr kind_here
    dec row
    cmp #BK_SOLID
    beq @floor
    lda #$02
    bne @set_off
@floor:
    lda #$00
@set_off:
    ldy #$02
    sta (_mem),y
    ldy #$00
@knows:
    lda (_mem),y
    sec
    sbc #$01
    sta (_mem),y
    bne @done
    lda #CELL_FOR
    sta (_mem),y
    ldx _f
    lda col
    sta what
    asl a
    asl a
    asl a
    asl a
    ora #$08
    sta _foe_xl,x
    lda row
    sta line
    asl a
    asl a
    asl a
    asl a
    adc #96 + 16
    sta _foe_y,x
    ldy #$02
    lda (_mem),y
    clc
    adc #$02
    sta cell
@turn:
    dec cell
    lda cell
    and #$03
    tax
    lda what
    clc
    adc way+1,x
    sta col
    lda line
    clc
    adc way,x
    sta row
    lda col
    jsr pusha
    lda row
    jsr _stage_at               ; its way may lead through columns that are not in play yet
    tax
    lda _stage_block+SB_PROP,x
    and #BP_KIND
    cmp #BK_SOLID
    beq @turn
    cmp #BK_SPECIAL
    beq @turn
    lda col
    jsr pusha
    lda row
    jsr _plant_at
    ldx _f
    tay
    bne @stuck                  ; the old way stays in mem[2], or it would lose the wall
    lda cell
    and #$03
    ldy #$02
    sta (_mem),y
    tay
    lda way_lo+1,y
    sta _foe_vxl,x
    lda way_hi+1,y
    sta _foe_vxh,x
    lda way_lo,y
    sta _foe_vyl,x
    lda way_hi,y
    sta _foe_vyh,x
    jmp done
@stuck:
    sta _foe_plant,x
    lda #STUCK
    sta _foe_pic,x
    ldy _foe_tab+FT_WAIT+FOE_EDGER
    lda #BUSY_CUTS
    jmp hold

; ---- What they share ----

; A = the pixels between enemy f and Tansy, 255 at most; Y = 1 when she is on its left.
how_far:
    ldx _f
    ldy #$01
    lda _foe_xl,x
    sec
    sbc _hero_x
    sta tmp1
    lda _foe_xh,x
    sbc _hero_x+1
    beq @left
    dey
    cmp #$ff
    bne @far
    lda tmp1
    eor #$ff
    rts
@left:
    lda tmp1
    rts
@far:
    asl a
    lda #$ff
    bcs @right
    iny
@right:
    rts

; When no Rolly is left to crack the lawn before the wall, another comes over it after a while.
rolly_comes:
    lda _hero_x+1
    sta tmp1
    lda _hero_x
    jsr in_columns
    sec
    sbc #WALL - WALL_NEAR
    cmp #WALL_NEAR
    bcs @done
    ldx #2 * 8
@foot:
    lda map_ring+WALL_FOOT,x
    cmp _crack
    beq @done
    txa
    sec
    sbc #8
    tax
    bpl @foot
    stx tmp1
    ldx #FOES - 2
@foe:
    lda _foe_kind,x
    bne @taken
    stx tmp1
@taken:
    cmp #FOE_ROLLY
    beq @done
    dex
    bpl @foe
    inc rolly_t
    bne @done
    lda tmp1
    bmi @done                   ; no slot is free
    lda #WALL + 1
    sta _thing_col
    lda #WALL_TOP
    sta _thing_row
    lda #FACES_LEFT
    sta tmp3
    ldx tmp1
    lda #FOE_ROLLY
    jmp start_foe
@done:
    rts

; col = the column of enemy f. Loads X with f.
its_column:
    ldx _f
    lda _foe_xh,x
    sta tmp1
    lda _foe_xl,x
in_columns:
    ldy #$04
@bit:
    lsr tmp1
    ror a
    dey
    bne @bit
    sta col
    rts

; row = the ground under col, from the row that enemy f stands on down; ROW_COUNT when there is none.
ground_under:
    ldx _f
    lda _foe_y,x
    lsr a
    lsr a
    lsr a
    lsr a
    sec
    sbc #ROW_FIRST
    sta row
@down:
    lda row
    cmp #ROW_COUNT
    bcs @found
    jsr kind_here
    cmp #BK_SOLID
    beq @found
    inc row
    bne @down
@found:
    rts

; A = BK_ of the block at col, row.
kind_here:
    lda col
    jsr pusha
    lda row
    jmp _block_kind

; unsigned char __fastcall__ lawn_shot(unsigned char shot, unsigned char plant): nothing of its own
_lawn_shot:
    jsr popa
    jmp go_on

; void lawn_gone(void): Clip takes root where it fell. A Rolly cracks the lawn, but not under a shelf.
_lawn_gone:
    jsr its_column
    lda _kind
    cmp #FOE_CLIP
    bne @rolly
    jsr ground_under
    lda row
    cmp #ROW_COUNT
    bcs @done
    dec row
    jsr kind_here
    tay
    bne @done
    lda col
    jsr pusha
    lda row
    jsr pusha
    lda #PL_BUD
    jsr _plant_add
    lda #SFX_SPROUT
    jmp _sfx_play
@rolly:
    cmp #FOE_ROLLY
    bne @done
    lda col
    sta what
    lda #$00
    sta cell
@try:
    ldx cell
    lda what
    clc
    adc beside,x
    sta col
    lda #SHELF_ROW
    sta row
    jsr kind_here
    cmp #BK_SOLID
    beq @next
    jsr ground_under
    jsr crack_here
    tay
    bne @done
@next:
    inc cell
    lda cell
    cmp #way - beside
    bne @try
@done:
    rts
