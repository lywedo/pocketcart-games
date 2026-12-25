; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

.include "defs.inc"

.export _m_kind, _m_x, _m_y, _m_sub, _m_dir, _m_speed, _m_hp, _m_state, _m_timer, _m_flags
.export _m_ev, _m_hit, _m_next, _m_frame, _m_z
.export _slow_x, _slow_y, _slow_all
.export _j_state, _j_x, _j_y, _j_who, _j_cell, _j_awake
.export _move_all, _cell_free, _row_load, _mover_at, _way_best
.export shards_clear, shard_add, shard_drop, stat_row, cell_here, lost_pot, lost_by
.exportzp tick, shard_n, crowd

.import _field, _special, _foe_stats, _pot_tune, _jar_tune, _stage_rec, _path_home, _path_exit
.import field_put
.importzp has_streams

NOBODY      = $ff
TOP         = 32
HALF        = 8
GATES       = 6
PATCHES     = 8
STREAM      = 8                 ; sixteenths of a pixel a frame
AGAINST     = 3                 ; the least a walker makes against a stream, or a slow one would never arrive
POT_REACH   = 6                 ; half the pot's body
POT_LEAN    = 5                 ; how far the pot may lean over a cell that clay is set in
CLIMB       = 2
LID         = 9                 ; a carried jar's middle above its carrier's middle
LEFT_END    = 16
RIGHT_END   = 239
TOP_END     = 32
LOW_END     = 223

.segment "ZEROPAGE"
tick:           .res 1
me:             .res 1
dir:            .res 1
rang:           .res 1          ; the timer of this mover ended in this frame
at:             .res 1
goal:           .res 1
step:           .res 1
lane:           .res 1          ; the middle of the row or column that a mover goes along
along:          .res 1          ; the pot's place, counted from the field's edge, along its way and across it
across:         .res 1
front:          .res 1
shard_n:        .res 1
crowd:          .res 1          ; movers in the field, the pots too

.segment "BSS"
_m_kind:        .res MOVERS
_m_x:           .res MOVERS
_m_y:           .res MOVERS
_m_sub:         .res MOVERS
_m_dir:         .res MOVERS
_m_speed:       .res MOVERS
_m_hp:          .res MOVERS
_m_state:       .res MOVERS
_m_timer:       .res MOVERS
_m_flags:       .res MOVERS
_m_ev:          .res MOVERS
_m_hit:         .res MOVERS
_m_next:        .res MOVERS
_m_frame:       .res MOVERS
_m_z:           .res MOVERS
_slow_x:        .res 1
_slow_y:        .res 1
_slow_all:      .res 1
_j_state:       .res JARS
_j_x:           .res JARS
_j_y:           .res JARS
_j_who:         .res JARS
_j_cell:        .res JARS
_j_awake:       .res JARS
look:           .res 1
lost_pot:       .res 1          ; a glaze pot that a mover broke, until touch_step reports it
lost_by:        .res 1
shard_cell:     .res PATCHES
shard_time:     .res PATCHES

.segment "RODATA"
stat_row:
.repeat K_POT, n
    .byte n * FS_BYTES
.endrepeat

; By ground: what stops a mover on wheels or legs.
solid:
    .byte 0, 1, 1, 1, 1, 1, 1
    .byte 0, 0, 0, 0
    .byte 0, 1, 0, 1, 1

cell_step:      .byte 1, 16, <-1, <-16
pixel_x:        .byte 1, 0, <-1, 0
pixel_y:        .byte 0, 1, 0, <-1

; How high a hop may still be with so many frames to go.
arc:            .byte 0, 2, 4, 6, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 14, 14
ARC_LAST        = 15

wave:           .byte 3, 5, 7, 8, 7, 5, 3, 2

; By direction, in this order: walking frames of an enemy, then of the pot.
foe_frame:      .byte FR_SIDE, FR_DOWN, FR_SIDE, FR_UP
pot_frame:      .byte POT_SIDE, POT_DOWN, POT_SIDE, POT_UP

handlers:
    .addr nothing-1, enter-1, walk-1, chew-1, wait-1, dash-1, hop-1, fly-1, beaten-1

.segment "CODE"

; void move_all(void)
_move_all:
    inc tick
    jsr look_two
    jsr count_shards
    lda #$00
    sta crowd
    ldx #MOVERS - 1
@one:
    lda #$00
    sta _m_ev,x
    ldy _m_state,x
    beq @next
    inc crowd
    stx me
    sta rang
    lda _m_timer,x
    beq @still
    dec _m_timer,x
    bne @still
    inc rang
@still:
    cpy #MS_WALK
    bne @other
    cpx #FOE_SLOT
    bcc @other
    jsr dash                    ; an enemy that walks, without the detour
    ldx me
    dex
    bpl @one
@other:
    tya
    asl a
    tay
    jsr handle
    ldx me
@next:
    dex
    bpl @one

    ldx #JARS - 1
@jar:
    lda _j_state,x
    cmp #J_CARRIED
    beq @carried
    cmp #J_ON_LID
    bne @stays
@carried:
    ldy _j_who,x
    lda _m_x,y
    sta _j_x,x
    lda _m_y,y
    sec
    sbc _m_z,y
    sec
    sbc #LID
    sta _j_y,x
@stays:
    dex
    bpl @jar
nothing:
    rts

handle:
    lda handlers+1,y
    pha
    lda handlers,y
    pha
    rts

; X = mover. Gives the cell under its middle in Y and A.
cell_here:
    lda _m_x,x
    lsr a
    lsr a
    lsr a
    lsr a
    sta at
    lda _m_y,x
    sec
    sbc #TOP
    and #$f0
    ora at
    tay
    rts

raise_timer:
    lda rang
    beq nothing
    lda #ME_TIMER
raise:
    ora _m_ev,x
    sta _m_ev,x
    rts

walk:
    cpx #FOE_SLOT
    bcs dash
    jmp pot_walk
dash:
    lda rang
    beq @quiet
    jsr raise_timer
@quiet:
    ldy _m_dir,x
    cpy #DIR_NONE
    bcc foe_walk
stands:
    rts

wait:
    jsr raise_timer
    cpx #FOE_SLOT
    bcs stands
    jmp carry

fly:
    jsr raise_timer
    txa
    asl a
    asl a
    adc tick
    lsr a
    lsr a
    and #$07
    tay
    lda wave,y
    sta _m_z,x
    ldy _m_dir,x
    cpy #DIR_NONE
    bcc foe_walk
    rts

; An enemy goes to the middle of m_next along m_dir, and stands there with ME_CENTRE until Play gives it a new one.
; Y = direction.
foe_walk:
    sty dir
    lda _m_next,x
    asl a
    asl a
    asl a
    asl a
    ora #HALF
    sta goal
    lda _m_next,x
    and #$f0
    clc
    adc #TOP + HALF
    sta lane
    tya
    lsr a
    bcs @upright

    lda lane
    cmp _m_y,x
    beq @lined_y
    bcc @higher
    inc _m_y,x
    bcs @lined_y
@higher:
    dec _m_y,x
@lined_y:
    lda goal
    cmp #LEFT_END
    bcs @not_left
    lda #LEFT_END
    bne @goal_x
@not_left:
    cmp #RIGHT_END + 1
    bcc @goal_x
    lda #RIGHT_END
@goal_x:
    sta goal
    cmp _m_x,x
    beq @arrived_x
    jsr stride
    beq @rests
    jsr ahead
    bcs @rests
    lda dir
    bne @left
    lda _m_x,x
    clc
    adc step
    cmp goal
    bcc @set_x
    bcs @end_x
@left:
    lda _m_x,x
    sec
    sbc step
    cmp goal
    bcs @set_x
@end_x:
    lda goal
@set_x:
    sta _m_x,x
    tay
    lsr a
    lsr a
    and #FR_SIDE_2
    sta _m_frame,x
.assert FR_SIDE = 0 && FR_SIDE_2 = 1, error, "the steps to the side are worked out from the place"
    cpy goal
    bne @rests

@arrived_x:
    lda lane
    cmp _m_y,x
    bne @rests
@arrived:
    lda goal
    and #$0f
    cmp #HALF
    beq @centre
    lda #ME_EDGE
    jmp raise
@centre:
    lda #ME_CENTRE
    jmp raise
@rests:
    rts

@upright:
    ldy lane
    lda goal
    sty goal
    sta lane
    cmp _m_x,x
    beq @lined_x
    bcc @more_left
    inc _m_x,x
    bcs @lined_x
@more_left:
    dec _m_x,x
@lined_x:
    lda goal
    cmp #TOP_END
    bcs @not_up
    lda #TOP_END
    bne @goal_y
@not_up:
    cmp #LOW_END + 1
    bcc @goal_y
    lda #LOW_END
@goal_y:
    sta goal
    cmp _m_y,x
    beq @arrived_y
    jsr stride
    beq @rests
    jsr ahead
    bcs @rests
    lda dir
    cmp #DIR_UP
    beq @up
    lda _m_y,x
    clc
    adc step
    cmp goal
    bcc @set_y
    bcs @end_y
@up:
    lda _m_y,x
    sec
    sbc step
    cmp goal
    bcs @set_y
@end_y:
    lda goal
@set_y:
    sta _m_y,x
    ldy dir
    lda foe_frame,y
    sta _m_frame,x
    lda _m_y,x
    cmp goal
    bne @on_way
@arrived_y:
    lda lane
    cmp _m_x,x
    bne @on_way
    jmp @arrived
@on_way:
    rts

foe_steps:
    ldy _m_dir,x
    lda _m_x,x
    and #$04
    beq @first
    lda #FR_SIDE_2 - FR_SIDE
@first:
    cpy #DIR_RIGHT
    beq @side
    cpy #DIR_LEFT
    beq @side
    lda #$00
@side:
    clc
    adc foe_frame,y
    sta _m_frame,x
    rts

; May the enemy go on towards m_next? Carry set: no, and ME_BLOCKED is raised. Keeps X.
ahead:
    ldy _m_next,x
    cpy #CELLS
    bcs @outside
    lda _field,y
    beq @free
    tay
    lda solid,y
    beq @free
    lda _m_state,x
    cmp #MS_FLY
    beq @free
    sty front
    jsr cell_here
    cmp _m_next,x               ; it is in that cell already
    beq @free
    lda _m_next,x
    and #$0f
    beq @outside
    cmp #$0f
    beq @outside
    lda _m_state,x
    cmp #MS_DASH
    bne @stop
    lda front
    cmp #G_WET
    beq @burst
    cmp #G_CRACKED
    bne @stop
@burst:
    ldy _m_next,x
    lda #G_FLOOR
    jsr field_put
    ldx me
@free:
    clc
    rts
@outside:
    lda _m_state,x
    cmp #MS_FLY
    beq @free
    lda #G_BRICK
    sta front
    jsr cell_here
    ldy #GATES
@gate:
    cmp _stage_rec+SR_GATE-1,y
    beq @free
    dey
    bne @gate
@stop:
    lda front
    sta _m_hit,x
    lda #ME_BLOCKED
    jsr raise
    sec
    rts

; Sets step to the pixels of this frame, and Z when there are none. dir = the way it goes. Keeps X.
stride:
    lda _m_flags,x
    and #MF_JAR | MF_SLOW
    ora has_streams
    bne @special
    lda _m_speed,x
    clc
    adc _m_sub,x
    cmp #16
    bcs @pixels
    sta _m_sub,x
    lda #$00
    sta step
    rts
@pixels:
    sbc #16
    cmp #16
    bcs @fast
    sta _m_sub,x
    lda #$01
    sta step
    rts
@fast:
    lda _m_speed,x
    bne @add
@special:
    lda _m_flags,x
    and #MF_JAR | MF_SLOW
    beq @whole
    cmp #MF_JAR | MF_SLOW
    beq @quarter
    lda _m_speed,x
    lsr a
    jmp @flow
@quarter:
    lda _m_speed,x
    lsr a
    lsr a
    jmp @flow
@whole:
    lda _m_speed,x
@flow:
    ldy has_streams
    beq @add
    sta step
    lda _m_state,x
    cmp #MS_FLY
    beq @dry
    jsr cell_here
    lda _field,y
    sec
    sbc #G_RIGHT
    cmp #4
    bcs @dry
    eor dir
    beq @with
    cmp #$02
    bne @dry
    lda step
    sec
    sbc #STREAM
    bcc @least
    cmp #AGAINST
    bcs @add
@least:
    lda #AGAINST
    bne @add
@with:
    lda step
    adc #STREAM                 ; carry is clear: sbc and cmp above left it so
    bne @add
@dry:
    lda step
@add:
    clc
    adc _m_sub,x
    tay
    and #$0f
    sta _m_sub,x
    tya
    lsr a
    lsr a
    lsr a
    lsr a
    sta step
    rts

; A pot that stands on a stream is carried half a pixel a frame: to the middle of its lane, then along it up to a wall.
carry:
    lda has_streams
    beq @stays
    jsr cell_here
    lda _field,y
    sec
    sbc #G_RIGHT
    cmp #4
    bcs @stays
    sta dir
    sty front
    lda _m_sub,x
    adc #STREAM
    sta _m_sub,x
    cmp #16
    bcc @stays
    sbc #16
    sta _m_sub,x
    lda dir
    lsr a
    lda _m_y,x
    bcc @beside
    lda _m_x,x
@beside:
    and #$0f
    cmp #HALF
    beq @in_lane
    lda dir
    and #$01
    eor #$01
    bcc @aside
    ora #$02
@aside:
    sta dir
    jmp @go
@stays:
    rts
@in_lane:
    lda dir
    lsr a
    lda _m_x,x
    bcc @flat
    lda _m_y,x
@flat:
    and #$0f
    cmp #HALF
    beq @ahead
    lda #$00
    rol a
    asl a
    eor dir
    and #$02
    beq @go                     ; not yet on the middle of its cell
@ahead:
    ldy dir
    lda front
    clc
    adc cell_step,y
    cmp #CELLS
    bcs @done
    tay
    lda _field,y
    tay
    lda solid,y
    bne @done
@go:
    ldy dir
    lda _m_x,x
    clc
    adc pixel_x,y
    sta _m_x,x
    lda _m_y,x
    clc
    adc pixel_y,y
    sta _m_y,x
@done:
    rts

enter:
    lda rang
    bne @inside
    lda tick
    lsr a
    bcs @drawn
    ldy _m_dir,x
    lda _m_x,x
    clc
    adc pixel_x,y
    sta _m_x,x
    lda _m_y,x
    clc
    adc pixel_y,y
    sta _m_y,x
@drawn:
    jmp foe_steps
@inside:
    jsr to_middle
    ldy _m_kind,x
    lda stat_row,y
    tay
    lda _foe_stats+FS_MIND,y
    cmp #MIND_FLY
    beq @wings
    lda #MS_WALK
    bne @state
@wings:
    lda #MS_FLY
@state:
    sta _m_state,x
    lda #ME_CENTRE
    jmp raise

; Puts the mover on the middle of m_next.
to_middle:
    lda _m_next,x
    tay
    and #$f0
    clc
    adc #TOP + HALF
    sta _m_y,x
    tya
    asl a
    asl a
    asl a
    asl a
    ora #HALF
    sta _m_x,x
    lda #$00
    sta _m_sub,x
    rts

chew:
    lda rang
    beq @done
    jsr flatten
    bcs @wait
    lda #MS_WALK
    sta _m_state,x
    lda #ME_CHEWED
    jmp raise
@wait:
    lda #$01
    sta _m_timer,x
@done:
    rts

; Makes m_next floor when it is a wall or a glaze pot. Carry set: a broken glaze pot still waits for its report.
flatten:
    ldy _m_next,x
    lda _field,y
    beq @floor
    cmp #G_POT
    beq @pot
    cmp #G_CRACKED + 1
    bcs @floor
@put:
    lda #G_FLOOR
    jsr field_put
    ldx me
@floor:
    clc
    rts
@pot:
    lda lost_pot
    cmp #NO_CELL
    bne @later
    sty lost_pot
    stx lost_by
    beq @put
@later:
    sec
    rts

hop:
    lda _m_flags,x
    and #MF_JAR | MF_SLOW
    beq @live
    cmp #MF_JAR | MF_SLOW
    beq @both
    lda #$01
    bne @mask
@both:
    lda #$03
@mask:
    and tick
    beq @live
    inc _m_timer,x              ; this frame does not count
    rts
@live:
    lda rang
    bne @land
    ldy _m_timer,x
    cpy #ARC_LAST
    bcc @low
    ldy #ARC_LAST
@low:
    lda _m_z,x
    clc
    adc #CLIMB
    cmp arc,y
    bcc @high
    lda arc,y
@high:
    sta _m_z,x
    lda _m_speed,x
    clc
    adc _m_sub,x
    tay
    and #$0f
    sta _m_sub,x
    tya
    lsr a
    lsr a
    lsr a
    lsr a
    sta step
    beq @done
    lda _m_next,x
    asl a
    asl a
    asl a
    asl a
    ora #HALF
    ldy _m_x,x
    jsr close_in
    sta _m_x,x
    lda _m_next,x
    and #$f0
    clc
    adc #TOP + HALF
    ldy _m_y,x
    jsr close_in
    sta _m_y,x
@done:
    rts
@land:
    jsr flatten
    bcs @again
    jsr to_middle
    sta _m_z,x
    lda #MS_WALK
    sta _m_state,x
    lda #ME_LANDED | ME_CENTRE
    jmp raise
@again:
    inc _m_timer,x
    rts

; A = where to, Y = from where: gives the place step pixels nearer in A. Keeps X.
close_in:
    sta goal
    sty front
    cpy goal
    beq @there
    bcs @down
    lda front
    clc
    adc step
    bcs @there
    cmp goal
    bcc @got
@there:
    lda goal
@got:
    rts
@down:
    lda front
    sbc step
    bcc @there
    cmp goal
    bcc @there
    rts

beaten:
    lda #FR_HURT
    sta _m_frame,x
    lda rang
    beq @done
    lda #MS_OFF
    sta _m_state,x
    lda #ME_GONE
    jmp raise
@done:
    rts

; The pot moves freely, so it looks at two cells in front: the one of its own lane and the one it leans into.
pot_walk:
    jsr raise_timer
    ldy _m_dir,x
    cpy #DIR_NONE
    bcs @stands
    sty dir
    lda _m_speed,x
    bne @rolls
    jsr pot_steps
@stands:
    jmp carry
@rolls:
    jsr stride
    lda _m_y,x
    sec
    sbc #TOP
    sta across
    ldy _m_x,x
    sty along
    lda dir
    lsr a
    bcc @placed
    lda across
    sta along
    sty across
@placed:
    lda dir
    and #$02
    bne @back
    lda along
    clc
    adc step
    sta along
    clc
    adc #HALF - 1
    jmp @front
@back:
    lda along
    sec
    sbc step
    sta along
    sec
    sbc #HALF
@front:
    sta front

    lda across
    jsr in_front
    sta _m_hit,x
    bcs @wall
    lda across
    and #$0f
    sec
    sbc #HALF
    bcs @leans_on
    lda across
    sec
    sbc #POT_REACH
    jmp @other
@leans_on:
    lda across
    clc
    adc #POT_REACH - 1
@other:
    jsr in_front
    bcc @free
    sta _m_hit,x
    lda across
    and #$0f
    sec
    sbc #HALF
    bcs @far
    eor #$ff
    adc #$01
@far:
    cmp _pot_tune+PT_SLIDE_FROM
    beq @slides
    bcs @stuck
@slides:
    jsr line_up
    jsr back_off
    jmp @place
@wall:
    jsr line_up
@stuck:
    jsr back_off
    lda #ME_BLOCKED
    jsr raise
    jmp @place
@free:
    jsr line_up
@place:
    lda dir
    lsr a
    bcs @upright
    lda along
    sta _m_x,x
    lda across
    clc
    adc #TOP
    sta _m_y,x
    jmp pot_steps
@upright:
    lda across
    sta _m_x,x
    lda along
    clc
    adc #TOP
    sta _m_y,x

pot_steps:
    ldy dir
    lda _m_x,x
    clc
    adc _m_y,x
    and #$04
    beq @first
    lda #$01
@first:
    clc
    adc pot_frame,y
    sta _m_frame,x
    rts

; A = a place across the pot's way. Carry set when the cell there, at front, stops the pot; A = its ground. Keeps X.
in_front:
    sta goal
    lda dir
    lsr a
    bcs @upright
    lda goal
    and #$f0
    sta at
    lda front
    jmp @join
@upright:
    lda front
    and #$f0
    sta at
    lda goal
@join:
    lsr a
    lsr a
    lsr a
    lsr a
    ora at
    cmp #CELLS
    bcs @edge
    tay
    lda _field,y
    cmp #G_POT
    bne @ground
    lda _special,y
    cmp #BLK_POT_READY
    beq @passes
    lda #G_POT
@ground:
    tay
    lda solid,y
    beq @passes
    tya
    sec
    rts
@passes:
    lda #G_FLOOR
    clc
    rts
@edge:
    lda #G_BRICK
    sec
    rts

; Slides the pot towards the middle of its lane.
line_up:
    lda across
    and #$0f
    cmp #HALF
    beq @there
    bcs @high
    lda across
    clc
    adc _pot_tune+PT_SLIDE
    sta across
    and #$0f
    cmp #HALF
    bcc @there
    bcs @middle
@high:
    lda across
    sbc _pot_tune+PT_SLIDE
    sta across
    and #$0f
    cmp #HALF
    bcs @there
@middle:
    lda across
    and #$f0
    ora #HALF
    sta across
@there:
    rts

; Puts the pot's front against the cell that stops it.
back_off:
    lda dir
    and #$02
    bne @back
    lda front
    and #$f0
    sec
    sbc #HALF
    sta along
    rts
@back:
    lda front
    ora #$0f
    clc
    adc #HALF + 1
    sta along
    rts

; The light of the awake jar: two movers a frame.
look_two:
    jsr look_one
look_one:
    ldx look
    inx
    cpx #MOVERS
    bcc @mover
    ldx #$00
@mover:
    stx look
    lda _m_state,x
    beq @done
    cpx #FOE_SLOT
    bcc @light
    lda _slow_all
    bne @slow
@light:
    lda _slow_x
    beq @quick
    sec
    sbc _m_x,x
    bcs @right
    eor #$ff
    adc #$01
@right:
    cmp _jar_tune+JT_RANGE
    beq @near
    bcs @quick
@near:
    lda _slow_y
    sec
    sbc _m_y,x
    bcs @below
    eor #$ff
    adc #$01
@below:
    cmp _jar_tune+JT_RANGE
    beq @slow
    bcc @slow
@quick:
    lda _m_flags,x
    and #<~MF_SLOW
    sta _m_flags,x
@done:
    rts
@slow:
    lda _m_flags,x
    ora #MF_SLOW
    sta _m_flags,x
    rts

shards_clear:
    lda #NO_CELL
    ldx #PATCHES - 1
@one:
    sta shard_cell,x
    dex
    bpl @one
    sta lost_pot
    lda #$00
    sta shard_n
    sta crowd
    sta tick
    sta look
    rts

count_shards:
    lda shard_n
    beq @done
    lda tick
    and #PATCHES - 1
    tax
    ldy shard_cell,x
    cpy #NO_CELL
    beq @done
    dec shard_time,x
    bne @done
    lda #G_FLOOR
    jmp field_put
@done:
    rts

; Y = the cell of new shards. Keeps Y.
shard_add:
    lda #NO_CELL
    ldx #PATCHES - 1
@free:
    cmp shard_cell,x
    beq @use
    dex
    bpl @free
    tya                         ; none is free: the oldest patch becomes floor, which frees its place
    pha
    ldy #PATCHES - 1
    ldx #PATCHES - 2
@older:
    lda shard_time,x
    cmp shard_time,y
    bcs @younger
    txa
    tay
@younger:
    dex
    bpl @older
    lda shard_cell,y
    tay
    lda #G_FLOOR
    jsr field_put
    pla
    tay
    jmp shard_add
@use:
    tya
    sta shard_cell,x
    lda #SHARD_TIME
    sta shard_time,x
    inc shard_n
    rts

; Y = a cell whose shards are gone. Keeps X and Y.
shard_drop:
    txa
    pha
    tya
    ldx #PATCHES - 1
@one:
    cmp shard_cell,x
    beq @found
    dex
    bpl @one
    bmi @done
@found:
    lda #NO_CELL
    sta shard_cell,x
    dec shard_n
@done:
    pla
    tax
    rts

; unsigned char __fastcall__ cell_free(unsigned char cell)
_cell_free:
    sta at
    jsr claimed
    lda #$00
    tax
    rol a
    eor #$01
    rts

; Carry set: a big enemy has the cell in at, or is on its way to it. Keeps X.
claimed:
    ldy #MOVERS - 1
    lda at
@one:
    cmp _m_next,y
    beq @same
@next:
    dey
    cpy #FOE_SLOT - 1
    bne @one
    clc
    rts
@same:
    lda _m_state,y
    beq @not_it
    lda _m_flags,y
    lsr a
    bcc @not_it
    rts
@not_it:
    lda at
    jmp @next

; unsigned char __fastcall__ way_best(unsigned char mover)
; The way from m_next with the lowest number in the mover's map. A tie goes to the way it has. DIR_NONE: all are shut.
_way_best:
    tax
    lda #NO_WAY
    sta goal
    lda #DIR_NONE
    sta dir
    ldy #DIR_UP
@way:
    sty front
    lda _m_next,x
    clc
    adc cell_step,y
    cmp #CELLS
    bcs @next
    sta at
    tay
    lda _m_flags,x
    and #MF_JAR
    beq @home
    lda _path_exit,y
    bcc @number                 ; always
@home:
    lda _path_home,y
@number:
    cmp goal
    bcc @lower
    bne @next
    cmp #NO_WAY
    beq @next
    lda front
    cmp _m_dir,x
    bne @next
    lda goal
@lower:
    sta step
    lda _m_flags,x
    lsr a
    bcc @take
    jsr claimed
    bcs @next
@take:
    lda step
    sta goal
    lda front
    sta dir
@next:
    ldy front
    dey
    bpl @way
    lda dir
    ldx #$00
    rts
.assert MF_BIG = 1, error, "claims look at bit 0 of the flags"

; unsigned char __fastcall__ row_load(unsigned char cell)
_row_load:
    sta at
    ldy #$00
    ldx #MOVERS - 1
@one:
    lda _m_state,x
    beq @next
    lda _m_flags,x
    lsr a
    bcc @next
    lda _m_next,x
    eor at
    and #$f0
    bne @next
    iny
@next:
    dex
    cpx #FOE_SLOT - 1
    bne @one
    tya
    ldx #$00
    rts

; unsigned char __fastcall__ mover_at(unsigned char cell). Whoever is in the air does not touch the cell.
_mover_at:
    tay
    and #$f0
    clc
    adc #TOP + HALF
    sta at
    tya
    asl a
    asl a
    asl a
    asl a
    ora #HALF
    sta goal
    ldx #$00
@one:
    lda _m_state,x
    beq @next
    cmp #MS_HOP
    bcs @next
    lda #POT_LEAN
    cpx #FOE_SLOT
    bcc @size
    ldy _m_kind,x
    lda stat_row,y
    tay
    lda _foe_stats+FS_HALF,y
@size:
    clc
    adc #HALF
    sta front
    lda at
    sec
    sbc _m_y,x
    bcs @below
    eor #$ff
    adc #$01
@below:
    cmp front
    bcs @next
    lda goal
    sec
    sbc _m_x,x
    bcs @right
    eor #$ff
    adc #$01
@right:
    cmp front
    bcs @next
    txa
    ldx #$00
    rts
@next:
    inx
    cpx #MOVERS
    bne @one
    lda #NOBODY
    ldx #$00
    rts
