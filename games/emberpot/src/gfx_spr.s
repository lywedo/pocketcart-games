; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; Written by art/make-spr.mjs. Do not edit it by hand.

.include "chr.inc"

.export _gfx_foe, _foe_set_bank, _foe_set_base, _gfx_pot, _one_tile, _one_attr, _gfx_effect

.segment "RODATA"

_gfx_foe:
    .addr ant_side
    .addr ant_side_2
    .addr ant_up
    .addr ant_down
    .addr ant_special
    .addr ant_hurt
    .addr beetle_side
    .addr beetle_side_2
    .addr beetle_up
    .addr beetle_down
    .addr beetle_special
    .addr beetle_hurt
    .addr cricket_side
    .addr cricket_side_2
    .addr cricket_up
    .addr cricket_down
    .addr cricket_special
    .addr cricket_hurt
    .addr moth_side
    .addr moth_side_2
    .addr moth_up
    .addr moth_down
    .addr moth_special
    .addr moth_hurt
    .addr mouse_side
    .addr mouse_side
    .addr mouse_side
    .addr mouse_side
    .addr mouse_side
    .addr mouse_side
    .addr snail_side
    .addr snail_side
    .addr snail_side
    .addr snail_side
    .addr snail_side
    .addr snail_side
    .addr frog_side
    .addr frog_side
    .addr frog_side
    .addr frog_side
    .addr frog_side
    .addr frog_side
    .addr pincer_side
    .addr pincer_side
    .addr pincer_side
    .addr pincer_side
    .addr pincer_side
    .addr pincer_side

_foe_set_bank:  .byte CHR_SPR_FOE_0, CHR_SPR_FOE_1, CHR_SPR_FOE_2, CHR_SPR_FOE_3, CHR_SPR_FOE_LIVE
_foe_set_base:
    .byte $80, $84, $94, $aa, $00, $00, $00, $00
    .byte $80, $84, $94, $aa, $b5, $b9, $00, $00
    .byte $80, $84, $94, $aa, $00, $00, $b5, $b9
    .byte $80, $84, $94, $00, $aa, $ae, $00, $b2
    .byte $80, $00, $84, $9a, $a5, $00, $00, $00

_gfx_pot:
    .addr pot_side
    .addr pot_side_2
    .addr pot_up
    .addr pot_up_2
    .addr pot_down
    .addr pot_down_2
    .addr pot_burst
    .addr pot_burst_2

_one_tile:      .byte $12, $13, $14, $14, $15, $16, $17
_one_attr:      .byte $03, $03, $03, $83, $03, $03, $03

_gfx_effect:
    .addr effect_spark
    .addr effect_spark_2
    .addr effect_puff
    .addr effect_puff_2
    .addr effect_crash
    .addr effect_crash_2
    .addr effect_scorch
    .addr effect_arrow_right
    .addr effect_arrow_down
    .addr effect_arrow_left
    .addr effect_arrow_up
    .addr effect_halo
    .addr effect_mark
    .addr effect_pupil
    .addr effect_steam
    .addr effect_points_200
    .addr effect_points_double

ant_side:
    .byte $01, $01, $fc, $08
    .byte $fc, $fc, $00, $01
ant_side_2:
    .byte $01, $01, $fc, $08
    .byte $fc, $fc, $01, $01
ant_up:
    .byte $01, $01, $fc, $08
    .byte $fc, $fc, $02, $01
ant_down:
    .byte $01, $01, $fc, $08
    .byte $fc, $fc, $02, $81
ant_special:
    .byte $01, $01, $fc, $08
    .byte $fc, $fc, $03, $01
ant_hurt:
    .byte $01, $01, $fc, $08
    .byte $fc, $fc, $00, $81
beetle_side:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $00, $01
    .byte $00, $f8, $01, $01
    .byte $f8, $00, $02, $01
    .byte $00, $00, $03, $01
beetle_side_2:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $00, $01
    .byte $00, $f8, $01, $01
    .byte $f8, $00, $04, $01
    .byte $00, $00, $05, $01
beetle_up:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $06, $01
    .byte $00, $f8, $07, $01
    .byte $f8, $00, $08, $01
    .byte $00, $00, $09, $01
beetle_down:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $0a, $01
    .byte $00, $f8, $08, $c1
    .byte $f8, $00, $0b, $01
    .byte $00, $00, $0b, $41
beetle_special:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $0c, $01
    .byte $00, $f8, $0d, $01
    .byte $f8, $00, $0e, $01
    .byte $00, $00, $0f, $01
beetle_hurt:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $02, $81
    .byte $00, $f8, $03, $81
    .byte $f8, $00, $00, $81
    .byte $00, $00, $01, $81
cricket_side:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $00, $02
    .byte $00, $f8, $01, $02
    .byte $f8, $00, $02, $02
    .byte $00, $00, $03, $02
cricket_side_2:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $00, $02
    .byte $00, $f8, $01, $02
    .byte $f8, $00, $04, $02
    .byte $00, $00, $05, $02
cricket_up:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $06, $02
    .byte $00, $f8, $07, $02
    .byte $f8, $00, $08, $02
    .byte $00, $00, $09, $02
cricket_down:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $0a, $02
    .byte $00, $f8, $0b, $02
    .byte $f8, $00, $0c, $02
    .byte $00, $00, $0d, $02
cricket_special:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $0e, $02
    .byte $00, $f8, $0f, $02
    .byte $f8, $00, $10, $02
    .byte $00, $00, $11, $02
cricket_hurt:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $12, $02
    .byte $00, $f8, $13, $02
    .byte $f8, $00, $14, $02
    .byte $00, $00, $15, $02
moth_side:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $00, $02
    .byte $00, $f8, $01, $02
    .byte $f8, $00, $02, $02
    .byte $00, $00, $03, $02
moth_side_2:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $04, $02
    .byte $00, $f8, $05, $02
    .byte $f8, $00, $02, $02
    .byte $00, $00, $03, $02
moth_up:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $06, $02
    .byte $00, $f8, $07, $02
    .byte $f8, $00, $08, $02
    .byte $00, $00, $08, $42
moth_down:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $06, $02
    .byte $00, $f8, $07, $02
    .byte $f8, $00, $08, $02
    .byte $00, $00, $08, $42
moth_special:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $06, $02
    .byte $00, $f8, $07, $02
    .byte $f8, $00, $08, $02
    .byte $00, $00, $08, $42
moth_hurt:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $09, $02
    .byte $00, $f8, $09, $42
    .byte $f8, $00, $0a, $02
    .byte $00, $00, $0a, $42
mouse_side:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $00, $01
    .byte $00, $f8, $01, $01
    .byte $f8, $00, $02, $01
    .byte $00, $00, $03, $01
snail_side:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $00, $02
    .byte $00, $f8, $01, $02
    .byte $f8, $00, $02, $02
    .byte $00, $00, $03, $02
frog_side:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $00, $02
    .byte $00, $f8, $01, $02
    .byte $f8, $00, $02, $02
    .byte $00, $00, $03, $02
pincer_side:
    .byte $06, $03, $f8, $10
    .byte $f4, $f8, $00, $01
    .byte $fc, $f8, $01, $01
    .byte $04, $f8, $00, $41
    .byte $f4, $00, $02, $01
    .byte $fc, $00, $03, $01
    .byte $04, $00, $02, $41
pot_side:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $00, $00
    .byte $00, $f8, $01, $00
    .byte $f8, $00, $02, $00
    .byte $00, $00, $03, $00
pot_side_2:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $00, $00
    .byte $00, $f8, $01, $00
    .byte $f8, $00, $04, $00
    .byte $00, $00, $05, $00
pot_up:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $06, $00
    .byte $00, $f8, $06, $40
    .byte $f8, $00, $07, $00
    .byte $00, $00, $07, $40
pot_up_2:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $06, $00
    .byte $00, $f8, $06, $40
    .byte $f8, $00, $08, $00
    .byte $00, $00, $08, $40
pot_down:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $09, $00
    .byte $00, $f8, $09, $40
    .byte $f8, $00, $0a, $00
    .byte $00, $00, $0a, $40
pot_down_2:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $09, $00
    .byte $00, $f8, $09, $40
    .byte $f8, $00, $0b, $00
    .byte $00, $00, $0b, $40
pot_burst:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $0c, $00
    .byte $00, $f8, $0d, $00
    .byte $f8, $00, $0e, $00
    .byte $00, $00, $0f, $00
pot_burst_2:
    .byte $02, $02, $00, $08
    .byte $f8, $00, $10, $00
    .byte $00, $00, $11, $00
effect_spark:
    .byte $01, $01, $fc, $08
    .byte $fc, $fc, $40, $03
effect_spark_2:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $41, $03
    .byte $00, $f8, $41, $43
    .byte $f8, $00, $41, $83
    .byte $00, $00, $41, $c3
effect_puff:
    .byte $01, $01, $fc, $08
    .byte $fc, $fc, $42, $03
effect_puff_2:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $43, $03
    .byte $00, $f8, $43, $43
    .byte $f8, $00, $43, $83
    .byte $00, $00, $43, $c3
effect_crash:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $44, $03
    .byte $00, $f8, $44, $43
    .byte $f8, $00, $44, $83
    .byte $00, $00, $44, $c3
effect_crash_2:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $45, $03
    .byte $00, $f8, $45, $43
    .byte $f8, $00, $45, $83
    .byte $00, $00, $45, $c3
effect_scorch:
    .byte $01, $01, $fc, $08
    .byte $fc, $fc, $46, $03
effect_arrow_right:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $47, $02
    .byte $00, $f8, $48, $02
    .byte $f8, $00, $47, $82
    .byte $00, $00, $48, $82
effect_arrow_down:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $49, $02
    .byte $00, $f8, $49, $42
    .byte $f8, $00, $48, $c2
    .byte $00, $00, $48, $82
effect_arrow_left:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $48, $42
    .byte $00, $f8, $47, $42
    .byte $f8, $00, $48, $c2
    .byte $00, $00, $47, $c2
effect_arrow_up:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $48, $42
    .byte $00, $f8, $48, $02
    .byte $f8, $00, $49, $82
    .byte $00, $00, $49, $c2
effect_halo:
    .byte $04, $02, $f8, $10
    .byte $f8, $f8, $4a, $03
    .byte $00, $f8, $4a, $43
    .byte $f8, $00, $4a, $83
    .byte $00, $00, $4a, $c3
effect_mark:
    .byte $01, $01, $fc, $08
    .byte $fc, $fc, $4b, $03
effect_pupil:
    .byte $01, $01, $fc, $08
    .byte $fc, $fc, $4c, $03
effect_steam:
    .byte $02, $01, $f8, $10
    .byte $fc, $f8, $4d, $03
    .byte $fc, $00, $4e, $03
effect_points_200:
    .byte $02, $02, $fc, $08
    .byte $f8, $fc, $4f, $03
    .byte $00, $fc, $50, $03
effect_points_double:
    .byte $02, $02, $fc, $08
    .byte $f8, $fc, $51, $03
    .byte $00, $fc, $52, $03
