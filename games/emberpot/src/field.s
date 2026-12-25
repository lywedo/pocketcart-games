; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

.include "defs.inc"

.export _field, _under, _special, _field_waiting
.export _field_load, _field_set, _field_redraw, _field_flush, _field_row, _row_n
.export _cover_on, _cover_x0, _cover_x1, _cover_y0, _cover_y1
.export _log_n, _log_cell, _log_ground
.export field_put, field_full, covered
.exportzp has_streams

.import popa
.import _pc_vbuf
.importzp _pc_vbuf_len
.import _ground_block, _block_tile, _block_pal, _step_cost, _stage_rec
.import shards_clear, shard_add, shard_drop, draw_reset, path_cost
.importzp path_want

PPU_STATUS = $2002
PPU_ADDR   = $2006
PPU_DATA   = $2007
COLOURS_HI = $23
COLOURS_LO = $c0

RING       = 32                 ; a power of two
CELL_BYTES = 14                 ; two entries of two tiles and one colour byte
ROW_BYTES  = 23                 ; two entries of six tiles and two colour bytes
A_FRAME    = 4
VBUF_ROOM  = PC_VBUF_SIZE - 1   ; the last byte is the end mark
RULES      = $ff
FIRST_COL  = 1
LAST_COL   = 14

.segment "ZEROPAGE"
cell:           .res 1
block:          .res 1
hi:             .res 1
lo:             .res 1
new:            .res 1
corner:         .res 1          ; which quarter of its colour byte a cell has
left:           .res 1
keep_x:         .res 1
has_streams:    .res 1

.segment "XBSS"
_field:         .res CELLS
_under:         .res CELLS
_special:       .res CELLS
waiting:        .res CELLS
ring:           .res RING
colours:        .res 64

.segment "BSS"
_field_waiting: .res 1
_row_n:         .res 1
_cover_on:      .res 1
_cover_x0:      .res 2
_cover_x1:      .res 2
_cover_y0:      .res 2
_cover_y1:      .res 2
_log_n:         .res 1
_log_cell:      .res 8
_log_ground:    .res 8
ring_first:     .res 1
whole_at:       .res 1          ; the next cell of a full redraw; CELLS when there is none
field_full:     .res 1          ; how often the ring was full: 0 in every healthy run
first:          .res 1
count:          .res 1
at_top:         .res 1
at_low:         .res 1
colour_at:      .res 1

.segment "RODATA"
row_hi:         .byte $20, $20, $21, $21, $21, $21, $22, $22, $22, $22, $23, $23
row_lo:         .byte $80, $c0, $00, $40, $80, $c0, $00, $40, $80, $c0, $00, $40
row_colour:     .byte 8, 8, 16, 16, 24, 24, 32, 32, 40, 40, 48, 48
corner_rest:    .byte $fc, $f3, $cf, $3f
corner_bits:    .byte $00, $01, $02, $03, $00, $04, $08, $0c
                .byte $00, $10, $20, $30, $00, $40, $80, $c0

.segment "CODE"

; Y = cell. Gives the block to show in A and keeps Y.
block_of:
    lda _special,y
    bne @done
    ldx _field,y
    beq @floor
    lda _ground_block,x
    cpx #G_BAKED + 1
    bcs @done
    sta block
    tya
    lsr a
    lsr a
    lsr a
    lsr a
    sty cell
    eor cell
    lsr a                       ; carry: column + row is odd, so the wall has its second look
    lda block
    adc #$00
@done:
    rts
@floor:
    lda _under,y
    rts

; Y = cell, X = its row. Sets hi, lo, corner and colour_at; keeps X and Y.
locate:
    lda row_hi,x
    sta hi
    tya
    and #$0f
    asl a
    ora row_lo,x
    sta lo
    tya
    and #$0f
    lsr a
    php
    clc
    adc row_colour,x
    sta colour_at
    txa
    and #$01
    plp
    rol a
    sta corner
    rts

; A = block for the corner of the colour byte at colour_at. Gives the byte in new and X = colour_at.
; Z is set when the byte stays as it was.
recolour:
    tax
    lda corner
    asl a
    asl a
    ora _block_pal,x
    tay
    lda corner_bits,y
    sta new
    ldy corner
    ldx colour_at
    lda colours,x
    and corner_rest,y
    ora new
    sta new
    cmp colours,x
    sta colours,x
    rts

.macro CORNERS table
    lda table,y
    sta _pc_vbuf+3,x
    lda table+1,y
    sta _pc_vbuf+4,x
    lda table+2,y
    sta _pc_vbuf+8,x
    lda table+3,y
    sta _pc_vbuf+9,x
.endmacro

; Y = cell. The queue must have CELL_BYTES free; the caller writes the end mark.
put_cell:
    jsr block_of
    sta block
    tya
    lsr a
    lsr a
    lsr a
    lsr a
    tax
    jsr locate
    ldx _pc_vbuf_len
    lda hi
    sta _pc_vbuf,x
    sta _pc_vbuf+5,x
    lda lo
    sta _pc_vbuf+1,x
    ora #$20
    sta _pc_vbuf+6,x
    lda #$02
    sta _pc_vbuf+2,x
    sta _pc_vbuf+7,x
    lda block
    asl a
    asl a
    tay
    bcs @second_page
    CORNERS _block_tile
    jmp @colour
@second_page:
    CORNERS _block_tile+256
@colour:
    txa
    clc
    adc #10
    sta _pc_vbuf_len
    lda block
    jsr recolour
    beq @done
    txa
    ldx _pc_vbuf_len
    ora #COLOURS_LO
    sta _pc_vbuf+1,x
    lda #COLOURS_HI
    sta _pc_vbuf,x
    lda #$01
    sta _pc_vbuf+2,x
    lda new
    sta _pc_vbuf+3,x
    txa
    clc
    adc #4
    sta _pc_vbuf_len
@done:
    rts

end_mark:
    ldx _pc_vbuf_len
    lda #$00
    sta _pc_vbuf,x
    rts

; Y = cell. Carry is set when the cell lies in a cover box. Keeps Y.
covered:
    ldx _cover_on
    beq @no
@box:
    tya
    and #$0f
    cmp _cover_x0-1,x
    bcc @next
    clc
    sbc _cover_x1-1,x
    bpl @next
    tya
    lsr a
    lsr a
    lsr a
    lsr a
    cmp _cover_y0-1,x
    bcc @next
    clc
    sbc _cover_y1-1,x
    bmi @yes
@next:
    dex
    bne @box
@no:
    clc
    rts
@yes:
    sec
    rts

; void field_flush(void)
_field_flush:
    lda #A_FRAME
    sta left
@next:
    lda _pc_vbuf_len
    cmp #VBUF_ROOM - CELL_BYTES + 1
    bcs @done
    lda _field_waiting
    beq @whole
    dec _field_waiting
    ldx ring_first
    ldy ring,x
    inx
    txa
    and #RING - 1
    sta ring_first
    lda #$00
    sta waiting,y
@draw:
    lda _cover_on
    beq @bare
    jsr covered
    bcs @next                   ; the Cat lies there; field_row(cell, 0xFF) shows the cell afterwards
@bare:
    jsr put_cell
    dec left
    bne @next
@done:
    jmp end_mark
@whole:
    ldy whole_at
    cpy #CELLS
    bcs @done
    inc whole_at
    tya
    and #$0f
    beq @whole
    cmp #LAST_COL + 1
    beq @whole
    bne @draw

; void __fastcall__ field_set(unsigned char cell, unsigned char ground)
_field_set:
    pha
    jsr popa
    tay
    pla

; A = ground, Y = cell. Changes A, X and Y.
field_put:
    cmp _field,y
    beq queued
    sta new
    ldx _field,y
    sta _field,y
    cpx #G_SHARDS
    bne @cost
    jsr shard_drop
@cost:
    ldx new
    lda _step_cost,x
    cmp path_cost,y
    beq @log
    sta path_cost,y
    lda #$01
    sta path_want
@log:
    lda _log_n
    inc _log_n
    and #$07
    tax
    tya
    sta _log_cell,x
    lda new
    sta _log_ground,x
    cmp #G_SHARDS
    bne queue
    jsr shard_add

; Y = cell. Keeps X and Y, but not when the ring is full.
queue:
    lda waiting,y
    bne queued
    lda _field_waiting
    cmp #RING
    bcs ring_full
    inc _field_waiting
    adc ring_first
    and #RING - 1
    stx keep_x
    tax
    tya
    sta ring,x
    lda #$01
    sta waiting,y
    ldx keep_x
queued:
    rts

ring_full:
    inc field_full
    lda #$00
    sta whole_at
    sta _field_waiting
    tax
@forget:
    sta waiting,x
    inx
    cpx #CELLS
    bne @forget
    rts

; void __fastcall__ field_redraw(unsigned char cell)
_field_redraw:
    tay
    jmp queue

; unsigned char __fastcall__ field_row(unsigned char cell, unsigned char first)
_field_row:
    sta first
    jsr popa
    tay
    lda _pc_vbuf_len
    cmp #VBUF_ROOM - ROW_BYTES + 1
    bcc @room
    lda #$00
    tax
    rts
@room:
    lda _row_n
    sta left
    tya
    and #$0f
    bne @inside
    iny                         ; column 0 is left out
    dec left
    beq @none
    lda first
    cmp #RULES
    beq @inside
    inc first
@inside:
    tya
    and #$0f
    eor #$0f                    ; the columns from this one to the last
    beq @none
    cmp left
    bcs @fits
    sta left
@fits:
    jsr put_row
@none:
    ldx #$00
    lda #$01
    rts

; Y = the first cell, left = how many, first = their block or RULES.
put_row:
    tya
    lsr a
    lsr a
    lsr a
    lsr a
    tax
    jsr locate
    lda left
    asl a
    sta count
    ldx _pc_vbuf_len
    lda hi
    sta _pc_vbuf,x
    lda lo
    sta _pc_vbuf+1,x
    lda count
    sta _pc_vbuf+2,x
    inx
    inx
    inx
    stx at_top
    txa
    clc
    adc count
    tax
    lda hi
    sta _pc_vbuf,x
    lda lo
    ora #$20
    sta _pc_vbuf+1,x
    lda count
    sta _pc_vbuf+2,x
    inx
    inx
    inx
    stx at_low
    txa
    clc
    adc count
    tax
    lda #COLOURS_HI
    sta _pc_vbuf,x
    lda colour_at
    ora #COLOURS_LO
    sta _pc_vbuf+1,x
    stx _pc_vbuf_len
@one:
    lda first
    cmp #RULES
    beq @rules
    inc first
    bne @got
@rules:
    jsr block_of
@got:
    sta block
    sty cell
    asl a
    asl a
    tay
    ldx at_top
    bcs @second_page
    lda _block_tile,y
    sta _pc_vbuf,x
    lda _block_tile+1,y
    sta _pc_vbuf+1,x
    ldx at_low
    lda _block_tile+2,y
    sta _pc_vbuf,x
    lda _block_tile+3,y
    jmp @fourth
@second_page:
    lda _block_tile+256,y
    sta _pc_vbuf,x
    lda _block_tile+257,y
    sta _pc_vbuf+1,x
    ldx at_low
    lda _block_tile+258,y
    sta _pc_vbuf,x
    lda _block_tile+259,y
@fourth:
    sta _pc_vbuf+1,x
    inc at_top
    inc at_top
    inc at_low
    inc at_low
    lda block
    jsr recolour
    txa
    ldx _pc_vbuf_len
    ora #COLOURS_LO
    cmp _pc_vbuf+1,x            ; three cells touch at most two colour bytes, side by side
    beq @first_byte
    lda new
    sta _pc_vbuf+4,x
    lda #$02
    bne @counted
@first_byte:
    lda new
    sta _pc_vbuf+3,x
    lda #$01
@counted:
    sta _pc_vbuf+2,x
    inc corner
    lda corner
    and #$01
    bne @same_byte
    dec corner
    dec corner
    inc colour_at
@same_byte:
    ldy cell
    iny
    dec left
    beq @end
    jmp @one
@end:
    ldx _pc_vbuf_len
    lda _pc_vbuf+2,x
    clc
    adc #3
    adc _pc_vbuf_len
    sta _pc_vbuf_len
    jmp end_mark

; void field_load(void). Picture off, after scene_load(), which has drawn the rim and its colours.
_field_load:
    jsr draw_reset
    jsr shards_clear
    ldx #$00
    stx has_streams
    ldy #$00
@row:
    lda #G_BRICK
    sta _field,y
    iny
@pair:
    lda _stage_rec+SR_GROUND,x
    lsr a
    lsr a
    lsr a
    lsr a
    jsr store_ground
    lda _stage_rec+SR_GROUND,x
    and #$0f
    jsr store_ground
    inx
    tya
    and #$0f
    cmp #LAST_COL + 1
    bne @pair
    lda #G_BRICK
    sta _field,y
    iny
    cpy #CELLS
    bne @row

    lda #$00
    tax
@clear:
    sta _special,x
    sta waiting,x
    inx
    cpx #CELLS
    bne @clear
    sta _field_waiting
    sta ring_first
    sta field_full
    sta _cover_on
    sta _log_n
    lda #CELLS
    sta whole_at

    bit PPU_STATUS
    lda #COLOURS_HI
    sta PPU_ADDR
    lda #COLOURS_LO
    sta PPU_ADDR
    lda PPU_DATA                ; the first read gives what the last one left behind
    ldx #$00
@colour:
    lda PPU_DATA
    sta colours,x
    inx
    cpx #64
    bne @colour

    ldy #FIRST_COL
@cell:
    sty keep_x
    lda #$00
    sta _pc_vbuf_len
    jsr put_cell
    jsr end_mark
    jsr write_out
    ldy keep_x
    iny
    tya
    and #$0f
    cmp #LAST_COL + 1
    bne @cell
    iny
    iny
    cpy #CELLS + FIRST_COL
    bne @cell
    lda #$00
    sta _pc_vbuf
    sta _pc_vbuf_len
    rts

store_ground:
    sta _field,y
    iny
    cmp #G_RIGHT
    bcc @dry
    cmp #G_UP + 1
    bcs @dry
    sta has_streams
@dry:
    rts

; Writes the queue straight to the picture, which must be off.
write_out:
    ldx #$00
@entry:
    lda _pc_vbuf,x
    beq @done
    sta PPU_ADDR
    lda _pc_vbuf+1,x
    sta PPU_ADDR
    ldy _pc_vbuf+2,x
    inx
    inx
    inx
@byte:
    lda _pc_vbuf,x
    sta PPU_DATA
    inx
    dey
    bne @byte
    beq @entry
@done:
    rts
