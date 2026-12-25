; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
;
; One large solid on the cards before and after a stage: who comes tonight, the moon jar that was saved, or what broke.

.include "defs.inc"

.export _piece_live

.import _stage_rec, _jars_then, _gold_rims
.import _pc_pal
.importzp _pc_pal_dirty

CHANNEL      = $4110
MODEL        = $4111
POSE         = $4112
YAW          = $4113
TIP          = $4114
ROLL         = $4115
SIZE         = $4116
TALL         = $4117

ON_JAR       = 15               ; the channels and the models, in the order of art/stacks.mjs
ON_CARD      = 16
ON_GUEST     = 17
PAW          = 7
TAIL         = 8
KETTLE       = 9
MOON         = 11
BEETLE       = 12
MOTH         = 13
SNAIL        = 14
FROG         = 15
PINCER       = 16

MADE         = 128              ; the size it was made
TO_THE_TOP   = 152
SMALLER      = 92
JAR_COLOURS  = 13               ; where in pc_pal the three colours lie
CLAY_COLOURS = 9
POT_COLOURS  = 5
RED_COLOURS  = 21
BRASS_COLOURS = 25
RIM          = JAR_COLOURS + 1
GOLD         = $28
BROWN        = $17              ; BIG_BRASS in art/spr/colours.mjs

FROM_BEHIND  = 128              ; the yaw that shows the moth best
FROM_ASIDE   = 48               ; and the snail

TURNED       = 64               ; frames of one turn
SHOWS_AT     = 40               ; the leap, or the open wing case: once in the turn, then in every hop
SHOWN_AT     = 56
LEAVES_AT    = 10
LANDS_AT     = 22
LOOP         = 128              ; where the clock goes on after 255
SHIVERS_AT   = 48
BROKEN_AT    = 80
BROKEN_POSE  = 2                ; of both the jar and the pot

.enum
    TURNS
    KNEADS
    TWISTS
    BREAKS
    HOPS
    FLIES
    CREEPS
    PINCHES
.endenum

; src/scene.c copies all of this file from PC_FAR2 into the path tables' memory for each card, so the clock starts at 0.
.segment "PIECE"
clock:          .byte 0
rims:           .byte 0
which:          .byte 0
middle:         .byte 0
row:            .byte 0

.macro piece on, model, pose, size, moves, colours
    .byte on, model, pose, size, moves, colours
.endmacro
pieces:
SAVED        = * - pieces
    piece ON_JAR, MOON, 0, MADE, TURNS, JAR_COLOURS
CRACKED      = * - pieces
    piece ON_JAR, MOON, 1, MADE, BREAKS, JAR_COLOURS
BROKEN       = * - pieces
    piece ON_JAR, KETTLE, 1, SMALLER, BREAKS, POT_COLOURS
THE_PAW      = * - pieces
    piece ON_CARD, PAW, 0, TO_THE_TOP, KNEADS, CLAY_COLOURS
THE_TAIL     = * - pieces
    piece ON_CARD, TAIL, 0, MADE, TWISTS, CLAY_COLOURS
A_BEETLE     = * - pieces
    piece ON_CARD, BEETLE, 0, MADE, HOPS, RED_COLOURS
A_MOTH       = * - pieces
    piece ON_CARD, MOTH, 0, MADE, FLIES, BRASS_COLOURS
A_SNAIL      = * - pieces
    piece ON_GUEST, SNAIL, 0, MADE, CREEPS, BRASS_COLOURS
A_FROG       = * - pieces
    piece ON_GUEST, FROG, 0, MADE, HOPS, BRASS_COLOURS
A_PINCER     = * - pieces
    piece ON_GUEST, PINCER, 0, MADE, PINCHES, RED_COLOURS

; In the order of the K_ numbers; 0 for those without a solid.
of_kind:        .byte 0, A_BEETLE, 0, A_MOTH, 0, A_SNAIL, A_FROG, A_PINCER
moves_lo:       .byte <(turns-1), <(kneads-1), <(twists-1), <(breaks-1), <(hops-1), <(flies-1), <(creeps-1), <(pinches-1)
moves_hi:       .byte >(turns-1), >(kneads-1), >(twists-1), >(breaks-1), >(hops-1), >(flies-1), >(creeps-1), >(pinches-1)

; Few looks that come again: the host keeps the pictures that it has drawn.
hop:            .byte 128, 116, 104, 100, 112, 128, 142, 146, 140, 130, 124, 128
sway:           .byte 0, 8, 16, 24, 24, 24, 16, 8, 0, <-8, <-16, <-24, <-24, <-24, <-16, <-8
knead:          .byte 0, 4, 8, 4, 0, <-4, <-8, <-4
; Rows of eight poses.
paces:
BEATS        = * - paces
    .byte 0, 1, 0, 2, 0, 1, 0, 2
STRETCHES    = * - paces
    .byte 0, 0, 0, 0, 1, 1, 1, 1
SNAPS        = * - paces
    .byte 0, 0, 1, 1, 0, 0, 2, 2

; void __fastcall__ piece_live(unsigned char card): one frame.
_piece_live:
    ldx clock
    bne @chosen
    jsr choose
@chosen:
    inc clock
    bne @go
    lda #LOOP
    sta clock
@go:
    lda _gold_rims
    cmp rims
    beq @same
    sta rims
    lda #GOLD
    sta _pc_pal+RIM
    lda #$01
    sta _pc_pal_dirty
@same:
    ldx which
    lda pieces,x
    sta CHANNEL
    lda pieces+1,x
    sta MODEL
    lda pieces+2,x
    sta POSE
    lda pieces+3,x
    sta SIZE
    ldy pieces+4,x
    lda moves_hi,y
    pha
    lda moves_lo,y
    pha
    lda clock
    rts

; A = the clock in each of these.
turns:
    cmp #TURNED
    bcs @front
    and #$fe
    asl a
    asl a
    sta YAW
    rts
@front:
    and #TURNED - 1
    lsr a
    tax
    cpx #sway - hop
    bcs @still
    lda hop,x
    sta TALL
@still:
    rts

hops:
    jsr turns
    lda clock
    cmp #SHOWS_AT
    bcc @stands
    cmp #SHOWN_AT
    bcc @leaps
    and #TURNED - 1
    cmp #LEAVES_AT
    bcc @stands
    cmp #LANDS_AT
    bcs @stands
@leaps:
    lda #$01
    sta POSE
@stands:
    rts

flies:
    ldx #FROM_BEHIND
    ldy #BEATS
    beq strolls
creeps:
    ldx #FROM_ASIDE
    ldy #STRETCHES
; One turn, then from side to side about the yaw in X, with the row of poses in Y.
strolls:
    stx middle
    cmp #TURNED
    bcs swings
    and #$fe
    asl a
    asl a
    bcc about
pinches:
    ldx #$00
    stx middle
    ldy #SNAPS
swings:
    lsr a
    lsr a
    and #$0f
    tax
    lda sway,x
    clc
about:
    adc middle
    sta YAW
    sty row
    lda clock
    lsr a
    lsr a
    and #$07
    ora row
    tax
    lda paces,x
    sta POSE
    rts

kneads:
    lsr a
    lsr a
    and #$07
    tax
    lda knead,x
    sta ROLL
    lda clock
    and #$20
    beq @soft
    lda #$01
    sta POSE
@soft:
    rts

twists:
    and #$fe
    asl a
    asl a
    sta TIP
    rts

breaks:
    cmp #BROKEN_AT
    bcs @broken
    cmp #SHIVERS_AT
    bcc @whole
    and #$04
    sta YAW
@whole:
    rts
@broken:
    lsr a
    lsr a
    lsr a
    and #$0f
    tax
    lda sway,x
    sta YAW
    lda #BROKEN_POSE
    sta POSE
    rts

; A = card. The enemy with the highest number is the one that the player has met least.
choose:
    ldx _gold_rims
    stx rims
    ldx #SAVED
    cmp #CARD_RESULT
    beq @one
    bcc @stage
    ldx #CRACKED
    lda _jars_then
    beq @one
    ldx #BROKEN
    bne @one
@stage:
    lda _stage_rec+SR_PIC
    and #$03
    cmp #PIC_CAT
    bne @foes
    ldx #THE_PAW
    lda _stage_rec+SR_PIC
    lsr a
    lsr a
    lsr a
    lsr a
    lsr a
    and #$03
    cmp #FIGHT_TAIL
    bne @one
    ldx #THE_TAIL
    bne @one
@foes:
    lda _stage_rec+SR_COUNT
    asl a
    tay
    ldx #$00
@each:
    dey
    dey
    lda _stage_rec+SR_WAVES,y
    and #WV_KIND
    stx which
    tax
    lda of_kind,x
    ldx which
    cmp which
    bcc @no
    tax
@no:
    tya
    bne @each
@one:
    stx which
    ldy pieces+5,x
    ldx #$00
@colour:
    lda _pc_pal,y
    sta _pc_pal+JAR_COLOURS,x
    iny
    inx
    cpx #$03
    bne @colour
    cpy #BRASS_COLOURS + 3
    bne @made
    lda #BROWN
    sta _pc_pal+JAR_COLOURS+1
@made:
    lda #$01
    sta _pc_pal_dirty
    rts
