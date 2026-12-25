; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; Four pieces of code take turns at $6000: the cards, and what only one stage has. over.h says what a stage brings.

.export _over_load
.export _over_open : absolute, _over_step : absolute, _over_thing : absolute, _over_bed : absolute
.export _over_think : absolute, _over_shot : absolute, _over_gone : absolute
.export _over_boss_open : absolute, _over_boss_step : absolute

.import pc_far_move
.import __OVER0_START__, __OVER0_SIZE__
.import __CARDS_LOAD__, __CARDS_SIZE__
.import __STAGE1_LOAD__, __STAGE1_SIZE__
.import __STAGE2_LOAD__, __STAGE2_SIZE__
.import __STAGE3_LOAD__, __STAGE3_SIZE__
.importzp ptr1, ptr2, ptr3

REGION   = $6000
PAGES    = 14
ZP_FIRST = $d0
ZP_BYTES = $30
ENTRY    = 3                    ; a jump

.assert __OVER0_START__ = REGION && __OVER0_SIZE__ = PAGES * 256, lderror, "src/over.s and cfg/mmc3.cfg differ"

_over_open      = REGION
_over_step      = REGION + ENTRY
_over_thing     = REGION + 2 * ENTRY
_over_bed       = REGION + 3 * ENTRY
_over_think     = REGION + 4 * ENTRY
_over_shot      = REGION + 5 * ENTRY
_over_gone      = REGION + 6 * ENTRY
_over_boss_open = REGION + 7 * ENTRY
_over_boss_step = REGION + 8 * ENTRY

.macro entry stage, name
    .import .ident(.concat("_", stage, name))
    jmp .ident(.concat("_", stage, name))
.endmacro

; The build links this file before the C files, so a table is the first thing in its segment.
.macro table stage
    .local start
start:
    .assert start = REGION, lderror, "a stage's jump table is not at the start of its segment"
    entry stage, "_open"
    entry stage, "_step"
    entry stage, "_thing"
    entry stage, "_bed"
    entry stage, "_think"
    entry stage, "_shot"
    entry stage, "_gone"
    entry stage, "_boss_open"
    entry stage, "_boss_step"
.endmacro

.segment "STAGE1"
    table "terraces"

.segment "STAGE2"
    table "washday"

.segment "STAGE3"
    table "lawn"

.segment "RODATA"
from_lo:  .byte <__CARDS_LOAD__, <__STAGE1_LOAD__, <__STAGE2_LOAD__, <__STAGE3_LOAD__
from_hi:  .byte >__CARDS_LOAD__, >__STAGE1_LOAD__, >__STAGE2_LOAD__, >__STAGE3_LOAD__
size_lo:  .byte <__CARDS_SIZE__, <__STAGE1_SIZE__, <__STAGE2_SIZE__, <__STAGE3_SIZE__
size_hi:  .byte >__CARDS_SIZE__, >__STAGE1_SIZE__, >__STAGE2_SIZE__, >__STAGE3_SIZE__
bank:     .byte 3, 3, 1, 1      ; as in cfg/mmc3.cfg

.segment "CODE"

; void __fastcall__ over_load(unsigned char piece)
_over_load:
    pha
    ldx #PAGES
    lda #>REGION
    sta ptr1+1
    lda #<REGION
    sta ptr1
    tay
@clear:                         ; a piece's variables start at 0
    sta (ptr1),y
    iny
    bne @clear
    inc ptr1+1
    dex
    bne @clear
    ldx #ZP_BYTES - 1
@quick:
    sta ZP_FIRST,x
    dex
    bpl @quick
    sta ptr2
    lda #>REGION
    sta ptr2+1
    pla
    tax
    lda from_lo,x
    sta ptr1
    lda from_hi,x
    sta ptr1+1
    lda size_lo,x
    sta ptr3
    lda size_hi,x
    sta ptr3+1
    lda bank,x
    jmp pc_far_move
