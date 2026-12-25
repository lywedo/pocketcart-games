; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
;
; The algorithm of SPEC.md section 7.5. A row is skipped when neither it nor a row beside it has changed since its
; last turn: such a row cannot change, so the finished map is the same and only arrives sooner.

.include "defs.inc"

.export _path_home, _path_exit, _goal_n, _goal_cell
.export _path_dirty, _path_step, _path_build_now, path_cost
.exportzp path_want

.import _field, _step_cost, _stage_rec
.importzp crowd

ROWS      = CELLS / 16
LAST_COL  = 14
GATES     = 6
COPY_COST = 2                   ; a finished map is copied in one go and costs as much as two rows
PATIENCE  = 6                   ; how many busy frames in a row a finished map may wait
CROWDED   = 7                   ; the pot and six enemies
FARTHEST  = 254
LONG      = 224                 ; no finite step_cost may be above FARTHEST - LONG

.enum
    IDLE
    HOME_START
    HOME_ROWS
    HOME_COPY
    EXIT_START
    EXIT_ROWS
    EXIT_COPY
.endenum

.segment "ZEROPAGE"
path_want:      .res 1
phase:          .res 1
credit:         .res 1
row_end:        .res 1
changed:        .res 1

; Nothing here is needed between two stages: cards run code in this memory, and path_build_now makes it all again.
.segment "XPATH"
_path_home:     .res CELLS
_path_exit:     .res CELLS
guard:          .res 16         ; the rows above and below the field: always NO_WAY
work:           .res CELLS
guard_low:      .res 16
todo:           .res ROWS
path_cost:      .res CELLS      ; step_cost of every cell; field_put keeps it
todo_n:         .res 1
long:           .res 1
row:            .res 1
going_up:       .res 1
waited:         .res 1

.segment "BSS"
_goal_n:        .res 1
_goal_cell:     .res 8

.segment "CODE"

; void path_dirty(void)
_path_dirty:
    lda #$01
    sta path_want
    rts

; void path_build_now(void). Picture off: it takes several frames.
_path_build_now:
    ldx #15
    lda #NO_WAY
@guards:
    sta guard,x
    sta guard_low,x
    dex
    bpl @guards
    ldx #CELLS - 16
@sides:
    lda #NO_WAY
    sta work,x
    sta work+15,x
    sta _path_home,x
    sta _path_home+15,x
    sta _path_exit,x
    sta _path_exit+15,x
    txa
    sec
    sbc #16
    tax
    bcs @sides
    ldx #CELLS
@costs:
    ldy _field-1,x
    lda _step_cost,y
    sta path_cost-1,x
    dex
    bne @costs
    lda #$01
    sta path_want
    lda #IDLE
    sta phase
@more:
    lda #COPY_COST
    jsr _path_step
    lda phase
    ora path_want
    bne @more
    rts

; void __fastcall__ path_step(unsigned char rows). In a crowd two rows become one: the frame is full enough.
_path_step:
    cmp #COPY_COST
    bne @as_told
    ldy crowd
    cpy #CROWDED
    bcc @as_told
    lda #$01
@as_told:
    sta credit
next_phase:
    lda phase
    beq idle
    cmp #HOME_ROWS
    beq rows
    cmp #EXIT_ROWS
    beq rows
    cmp #HOME_COPY
    beq to_copy
    cmp #EXIT_COPY
    bne start
to_copy:
    jmp copy
idle:
    lda path_want
    beq rest
    lda #$00
    sta path_want
    lda #HOME_START
    sta phase
start:
    jsr begin
    inc phase
spend:
    dec credit
    bne next_phase
rest:
    rts

rows:
    lda todo_n
    bne @work
    sta waited
    inc phase
    bne next_phase
@work:
    ldx row
@seek:
    lda going_up
    bne @up
    inx
    cpx #ROWS
    bcc @here
    inc going_up
    ldx #ROWS
@up:
    dex
    bpl @here
    lda #$00
    sta going_up
    tax
@here:
    lda todo,x
    beq @seek
    stx row
    dec todo,x
    dec todo_n
    jsr sweep_row
    lda changed
    beq spend
    ldx row
    beq @below
    dex
    jsr want_row
    ldx row
@below:
    inx
    cpx #ROWS
    bcs spend
    jsr want_row
    jmp spend

want_row:
    lda todo,x
    bne @known
    inc todo,x
    inc todo_n
@known:
    rts

; X = row. From left to right with all four neighbours, then back: on the way back only the right one is new.
; A sum above 255 is thrown away. It can only be a real way when a number is LONG or more; then sweep_long does it all.
sweep_row:
    lda #$00
    sta changed
    lda long
    beq @fast
    jmp sweep_long
@fast:
    txa
    asl a
    asl a
    asl a
    asl a
    tax
.repeat LAST_COL, n
    lda work+1+n-16,x
    cmp work+1+n+16,x
    bcc :+
    lda work+1+n+16,x
:   cmp work+1+n+1,x
    bcc :+
    lda work+1+n+1,x
:   cmp work+1+n-1,x
    bcc :+
    lda work+1+n-1,x
:   clc
    adc path_cost+1+n,x
    bcs :+
    cmp work+1+n,x
    bcs :+
    sta work+1+n,x
    ora changed
    sta changed
:
.endrepeat
.repeat LAST_COL, n
    lda work+LAST_COL-n+1,x
    clc
    adc path_cost+LAST_COL-n,x
    bcs :+
    cmp work+LAST_COL-n,x
    bcs :+
    sta work+LAST_COL-n,x
    ora changed
    sta changed
:
.endrepeat
    lda changed
    cmp #LONG
    bcc @short
    inc long
    ldx #ROWS - 1
@again:
    jsr want_row
    dex
    bpl @again
@short:
    rts

; X = row.
sweep_long:
    txa
    asl a
    asl a
    asl a
    asl a
    tax
    inx
    adc #LAST_COL + 1
    sta row_end
@right:
    lda work-16,x
    cmp work+16,x
    bcc @above
    lda work+16,x
@above:
    cmp work+1,x
    bcc @not_right
    lda work+1,x
@not_right:
    cmp work-1,x
    bcc @not_left
    lda work-1,x
@not_left:
    ldy _field,x
    clc
    adc _step_cost,y
    bcs @far_right
    cmp #NO_WAY
    beq @far_right
@try_right:
    cmp work,x
    bcs @kept_right
    sta work,x
    inc changed
@kept_right:
    inx
    cpx row_end
    bne @right

    dex
    lda #LAST_COL
    sta row_end
@left:
    ldy _field,x
    lda work+1,x
    clc
    adc _step_cost,y
    bcs @far_left
    cmp #NO_WAY
    beq @far_left
@try_left:
    cmp work,x
    bcs @kept_left
    sta work,x
    inc changed
@kept_left:
    dex
    dec row_end
    bne @left
    rts

@far_right:
    jsr too_far
    jmp @try_right
@far_left:
    jsr too_far
    jmp @try_left

; A = the low byte of neighbour + cost, which is 255 or more; carry set; Y = ground.
; Gives NO_WAY when either was NO_WAY, else the largest number of the map.
too_far:
    adc #$00
    cmp _step_cost,y
    beq @no_way
    lda _step_cost,y
    cmp #NO_WAY
    beq @no_way
    lda #FARTHEST
    rts
@no_way:
    lda #NO_WAY
    rts

; Empties the work map and puts the goals of this phase in.
begin:
    lda #NO_WAY
    ldx #LAST_COL
@column:
.repeat ROWS, n
    sta work+n*16,x
.endrepeat
    dex
    bne @column
    lda #$00
    ldx #ROWS - 1
@rows:
    sta todo,x
    dex
    bpl @rows
    sta todo_n
    sta going_up
    sta long
    stx row                     ; one above the first row
    lda phase
    cmp #HOME_START
    bne @exit
    ldy _goal_n
    beq @done
@goal:
    lda _goal_cell-1,y
    jsr put_goal
    dey
    bne @goal
@done:
    rts
@exit:
    ldy #GATES
@gate:
    lda _stage_rec+SR_GATE-1,y
    cmp #NO_CELL
    beq @none
    jsr put_goal
@none:
    dey
    bne @gate
    rts

; A = cell. Keeps Y.
put_goal:
    tax
    lda #$00
    sta work,x
    txa
    lsr a
    lsr a
    lsr a
    lsr a
    tax
    jsr want_row
    inx
    cpx #ROWS
    bcs @last
    jsr want_row
@last:
    dex
    beq @first
    dex
    jmp want_row
@first:
    rts

.macro COPY_MAP to
    ldx #LAST_COL
:
    .repeat ROWS, n
    lda work+n*16,x
    sta to+n*16,x
    .endrepeat
    dex
    bne :-
.endmacro

copy:
    lda credit
    cmp #COPY_COST
    bcs @now
    lda waited
    cmp #PATIENCE
    bcs @now
    inc waited
    rts
@now:
    lda phase
    cmp #HOME_COPY
    bne @exit
    COPY_MAP _path_home
    inc phase
    rts
@exit:
    COPY_MAP _path_exit
    lda #IDLE
    sta phase
    rts
