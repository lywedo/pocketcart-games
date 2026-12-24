; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

; Sprite tops snap to even lines, so counting per 2-line bucket is exact (a sprite covers 4 buckets).
; Buckets cover all 256 tops, so parts below the screen need no range check: they only fill unseen rows.
; OAM is split into classes so that what is drawn on top can differ from what is dropped first.

.export _rnd_draw, _phys_move, _phys_x, _fx_step, _rnd8, _rng
.export draw_parts, place, bk
.exportzp ptr, pal, flp, hitp, oamp, oend, ax, ay, lim, zone, own_ax, own_zone, own_oam
.export R_CORE : absolute

.import _pc_oam
.import _gfx_body, _gfx_body_big, _gfx_head, _gfx_fx
.import _f_on, _f_x, _f_xs, _f_y, _f_z, _f_zs, _f_vx, _f_vz, _f_jit, _f_frame, _f_rattr, _f_head, _f_pal
.import _fx_t, _fx_age, _fx_x, _fx_xs, _fx_y, _fx_ys, _fx_vx, _fx_vy, _fx_v, _fx_img, _fx_fl
.import _fxt_life, _fxt_base, _fxt_shift, _fxt_mask, _fxt_grav
.import _rnd_shadow
.import scn_row
.import wpn_held, wpn_loose, wpn_back
.import post_draw, keep_draw, limbs
.importzp scn_off, _f_wpn, _scn_travel

.include "gfx_title.inc"

NF      = 3
NFX     = 15
RA_FLIP = $40
RA_HIDE = $20
FL_LOW  = $04
E_BLAST = 13                    ; as in game.h
E_BOMB  = 19
OAM    = _pc_oam

; Fighters take the slots after HIT and LIMB; shadows and dust get whatever they leave.
R_HIT   = 0
R_LIMB  = 14*4
R_CORE  = 20*4
WP_ROOM = 3*4

.segment "ZEROPAGE"
ptr:    .res 2
axb:    .res 1
ayb:    .res 1
pal:    .res 1
flp:    .res 1
cnt:    .res 1
tx:     .res 1
oamp:   .res 1
oend:   .res 1
ax:     .res 1
ay:     .res 1
lim:    .res 1
idx:    .res 1
zone:   .res 1                  ; $00: no part can leave the picture. $40: near its left edge. $C0: near its right
own_ax:   .res NF               ; where each fighter was drawn, for the weapon in its hand
own_zone: .res NF
own_oam:  .res NF
hitp:   .res 1                  ; the next free HIT slot: a weapon that swings comes before the effects

NBK     = 131
EDGE    = 32                    ; no part may start further than this from its object's anchor

.segment "XBSS"
bk:    .res NBK
ord:    .res NF
nord:   .res 1
oi:     .res 1
want:   .res 1
lb_x:   .res 8
lb_y:   .res 8
lb_t:   .res 8
lb_a:   .res 8
nlb:    .res 1
hdx:    .res 1
hdy:    .res 1
mood:   .res 1
bptr:   .res 2
lowp:   .res 1
bax:    .res 1
bay:    .res 1
tmp:    .res 1
_rng:   .res 2

.segment "CODE"

; The y anchor is biased by $80 so an overflow (V) means the part is off screen. The x sum may wrap instead:
; near an edge, a part whose x lands in the other half of the screen has left the picture.
; A part outside the body's middle 16 pixels is a limb: dropped before any body part.
.macro PARTLOOP flipped, limbs, edge
    .local loop, skip0, skip1, next, full, limb
loop:
    lda (ptr),y
.if limbs
    tax
    clc
    adc #16
    cmp #24
    bcs limb
  .if !flipped
    txa
  .endif
.endif
.if flipped
    lda axb
    sec
    sbc (ptr),y
.else
    clc
    adc axb
.endif
    sta tx
.if edge
    eor zone
    bmi skip0
.endif
    iny
    lda (ptr),y
    clc
    adc ayb
    bvs skip1
    eor #$80
    lsr a
    tax
    lda bk,x
    ora bk+1,x
    ora bk+2,x
    ora bk+3,x
    and #8
    bne skip1
    inc bk,x
    inc bk+1,x
    inc bk+2,x
    inc bk+3,x
    txa
    asl a
    sbc #0
    ldx oamp
    sta OAM,x
    iny
    lda (ptr),y
    sta OAM+1,x
    iny
    lda (ptr),y
    ora pal
.if flipped
    eor #RA_FLIP
.endif
    sta OAM+2,x
    lda tx
    sta OAM+3,x
    iny
    txa
    clc
    adc #4
    sta oamp
    cmp oend
    beq full
next:
    cpy cnt
    bne loop
full:
    rts
skip0:
    iny
skip1:
    iny
    iny
    iny
    jmp next
.if limbs
limb:
  .if flipped
    jsr defer_l
  .else
    jsr defer_r
  .endif
    jmp next
.endif
.endmacro

.macro DEFER flipped
    .local drop, drop1, inside
    ldx nlb
    cpx #8
    bcs drop
.if flipped
    lda axb
    sec
    sbc (ptr),y
.else
    lda (ptr),y
    clc
    adc axb
.endif
    sta lb_x,x
    bit zone
    bvc inside
    eor zone
    bmi drop
inside:
    iny
    lda (ptr),y
    clc
    adc ayb
    bvs drop1
    eor #$80
    sta lb_y,x
    iny
    lda (ptr),y
    sta lb_t,x
    iny
    lda (ptr),y
    ora pal
.if flipped
    eor #RA_FLIP
.endif
    sta lb_a,x
    iny
    inc nlb
    rts
drop:
    iny
drop1:
    iny
    iny
    iny
    rts
.endmacro

parts_r:    PARTLOOP 0, 0, 0
parts_l:    PARTLOOP 1, 0, 0
parts_rl:   PARTLOOP 0, 1, 0
parts_ll:   PARTLOOP 1, 1, 0
edge_r:     PARTLOOP 0, 0, 1
edge_l:     PARTLOOP 1, 0, 1
edge_rl:    PARTLOOP 0, 1, 1
edge_ll:    PARTLOOP 1, 1, 1
defer_r:    DEFER 0
defer_l:    DEFER 1

; A = an object's x on the ground, Y = the scanline of its feet: sets ax and zone. Changes A and Y.
place:
    sta zone
    tya
    lsr a
    lsr a
    lsr a
    tay
    lda scn_row,y
    tay
    lda zone
    clc
    adc scn_off,y
    sta ax
    sec
    sbc #EDGE
    cmp #256-2*EDGE
    lda #$00
    bcc @set
    lda zone
    and #$80
    ora #$40
@set:
    sta zone
    rts

draw_parts:
    lda (ptr),y
    beq @none
    asl a
    asl a
    sta cnt
    iny
    tya
    clc
    adc cnt
    sta cnt
    lda oamp
    cmp oend
    beq @none
    lda ay
    eor #$80
    sta ayb
    lda flp
    bne @left
    lda ax
    sta axb
    bit zone
    bvs @edge_r
    bit lim
    bmi @rl
    jmp parts_r
@rl:
    jmp parts_rl
@edge_r:
    bit lim
    bmi @edge_rl
    jmp edge_r
@edge_rl:
    jmp edge_rl
@left:
    lda ax
    sec
    sbc #8
    sta axb
    bit zone
    bvs @edge_l
    bit lim
    bmi @ll
    jmp parts_l
@ll:
    jmp parts_ll
@edge_l:
    bit lim
    bmi @edge_ll
    jmp edge_l
@edge_ll:
    jmp edge_ll
@none:
    rts

draw_fighter:
    stx idx
    ldy _f_y,x
    lda _f_x,x
    clc
    adc _f_jit,x
    jsr place
    lda _f_y,x
    sec
    sbc _f_z,x
    sta ay
    lda _f_rattr,x
    and #3
    sta pal
    lda _f_rattr,x
    and #RA_FLIP
    sta flp
    lda _f_frame,x
    asl a
    tay
    lda _f_rattr,x
    bmi @big
    lda _gfx_body,y
    sta ptr
    lda _gfx_body+1,y
    sta ptr+1
    jmp @hdr
@big:
    lda _gfx_body_big,y
    sta ptr
    lda _gfx_body_big+1,y
    sta ptr+1
; The head goes first so that it wins overlaps with its own body.
@hdr:
    ldy #2
    lda (ptr),y
    cmp #3
    bcs @body
    sta mood
    dey
    lda (ptr),y
    sta hdy
    dey
    lda (ptr),y
    sta hdx
    lda ptr
    sta bptr
    lda ptr+1
    sta bptr+1
    lda ax
    sta bax
    lda ay
    sta bay
    clc
    adc hdy
    sta ay
    lda flp
    bne @hl
    lda ax
    clc
    adc hdx
    jmp @hx
@hl:
    lda ax
    sec
    sbc hdx
@hx:
    sta ax
    ldx idx
    lda _f_head,x
    clc
    adc mood
    asl a
    tay
    lda _gfx_head,y
    sta ptr
    lda _gfx_head+1,y
    sta ptr+1
    ldy #0
    sty lim
    jsr draw_parts
    lda bax
    sta ax
    lda bay
    sta ay
    lda bptr
    sta ptr
    lda bptr+1
    sta ptr+1
@body:
    ldx idx
    lda ax
    sta own_ax,x
    lda zone
    sta own_zone,x
    ldy #3
    lda limbs
    sta lim
    jsr draw_parts
; A held weapon is drawn when every fighter has its share of the lines, into slots kept right behind its holder.
    ldx idx
    lda _f_wpn,x
    beq @bare
    lda oamp
    sta own_oam,x
    beq @bare
    clc
    adc #WP_ROOM
    bcc @kept
    lda #0
@kept:
    sta oamp
@bare:
    rts

emit_limbs:
    lda #R_LIMB
    sta oamp
    ldy #0
@l:
    cpy nlb
    beq @done
    lda lb_y,y
    lsr a
    tax
    lda bk,x
    ora bk+1,x
    ora bk+2,x
    ora bk+3,x
    and #8
    bne @next
    inc bk,x
    inc bk+1,x
    inc bk+2,x
    inc bk+3,x
    txa
    asl a
    sbc #0
    ldx oamp
    sta OAM,x
    lda lb_t,y
    sta OAM+1,x
    lda lb_a,y
    sta OAM+2,x
    lda lb_x,y
    sta OAM+3,x
    txa
    clc
    adc #4
    sta oamp
    cmp #R_CORE
    beq @done
@next:
    iny
    bne @l
@done:
    rts

draw_fx:
    sta want
    ldx #0
@e:
    lda _fx_t,x
    beq @skip
    lda _fx_fl,x
    and #FL_LOW
    cmp want
    bne @skip
    stx idx
    lda _fx_img,x
    cmp #$ff
    beq @next
    asl a
    tay
    lda _gfx_fx,y
    sta ptr
    lda _gfx_fx+1,y
    sta ptr+1
    ldy _fx_y,x
    sty ay
    lda _fx_x,x
    jsr place
    lda _fx_fl,x
    and #$83                    ; bit 7 turns the parts upside down
    sta pal
    lda _fx_fl,x
    and #RA_FLIP
    sta flp
    lda #0
    sta lim
    tay
    jsr draw_parts
    lda oamp
    cmp oend
    beq @done
@next:
    ldx idx
@skip:
    inx
    cpx #NFX
    bne @e
@done:
    rts

draw_shadows:
    ldx #0
@s:
    cpx nord
    beq @done
    stx oi
    lda ord,x
    tax
    lda _f_z,x
    beq @next
    ldy _f_y,x
    sty ay
    lda _f_x,x
    jsr place
    lda _f_pal,x
    sta pal
    lda #0
    sta flp
    sta lim
    lda _rnd_shadow
    asl a
    tay
    lda _gfx_fx,y
    sta ptr
    lda _gfx_fx+1,y
    sta ptr+1
    ldy #0
    jsr draw_parts
@next:
    ldx oi
    inx
    bne @s
@done:
    rts

sortpass:
    ldx #0
@sp:
    txa
    clc
    adc #1
    cmp nord
    bcs @end
    ldy ord+1,x
    lda _f_y,y
    ldy ord,x
    cmp _f_y,y
    bcc @keep
    beq @keep
    lda ord,x
    sta tmp
    lda ord+1,x
    sta ord,x
    lda tmp
    sta ord+1,x
@keep:
    inx
    bne @sp
@end:
    rts

_rnd_draw:
    lda #$ff
.repeat 64, I
    sta OAM+I*4
.endrep
; On a walk the post is counted here, all of it at once: it covers the same lines wherever it is.
    ldx #0
    ldy #0
    lda _scn_travel
    beq @count
    ldx #PP_HEAD_WIDE
    ldy #1
@count:
    lda #0
.repeat NBK, I
  .if I >= PP_HEAD_TOP / 2 && I < PP_HEAD_END / 2
    stx bk+I
  .elseif I >= PP_HEAD_END / 2 && I < 240 / 2
    sty bk+I
  .else
    sta bk+I
  .endif
.endrep
    sta nlb
    ldx #0
    ldy #0
@col:
    lda _f_on,y
    beq @skip
    lda _f_rattr,y
    and #RA_HIDE
    bne @skip
    tya
    sta ord,x
    inx
@skip:
    iny
    cpy #NF
    bne @col
    stx nord
    cpx #2
    bcc @sorted
    jsr sortpass
    jsr sortpass
@sorted:
    lda #R_CORE
    sta oamp
    lda #0
    sta oend
    jsr post_draw
    ldx #0
@df:
    cpx nord
    beq @limbs
    stx oi
    lda ord,x
    tax
    jsr draw_fighter
    ldx oi
    inx
    bne @df
; Hit effects claim line budget before limbs: a spark that lands where a fist was beats the fist.
@limbs:
    lda oamp
    sta lowp
    lda #R_HIT
    sta hitp
    jsr wpn_held
    lda hitp
    sta oamp
    lda #R_LIMB
    sta oend
    lda #0
    jsr draw_fx
    jsr emit_limbs
    lda #R_CORE
    sta oend
    jsr wpn_loose
    lda lowp
    sta oamp
    lda #0
    sta oend
    jsr draw_shadows
    jsr wpn_back
    lda #FL_LOW
    jsr draw_fx
    jmp keep_draw

; Velocities stay under 7 px a frame, so sixteenths plus velocity never overflow a signed byte.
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

_phys_move:
    tax
    STEP _f_zs, _f_vz, _f_z
_phys_x:
    STEP _f_xs, _f_vx, _f_x
    rts

; A life of 0 means the effect lives until the game removes it.
; Effects with no animation mask keep the image they were spawned with.
_fx_step:
    ldx #NFX-1
@e:
    ldy _fx_t,x
    bne @live
    jmp @next
@live:
    inc _fx_age,x
    lda _fxt_life,y
    beq @alive
    cmp _fx_age,x
    beq @dead
    bcs @alive
@dead:
    jmp @kill
@alive:
    lda _fxt_grav,y
    beq @nograv
    clc
    adc _fx_vy,x
    sta _fx_vy,x
@nograv:
    lda _fx_vx,x
    beq @novx
    STEP _fx_xs, _fx_vx, _fx_x
    cmp #4
    bcc @kill
    cmp #252
    bcs @kill
@novx:
    lda _fx_vy,x
    beq @novy
    STEP _fx_ys, _fx_vy, _fx_y
    cmp #236
    bcs @kill
@novy:
    ldy _fx_t,x
    lda _fxt_mask,y
    beq @next
    sta tmp
    lda _fxt_shift,y            ; at least 2 wherever the mask is not 0
    tay
    lda _fx_age,x
    lsr a
    dey
@sh:
    lsr a
    dey
    bne @sh
    and tmp
    ldy _fx_t,x
    clc
    adc _fxt_base,y
    clc
    adc _fx_v,x
    sta _fx_img,x
@next:
    dex
    bmi @done
    jmp @e
@done:
    rts
@kill:
    lda _fx_t,x
    cmp #E_BOMB
    bne @gone
    lda #E_BLAST
    sta _fx_t,x
    lda #0
    sta _fx_age,x
    sta _fx_vy,x
    beq @novy
@gone:
    lda #0
    sta _fx_t,x
    beq @next

_rnd8:
    ldy #8
    lda _rng
@l:
    asl a
    rol _rng+1
    bcc @n
    eor #$39
@n:
    dey
    bne @l
    sta _rng
    ldx #0
    rts
