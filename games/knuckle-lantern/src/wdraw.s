; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

.export wpn_held, wpn_loose, wpn_back, _wpn_move

.import draw_parts, place, bk, start, ends, use_slots, _pc_oam
.importzp ptr, pal, flp, oamp, oend, ax, ay, lim, zone, own_ax, own_zone, own_oam, region
.import _gfx_weapon, _gfx_hand, _gfx_hand_big, _gfx_fx
.import _f_y, _f_z, _f_frame, _f_rattr
.importzp _f_wpn, _w_st, _w_kind, _w_hits, _w_own, _w_t, _w_x, _w_xs, _w_y, _w_z, _w_zs, _w_vx, _w_vz
.import _wpn_icons, _wpn_digits
.import arm, _live_on, arm_room
.exportzp wx, pose

NW       = 2
W_GROUND = 1
W_HELD   = 2
W_FALL   = 3
WP_COUNT = 13                   ; this and WP_TURN0 as in gfx_spr.h
WP_GROUND = 0
WP_TURN0 = 5
HIT      = 0                    ; as in render.s, and so are the next two
LIMB     = 1
MAIN     = 2
ROOM     = 5*4                  ; the most that a live weapon takes
FR_SWING = 37                   ; as in gfx_spr.h
RA_FLIP  = $40
RA_HIDE  = $20
GRAV     = 4
FLOOR    = $c0
HUD_X    = 104
HUD_Y    = 12
HUD_ROW  = (HUD_Y - 4) / 2      ; the bucket that the picture and its digit start in
EMPTY    = 128-8                ; as in render.s

.segment "ZEROPAGE"
wx:     .res 1
pose:   .res 1

.segment "XBSS"
lent:   .res 1                  ; the class whose slots a weapon has now

.segment "FIXED"

wpn_held:
    ldx #NW-1
@n:
    lda _w_st,x
    cmp #W_HELD
    bne @next
    stx wx
    jsr held
    ldx wx
@next:
    dex
    bpl @n
    rts

; Weapons in flight or falling, in the slots that the limbs left over.
wpn_loose:
    ldx #NW-1
@n:
    lda _w_st,x
    cmp #W_FALL
    bcc @next
    stx wx
    ldx #LIMB
    jsr slots
    ldx wx
    lda _w_t,x
    lsr a
    and #7
    clc
    adc #WP_TURN0
    jsr loose
@next:
    dex
    bpl @n
    rts

; Weapons on the deck lie behind the fighters; the picture beside the health bar does not shake.
wpn_back:
    ldx #NW-1
@n:
    lda _w_st,x
    cmp #W_GROUND
    bne @next
    stx wx
    ldx #MAIN
    jsr slots
    ldx wx
    lda #WP_GROUND
    jsr loose
@next:
    dex
    bpl @n
    ldx #MAIN
    jsr slots
    jsr count
give_back:
    ldx lent
    lda oamp
    sta start,x
    ldx wx
    rts

image:
    asl a
    tay
    lda _gfx_fx,y
    sta ptr
    lda _gfx_fx+1,y
    sta ptr+1
nohud:
    rts

; Nearly always the lines of the picture and its digit are empty: then they need none of the checks of draw_parts.
count:
    ldx _f_wpn
    beq nohud
    dex
    ldy _w_kind,x
    lda _w_hits,x
    pha
    lda _wpn_icons,y
    jsr image
    lda oend
    sec
    sbc oamp
    cmp #3*4
    bcc @parts
    lda bk+HUD_ROW
    ora bk+HUD_ROW+1
    ora bk+HUD_ROW+2
    ora bk+HUD_ROW+3
    cmp #EMPTY
    beq @quick
@parts:
    lda #HUD_X
    sta ax
    lda #HUD_Y
    sta ay
    lda #0
    sta zone
    sta pal
    sta flp
    sta lim
    tay
    jsr draw_parts
    pla
    cmp #10
    bcs nohud
    adc _wpn_digits
    jsr image
    lda #HUD_X+14
    sta ax
    ldy #0
    jmp draw_parts
@quick:
    ldx oamp
    ldy #3
    lda (ptr),y
    sta _pc_oam+1,x
    iny
    lda (ptr),y
    sta _pc_oam+2,x
    ldy #7
    lda (ptr),y
    sta _pc_oam+5,x
    iny
    lda (ptr),y
    sta _pc_oam+6,x
    lda #HUD_ROW*2-1
    sta _pc_oam,x
    sta _pc_oam+4,x
    lda #HUD_X-8
    sta _pc_oam+3,x
    lda #HUD_X
    sta _pc_oam+7,x
    ldx #EMPTY+2
    pla
    cmp #10
    bcs @counted
    adc _wpn_digits
    jsr image
    ldx oamp
    lda #HUD_ROW*2-1
    sta _pc_oam+8,x
    ldy #1
    lda (ptr),y
    clc
    adc #HUD_X+14
    sta _pc_oam+11,x
    ldy #3
    lda (ptr),y
    sta _pc_oam+9,x
    iny
    lda (ptr),y
    sta _pc_oam+10,x
    ldx #EMPTY+3
@counted:
    stx bk+HUD_ROW
    stx bk+HUD_ROW+1
    stx bk+HUD_ROW+2
    stx bk+HUD_ROW+3
    txa
    sec
    sbc #EMPTY
    asl a
    asl a
    adc oamp
    sta oamp
    rts

; X = the class that a weapon belongs to. Live ones need more slots: with too few there, the first class that has them.
; Keeps Y.
slots:
    lda _live_on
    beq @mine
    jsr @room
    bcs @mine
    ldx #HIT
@try:
    jsr @room
    bcs @mine
    inx
    cpx #MAIN
    bcc @try
@mine:
    stx lent
    jsr use_slots
    lda #$80
    sta region
    rts
@room:
    lda ends,x
    sec
    sbc start,x
    cmp #ROOM
    rts

; Draws a weapon that nobody holds, and gives the slots back. Keeps X.
loose:
    sta pose
    ldy _w_y,x
    lda _w_x,x
    jsr place
    lda _w_y,x
    sec
    sbc _w_z,x
    sta ay
    lda _w_vx,x
    lsr a
    and #RA_FLIP
    sta flp
    jsr draw_pose
    jmp give_back

held:
    ldy _w_own,x
    lda _f_rattr,y
    and #RA_HIDE
    bne @hidden
    lda _f_frame,y
    cmp #FR_SWING
    beq @front
    ldx own_oam,y
    bne @behind
    lda _live_on
    bne @front
@hidden:
    rts
@front:
    ldx #HIT
    jsr slots
    jsr @place
    jmp give_back
@behind:
    stx oamp
    lda #$80
    sta region
    txa
    clc
    adc arm_room
    bcc @room
    lda #0
@room:
    sta oend
@place:
    lda _f_frame,y
    asl a
    clc
    adc _f_frame,y
    tax
    lda _f_rattr,y
    bmi @big
    lda _gfx_hand+2,x
    sta pose
    lda _gfx_hand+1,x
    sta ay
    lda _gfx_hand,x
    jmp @got
@big:
    lda _gfx_hand_big+2,x
    sta pose
    lda _gfx_hand_big+1,x
    sta ay
    lda _gfx_hand_big,x
@got:
    bit pose
    bmi none
    sta ax
    ldx own_zone,y
    stx zone
    lda _f_rattr,y
    and #RA_FLIP
    sta flp
    beq @right
    lda #0
    sec
    sbc ax
    sta ax
@right:
    lda ax
    clc
    adc own_ax,y
    sta ax
    lda _f_y,y
    clc
    adc ay
    sec
    sbc _f_z,y
    sta ay
    ldx wx
draw_pose:
    lda _live_on
    beq @flat
    jmp arm
@flat:
    lda _w_kind,x
    beq @pin
    lda #WP_COUNT
@pin:
    clc
    adc pose
    asl a
    tay
    lda _gfx_weapon,y
    sta ptr
    lda _gfx_weapon+1,y
    sta ptr+1
    lda #3
    sta pal
    lda #0
    sta lim
    tay
    jmp draw_parts
none:
    rts

.macro STEP sub, vel, pos
    lda sub,x
    clc
    adc vel,x
    tay
    and #$0f
    sta sub,x
    tya
    cmp #$80
    ror a
    cmp #$80
    ror a
    cmp #$80
    ror a
    cmp #$80
    ror a
    clc
    adc pos,x
    sta pos,x
.endmacro

; unsigned char __fastcall__ wpn_move(unsigned char i)
_wpn_move:
    tax
    STEP _w_xs, _w_vx, _w_x
    lda _w_st,x
    cmp #W_FALL
    bne @air
    lda _w_vz,x
    sec
    sbc #GRAV
    sta _w_vz,x
    STEP _w_zs, _w_vz, _w_z
    cmp #FLOOR
    bcc @air
    lda #0
    sta _w_z,x
    lda #1
    ldx #0
    rts
@air:
    lda #0
    tax
    rts
