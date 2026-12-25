; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

.include "defs.inc"

.export _stage_load, _stage_rec, _stage_mark
.import level_lo, level_hi, pc_far_move
.importzp ptr1, ptr2, ptr3

.macro mark first, second, third, fourth
    .word first << 9 | second << 6 | third << 3 | fourth
.endmacro

.segment "XBSS"
_stage_rec:     .res SR_BYTES

.segment "RODATA"
; Any two differ in at least three of the four boxes.
_stage_mark:
    mark 0, 0, 0, 0
    mark 3, 4, 5, 2
    mark 1, 6, 7, 5
    mark 3, 5, 0, 1
    mark 6, 4, 3, 0
    mark 4, 3, 1, 0
    mark 2, 7, 4, 0
    mark 1, 5, 6, 7
    mark 4, 0, 6, 3
    mark 0, 2, 5, 7
    mark 0, 4, 7, 3
    mark 0, 6, 1, 4
    mark 5, 7, 0, 3
    mark 2, 0, 5, 6
    mark 7, 3, 5, 1
    mark 6, 5, 7, 4
    mark 5, 6, 2, 1
    mark 5, 1, 7, 6
.assert * - _stage_mark = STAGES * 2, error, "every stage needs a mark"

.segment "CODE"

; void __fastcall__ stage_load(unsigned char n)
_stage_load:
    tax
    lda level_lo,x
    sta ptr1
    lda level_hi,x
    sta ptr1+1
    lda #<_stage_rec
    sta ptr2
    lda #>_stage_rec
    sta ptr2+1
    lda #<SR_BYTES
    sta ptr3
    lda #>SR_BYTES
    sta ptr3+1
    lda #PC_FAR3
    jmp pc_far_move
