; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; Baron Baize: first his carriage, made of background with him and its blades as sprites, then he himself on foot.
; The arena is one picture wide, so every x here fits a byte.

.include "engine.inc"
.include "gen_data.inc"
.include "tune.inc"
.macpack longbranch

.export _lawn_boss_open, _lawn_boss_step

.import crack_here, cracks, pusha, pushax
.import _band_set, _block_kind, _boss_falls, _boss_hurt, _boss_warns, _cue, _foe_shoot, _hero_cheer, _hero_toss
.import _pc_fx, _pick_drop, _plant_cut, _sfx_play
.import _band_map, _band_on, _band_x, _boss_hit_dir, _boss_hits, _boss_hp, _boss_st, _boss_tab, _boss_w, _boss_x
.import _foe_face, _foe_flags, _foe_kind, _foe_mem, _foe_pic, _foe_st, _foe_xh, _foe_xl, _foe_y
.import _fshot_kind, _fshot_on, _fshot_vx, _fshot_vy, _fshot_y
.import _hero_air, _hero_on_band, _hero_st, _hero_vx, _hero_x, _hero_y
.import _plant_age, _plant_col, _plant_on, _plant_row, _play_next, _stage_block
.import _weak_h, _weak_w, _weak_x, _weak_y
.importzp what, cell, col, row, line

; As in boss.h, game.h, pcart.h and gen_data.h
HURT_LAST    = 2
GO_WON       = 3
FX_SHAKE     = 2
FX_QUAKE     = 3
CARRIAGE     = BOSS_CARRIAGE
ON_FOOT      = BOSS_BARON
PART_BARON   = FOE_PART
PART_BLADES  = FOE_PART + 1
PART_SCRAP   = FOE_PART + 2
RAISE        = 1
THROW        = 2
SIT_HIT      = 3
SHAKE        = 4
STAND        = 5
WALK_1       = 6
GUARD        = 8
KNOCK        = 9
WINDED       = 10
TOSSED       = 11
FALLING      = 12
DAZED        = 13
HIT          = 14
BEATEN       = 15
TURNS        = 3
SH_BOSS      = 5

BARON        = FOES - 1
BLADES       = FOES - 2
GRASS        = FOES - 3

WIDE         = 96
LEFT_STOP    = 18               ; Tansy has room between the carriage and the edge of the picture
RIGHT_STOP   = 142
CANOPY       = 112
FLOOR        = 192
IN_PLACE     = 80               ; the band_x at which the band's columns are those of the arena
SIDE         = 5                ; half of Tansy
UNDER        = 3                ; so far below the canopy she is beside it
IN_A_DRAIN   = FLOOR + 4
COUNTS_FROM  = 136              ; seeds that she shoots from lower down do him no harm
ABOVE_HIM    = FLOOR - 24       ; the same while he guards on foot

BLADES_OUT   = 8
SLIDES_FOR   = (WIDE + 2 * BLADES_OUT) / 4
TURNS_FOR    = SLIDES_FOR + 10
SWAPS_AT     = 15
LOW_ROW      = 4
ALL_ROWS     = $80
SHAKES_FOR   = 30
RESTS_AFTER  = 30
TOSS_SPEED   = 5                ; from any place on the canopy she comes down behind it

FLAG_FIRST   = 120
FLAG_RAISED  = 31
FLAG_THROWN  = 138
FLAG_HELD    = 60               ; while she is as high up as he is
FLAG_LINE    = 84
FLAG_RISE    = 8                ; 1/16 pixel

FALLS        = 64
FALLS_OFF    = 4
BREAKS_FOR   = 90
SCRAP_UP     = 5
SCRAPS       = 5
WHEELS       = 2                ; the first of them
WALL_L       = 18               ; here he turns back
WALL_R       = 238
HOP          = 1056             ; with the next number it takes him over a drain
HOP_SPEED    = 352
TURNS_BY     = 80             ; he goes on for so long after she has got past him: her time to plant
TALL         = 36
HALF         = 6
SEED_SIZE    = 4                ; as in hit.s
REACH        = HALF + SEED_SIZE ; a weak box smaller than what he takes as an enemy would lose seeds
KNOCKS_FOR   = 16
KNOCKS_EVERY = 40               ; the seeds in between just bounce off, so that a stream of them does not hold him
KNOCK_UP     = 16
KNOCK_FALLS  = 8
HELPLESS     = 90
WAKES_BY     = 24               ; frames of his rest that a hit costs him: about two hits and he guards again
ENDS_AFTER   = 124
HURTS_FOR    = 6

.segment "STAGE3ZP": zeropage
clock:      .res 1              ; frames left of what goes on now
front:      .res 1              ; the side of the blades, later his own: 0 right, 1 left
part:       .res 1              ; 1/256 pixel of the way
turn_t:     .res 1              ; frames until the blades have come round
throw_t:    .res 1
flag:       .res 1              ; the shot that is his flag, slot + 1
ride_t:     .res 1
ride_hits:  .res 1
hurt_t:     .res 1
knock_t:    .res 1
halved:     .res 1              ; 4 from half of the HP on: how far the second column of a pair is in boss_tab
spin:       .res 1
walks:      .res 1              ; not 0 when the carriage is gone
in_air:     .res 1
fall:       .res 2
fall_part:  .res 1
OWN = * - clock

.segment "STAGE3"

his_name:   .asciiz "THE BARON"

scrap_pic:  .byte 1, 1, 2, 2, 3                 ; wheels, canopy, crown
scrap_x:    .byte 28, 68, 16, 80, 48
scrap_y:    .byte FLOOR, FLOOR, CANOPY + 16, CANOPY + 16, CANOPY + 40
scrap_vx:   .byte <(-1), 1, <(-2), 2, 0

look:       .byte 6, <(-6)
walls:      .byte WALL_L, WALL_R

; A = part, X = slot, Y = line
appears:
    sta _foe_kind,x
    tya
    sta _foe_y,x
    lda #FF_SAFE
    sta _foe_flags,x
    lda #$00
    sta _foe_st,x
    sta _foe_pic,x
    sta _foe_xh,x
    rts

; void lawn_boss_open(void)
_lawn_boss_open:
    lda #$00
    sta _band_x+1
    sta _boss_x+1
    sta _weak_x+1
    ldx #OWN - 1
@clear:
    sta clock,x
    dex
    bpl @clear
    inc front
    lda #RIGHT_STOP
    sta _band_x
    lda #WIDE
    sta _boss_w
    lda #16
    sta _weak_w
    sta _foe_mem+3*BLADES+1
    lda #8
    sta _foe_mem+3*BLADES
    lda #HALF
    sta _foe_mem+3*BARON
    lda #TALL
    sta _foe_mem+3*BARON+1
    lda #CANOPY - 32
    sta _weak_y
    lda #32
    sta _weak_h
    lda _boss_tab+BT_WARN+CARRIAGE
    sta clock
    lda #FLAG_FIRST
    sta throw_t
    lda #PART_BLADES
    ldx #BLADES
    ldy #FLOOR
    jsr appears
    sta _foe_flags+BLADES
    lda #PART_BARON
    ldx #BARON
    ldy #CANOPY
    jsr appears
    jmp seat

; void lawn_boss_step(void)
_lawn_boss_step:
    inc spin
    jsr hits
    lda walks
    beq @carriage
    jmp foot
@carriage:
    ldx _boss_st
    cpx #BS_WARN
    bne @moves
    lda clock
    cmp _boss_tab+BT_WARN+CARRIAGE
    bne @waits
    lda #<his_name
    ldx #>his_name
    jsr _boss_warns
@waits:
    dec clock
    bne @seat
    lda #BS_MOVE
    sta _boss_st
    bne @seat
@moves:
    cpx #BS_MOVE
    bne @stands
    jsr rolls
    jmp @rides
@stands:
    lda clock
    beq @over
    dec clock
    bne @still
@over:
    cpx #BS_BUCK
    beq @shaken
    lda turn_t
    bne @rides
    lda #BS_MOVE
    sta _boss_st
    bne @rides
@shaken:
    lda #BS_REST
    sta _boss_st
    lda #RESTS_AFTER
    sta clock
    bne @seat
@still:
    cpx #BS_BUCK
    beq @seat
@rides:
    jsr rides
@seat:
    jsr turns
    jsr pushes
    jsr throws

; Puts the sprites and the weak box where the carriage is.
seat:
    lda _band_x
    sta _boss_x
    clc
    adc #WIDE / 2
    sta _foe_xl+BARON
    sec
    sbc #8
    sta _weak_x

    lda turn_t
    cmp #SLIDES_FOR
    bcc @slides
    lda #SLIDES_FOR
@slides:
    asl a
    asl a
    ldx front
    bne @left
    eor #$ff
    sec
    adc #WIDE + BLADES_OUT
    bcs @blades
    bcc @blades
@left:
    sec
    sbc #BLADES_OUT
@blades:
    clc
    adc _band_x
    sta _foe_xl+BLADES
    ldy #TURNS
    lda turn_t
    bne @wheel
    lda spin
    lsr a
    lsr a
    and #$03
    cmp #TURNS
    bne @mows
    lda #$00
@mows:
    tay
@wheel:
    sty _foe_pic+BLADES

    ldy #$00
    lda _boss_st
    cmp #BS_MOVE
    bne @no_grass
    ldx front
    lda _band_x
    clc
    adc grass_x,x
    sta _foe_xl+GRASS
    lda #$00
    rol a
    cmp front                   ; to the left the carry says that it is still in the picture
    bne @no_grass
    stx _foe_face+GRASS
    ldx #GRASS
    ldy #FLOOR
    lda #PART_SCRAP
    jsr appears
    ldy #PART_SCRAP
@no_grass:
    sty _foe_kind+GRASS

    ldy #$00
    lda _hero_x
    cmp _foe_xl+BARON
    bcs @faces
    iny
@faces:
    sty _foe_face+BARON
    ldx #$00
    lda throw_t
    cmp #FLAG_RAISED
    bcs @lowered
    ldx #RAISE
@lowered:
    cmp #FLAG_THROWN
    bcc @sits
    ldx #THROW
@sits:
    lda hurt_t
    beq @well
    dec hurt_t
    ldx #SIT_HIT
@well:
    lda _boss_st
    cmp #BS_BUCK
    bne @pose
    ldx #SHAKE
@pose:
    stx _foe_pic+BARON
    rts

grass_x:    .byte WIDE + 24, <(-24)

; A = pixels, what = 1/256 pixels a frame, Y = x now. Returns the x of the next frame on the way to the front.
ahead:
    sty line
    sta cell
    lda part
    clc
    adc what
    sta part
    lda cell
    adc #$00
    sta cell
    lda line
    ldy front
    bne @left
    clc
    adc cell
    rts
@left:
    sec
    sbc cell
    rts

rolls:
    lda halved
    asl a
    tax
    lda _boss_tab+BT_SPEED_A_LO+CARRIAGE,x
    sta what
    lda _boss_tab+BT_SPEED_A_HI+CARRIAGE,x
    ldy _band_x
    jsr ahead
    ldy front
    bne @left
    cmp #RIGHT_STOP
    bcc @on
    lda #RIGHT_STOP
    bne @stops
@left:
    cmp #LEFT_STOP + 1
    bcs @on
    lda #LEFT_STOP
@stops:
    sta _band_x
    tya
    eor #$01
    sta front
    lda #BS_REST
    sta _boss_st
    lda #TURNS_FOR
    sta turn_t
    ldx halved
    lda _boss_tab+BT_REST_A+CARRIAGE,x
    sta clock
    lda #FX_SHAKE
    jsr _pc_fx
    lda #SFX_CLANG
    jmp _sfx_play
@on:
    sta _band_x
    rts

; When the blades are half way round, the clean side and the dirty one change places, a row a frame.
turns:
    lda turn_t
    beq @done
    dec turn_t
    sec
    sbc #SWAPS_AT
    beq @done
    cmp #LOW_ROW + 1
    bcs @done
    sta row
    cmp #LOW_ROW
    bne @swap
    jsr cuts
@swap:
    lda row
    asl a
    asl a
    asl a
    tax
    lda _band_map+1,x
    sta cell
    lda _band_map+6,x
    ldy #$01
    jsr @put
    lda cell
    ldy #$06
@put:
    sta what
    tya
    jsr pusha
    lda row
    jsr pusha
    lda what
    jmp _band_set
@done:
    rts

; Takes the leaves in row A off the carriage, or all of them.
cuts:
    sta line
    ldx #PLANTS - 1
@plant:
    lda _plant_on,x
    and #PL_BAND
    beq @next
    lda line
    bmi @cut
    cmp _plant_row,x
    bne @next
@cut:
    txa
    pha
    jsr _plant_cut
    lda #SFX_WILT
    jsr _sfx_play
    pla
    tax
@next:
    dex
    bpl @plant
    rts

; The front pushes her along. In a drain it goes over her.
pushes:
    lda _hero_on_band
    bne @done
    lda _hero_y
    cmp #CANOPY + UNDER
    bcc @done
    cmp #IN_A_DRAIN
    bcs @done
    lda front
    bne @left
    lda _hero_x
    sec
    sbc _band_x
    cmp #WIDE - 16
    bcc @done
    cmp #WIDE + SIDE
    bcs @done
    lda _band_x
    adc #WIDE + SIDE
    bne @put
@left:
    lda _hero_x
    clc
    adc #SIDE - 1
    sec
    sbc _band_x
    cmp #16 + SIDE - 1
    bcs @done
    lda _band_x
    sbc #SIDE - 1
@put:
    sta _hero_x
@done:
    rts

; After so many frames or hits on the canopy he shakes her off, over the back.
rides:
    lda _hero_st
    cmp #HS_DOWN
    bcs @off
    lda _hero_y
    cmp #CANOPY + 1
    bcs @off
    lda _hero_on_band
    ora ride_t                  ; a hop from the canopy counts, but not her way up to it
    beq @done
    inc ride_t
    lda _hero_on_band
    beq @done
    lda ride_t
    cmp _boss_tab+BT_RIDE+CARRIAGE
    bcs @shakes
    lda ride_hits
    cmp _boss_tab+BT_HITS+CARRIAGE
    bcc @done
@shakes:
    lda #BS_BUCK
    sta _boss_st
    lda #SHAKES_FOR
    sta clock
    lda #SFX_SPRING
    jsr _sfx_play
    lda #CUE_BOSS
    jsr _cue
    lda front
    eor #$01
    pha
    jsr _hero_toss
    ldx #TOSS_SPEED
    pla
    beq @right
    ldx #<(-TOSS_SPEED)
@right:
    stx _hero_vx+1
    lda #$00
    sta _hero_vx
    sta ride_hits
@off:
    lda #$00
    sta ride_t
@done:
    rts

; His flag goes up a little and comes down where she was. The canopy is in its way when she is close to the carriage.
throws:
    ldx flag
    beq @none
    lda _fshot_on-1,x
    beq @lost
    inc _fshot_vy-1,x
    txa
@lost:
    sta flag
@none:
    lda _boss_st
    cmp #BS_WARN
    beq @done
    lda _hero_y
    cmp #COUNTS_FROM
    bcs @apart
    lda #FLAG_HELD
    sta throw_t
    rts
@apart:
    dec throw_t
    bne @done
    lda _boss_tab+BT_SHOT_EVERY+CARRIAGE
    sta throw_t
    lda #FSH_FLAG
    jsr shoots
    stx flag
    beq @done
    lda #FLAG_LINE
    sta _fshot_y-1,x
    lda #<(-FLAG_RISE)
    sta _fshot_vy-1,x
    lda _hero_x
    sec
    sbc _foe_xl+BARON
    bcs @right
    eor #$ff
    lsr a
    lsr a
    eor #$ff
    bne @aimed
@right:
    lsr a
    lsr a
@aimed:
    sta _fshot_vx-1,x
    lda #SFX_SHOT
    jmp _sfx_play
@done:
    rts

; He shoots A to his front. X = the shot's slot + 1, or 0, and the flags of it.
shoots:
    pha
    lda #BARON
    jsr pusha
    pla
    jsr pusha
    lda front
    jsr _foe_shoot
    tax
    rts

; ---- Hits, for both of his halves ----

hits:
    lda _boss_hits
    bne @some
    rts
@some:
    lda walks
    bne @foot
    lda _hero_y
    cmp #COUNTS_FROM
    bcc @ride
    lda #SFX_TICK
    jmp _sfx_play
@ride:
    lda ride_hits
    adc _boss_hits
    sta ride_hits
    jmp @counts
@foot:
    lda _boss_st
    cmp #BS_GUARD
    bne @counts
    lda _boss_hit_dir
    beq knocks
    cmp #HD_DOWN
    bne @done
    lda _hero_y
    cmp #ABOVE_HIM
    bcs knocks                  ; the lowest seed of a fan, or one that fell in an arc
@counts:
    jsr _boss_hurt
    cmp #HURT_LAST
    beq @last
    lda #HURTS_FOR
    sta hurt_t
    lda _boss_st
    cmp #BS_TIRED
    bne @half
    lda clock
    sbc #WAKES_BY
    beq @wakes
    bcs @tired
@wakes:
    lda #$01
@tired:
    sta clock
@half:
    lda halved
    bne @done
    ldx _stage_block+SH_BOSS
    lda _boss_tab+BT_HALF,x
    cmp _boss_hp
    bcc @done
    lda #$04
    sta halved
    lda #THING_TIN
    jsr pusha
    lda _foe_xl+BARON
    ldx #$00
    jsr pushax
    lda _foe_y+BARON
    jsr pusha
    lda #SEED_MUSTARD
    jmp _pick_drop
@last:
    lda walks
    beq falls_apart
    jmp ends
@done:
    rts

; The seed comes back along the ground. Where it falls the lawn cracks.
knocks:
    lda knock_t
    bne @done
    lda #KNOCKS_EVERY
    sta knock_t
    lda #FSH_KNOCKED
    jsr shoots
    beq @done
    lda _foe_y+BARON
    sec
    sbc #KNOCK_UP
    sta _fshot_y-1,x
    lda #KNOCK_FALLS
    sta _fshot_vy-1,x
    lda #SFX_CLANG
    jmp _sfx_play
@done:
    rts

falls_apart:
    lda #$02
    sta _band_on
    lda #IN_PLACE
    sta _band_x
    ldx #$01
    stx walks
    stx _boss_st
    dex
    stx _hero_on_band
    stx halved
    stx hurt_t
    stx _weak_w
    lda #BOSS_BARON
    sta _stage_block+SH_BOSS
    lda _boss_tab+BT_HP+ON_FOOT
    sta _boss_hp
    lda #16
    sta _boss_w
    ldx #SCRAPS - 1
@scrap:
    lda _boss_x
    clc
    adc scrap_x,x
    sta _foe_xl,x
    ldy scrap_y,x
    lda #PART_SCRAP
    jsr appears
    lda scrap_pic,x
    sta _foe_pic,x
    dex
    bpl @scrap
    lda #SFX_BREAK
    jsr _sfx_play
    lda #CUE_BOSS
    jsr _cue
    lda #FX_QUAKE
    jsr _pc_fx
    ldy #BREAKS_FOR
    ldx #<(-FALLS_OFF)

; X = the pixels a frame he goes up with, below 0; Y = the frames for it.
flies_up:
    sty clock
    stx fall+1
    lda #$00
    sta fall
    lda #$01
    sta in_air
    rts

ends:
    lda #BOSS_BARON
    jsr _boss_falls
    ldy #ENDS_AFTER
    ldx #<(-FALLS_OFF)
    bne flies_up

; ---- On foot ----

foot:
    lda in_air
    beq @state
    lda fall
    clc
    adc #FALLS
    sta fall
    bcc @falls
    inc fall+1
@falls:
    lda fall_part
    clc
    adc fall
    sta fall_part
    lda _foe_y+BARON
    adc fall+1
    sta _foe_y+BARON
    ldx fall+1
    bmi @state
    cmp #FLOOR
    bcc @state
    lda #FLOOR
    sta _foe_y+BARON
    lda #$00
    sta in_air
    lda #SFX_LAND
    jsr _sfx_play
@state:
    lda _boss_st
    cmp #BS_GUARD
    beq @guards
    cmp #BS_TIRED
    beq @tired
    cmp #BS_THROWN
    beq @thrown
    cmp #BS_DOWN
    beq @down

    jsr scraps
    ldx #STAND
    bne @helpless
@thrown:
    ldx #DAZED
@helpless:
    jsr tumbles
    dec clock
    bne @posed
    beq @wakes
@tired:
    jsr springs
    bcs @posed
    ldx #WINDED
    dec clock
    bne @posed
@wakes:
    lda #2 * REACH
    sta _weak_w
    lda #TALL + SEED_SIZE
    sta _weak_h
    lda #BS_GUARD
    sta _boss_st
    ldy halved
    lda _boss_tab+BT_ATTACK_A+ON_FOOT,y
    sta clock
@posed:
    jmp poses
@down:
    jsr blooms
    ldx #BEATEN
    jsr tumbles
    jmp poses
@guards:
    lda in_air
    bne @hops
    jsr springs
    bcs @posed
    lda _hero_x
    sec
    sbc _foe_xl+BARON
    ldx #$00
    bcs @right
    inx
    eor #$ff
@right:
    cmp #TURNS_BY
    bcc @same
    stx front
@same:
    ldy front
    lda _foe_xl+BARON
    clc
    adc look,y
    lsr a
    lsr a
    lsr a
    lsr a
    jsr pusha
    lda #(FLOOR - 96) / 16
    jsr _block_kind
    tax
    bne @walks
    lda #<(-HOP)
    sta fall
    lda #>(-HOP)
    sta fall+1
    inc in_air
    lda #SFX_JUMP
    jsr _sfx_play
@hops:
    lda #<HOP_SPEED
    sta what
    lda #>HOP_SPEED
    bne @goes
@walks:
    lda knock_t                 ; he stands while he swings
    cmp #KNOCKS_EVERY - KNOCKS_FOR
    bcs @stood
    lda halved
    asl a
    tax
    lda _boss_tab+BT_SPEED_A_LO+ON_FOOT,x
    sta what
    lda _boss_tab+BT_SPEED_A_HI+ON_FOOT,x
@goes:
    ldy _foe_xl+BARON
    jsr ahead
    ldx #$00
    cmp #WALL_L
    bcc @back
    inx
    cmp #WALL_R
    bcc @moved
@back:
    lda walls,x
    stx front
@moved:
    sta _foe_xl+BARON
@stood:
    ldx #GUARD
    lda in_air
    bne @mallet
    dec clock
    bne @steps
    lda #BS_TIRED
    sta _boss_st
    ldy halved
    lda _boss_tab+BT_REST_A+ON_FOOT,y
    sta clock
@steps:
    lda spin
    lsr a
    lsr a
    lsr a
    and #$01
    ora #WALK_1
    tax
@mallet:
    lda knock_t
    beq poses
    dec knock_t
    cmp #KNOCKS_EVERY - KNOCKS_FOR
    bcc poses
    ldx #KNOCK

; X = his pose
poses:
    lda hurt_t
    beq @well
    dec hurt_t
    lda in_air
    bne @well
    ldx #HIT
@well:
    stx _foe_pic+BARON
    lda _foe_xl+BARON
    sec
    sbc #REACH
    sta _weak_x
    adc #REACH - 8 - 1          ; C is set
    sta _boss_x
    lda _foe_y+BARON
    sec
    sbc #TALL + SEED_SIZE
    sta _weak_y
    lda front
    sta _foe_face+BARON
    ldy #FF_SAFE
    lda _boss_st
    cmp #BS_GUARD
    bne @safe
    ldy #$00
@safe:
    sty _foe_flags+BARON
    rts

; X = his pose on the ground; the one he has in the air comes back instead of it while he is there.
tumbles:
    lda in_air
    beq @done
    ldx #TOSSED
    lda fall+1
    bmi @done
    inx
@done:
    rts

; An open bud under him throws him, and is gone. C is set when it has, and X is his pose then.
springs:
    ldx #PLANTS - 1
@plant:
    lda _plant_on,x
    bpl @next
    lda _plant_age,x
    cmp #PLANT_OPEN_FRAMES
    bcc @next
    lda _plant_row,x
    cmp #(FLOOR - 96) / 16 - 1
    bne @next
    lda _plant_col,x
    asl a
    asl a
    asl a
    asl a
    sta what
    lda _foe_xl+BARON
    sec
    sbc what
    cmp #17
    bcs @next
    txa
    jsr _plant_cut
    lda #BS_THROWN
    sta _boss_st
    lda #SFX_SPRING
    jsr _sfx_play
    lda #CUE_THROW
    jsr _cue
    ldy #HELPLESS
    ldx #>(-BUD_LIFTS_FOE)
    jsr flies_up
    ldx #TOSSED
    sec
    rts
@next:
    dex
    bpl @plant
    clc
    rts

; Canopy and crown fly up and over and fall out of the picture. Where the wheels come down the lawn cracks.
scraps:
    lda #BREAKS_FOR
    sec
    sbc clock
    cmp #$01                    ; the frame before this one has enough to do
    beq @leaves
    lsr a
    lsr a
    sec
    sbc #SCRAP_UP
    sta what
    ldx #SCRAPS - 1
@scrap:
    lda _foe_kind,x
    beq @next
    lda _foe_y,x
    clc
    adc what
    sta _foe_y,x
    cpx #WHEELS
    bcs @falls
    cmp #FLOOR + 1
    bcs @tears
@falls:
    cmp #230
    bcs @gone
    lda scrap_vx,x
    bmi @left
    clc
    adc _foe_xl,x
    bcc @put
@gone:
    lda #$00
    sta _foe_kind,x
    beq @next
@left:
    clc
    adc _foe_xl,x
    bcc @gone
@put:
    sta _foe_xl,x
@next:
    dex
    bpl @scrap
    rts
@leaves:
    lda #ALL_ROWS
    jmp cuts
@tears:
    lda #$00
    sta _foe_kind,x
    lda what
    pha
    txa
    pha
    lda _foe_xl,x
    lsr a
    lsr a
    lsr a
    lsr a
    sta col
    lda #(FLOOR - 96) / 16
    sta row
@crack:
    jsr crack_here
    tax
    bne @torn
    inc col                     ; a drain: the lawn goes on behind it
    bne @crack
@torn:
    pla
    tax
    pla
    sta what
    jmp @next

; The whole lawn tears open from left to right.
blooms:
    lda clock
    and #$03
    bne @cheers
    lda #ENDS_AFTER
    sec
    sbc clock
    lsr a
    lsr a
    cmp #16
    bcs @cheers
    sta col
    lda #(FLOOR - 96) / 16
    sta row
    jsr cracks                  ; without the small shakes, which would end the big one
    lda #SFX_SPROUT
    jsr _sfx_play
@cheers:
    lda _hero_st
    cmp #HS_HURT
    bcs @clock
    lda _hero_air
    bne @clock
    jsr _hero_cheer
@clock:
    dec clock
    bne @done
    lda #GO_WON
    sta _play_next
@done:
    rts
