; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

.include "defs.inc"

.export _s_on, _s_x, _s_y, _s_dir, _s_flags, _s_who, _fire_flags
.export _shot_fire, _shots_clear, _shots_step, _touch_step
.export _rep_n, _rep_lost, _rep_what, _rep_cell, _rep_who, _rep_arg
.export s_sub, s_cell, s_last

.import _field, _foe_stats, _pot_tune, _shot_rule, _seed_speed, _cover_on
.import _m_kind, _m_x, _m_y, _m_dir, _m_state, _m_flags, _m_z
.import _j_state, _j_x, _j_y, _j_who, _j_awake
.import field_put, covered, stat_row, cell_here, lost_pot, lost_by
.importzp shard_n, tick

NOBODY      = $ff
TOP         = 32
HALF        = 8
SHOT_REACH  = 2                 ; half a shot, added to half of what it meets
POT_REACH   = 6
JAR_REACH   = 6
MUZZLE      = 4
OVERHEAD    = 8                 ; a hop this high passes over the pot
FOES        = MOVERS - FOE_SLOT

.segment "ZEROPAGE"
shot:           .res 1
dist:           .res 1
busy:           .res 1          ; this shot has had its event of the frame
ground:         .res 1
at:             .res 1          ; the cell of a report
who:            .res 1
arg:            .res 1

.segment "BSS"
_s_on:          .res SHOTS
_s_x:           .res SHOTS
_s_y:           .res SHOTS
_s_dir:         .res SHOTS
_s_flags:       .res SHOTS
_s_who:         .res SHOTS
_fire_flags:    .res 1
_rep_n:         .res 1
_rep_lost:      .res 1
_rep_what:      .res REPORTS
_rep_cell:      .res REPORTS
_rep_who:       .res REPORTS
_rep_arg:       .res REPORTS

.segment "XBSS"
s_sub:          .res SHOTS
s_cell:         .res SHOTS      ; the cell it was last seen in: the ground counts when a shot enters a cell
s_last:         .res SHOTS      ; the enemy it hit last, so that a piercing ember hits it once
box:            .res MOVERS     ; half an enemy's box and half a shot; 0 when it can neither hurt nor be hurt

.segment "RODATA"
actions:
    .addr nothing-1, stop-1, bake-1, crack-1, smash-1, clear-1
    .addr bounce-1, turn-1, warm_pot-1, break_pot-1, hit_stand-1

.segment "CODE"

; unsigned char __fastcall__ shot_fire(unsigned char mover)
_shot_fire:
    tay
    lda _m_dir,y
    cmp #DIR_NONE
    bcs @none
    ldx #SEED_SHOT - 1
    cpy #FOE_SLOT
    bcc @free
    ldx #SHOTS - 1
@free:
    lda _s_on,x
    beq @found
    dex
    bmi @none
    cpx #SEED_SHOT - 1
    bne @free
    cpy #FOE_SLOT
    bcc @free
@none:
    lda #$00
    tax
    rts
@found:
    sty who
    stx shot
    tya
    sta _s_who,x
    lda _fire_flags
    sta _s_flags,x
    lda #NOBODY
    sta s_last,x
    ldx who
    jsr cell_here
    ldx shot
    sta s_cell,x
    ldy who
    lda _m_dir,y
    sta _s_dir,x
    lda _m_x,y
    sta _s_x,x
    lda _m_y,y
    sta _s_y,x
    lda #MUZZLE
    sta dist
    jsr cruise                  ; near the cell's end it starts in the owner's middle, so that it enters the next cell
    lda #$00
    sta s_sub,x
    lda #$01
    sta _s_on,x
    ldx #$00
    rts

; void shots_clear(void)
_shots_clear:
    lda #$00
    ldx #SHOTS - 1
@one:
    sta _s_on,x
    dex
    bpl @one
    sta _rep_n
    sta _rep_lost
    rts

; void shots_step(void)
_shots_step:
    lda #$00
    sta _rep_n
    jsr measure
    ldx #SHOTS - 1
@one:
    lda _s_on,x
    beq @next
    stx shot
    lda #$00
    sta busy
    cpx #SEED_SHOT
    bcs @seed
    lda _pot_tune+PT_EMBER
    sta dist
    jsr cruise
    bcc @foes
    lda _pot_tune+PT_EMBER
    lsr a
    sta dist
    jsr advance
    lda busy
    bne @done
    lda _pot_tune+PT_EMBER
    sec
    sbc dist
    sta dist
    jsr advance
    lda busy
    bne @done
@foes:
    txa                         ; each shot looks at the enemies in every other frame, half the shots at a time
    eor tick
    lsr a
    bcs @next
    jsr against_foes
@done:
    ldx shot
@next:
    dex
    bpl @one
    rts
@seed:
    lda s_sub,x
    clc
    adc _seed_speed
    tay
    and #$0f
    sta s_sub,x
    tya
    lsr a
    lsr a
    lsr a
    lsr a
    sta dist
    jsr advance
    lda busy
    bne @done
    lda _s_flags,x
    and #SF_BACK
    bne @foes
    jsr against_pots
    jmp @done

; Keeps X.
glide:
    lda _s_dir,x
    lsr a
    bcs @upright
    bne @left
    lda _s_x,x
    adc dist
    sta _s_x,x
    rts
@left:
    lda _s_x,x
    sec
    sbc dist
    sta _s_x,x
    rts
@upright:
    bne @up
    lda _s_y,x
    clc
    adc dist
    sta _s_y,x
    rts
@up:
    lda _s_y,x
    sbc dist
    sta _s_y,x
nothing:
    rts

; X = shot. Moves it by dist pixels when it stays in its cell; carry set: it would leave, and has not moved. Keeps X.
cruise:
    lda _s_dir,x
    lsr a
    bcs @upright
    bne @left
    lda _s_x,x
    sta at
    adc dist
@across:
    tay
    eor at
    and #$f0
    bne @leaves
    tya
    sta _s_x,x
    clc
    rts
@left:
    lda _s_x,x
    sta at
    sec
    sbc dist
    jmp @across
@upright:
    bne @up
    lda _s_y,x
    sta at
    clc
    adc dist
@along:
    tay
    eor at
    and #$f0
    bne @leaves
    tya
    sta _s_y,x
    clc
    rts
@up:
    lda _s_y,x
    sta at
    sbc dist
    jmp @along
@leaves:
    sec
    rts

; X = shot. Moves it by dist pixels and lets it meet the ground of a cell it enters. Keeps X.
advance:
    jsr cruise
    bcs @enters
@goes_on:
    rts
@enters:
    jsr glide
    lda _s_x,x
    lsr a
    lsr a
    lsr a
    lsr a
    sta at
    lda _s_y,x
    sec
    sbc #TOP
    and #$f0
    ora at
    ldy s_cell,x
    sty arg
    sta s_cell,x
    sta at
    tay
    cpy #CELLS
    bcc @inside
    jmp stop
@inside:
    cpx #SEED_SHOT
    bcs @ground
    lda _cover_on
    beq @ground
    jsr covered
    ldx shot
    bcs in_cat
@ground:
    lda _field,y
    sta ground
    asl a
    cpx #SEED_SHOT
    adc #$00                    ; carry: a seed
    tay
    lda _shot_rule,y
    beq @goes_on
    cmp #SA_CRACK + 1
    bcs @act
    cmp #SA_BAKE
    bcc @act
    tay
    lda _s_flags,x
    and #SF_HEAVY
    beq @light
    ldy #SA_SMASH
@light:
    tya
@act:
    inc busy
    asl a
    tay
    lda actions+1,y
    pha
    lda actions,y
    pha
    rts

in_cat:
    lda #R_CAT
    bne end_with
bake:
    lda #G_BAKED
    jsr change
    lda #R_BAKE
    beq end_as_wall             ; always: R_BAKE is 0
crack:
    lda #G_CRACKED
    jsr change
    lda #R_CRACK
    bne end_as_wall
clear:
    lda #G_FLOOR
    beq broken
smash:
    lda #G_SHARDS
broken:
    jsr change
    lda #R_SMASH
end_as_wall:
    ldy ground
    sty arg
    jmp end_with
warm_pot:
    lda #R_POT
    bne end_with
break_pot:
    lda #G_FLOOR
    jsr change
    lda #R_POT_LOST
    bne end_with
hit_stand:
    lda #$00
    cpx #SEED_SHOT
    rol a
    sta arg
    lda #R_STAND
end_with:
    stx who
    jsr report
stop:
    lda #$01
    sta busy
    lda #$00
    sta _s_on,x
    rts

bounce:
    lda _s_dir,x
    eor #$02
    sta _s_dir,x
    lda _s_flags,x
    ora #SF_BACK
    sta _s_flags,x
    lda arg
    sta s_cell,x
    lda #NOBODY
    sta s_last,x
    jsr glide
    lda #G_CRACKED
    jsr change
    lda #R_BOUNCE
    bne go_on

; It turns on the middle of the slant, not at its edge, or it would leave along the wrong lane.
turn:
    lda at
    asl a
    asl a
    asl a
    asl a
    ora #HALF
    sta _s_x,x
    lda at
    and #$f0
    clc
    adc #TOP + HALF
    sta _s_y,x
    lda ground
    cmp #G_SLANT_A
    beq @slash
    lda #DIR_DOWN               ; the other slant swaps right with down and left with up
    bne @turned
@slash:
    lda #DIR_UP                 ; swaps right with up and down with left
@turned:
    eor _s_dir,x
    sta _s_dir,x
    lda ground
    eor #G_SLANT_A ^ G_SLANT_B
    jsr change
    lda #R_TURN
go_on:
    ldy ground
    sty arg
    stx who
    jmp report

; A = the new ground of the cell in at. Gives X = shot.
change:
    ldy at
    jsr field_put
    ldx shot
    rts

; A = what; at, who and arg are its other parts. Keeps X.
report:
    ldy _rep_n
    cpy #REPORTS
    bcs @full
    sta _rep_what,y
    lda at
    sta _rep_cell,y
    lda who
    sta _rep_who,y
    lda arg
    sta _rep_arg,y
    inc _rep_n
    rts
@full:
    inc _rep_lost
    rts

; Half the enemies a frame, so a box can be one frame old: whoever is hit is asked for its state again.
measure:
    lda tick
    and #$01
    ora #MOVERS - 2
    tax
.assert (MOVERS & 1) = 0, error, "measure takes the enemies in two halves"
@one:
    lda _m_state,x
    cmp #MS_WALK
    bcc @none
    cmp #MS_BEATEN
    bcs @none
    ldy _m_kind,x
    lda stat_row,y
    tay
    lda _foe_stats+FS_HALF,y
    adc #SHOT_REACH             ; carry is clear
    bne @set
@none:
    lda #$00
@set:
    sta box,x
    dex
    dex
    cpx #FOE_SLOT
    bcs @one
    rts

; Jumps to `out` when the distance of A and place,y is reach or more. Changes A.
.macro NEAR place, reach, out
    sec
    sbc place,y
    bcs :+
    eor #$ff
    adc #$01
:   cmp reach
    bcs out
.endmacro

; X = an ember, or a seed that came back.
against_foes:
    ldy #FOES - 1
@one:
    lda box+FOE_SLOT,y
    beq @next
    sta dist
    lda _s_y,x
    NEAR _m_y+FOE_SLOT, dist, @next
    lda _s_x,x
    NEAR _m_x+FOE_SLOT, dist, @next
    lda _m_state+FOE_SLOT,y
    cmp #MS_WALK
    bcc @next
    cmp #MS_BEATEN
    bcs @next
    tya
    adc #FOE_SLOT               ; carry is clear
    cmp s_last,x
    bne @hit
@next:
    dey
    bpl @one
    cpx #SEED_SHOT
    bcs @done
    ldy #JARS - 1
@jar:
    lda _j_state,y
    cmp #J_LOOSE
    bne @no_jar
    lda _j_awake,y
    bne @no_jar
    lda _s_y,x
    NEAR _j_y, #JAR_REACH + SHOT_REACH, @no_jar
    lda _s_x,x
    NEAR _j_x, #JAR_REACH + SHOT_REACH, @no_jar
    jmp wake
@no_jar:
    dey
    bpl @jar
@done:
    rts

@hit:
    sta s_last,x
    sta who
    tay
    lda _m_flags,y
    and #MF_SHELL
    beq @soft
    lda _m_dir,y
    eor #$02
    cmp _s_dir,x                ; only a shot that comes from the front meets the head
    beq @soft
    stx at
    lda #R_SHELL
    jsr report
    jmp stop
@soft:
    lda _m_flags,y
    and #MF_JAR
    beq @hurt
    cpx #SEED_SHOT
    bcs @hurt
    ldy #JARS - 1
@which:
    lda _j_state,y
    cmp #J_CARRIED
    bne @other
    lda _j_who,y
    cmp who
    beq @its
@other:
    dey
    bpl @which
    bmi @hurt
@its:
    lda _j_awake,y
    bne @hurt
    lda who
    pha
    jsr wake
    pla
    sta who
@hurt:
    stx at
    ldy #$01
    lda _s_flags,x
    and #SF_HEAVY | SF_BACK
    beq @damage
    iny
@damage:
    sty arg
    lda #R_FOE
    jsr report
    lda _s_flags,x
    and #SF_PIERCE
    bne @done2
    jmp stop
@done2:
    rts

; Y = a jar that the ember in X woke. Keeps X.
wake:
    sty who
    lda s_cell,x
    sta at
    lda #R_JAR
    jmp report

; X = a seed.
against_pots:
    ldy #FOE_SLOT - 1
@one:
    lda _m_state,y
    cmp #MS_WALK
    bne @next
    lda _s_y,x
    NEAR _m_y, #POT_REACH + SHOT_REACH, @next
    lda _s_x,x
    NEAR _m_x, #POT_REACH + SHOT_REACH, @next
    lda _m_flags,y
    and #MF_GOLD
    bne @gone
    sty who
    stx at
    lda #$00
    sta arg
    lda #R_PLAYER
    jsr report
@gone:
    jmp stop
@next:
    dey
    bpl @one
    rts

; X = a pot. It looks for enemies in one frame and for things to take in the next. Keeps X.
touch_pot:
    txa
    eor tick
    lsr a
    bcs @jars
    lda _m_flags,x
    and #MF_GOLD
    bne @done
    ldy #FOES - 1
@foe:
    lda box+FOE_SLOT,y
    beq @no_foe
    clc
    adc #POT_REACH - SHOT_REACH
    sta dist
    lda _m_y,x
    NEAR _m_y+FOE_SLOT, dist, @no_foe
    lda _m_x,x
    NEAR _m_x+FOE_SLOT, dist, @no_foe
    lda _m_state+FOE_SLOT,y
    cmp #MS_WALK
    bcc @no_foe
    cmp #MS_BEATEN
    bcs @no_foe
    cmp #MS_HOP
    bne @touched
    lda _m_z+FOE_SLOT,y
    cmp #OVERHEAD
    bcs @no_foe
@touched:
    iny
    iny
    sty at
    stx who
    lda #$01
    sta arg
    lda #R_PLAYER
    jmp report
@no_foe:
    dey
    bpl @foe
@done:
    rts

@jars:
    ldy #JARS - 1
@jar:
    lda _j_state,y
    cmp #J_LOOSE
    bne @no_jar
    lda _m_y,x
    NEAR _j_y, #POT_REACH + JAR_REACH, @no_jar
    lda _m_x,x
    NEAR _j_x, #POT_REACH + JAR_REACH, @no_jar
    sty who
    jsr cell_here
    sta at
    lda #R_TAKE_JAR
    jmp report
@no_jar:
    dey
    bpl @jar
    jsr cell_here
    lda _field,y
    cmp #G_POT
    bne @none
    sty at
    stx who
    lda #R_TAKE_POT
    jmp report
@none:
    rts

; void touch_step(void)
_touch_step:
    ldx #FOE_SLOT - 1
@pot:
    lda _m_state,x
    cmp #MS_WALK
    bne @next_pot
    jsr touch_pot
@next_pot:
    dex
    bpl @pot

    lda shard_n
    beq @lost
    lda tick
    and #$01
    ora #MOVERS - 2
    tax
@walker:
    lda _m_state,x
    cmp #MS_WALK
    beq @on_foot
    cmp #MS_DASH
    bne @no_shards
@on_foot:
    jsr cell_here
    lda _field,y
    cmp #G_SHARDS
    bne @no_shards
    lda _rep_n
    cmp #REPORTS
    bcs @done                   ; the shards wait for the next frame
    sty at
    stx who
    stx shot
    lda #$01
    sta arg
    lda #R_SHARDS
    jsr report
    lda #G_FLOOR
    jsr change
@no_shards:
    dex
    dex
    cpx #FOE_SLOT
    bcs @walker
@lost:
    lda lost_pot
    cmp #NO_CELL
    beq @done
    ldy _rep_n
    cpy #REPORTS
    bcs @done
    sta at
    lda lost_by
    sta who
    lda #R_POT_LOST
    jsr report
    lda #NO_CELL
    sta lost_pot
@done:
    rts
