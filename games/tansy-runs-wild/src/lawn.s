; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; The zero page of stage 3's piece, 48 bytes at most. lawn.h names each variable for the C files.

.segment "STAGE3ZP": zeropage

.exportzp _crack, _statue_col, _statue_row
_crack:      .res 1             ; the number of the cracked block
_statue_col: .res 1             ; 0 when none stands there
_statue_row: .res 1

.exportzp statue_t, to_left, what, shift, cell, col, row, line, spot
statue_t:    .res 1
to_left:     .res 1
what:        .res 1
shift:       .res 1
cell:        .res 1
col:         .res 1
row:         .res 1
line:        .res 1
spot:        .res 2

.exportzp rolly_t
rolly_t:     .res 1
