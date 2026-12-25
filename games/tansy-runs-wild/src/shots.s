; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; Tansy's seeds and the enemies' shots. Both sides lie one after the other in every array, so one loop moves all.

.include "engine.inc"
.include "gen_data.inc"

.export _shots_open, _shots_step, _shot_fire, _foe_shoot
.export _shot_on, _shot_kind, _shot_y, _shot_was, _shot_t, _shot_x, _shot_vx, _shot_vy, _shot_landed
.export _fshot_on, _fshot_kind, _fshot_y, _fshot_t, _fshot_x, _fshot_vx, _fshot_vy
.export shot_sx

.import _stage_block, map_ring, point, column, _map_set
.import _hero_x, _hero_y, _hero_face, _hero_st
.import _foe_kind, _foe_flags, _foe_xl, _foe_xh, _foe_y, _foe_tab, _seed_tab, foe_sx, foe_sxh
.import _shot_push, _band_on, _plant_at, _seed_landed, _fshot_on_plant, _sfx_play
.import fx_here, camera
.importzp cam, pt_x
.import popa, pusha
.importzp tmp1, tmp2, tmp3, tmp4

ACT_SOLID  = $80
ACT_SOFT   = $20
ACT_MARK   = $04

ALL        = SHOTS + FSHOTS
LINE_TOP   = 96
SKY        = 24                 ; a shot is gone above this line and from the next one on
FLOOR      = 223
LINE_ROWS  = 6
FAN        = 3
HAT_TURNS  = 48                 ; frames
HAT_ENDS   = 96
DROP_RISE  = 32                 ; 1/16 pixel
DROP_FALL  = 32                 ; 1/256 pixel
TURN_BY    = 6                  ; how fast a tuft turns, 1/16 pixel
TUFTS_APART = 12
PART_SPEED = 32                 ; what a boss's part throws, until boss.c sets another speed
DUCK_UP    = 6
MIDDLE     = 8
NOWHERE    = $ff

.segment "ZEROPAGE"
at:         .res 1
at_x:       .res 1              ; twice that, for the 16-bit x
where:      .res 1              ; ring index the shot has come to
told:       .res 1              ; $80 when plants.c has been told of a seed in this frame

.segment "BSS"
_shot_on:     .res SHOTS
_fshot_on:    .res FSHOTS
_shot_kind:   .res SHOTS
_fshot_kind:  .res FSHOTS
_shot_y:      .res SHOTS
_fshot_y:     .res FSHOTS
_shot_was:    .res ALL
_shot_t:      .res SHOTS
_fshot_t:     .res FSHOTS
_shot_x:      .res 2 * SHOTS
_fshot_x:     .res 2 * FSHOTS
_shot_vx:     .res SHOTS
_fshot_vx:    .res FSHOTS
_shot_vy:     .res SHOTS
_fshot_vy:    .res FSHOTS
_shot_landed: .res 1

.segment "XBSS"
shot_sx:    .res ALL
shot_xs:    .res ALL
shot_ys:    .res ALL
shot_row:   .res ALL            ; its row, while it is on the map
shot_fall:  .res ALL            ; gravity in 1/256 pixel
shot_pull:  .res ALL            ; what of it is not in the speed yet
turn:       .res 1
aim:        .res 1
kind:       .res 1
base_x:     .res 1
base_y:     .res 1
spread:     .res 1
off_x:      .res 1
off_y:      .res 1
left:       .res 1
way:        .res 1
new_y:      .res 1
new_row:    .res 1
new_was:    .res 1

.segment "RODATA"
whole:                          ; the whole pixels of a speed in 1/16
.repeat 256, n
    .byte <(((n ^ $80) >> 4) - 8)
.endrepeat
part:                           ; and the rest of it, in 1/256
.repeat 256, n
    .byte <(n << 4)
.endrepeat
start_up:   .byte 12, 20, 16, 8 ; by AIM_: how far above her feet a seed starts
goes_x:     .byte 1, 0, 1, 0
goes_y:     .byte 0, <(-1), <(-1), 1

.segment "CODE"

_shots_open:
    lda #$00
    ldx #ALL - 1
@clear:
    sta _shot_on,x
    dex
    bpl @clear
    rts

_shots_step:
    jsr camera
    jsr home
    jsr hats
    lda #$00
    sta told
    ldx #ALL - 1
    lda _shot_push
    beq @shot
    jsr blow
@shot:
    lda _shot_on,x
    beq @next
    inc _shot_t,x
    stx at
    txa
    asl a
    sta at_x

    ldy _shot_vx,x
    beq @still
    bmi @back
    lda part,y
    clc
    adc shot_xs,x
    sta shot_xs,x
    lda whole,y
    ldx at_x
    adc _shot_x,x
    sta _shot_x,x
    bcc @across
    inc _shot_x+1,x
    bcs @across
@next:
    dex
    bpl @shot
    rts
@still:
    ldx at_x
    lda _shot_x,x
    jmp @across
@back:
    lda part,y
    clc
    adc shot_xs,x
    sta shot_xs,x
    lda whole,y
    ldx at_x
    adc _shot_x,x
    sta _shot_x,x
    bcs @across
    dec _shot_x+1,x
@across:                        ; A = the low byte of its x
    ldy at
    sec
    sbc cam
    sta shot_sx,y
    lda _shot_x+1,x
    sbc cam+1
    bne @gone

    ldx at
    lda shot_fall,x
    beq @up_down
    jsr heavier
@up_down:
    ldy _shot_vy,x
    beq @level
    lda part,y
    clc
    adc shot_ys,x
    sta shot_ys,x
    lda whole,y
    adc _shot_y,x
    sta _shot_y,x
    cmp #SKY
    bcc @gone
    cmp #FLOOR
    bcs @gone
    sbc #LINE_TOP - 1           ; C is clear
    bcc @above
    lsr a
    lsr a
    lsr a
    lsr a
    sta shot_row,x
    bpl @look
@above:
    lda #NOWHERE
    sta shot_row,x
    bne @next
@gone:
    ldx at
    lda #$00
    sta _shot_on,x
    beq @same

@level:
    lda shot_row,x
    bmi @same
@look:                          ; A = its row
    sta tmp1
    cpx #SHOTS
    bcc @often
    lda _shot_t,x               ; the enemies' are slow enough for every second frame
    lsr a
    bcs @same
@often:
    lda _band_on
    bne @band
@plain:
    ldy at_x
    lda _shot_x+1,y
    lsr a
    lda _shot_x,y
    ror a
    and #$f8
    ora tmp1
    cmp _shot_was,x
    beq @same
@new:
    sta where
    jsr enter
    ldx at
@same:
    jmp @next
@band:
    lda tmp1
    cmp #LINE_ROWS
    bcs @plain
    ldy at_x
    lda _shot_x,y
    sta pt_x
    lda _shot_x+1,y
    sta pt_x+1
    lda _shot_y,x
    jsr point
    ldx at
    tya
    bcc @same
    cmp _shot_was,x
    bne @new
    beq @same

; Wind: adds shot_push to the way of every shot. Leaves X as it was.
blow:
    asl a
    lda #$00
    adc #$ff
    eor #$ff
    sta tmp1                    ; the high byte of shot_push
@shot:
    lda _shot_on,x
    beq @next
    txa
    asl a
    sta at_x
    ldy _shot_push
    lda part,y
    clc
    adc shot_xs,x
    sta shot_xs,x
    stx at
    ldx at_x
    lda whole,y
    adc _shot_x,x
    sta _shot_x,x
    lda tmp1
    adc _shot_x+1,x
    sta _shot_x+1,x
    ldx at
@next:
    dex
    bpl @shot
    ldx #ALL - 1
    rts

; The hats turn round and come home.
hats:
    ldx #FSHOTS - 1
@hat:
    lda _fshot_on,x
    beq @other
    lda _fshot_kind,x
    cmp #FSH_HAT
    bne @other
    lda _fshot_t,x
    cmp #HAT_TURNS
    beq @turn
    cmp #HAT_ENDS
    bcc @other
    lda #$00
    sta _fshot_on,x
    beq @other
@turn:
    jsr turn_back
@other:
    dex
    bpl @hat
    rts

turn_back:
    lda #$00
    sec
    sbc _fshot_vx,x
    sta _fshot_vx,x
    lda #$00
    sec
    sbc _fshot_vy,x
    sta _fshot_vy,x
    rts

; Adds gravity A to the speed of shot X. Keeps X.
heavier:
    clc
    adc shot_pull,x
    pha
    and #$0f
    sta shot_pull,x
    pla
    lsr a
    lsr a
    lsr a
    lsr a
    clc
    adc _shot_vy,x
    bvs @fastest
    sta _shot_vy,x
@fastest:
    rts

; Shot X has come to the block at ring index where. plants.c is told of one seed a frame, for its time; another seed
; that lands in the same frame flies on inside the block until its turn.
enter:
    ldy where
    lda map_ring,y
    tay
    lda _stage_block+SB_ACT,y
    cpx #SHOTS
    bcs @theirs
    asl a                       ; C: solid
    bcs @solid
    and #<(ACT_MARK << 1)
    bne @bed
@pass:
    lda where
    sta _shot_was,x
    rts

@later:
    rts

@bed:
    bit told
    bmi @later
    jsr own_place
    lda _shot_kind,x
    cmp #SEED_DANDELION
    beq @over
    lda #$00
    sta _shot_on,x
@over:
    lda where
    sta _shot_was,x
    lda #LAND_BED
    bne @tell

@solid:
    bit told
    bmi @later
    and #<(ACT_MARK << 1)
    beq @wall
    jsr own_place
    lda #$00
    sta _shot_on,x
    lda #LAND_BREAK
@tell:
    pha
    lda #$80
    sta told
    stx _shot_landed
    lda tmp3
    jsr pusha
    lda tmp4
    jsr pusha
    pla
    jmp _seed_landed
@wall:
    lda _shot_kind,x
    cmp #SEED_DANDELION
    beq @pass
    lda #$00
    sta _shot_on,x
    lda _stage_block+SB_ACT,y
    and #ACT_SOFT
    beq @hard
    jsr landing
    bcc @tell
@hard:
    jsr puff
    lda #SFX_TICK
    jmp _sfx_play

@theirs:
    asl a
    bcs @stop
    dey                         ; blocks 1 to 11 are plants
    cpy #BL_BED - 1
    bcs @pass
    jsr own_place
    lda tmp3
    jsr pusha
    lda tmp4
    jsr _plant_at
    ldx at
    tay
    bne @plant
    jmp @pass
@plant:
    lda #$00
    sta _shot_on,x
    tya
    pha
    txa
    sec
    sbc #SHOTS
    jsr pusha
    pla
    sec
    sbc #$01
    jmp _fshot_on_plant
@stop:
    lda _shot_kind,x
    cmp #FSH_HAT
    beq @hat
    pha
    lda #$00
    sta _shot_on,x
    pla
    cmp #FSH_KNOCKED
    bne @burst
    jsr crack
@burst:
    ldx at
    jmp puff
@hat:
    lda _shot_t,x
    cmp #HAT_TURNS
    bcs @lost
    lda #HAT_ENDS               ; as long home as it was out
    sec
    sbc _shot_t,x
    sta _shot_t,x
    txa
    sec
    sbc #SHOTS
    tax
    jmp turn_back
@lost:
    lda #$00
    sta _shot_on,x
    rts

; A knocked seed that falls on hard ground leaves a crack, in a stage that has one.
crack:
    lda _stage_block+SH_NAMED+NB_CRACK
    beq @done
    lda _shot_vy,x
    beq @done
    bmi @done
    jsr own_place
    lda tmp3
    jsr pusha
    lda tmp4
    jsr pusha
    lda _stage_block+SH_NAMED+NB_CRACK
    jmp _map_set
@done:
    rts

; tmp3, tmp4 = column and row of the block at where, in the world. Keeps X and Y.
own_place:
    jsr world_x
    jsr column
    sta tmp3
    lda where
    and #$07
    sta tmp4
    rts

world_x:
    sty tmp2
    ldy at_x
    lda _shot_x,y
    sta pt_x
    lda _shot_x+1,y
    sta pt_x+1
    ldy tmp2
    rts

puff:
    jsr world_x
    lda _shot_y,x
    sta tmp2
    lda #BIT_PUFF
    jmp fx_here

; Finds the open block in which seed X takes root: tmp3 column, tmp4 row, A = LAND_. C is set when it cannot.
landing:
    jsr own_place
    lda _band_on
    beq @world
    lda tmp4
    cmp #LINE_ROWS
    bcc @machine
    lda _shot_was,x
    bmi @ground                 ; NOWHERE: the machine's grid did not have it, so it comes from above the ground
    and #$07
    cmp #LINE_ROWS
    bcc @ground
@world:
    lda where
    eor _shot_was,x
    sta tmp1
    and #$07
    beq @side
    lda tmp1
    and #$f8
    beq @upright
    lda _shot_was,x             ; both have changed: the wall may be beside where it was, or the ground under it
    and #$07
    sta tmp1
    lda where
    and #$f8
    ora tmp1
    jsr solid_at
    bpl @under
    and #ACT_SOFT
    beq @cannot
    lda tmp1
    sta tmp4
    bpl @side
@under:
    lda _shot_was,x
    and #$f8
    ora tmp4
    jsr solid_at
    bpl @side
    and #ACT_SOFT
    beq @cannot
@upright:
    lda _shot_vy,x
    bmi @cannot
@ground:
    dec tmp4
    bmi @cannot
    lda #LAND_GROUND
    clc
    rts
@side:
    lda _shot_was,x
    and #$f8
    sta tmp1
    lda where
    and #$f8
    sec
    sbc tmp1
    cmp #8
    beq @right
    inc tmp3
    lda #LAND_WALL_L
    clc
    rts
@right:
    dec tmp3
    lda #LAND_WALL_R
    clc
    rts
@machine:
    lda _shot_was,x
    and #$07
    beq @cannot
    sec
    sbc #$01
    cmp #BAND_ROWS
    bcs @cannot
    sta tmp4
    lda _shot_was,x
    lsr a
    lsr a
    lsr a
    sec
    sbc #4
    cmp #BAND_COLS
    bcs @cannot
    sta tmp3
    lda #LAND_BAND
    clc
    rts
@cannot:
    sec
    rts

; A = ring index; returns its ACT_ bits. Keeps X.
solid_at:
    tay
    lda map_ring,y
    tay
    lda _stage_block+SB_ACT,y
    rts

; ---- Dandelion ---- one tuft a frame turns toward the nearest enemy on the screen

home:
    ldx turn
    inx
    cpx #SHOTS
    bcc @one
    ldx #$00
@one:
    stx turn
    lda _shot_on,x
    beq @done
    lda _shot_kind,x
    cmp #SEED_DANDELION
    bne @done
    lda #NOWHERE
    sta tmp1
    sta tmp2
    ldy #FOES - 1
@foe:
    lda _foe_kind,y
    beq @far
    lda _foe_flags,y
    and #FF_SAFE
    bne @far
    lda foe_sxh,y
    bne @far
    lda foe_sx,y
    sec
    sbc shot_sx,x
    bcs @ahead
    eor #$ff
    adc #$01
@ahead:
    cmp tmp1
    bcs @far
    sta tmp1
    sty tmp2
@far:
    dey
    bpl @foe
    ldy tmp2
    bmi @done
    lda foe_sx,y
    cmp shot_sx,x
    lda _shot_vx,x
    jsr @bend
    sta _shot_vx,x
    lda _foe_y,y
    sec
    sbc #MIDDLE
    cmp _shot_y,x
    lda _shot_vy,x
    jsr @bend
    bne @some
    lda #$01                    ; a speed of 0 would skip the way down and up
@some:
    sta _shot_vy,x
@done:
    rts
@bend:                          ; speed A goes up when C is set, else down, twice as fast while it goes the wrong way
    bcc @less
    bpl @more
    clc
    adc #TURN_BY
@more:
    clc
    adc #TURN_BY
    bmi @bent
    cmp _seed_tab+SD_SPEED+SEED_DANDELION
    bcc @bent
    lda _seed_tab+SD_SPEED+SEED_DANDELION
    rts
@less:
    bmi @fewer
    sec
    sbc #TURN_BY
@fewer:
    sec
    sbc #TURN_BY
    bpl @bent
    pha
    clc
    adc _seed_tab+SD_SPEED+SEED_DANDELION
    pla
    bcs @bent
    lda #$00
    sec
    sbc _seed_tab+SD_SPEED+SEED_DANDELION
@bent:
    rts

; ---- New shots ----

; unsigned char __fastcall__ shot_fire(unsigned char seed, unsigned char aim)
_shot_fire:
    sta aim
    jsr popa
    sta kind
    lda #$00
    ldy #SHOTS - 1
@count:
    ldx _shot_on,y
    beq @unused
    clc
    adc #$01
@unused:
    dey
    bpl @count
    sta left
    ldx kind
    lda _seed_tab+SD_ALIVE,x
    sec
    sbc left
    beq @none
    bcc @none
    ldy #$01
    cpx #SEED_MUSTARD
    beq @fan
    cpx #SEED_DANDELION
    bne @few
@fan:
    ldy #FAN
@few:
    sty left
    cmp left
    bcs @ready
@none:
    lda #$00
    tax
    rts

@ready:
    lda #$00
    sta base_x
    sta base_y
    sta off_x
    sta off_y
    lda _seed_tab+SD_RISE,x
    cpx #SEED_DANDELION
    bne @spread
    lda #TUFTS_APART
@spread:
    sta spread
    ldy aim
    lda _seed_tab+SD_SPEED,x
    cpy #AIM_DIAG
    bne @speed
    lsr a
    lsr a
    sta tmp1
    lsr a
    lsr a
    clc
    adc tmp1
    eor #$ff
    sec
    adc _seed_tab+SD_SPEED,x    ; 11/16 of it each way
@speed:
    sta tmp1
    lda goes_x,y
    beq @no_x
    lda tmp1
    sta base_x
@no_x:
    lda goes_y,y
    beq @no_y
    bmi @rises
    lda tmp1
    sta base_y
    bne @no_y
@rises:
    lda #$00
    sec
    sbc tmp1
    sta base_y
@no_y:
    lda left
    cmp #$01
    beq @lob
    lda spread
    cpy #AIM_FWD
    beq @tall
    sta off_x
    cpy #AIM_DIAG
    bne @sides
@tall:
    sta off_y
    jmp @sides
@lob:
    cpy #AIM_DOWN
    beq @sides
    lda base_y
    sec
    sbc spread
    sta base_y
@sides:
    lda _hero_face
    beq @slots
    lda #$00
    sec
    sbc base_x
    sta base_x
    lda #$00
    sec
    sbc off_x
    sta off_x
@slots:
    lda _hero_x
    sta pt_x
    lda _hero_x+1
    sta pt_x+1
    ldy aim
    bne @up
    lda _hero_st
    cmp #HS_DUCK
    bne @up
    lda #DUCK_UP
    bne @height
@up:
    lda start_up,y
@height:
    eor #$ff
    sec
    adc _hero_y
    sta new_y
    jsr find
    ldx #SHOTS - 1
@slot:
    lda _shot_on,x
    bne @taken
    jsr @start
    dec left
    beq @fired
@taken:
    dex
    bpl @slot
@fired:
    lda #$01
    ldx #$00
    rts

@start:
    jsr fresh
    ldy kind
    lda _seed_tab+SD_GRAVITY,y
    sta shot_fall,x
    ldy at_x
    lda pt_x
    sta _shot_x,y
    lda pt_x+1
    sta _shot_x+1,y
    lda new_y
    sta _shot_y,x
    lda new_row
    sta shot_row,x
    lda new_was
    sta _shot_was,x
    ldy left                   ; of a fan the first goes one way, the second straight on, the last the other way
    cpy #FAN - 1
    beq @middle
    bcc @last
    lda base_x
    clc
    adc off_x
    sta _shot_vx,x
    lda base_y
    clc
    adc off_y
    jmp @steep
@last:
    lda base_x
    sec
    sbc off_x
    sta _shot_vx,x
    lda base_y
    sec
    sbc off_y
    jmp @steep
@middle:
    lda base_x
    sta _shot_vx,x
    lda base_y
@steep:
    sta _shot_vy,x
    rts

; Finds the row and the block of a new shot X. Keeps X.
settle:
    stx at
    jsr world_x
    lda _shot_y,x
    jsr find
    ldx at
    lda new_row
    sta shot_row,x
    lda new_was
    sta _shot_was,x
    rts

; new_was, new_row = ring index and row of the block at pt_x on line A.
find:
    jsr point
    bcs @on_map
    ldy #NOWHERE
@on_map:
    sty new_was
    tya
    bcc @told                   ; off the map the row is NOWHERE too
    and #$07
@told:
    sta new_row
    rts

; Clears slot X for a shot of this kind.
fresh:
    lda #$01
    sta _shot_on,x
    lda kind
    sta _shot_kind,x
    lda #$00
    sta _shot_t,x
    sta shot_xs,x
    sta shot_ys,x
    sta shot_fall,x
    sta shot_pull,x
    sta _shot_vx,x
    sta _shot_vy,x
    txa
    asl a
    sta at_x
    rts

; unsigned char __fastcall__ foe_shoot(unsigned char slot, unsigned char kind, unsigned char dir)
; Returns the shot's slot + 1, or 0 when none is free.
_foe_shoot:
    sta way
    jsr popa
    sta kind
    jsr popa
    sta left
    ldx #SHOTS
@find:
    lda _shot_on,x
    beq @free
    inx
    cpx #ALL
    bne @find
    lda #$00
    tax
    rts
@free:
    jsr fresh
    ldy left
    lda _foe_xl,y
    pha
    lda _foe_xh,y
    ldy at_x
    sta _shot_x+1,y
    pla
    sta _shot_x,y
    ldy left
    lda _foe_y,y
    sta _shot_y,x
    lda #PART_SPEED
    sta tmp1
    lda _foe_kind,y
    cmp #FOE_KINDS
    bcs @aimed
    tay
    lda _foe_tab+FT_SHOT_SPEED,y
    sta tmp1
    lda _foe_tab+FT_HEIGHT,y
    lsr a
    eor #$ff
    sec
    adc _shot_y,x
    sta _shot_y,x
@aimed:
    lda kind
    cmp #FSH_DROP
    bne @straight
    lda #DROP_FALL
    sta shot_fall,x
    lda #<(-DROP_RISE)
    sta _shot_vy,x
@straight:
    lda way
    beq @right
    cmp #FDIR_DOWN
    beq @down
    lda #$00
    sec
    sbc tmp1
    sta _shot_vx,x
    jmp @go
@right:
    lda tmp1
    sta _shot_vx,x
    jmp @go
@down:
    lda tmp1
    sta _shot_vy,x
@go:
    jsr settle
    txa
    sec
    sbc #SHOTS - 1
    ldx #$00
    rts
