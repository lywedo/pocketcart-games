; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; The camera, the ring of 32 columns that is the map in play, the picture that follows it, the bands and the clocks.

.include "engine.inc"
.include "gen_data.inc"
.include "chr.inc"

.export _scroll_step, _scroll_open, _map_set
.export _cam_x : absolute, _cam_min, _cam_max, _col_next, _feet_was
.export map_ring, ring_set, bank_frame, camera
.export job_at, job_square, job_in, job_out, parts_left        ; test/profile.mjs fills the queue
.exportzp cam

.import _stage_block, _hero_x, _hero_y, _gust, _band_on
.import band_fill, band_follow
.importzp band_off
.import _pc_split_begin, pc_split_add, _pc_vbuf, _pc_pal, _pc_chr_slot
.importzp pc_split_xlo, pc_split_xhi, pc_split_bank
.importzp _pc_vbuf_len, _pc_pal_dirty, _pc_scroll_x
.import popa
.importzp ptr1, tmp1, tmp2, tmp3

PPU_STATUS = $2002
PPU_ADDR   = $2006
PPU_DATA   = $2007

CAM_LEFT   = 96                 ; Tansy stays between these two on the screen
CAM_RIGHT  = 136
CAM_STEP   = 3
CAM_BACK   = 96
AHEAD      = 18                 ; columns from the camera's to the one that must be ready

RING_COLS  = 32
PAIRS      = 4                  ; a column is sent in four parts of two blocks
VBUF_MOST  = 71
BLOCK_LEN  = 10
SQUARE_LEN = 4
PART_LEN   = 2 * BLOCK_LEN + SQUARE_LEN
JOBS       = 32
JOBS_NOW   = 4

CLOCK      = 12
CYCLES     = 2
CYC_AT     = 0
CYC_STEPS  = 1
CYC_RATE   = 2
CYC_ON     = 3
CYC_FIRST  = 4

SPLIT_FAR  = 28
SPLIT_HILL = 56
SPLIT_PLAY = 84
SPLIT_FLOOR = 192
SPLIT_HEM  = 224
KEEP       = $ff

HEAD_FAR   = 17                 ; chr_far and chr_play in the header
HEAD_PLAY  = 18
HEAD_CAST  = 19

.segment "ZEROPAGE"
cam:        .res 2
_cam_x = cam
ring_at:    .res 1
low:        .res 1

.segment "BSS"
_cam_min:   .res 2
_cam_max:   .res 2
_col_next:  .res 1
_feet_was:  .res 1              ; her feet at the end of the frame before
part_at:    .res 1
parts_left: .res 1
clock:      .res 1
bank_frame: .res 1

.segment "XBSS"
map_ring:   .res 8 * RING_COLS
job_at:     .res JOBS
job_square: .res JOBS
job_in:     .res 1
job_out:    .res 1
job_count:  .res 1
cyc_t:      .res CYCLES * SB_CYCLE
cyc_step = cyc_t + 1
bank_far:   .res 1
bank_play:  .res 1

.segment "RODATA"
row_hi:     .byte $21,$21,$22,$22,$22,$22,$23,$23
row_lo:     .byte $80,$c0,$00,$40,$80,$c0,$00,$40

.segment "CODE"

_scroll_step:
    lda _hero_y
    sta _feet_was
    jsr band_follow
    ldx _pc_vbuf_len
    jsr columns
    jsr jobs
    lda #$00
    sta _pc_vbuf,x
    stx _pc_vbuf_len
    jsr banks
    jsr cycles
    jmp bands

; ---- Camera ---- shots_step calls it, so that every place on the screen in a frame is worked out from one camera

camera:
    lda _hero_x
    sec
    sbc cam
    tay
    lda _hero_x+1
    sbc cam+1
    bmi @back_full
    bne @on_full
    cpy #CAM_LEFT
    bcc @back
    cpy #CAM_RIGHT + 1
    bcc @still
    tya
    sbc #CAM_RIGHT
    cmp #CAM_STEP
    bcc @on
@on_full:
    lda #CAM_STEP
@on:
    clc
    adc cam
    tax
    lda cam+1
    adc #$00
    tay
    cpx _cam_max
    sbc _cam_max+1
    bcc @place
    ldx _cam_max
    ldy _cam_max+1
@place:
    stx cam
    sty cam+1
    txa
    sec
    sbc #CAM_BACK
    tax
    tya
    sbc #$00
    bcc @still
    tay
    cpx _cam_min
    sbc _cam_min+1
    bcc @still
    stx _cam_min
    sty _cam_min+1
@still:
    rts

@back:
    tya
    eor #$ff
    sec
    adc #CAM_LEFT
    cmp #CAM_STEP
    bcc @by
@back_full:
    lda #CAM_STEP
@by:
    eor #$ff
    sec
    adc cam
    tax
    lda cam+1
    adc #$ff
    bmi @least
    tay
    cpx _cam_min
    sbc _cam_min+1
    bcs @set
@least:
    ldx _cam_min
    ldy _cam_min+1
@set:
    stx cam
    sty cam+1
    rts

; ---- New columns ---- X is the queue's length from here to the end of jobs

columns:
    lda parts_left
    bne @send
    lda cam+1
    asl a
    asl a
    asl a
    asl a
    sta tmp1
    lda cam
    lsr a
    lsr a
    lsr a
    lsr a
    ora tmp1
    clc
    adc #AHEAD
    cmp _col_next
    bcc @done
    stx tmp3
    jsr unpack
    ldx tmp3
    lda #PAIRS
    sta parts_left
@send:
    cpx #VBUF_MOST - PART_LEN + 1
    bcs @done
    dec parts_left
    jmp put_pair
@done:
    rts

; Queues the two blocks at ring index part_at with their square of colours, and goes on to the next two.
put_pair:
    ldy part_at
    jsr put_block
    ldy part_at
    iny
    jsr put_block
    ldy part_at
    inc part_at
    inc part_at
    jmp put_square

; Copies the column _col_next into the ring; past the end of the map it is air. Changes X and Y.
unpack:
    lda _col_next
    asl a
    asl a
    asl a
    sta part_at
    tax
    ldy _col_next
    inc _col_next
    cpy _stage_block
    bcs @air
    lda _stage_block+SB_COLS,y
    lsr a
    lsr a
    lsr a
    lsr a
    lsr a
    sta ptr1+1
    lda _stage_block+SB_COLS,y
    asl a
    asl a
    asl a
    clc
    adc #<(_stage_block+SB_PATTERNS)
    sta ptr1
    lda ptr1+1
    adc #>(_stage_block+SB_PATTERNS)
    sta ptr1+1
    ldy #$00
@row:
    lda (ptr1),y
    sta map_ring,x
    inx
    iny
    cpy #ROW_COUNT
    bne @row
    rts
@air:
    ldy #ROW_COUNT
    lda #BL_AIR
@clear:
    sta map_ring,x
    inx
    dey
    bne @clear
    rts

; Queues the four tiles of the block at ring index Y. X = place in the queue, 10 more afterwards.
put_block:
    sty ring_at
    tya
    lsr a
    lsr a
    and #$1e
    sta low
    lda map_ring,y
    sta tmp1
    tya
    and #$07
    tay
    lda row_hi,y
    bit ring_at
    bpl @left
    ora #$04
@left:
    sta _pc_vbuf,x
    sta _pc_vbuf+5,x
    lda row_lo,y
    ora low
    sta _pc_vbuf+1,x
    ora #$20
    sta _pc_vbuf+6,x
    lda #$02
    sta _pc_vbuf+2,x
    sta _pc_vbuf+7,x
    ldy tmp1
    lda _stage_block+SB_TL,y
    sta _pc_vbuf+3,x
    lda _stage_block+SB_TR,y
    sta _pc_vbuf+4,x
    lda _stage_block+SB_BL,y
    sta _pc_vbuf+8,x
    lda _stage_block+SB_BR,y
    sta _pc_vbuf+9,x
    txa
    clc
    adc #BLOCK_LEN
    tax
    rts

; Queues the colours of the four blocks that share a square with ring index Y.
put_square:
    stx tmp2
    tya
    and #$f6
    tay
    sty ring_at
    ldx map_ring+9,y
    lda _stage_block+SB_PROP,x
    and #BP_PALETTE
    asl a
    asl a
    sta tmp1
    ldx map_ring+1,y
    lda _stage_block+SB_PROP,x
    and #BP_PALETTE
    ora tmp1
    asl a
    asl a
    sta tmp1
    ldx map_ring+8,y
    lda _stage_block+SB_PROP,x
    and #BP_PALETTE
    ora tmp1
    asl a
    asl a
    sta tmp1
    ldx map_ring,y
    lda _stage_block+SB_PROP,x
    and #BP_PALETTE
    ora tmp1
    ldx tmp2
    sta _pc_vbuf+3,x
    lda #$23
    bit ring_at
    bpl @left
    lda #$27
@left:
    sta _pc_vbuf,x
    tya
    and #$06
    asl a
    asl a
    sta tmp1
    tya
    lsr a
    lsr a
    lsr a
    lsr a
    and #$07
    ora tmp1
    clc
    adc #$d8
    sta _pc_vbuf+1,x
    lda #$01
    sta _pc_vbuf+2,x
    inx
    inx
    inx
    inx
    rts

; ---- Changed blocks ----

jobs:
    lda #JOBS_NOW
    ldy parts_left
    beq @some
    lsr a                       ; a new column is on its way in this frame too
@some:
    sta job_count
@job:
    ldy job_out
    cpy job_in
    beq @done
    lda job_square,y
    beq @plain
    cpx #VBUF_MOST - BLOCK_LEN - SQUARE_LEN + 1
    bcs @done
    lda job_at,y
    tay
    jsr put_block
    ldy ring_at
    jsr put_square
    jmp @next
@plain:
    cpx #VBUF_MOST - BLOCK_LEN + 1
    bcs @done
    lda job_at,y
    tay
    jsr put_block
@next:
    ldy job_out
    iny
    tya
    and #JOBS - 1
    sta job_out
    dec job_count
    bne @job
@done:
    rts

; void __fastcall__ map_set(unsigned char col, unsigned char row, unsigned char block)
; A column that is not in the ring is left alone.
_map_set:
    sta tmp1
    jsr popa
    sta tmp2
    jsr popa
    sta tmp3
    cmp _col_next
    bcs gone
    lda _col_next
    sbc tmp3                    ; C is clear: 0 for the newest column
    cmp #RING_COLS
    bcs gone
    lda tmp3
    asl a
    asl a
    asl a
    ora tmp2
    tay
    lda tmp1

; Puts block A at ring index Y and asks for its picture. Changes A, X, Y and tmp1.
ring_set:
    ldx map_ring,y
    sta map_ring,y
    sty tmp1
    tay
    lda _stage_block+SB_PROP,x
    eor _stage_block+SB_PROP,y
    and #BP_PALETTE
    ldy job_in
    sta job_square,y
    lda tmp1
    sta job_at,y
    iny
    tya
    and #JOBS - 1
    cmp job_out
    beq gone
    sta job_in
gone:
    rts

; ---- The bank clock and the palette cycles ----

banks:
    ldx clock
    dex
    beq @tick
    lda _gust
    beq @wait
    dex
    beq @tick
@wait:
    stx clock
    rts
@tick:
    lda #CLOCK
    sta clock
    inc bank_frame
set_banks:
    lda bank_frame
    and #$03
    asl a
    adc _stage_block+HEAD_PLAY
    sta bank_play
    lda bank_frame
    and #$02
    adc _stage_block+HEAD_FAR
    sta bank_far
    lda bank_frame
    and #$01
    asl a
    adc _stage_block+HEAD_CAST
    sta _pc_chr_slot+4
    adc #$01
    sta _pc_chr_slot+5
    rts

cycles:
    ldx #$00
    jsr @one
    ldx #SB_CYCLE
@one:
    lda _stage_block+SB_CYCLES+CYC_ON,x
    beq @done
    dec cyc_t,x
    bne @done
    lda _stage_block+SB_CYCLES+CYC_RATE,x
    sta cyc_t,x
    ldy cyc_step,x
    iny
    tya
    cmp _stage_block+SB_CYCLES+CYC_STEPS,x
    bcc @step
    lda #$00
@step:
    sta cyc_step,x
    sta tmp1
    asl a
    adc tmp1
    sta tmp1
    ldy _stage_block+SB_CYCLES+CYC_AT,x
    txa
    adc tmp1
    tax
    lda _stage_block+SB_CYCLES+CYC_FIRST,x
    sta _pc_pal,y
    lda _stage_block+SB_CYCLES+CYC_FIRST+1,x
    sta _pc_pal+1,y
    lda _stage_block+SB_CYCLES+CYC_FIRST+2,x
    sta _pc_pal+2,y
    lda #$01
    sta _pc_pal_dirty
@done:
    rts

; ---- The bands ----

bands:
    lda #$00
    sta _pc_scroll_x
    jsr _pc_split_begin
    lda cam+1
    lsr a
    sta pc_split_xhi
    lda cam
    ror a
    lsr pc_split_xhi
    ror a
    sta low                     ; a quarter of the camera, kept for the hills
    lda pc_split_xhi
    pha
    lsr pc_split_xhi
    lda low
    ror a
    sta pc_split_xlo
    lda bank_far
    sta pc_split_bank
    lda #SPLIT_FAR
    jsr pc_split_add
    pla
    sta pc_split_xhi
    lda low
    sta pc_split_xlo
    lda #KEEP
    sta pc_split_bank
    lda #SPLIT_HILL
    jsr pc_split_add

    lda bank_play
    sta pc_split_bank
    lda _band_on
    bne @machine
    jsr @floor_x
    lda #SPLIT_PLAY
    jsr pc_split_add
    jmp @hem
@machine:
    cmp #$02
    bcc @near
    ldx #$00
    ldy #$01
    bne @band
@near:
    ldx band_off
    ldy band_off+1
@band:
    stx pc_split_xlo
    sty pc_split_xhi
    lda #SPLIT_PLAY
    jsr pc_split_add
    jsr @floor_x
    lda #KEEP
    sta pc_split_bank
    lda #SPLIT_FLOOR
    jsr pc_split_add
@hem:
    lda #KEEP
    sta pc_split_bank
    lda cam+1
    lsr a
    sta low
    lda cam
    ror a
    clc
    adc cam
    sta pc_split_xlo
    lda low
    adc cam+1
    sta pc_split_xhi
    lda #SPLIT_HEM
    jmp pc_split_add

@floor_x:
    lda cam
    sta pc_split_xlo
    lda cam+1
    sta pc_split_xhi
    rts

; ---- Loading ----

; void scroll_open(void): fills the ring from column _col_next on and draws all of it. Screen off.
_scroll_open:
    lda #$00
    sta job_in
    sta job_out
    sta parts_left
    sta bank_frame
    sta _pc_scroll_x
    lda #$01
    sta cyc_t
    sta cyc_t+SB_CYCLE
    lda #CLOCK
    sta clock
    lda _hero_y
    sta _feet_was
    lda #RING_COLS
    sta low
@column:
    jsr unpack
    dec low
    bne @column
    jsr band_fill
    jsr band_follow
    jsr set_banks

    lda #$00
    sta part_at
@pair:
    ldx #$00
    jsr put_pair
    lda #$00
    sta _pc_vbuf,x
    jsr flush
    lda part_at
    bne @pair
    sta _pc_vbuf
    sta _pc_vbuf_len
    rts

flush:
    bit PPU_STATUS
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
