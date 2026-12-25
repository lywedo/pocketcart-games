; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

; Sprite tops snap to even lines, so counting per 2-line bucket is exact (a sprite covers 4 buckets).
; Buckets cover all 256 tops, so parts below the screen need no range check: they only fill unseen rows.
; OAM is split into classes so that what is drawn on top can differ from what is dropped first.

.export _rnd_draw, _phys_move, _phys_x, _fx_step, _rnd8, _rng
.export draw_parts, place, bk, start, ends, more, use_slots
.exportzp ptr, pal, flp, oamp, oend, ax, ay, lim, zone, own_ax, own_zone, own_oam, region, lost
.export R_CORE : absolute

.import _pc_oam
.import _gfx_body, _gfx_body_big, _gfx_head, _gfx_fx
.import _f_on, _f_x, _f_xs, _f_y, _f_z, _f_zs, _f_vx, _f_vz, _f_jit, _f_frame, _f_rattr, _f_head, _f_pal
.import _fx_t, _fx_age, _fx_x, _fx_xs, _fx_y, _fx_ys, _fx_vx, _fx_vy, _fx_v, _fx_img, _fx_fl
.import _fxt_life, _fxt_base, _fxt_shift, _fxt_mask, _fxt_grav
.import _rnd_shadow
.import scn_row
.import wpn_held, wpn_loose, wpn_back, arm_room
.import post_draw, keep_draw, limbs
.import _live_on, prop, crumble, crowd, broken, broken_x, broken_y
.importzp scn_off, _f_wpn, _scn_travel

.include "gfx_title.inc"

NF      = 3
NFX     = 15
RA_FLIP = $40
RA_HIDE = $20
FL_LOW  = $04
FL_LIVE = $08
FR_SWING = 37                   ; as in gfx_spr.h
E_BLAST = 13                    ; as in game.h
E_BOMB  = 19
OAM    = _pc_oam

; Fighters take the slots after HIT and LIMB; shadows and dust get whatever they leave.
R_HIT   = 0
R_LIMB  = 14*4
R_CORE  = 20*4
HIT     = 0
LIMB    = 1
MAIN    = 2
EXTRA   = 4*4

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
want:   .res 1                  ; the kind of effect being drawn: 0 or FL_LOW
zone:  .res 1                  ; $00: no part can leave the picture. $40: near its left edge. $C0: near its right
own_ax:   .res NF               ; where each fighter was drawn, for the weapon in its hand
own_zone: .res NF
own_oam:  .res NF
region: .res 1                  ; which of the classes oamp is in; $80: the slots end where they end
lost:   .res 1                  ; the bucket of the last sprite in this frame that found its lines full

NBK     = 131
EMPTY   = 128-8                 ; a bucket with no sprite: the eighth makes it negative
EDGE    = 32                    ; no part may start further than this from its object's anchor

.segment "XBSS"
bk:    .res NBK
ord:    .res NF
nord:   .res 1
oi:     .res 1
lb_x:   .res 8
lb_y:   .res 8
lb_t:   .res 8
lb_a:   .res 8
nlb:    .res 1
hdx:    .res 1
hdy:    .res 1
mood:   .res 1
bptr:   .res 2
start:  .res 3                  ; the first free slot of HIT, LIMB and MAIN
hits:   .res 1                  ; not 0: a live solid takes more of the slots of the hit effects than a flat one
bax:    .res 1
bay:    .res 1
tmp:    .res 1
_rng:   .res 2

.segment "CODE"

; The y anchor is biased by $80 so an overflow (V) means the part is off screen. The x sum may wrap instead:
; near an edge, a part whose x lands in the other half of the screen has left the picture.
; A part outside the body's middle 16 pixels is a limb: dropped before any body part.
.macro PARTLOOP flipped, limbs, edge
    .local loop, skip0, skip1, skip, next, full, limb
loop:
    lda (ptr),y
.if limbs
    tax
    adc #16
    cmp #24
    bcs limb
  .if !flipped
    txa
  .endif
.endif
.if flipped
    lda axb                     ; one more than the place: the carry is always clear up here
    sbc (ptr),y
.else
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
    bmi skip1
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
    adc #4-1                    ; the sbc left the carry set, for nothing gets into bucket 0
    sta oamp
    cmp oend
    beq full
next:
    cpy cnt
    bne loop
full:
    rts
.if edge
skip0:
    iny
    bne skip
.endif
skip1:
    stx lost
skip:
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
    clc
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

; Two loops to a page, which this segment starts: a branch into another page takes a cycle more.
.segment "LOWCODE"
parts_r:    PARTLOOP 0, 0, 0
parts_l:    PARTLOOP 1, 0, 0
defer_r:    DEFER 0
.res <(parts_r - *)
parts_rl:   PARTLOOP 0, 1, 0
parts_ll:   PARTLOOP 1, 1, 0
    .assert <parts_r = 0 && <parts_rl = 0, error, "the loops of render.s must start a page"
defer_l:    DEFER 1
edge_r:     PARTLOOP 0, 0, 1
edge_l:     PARTLOOP 1, 0, 1
edge_rl:    PARTLOOP 0, 1, 1
edge_ll:    PARTLOOP 1, 1, 1

.segment "CODE"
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
    beq no_parts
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
    beq no_parts
rest_of_parts:
    lda ay
    eor #$80
    sta ayb
    clc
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
    sbc #6                      ; the carry is clear: ax - 8, and the one more
    sta axb
    clc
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
no_parts:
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
    lda _live_on
    beq @keep
    lda _f_frame,x              ; a live one that swings goes in front of everybody
    cmp #FR_SWING
    beq @bare
@keep:
    lda oamp
    sta own_oam,x
    beq @bare
    clc
    adc arm_room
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
    bmi @lost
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
@lost:
    stx lost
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
    and #$83|FL_LIVE            ; bit 7 turns the parts upside down
    sta pal
    and #FL_LIVE
    bne @solid
@flat:
    lda _fx_fl,x
    and #RA_FLIP
    sta flp
    lda #0
    sta lim
    tay
    jsr draw_parts
@drawn:
    lda oamp
    cmp oend
    beq @full
@next:
    ldx idx
@skip:
    inx
    cpx #NFX
    bne @e
@done:
    rts
@full:
    jsr more
    bcs @done
    cpy cnt
    beq @whole
    jsr rest_of_parts
@whole:
    lda want                    ; more hit effects than these would take too long
    bne @drawn
    rts
@solid:
    eor pal
    sta pal
    lda _live_on
    beq @flat
    inc hits
    txa
    tay
    jsr prop
    ldx idx
    bcs @flat
    sty cnt                     ; put has seen to its slots itself
    bcc @drawn

; X = HIT, LIMB or MAIN: the next sprites go there, from its first free slot on. Keeps Y.
use_slots:
    stx region
    lda start,x
    sta oamp
    lda ends,x
    sta oend
    rts

keep_slots:
    ldx region
    lda oamp
    sta start,x
    rts

; Once oamp has reached oend: goes on in what the classes before it left over. C = 1: nothing is left. Keeps Y.
; From HIT it goes on behind the fighters, with the few slots that a live solid takes more than a flat one.
more:
    lda _live_on
    beq @none
    lda _scn_travel             ; a walk leaves no time for more
    bne @none
    ldx region
    bmi @none
    lda oend
    sta start,x
    dex
    bpl @next
    lda hits
    beq @none
    lda #0
    sta hits
    ldx #MAIN
    jsr use_slots
    lda oamp
    beq @none
    clc
    adc #EXTRA
    bcs @some
    sta oend
@some:
    clc
    rts
@next:
    jsr use_slots
    cmp oamp
    beq more
    clc
    rts
@none:
    sec
    rts

.segment "RODATA"
ends:
    .byte R_LIMB, R_CORE, 0
.segment "CODE"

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
    sta lost
; On a walk the post is counted here, all of it at once: it covers the same lines wherever it is.
    lda #0
    sta nlb
    ldx #EMPTY
    ldy #EMPTY
    lda _scn_travel
    beq @count
    ldx #EMPTY+PP_HEAD_WIDE
    ldy #EMPTY+1
@count:
    lda #EMPTY
.repeat NBK, I
  .if I >= PP_HEAD_TOP / 2 && I < PP_HEAD_END / 2
    stx bk+I
  .elseif I >= PP_HEAD_END / 2 && I < 240 / 2
    sty bk+I
  .else
    sta bk+I
  .endif
.endrep
    asl bk                      ; full for good: a sprite there would be above the picture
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
    sta start+MAIN
    lda #R_HIT
    sta start+HIT
    .assert R_HIT = 0, error, "no live solid is drawn yet"
    sta hits
    lda #R_CORE
    sta start+LIMB
    jsr wpn_held
    ldx #HIT
    jsr use_slots
    lda #0
    jsr draw_fx
    jsr keep_slots
    lda #0
    sta hits
    jsr emit_limbs
    lda oamp
    sta start+LIMB
    jsr wpn_loose
    ldx #MAIN
    jsr use_slots
    jsr draw_shadows
    jsr keep_slots
    jsr wpn_back
    ldx #MAIN
    jsr use_slots
    lda #FL_LOW
    jsr draw_fx
    lda _live_on
    beq @keep
    lda broken
    beq @whole
    ldy broken_y
    sty ay
    lda broken_x
    jsr place
    lda #$80                    ; dust has only the slots that are left in MAIN
    sta region
    jsr crumble
@whole:
    jsr crowd
@keep:
    jmp keep_draw

; Velocities stay under 7 px a frame, so sixteenths plus velocity never overflow a signed byte.
.macro STEP sub, vel, pos
    lda sub,x
    clc
    adc vel,x
    tay
    and #$0f
    sta sub,x
    lda whole,y
    clc
    adc pos,x
    sta pos,x
.endmacro

.segment "RODATA"
; A signed number of sixteenths, in whole pixels.
whole:
.repeat 256, I
    .byte (I >> 4) | (I / $80) * $f0
.endrep
.segment "CODE"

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
