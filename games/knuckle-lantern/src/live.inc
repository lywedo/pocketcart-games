; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

.include "gfx_live.inc"

SOLID_CHANNEL = $4110
SOLID_MODEL   = $4111
SOLID_POSE    = $4112
SOLID_YAW     = $4113
SOLID_TIP     = $4114
SOLID_ROLL    = $4115
SOLID_SIZE    = $4116
SOLID_LIGHT   = $4118
SOLID_SHADE   = $4119
SOLID_CRUMBLE = $411a
SOLID_LAYER   = $411b
SOLID_BANK    = $4110           ; read: the tile bank and the sprite slot of the chosen channel
SOLID_SLOT    = $4111
SOLID_LIST    = $4200

LAST_IN_BAND  = $10
H_LEFT        = 1
H_DROP        = 4

LIVE_KEEP_TICK = 8              ; as in live.h
LIVE_COUNT    = 9
SOLIDS        = 7               ; how many different ones a fight draws as sprites
POST          = SOLIDS          ; and the head of the stage's post

.macro MAP channel
    lda #channel
    sta SOLID_CHANNEL
    ldx SOLID_SLOT
    lda SOLID_BANK
    sta _pc_chr_slot,x
.endmacro

.macro CHOOSE channel, solid
    lda #channel
    sta SOLID_CHANNEL
    lda solid
    sta SOLID_MODEL
.endmacro
