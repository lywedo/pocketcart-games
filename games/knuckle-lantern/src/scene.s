; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

.include "gfx_bg.inc"

.export _scene_open, _scene_close, _scene_tick, _scene_rush, _scene_look, _scene_walk
.export scn_row, _scn_row, _scn_slide, scn_shift, _scn_block, _scn_calm
.exportzp scn_off, _scn_left, _scn_dark, _scn_travel

.import _pc_split_begin, pc_split_add, pc_split_copy, pc_split_reuse, pc_band_x, pc_band_bank
.import _pc_chr_slot, _pc_pal
.importzp pc_split_xlo, pc_split_xhi, pc_split_bank, _pc_scroll_x, _pc_pal_dirty
.import _f_on, _f_ko, _f_x, _rnd_shake, _hype
.importzp ptr1, tmp1, tmp2

NF         = 3
BANDS      = 9
ANIMS      = 4
CYCLES     = 3
KEEP       = $ff
BANK_LINE  = 4                  ; a split that changes the bank lands in the middle of its separator row
STAGE      = 1
TITLE      = 2
WORLD_X    = 32
CAM_MID    = 32
CAM_REACH  = 24
HALF       = $80
RUSH_LEAD  = 2                  ; the band above the deck whose scroll the others take during a rush
LOOK_FEST  = 2                  ; as in scene.h
LIT_BANDS  = 3                  ; the bands between the HUD and the floor, in every scene

B_LINE  = 0
B_MOVE  = 1
B_BANK  = 2
B_COUNT = 3
B_RATE  = 4
B_SIZE  = 5

.segment "ZEROPAGE"
bands:    .res 2                ; the first eight bytes are a copy of struct scene
cycles:   .res 2
nbands:   .res 1
ncycles:  .res 1
above:    .res 1
kind:     .res 1
cam:      .res 1                ; CAM_MID is the middle
pos_lo:   .res BANDS            ; stage: camera times weight. Title: scroll in sixteenths of a pixel
pos_hi:   .res BANDS
scn_off:  .res BANDS            ; what to add to an object's x on each band
bank:     .res BANDS
an_left:  .res ANIMS
an_frame: .res ANIMS
an_band:  .res ANIMS
an_at:    .res ANIMS
anims:    .res 1
cy_left:  .res CYCLES
cy_step:  .res CYCLES
_scn_left:
rush:     .res 1                ; frames left of the backdrop that look names; look 0 means speed lines
look:     .res 1
_scn_dark: .res 1
lit_at:   .res 1                ; twice the frame of a skill's backdrop
lit_left: .res 1
dirty:    .res 1
shaken:   .res 1
which:    .res 1
_scn_travel: .res 1             ; floor pixels walked; back to 0 when a whole travel is done

.segment "SYSBSS"
scn_row:                        ; the band of each row of tiles
_scn_row: .res 32
weight:   .res BANDS

.segment "XBSS"
scn_shift: .res BANDS           ; what a travel has moved each band by, whole pixels
shift_lo: .res BANDS
_scn_slide: .res BANDS          ; how far each band moved in this frame's walk
_scn_calm: .res 1
lit_mask: .res 1
lit_hold: .res 1
_scn_block: .res GFX_SC_SIZE    ; the stage's own tables, laid out as gfx_bg.inc says

.segment "RODATA"

pal_lo:   .lobytes _scn_block+GFX_SC_PAL_STAGE, _scn_block+GFX_SC_PAL_STEAM, _scn_block+GFX_SC_PAL_FEST
pal_hi:   .hibytes _scn_block+GFX_SC_PAL_STAGE, _scn_block+GFX_SC_PAL_STEAM, _scn_block+GFX_SC_PAL_FEST

.segment "CODE"

_scene_rush:
    ldx look
    bne @skill
    clc
    adc #$01
    sta rush
@skill:
    rts

_scene_look:
    sta look
    tax
    lda pal_lo,x
    sta ptr1
    lda pal_hi,x
    sta ptr1+1
    ldy #$0f
@colour:
    lda (ptr1),y
    sta _pc_pal,y
    dey
    bpl @colour
    sta _scn_dark
    sta _pc_pal+$10             ; the console keeps one backdrop colour for both halves of the palette
    sta _pc_pal+$14
    sta _pc_pal+$18
    sta _pc_pal+$1c
    lda #$01
    sta _pc_pal_dirty
    sta lit_left
    lda look
    beq @stage
    asl a
    tax
    lda _scn_block+GFX_SC_STEAM_HOLD-2,x
    sta lit_hold
    lda _scn_block+GFX_SC_STEAM_FRAMES-2,x
    asl a
    sec
    sbc #$01
    sta lit_mask
    and #$fe
    sta lit_at
@stage:
    rts

_scene_close:
    lda #$00
    sta kind
    sta _pc_scroll_x
    ldx #BANDS - 1
@off:
    sta scn_off,x
    sta scn_shift,x
    dex
    bpl @off
    jmp _pc_split_begin

_scene_open:
    sta ptr1
    stx ptr1+1
    ldy #$07
@desc:
    lda (ptr1),y
    sta bands,y
    dey
    bpl @desc
    lda kind
    cmp #STAGE
    bne @counted
    lda _scn_block+GFX_SC_CYCLES
    sta ncycles
@counted:
    lda #$00
    sta _pc_scroll_x
    sta rush
    sta look
    sta anims
    sta _scn_travel
    ldx #BANDS - 1
@unmoved:
    sta scn_shift,x
    sta shift_lo,x
    dex
    bpl @unmoved
    lda _pc_pal
    sta _scn_dark
    lda _rnd_shake
    sta shaken
    lda #CAM_MID
    sta cam
    ldx #CYCLES - 1
@cycle:
    lda #$01
    sta cy_left,x
    lda #$ff
    sta cy_step,x
    dex
    bpl @cycle

    ldx #$00
    ldy #$00
@band:
    lda #$00
    sta pos_hi,x
    lda kind
    cmp #TITLE
    beq @whole
    lda #HALF                   ; so that the scroll rounds to the nearest pixel
    bne @start
@whole:
    lda #$00
@start:
    sta pos_lo,x
    sty tmp1
    iny
    lda (bands),y
    sta weight,x
    iny
    lda (bands),y
    cmp #KEEP
    bne @own
    cpx #$00
    beq @own
    lda bank-1,x
@own:
    sta bank,x
    iny
    lda (bands),y
    cmp #$02
    bcc @still
    iny
    lda (bands),y
    ldy anims
    sta an_left,y
    stx an_band,y
    lda tmp1
    sta an_at,y
    lda #$00
    sta an_frame,y
    inc anims
@still:
    lda tmp1
    clc
    adc #B_SIZE
    tay
    inx
    cpx nbands
    bne @band
    lda bank
    cmp #KEEP
    beq @rows
    sta _pc_chr_slot+1

@rows:
    ldx #$00
    stx tmp1                    ; the row's band
    ldy #B_SIZE                 ; the next band's first line
@row:
    txa
    asl a
    asl a
    asl a
    sta tmp2
    lda tmp1
    clc
    adc #$01
    cmp nbands
    bcs @same
    lda tmp2
    cmp (bands),y
    bcc @same
    inc tmp1
    tya
    clc
    adc #B_SIZE
    tay
@same:
    lda tmp1
    sta scn_row,x
    inx
    cpx #32
    bne @row

    jsr offsets
    jsr list
    jmp pc_split_copy

; What each band adds to an object's x: the shake less the camera's share.
offsets:
    ldx nbands
    dex
@band:
    lda _rnd_shake
    sec
    sbc pos_hi,x
    sta scn_off,x
    dex
    bpl @band
    rts

list:
    jsr _pc_split_begin
    ldx #$01
@band:
    stx which
    lda bank,x
    sta pc_split_bank
    lda kind
    cmp #TITLE
    beq @title
    lda #WORLD_X
    sec
    sbc scn_off,x
    clc
    adc scn_shift,x
    sta pc_split_xlo
    lda #$00                    ; no band of a stage ever goes past 255
    beq @high
@title:
    lda pos_hi,x
    lsr a
    lsr a
    lsr a
    lsr a
    sta pc_split_xhi
    lda pos_hi,x
    asl a
    asl a
    asl a
    asl a
    sta tmp1
    lda pos_lo,x
    lsr a
    lsr a
    lsr a
    lsr a
    ora tmp1
    sta pc_split_xlo
    lda pc_split_xhi
@high:
    sta pc_split_xhi
    txa
    asl a
    asl a
    adc which
    tay
    lda (bands),y
    sta tmp1
    iny
    iny
    lda (bands),y
    cmp #KEEP
    beq @seam
    lda tmp1
    clc
    adc #BANK_LINE
    bne @add
@seam:
    lda tmp1
@add:
    jsr pc_split_add
    ldx which
    inx
    cpx nbands
    bne @band
    rts

_scene_tick:
    lda kind
    beq @none
    ldx #$00
    stx _pc_scroll_x
    cmp #TITLE
    beq @title
    lda _scn_calm
    bmi @none
    bne @calm
    jsr camera
    jsr animate
    lda _hype
    beq @slow
    jsr animate
@slow:
    lda look                    ; the palette cycles would paint over a skill's colours
    bne @calm
    jsr recolour
@calm:
    lda rush
    beq @steady
    inc dirty
    dec rush
    bne @steady
    lda look
    beq @steady
    lda #$00
    jsr _scene_look
@steady:
    lda _rnd_shake
    cmp shaken
    beq @quiet
    sta shaken
    inc dirty
@quiet:
    lda dirty
    beq @none
    lda #$00
    sta dirty
    jmp place
@none:
    rts

@title:
    ldx nbands
    dex
@slide:
    lda pos_lo,x
    clc
    adc weight,x
    sta pos_lo,x
    bcc @next
    inc pos_hi,x
@next:
    dex
    bne @slide
    jsr animate
    jsr recolour
    jmp list

; New scrolls and banks for the splits already set up by scene_open.
place:
    jsr pc_split_reuse
    txa
    clc
    adc nbands
    tay
    dey
    ldx nbands
    dex
@band:
    lda _rnd_shake
    sec
    sbc pos_hi,x
    sta scn_off,x
    eor #$ff
    clc
    adc #WORLD_X + 1
    clc
    adc scn_shift,x
    sta pc_band_x,y
    lda bank,x
    sta pc_band_bank,y
    dey
    dex
    bne @band

    lda rush
    beq @done
    ldx look
    beq @lines
    dec lit_left
    bne @held
    lda lit_hold
    sta lit_left
    lda lit_at
    clc
    adc #$02
    and lit_mask
    sta lit_at
@held:
    cpx #LOOK_FEST
    beq @fest
    lda lit_at
    clc
    adc _scn_block+GFX_SC_STEAM_BANKS
    bne @bank
@lines:
    lda _scn_block+GFX_SC_RUSH_FRAMES
    asl a
    sbc #$01                    ; carry is clear: twice the frames, less two
    and rush
    clc
    adc _scn_block+GFX_SC_RUSH_BANK
@bank:
    sta tmp1
    lda pc_band_x+RUSH_LEAD,y
    sta tmp2
    ldx above
    dex
@fast:
    iny
    lda tmp1
    sta pc_band_bank,y
    lda tmp2                    ; one scroll for all: the speed lines leave no empty line for a split
    sta pc_band_x,y
    dex
    bne @fast
@done:
    rts

; The festival keeps every band's scroll: its banks hold the same picture, lit up.
@fest:
    ldx #$00
@lit:
    iny
    lda lit_at
    clc
    adc _scn_block+GFX_SC_FEST_BANKS,x
    sta pc_band_bank,y
    inx
    cpx #LIT_BANDS
    bne @lit
    rts

; unsigned char __fastcall__ scene_walk(unsigned char row)
; Moves the world until the floor under a row of tiles has gone one pixel left. Returns 1 when the travel is over:
; the floor is then back at its resting scroll, which shows the same picture.
_scene_walk:
    tay
    ldx #BANDS - 1
    lda #$00
@clear:
    sta _scn_slide,x
    dex
    bpl @clear
    inc dirty
    lda scn_row,y
    sta which
@pixel:
    ldx nbands
    dex
@band:
    lda shift_lo,x
    clc
    adc weight,x
    sta shift_lo,x
    bcc @same
    inc scn_shift,x
    inc _scn_slide,x
@same:
    dex
    bne @band
    inc _scn_travel
    beq @over
    ldx which
    lda _scn_slide,x
    beq @pixel
    lda #$00
    tax
    rts
@over:
    ldx nbands
    dex
@floor:
    lda #$00
    sta shift_lo,x
    sta scn_shift,x
    dex
    cpx above
    bcs @floor
    ldx #$00
    lda #$01
    rts

; One pixel towards the mean of the fighters' x, at a quarter of its distance from the middle.
camera:
    lda #$00
    sta tmp1
    tax
.repeat NF, I
    .scope
    lda _f_on+I
    beq skip
    lda _f_ko+I
    bne skip
    lda _f_x+I
    lsr a
    lsr a
    clc
    adc tmp1
    sta tmp1
    inx
skip:
    .endscope
.endrepeat
    stx tmp2
    txa
    beq still
    lda #$00
@times:
    clc
    adc cam
    dex
    bne @times
    sec
    sbc tmp1
    bcc right
    cmp tmp2
    bcc still
    lda cam
    cmp #CAM_MID - CAM_REACH + 1
    bcc still
    dec cam
    inc dirty
    ldx nbands
    dex
@less:
    lda pos_lo,x
    sec
    sbc weight,x
    sta pos_lo,x
    bcs @kept
    dec pos_hi,x
@kept:
    dex
    bne @less
still:
    rts
right:
    eor #$ff
    adc #$01
    cmp tmp2
    bcc still
    lda cam
    cmp #CAM_MID + CAM_REACH
    bcs still
    inc cam
    inc dirty
    ldx nbands
    dex
@more:
    lda pos_lo,x
    clc
    adc weight,x
    sta pos_lo,x
    bcc @held
    inc pos_hi,x
@held:
    dex
    bne @more
    rts

animate:
    ldx anims
    dex
@anim:
    dec an_left,x
    beq @step
@next:
    dex
    bpl @anim
    rts
@step:
    stx which
    inc dirty
    lda an_at,x
    clc
    adc #B_RATE
    tay
    lda (bands),y
    sta an_left,x
    dey
    inc an_frame,x
    lda an_frame,x
    cmp (bands),y
    bcc @frame
    lda #$00
    sta an_frame,x
@frame:
    asl a
    dey
    clc
    adc (bands),y
    sta tmp1
    lda an_band,x
    tax
    bne @spread
    lda tmp1
    sta _pc_chr_slot+1
@spread:                        ; the bands below that keep this band's bank move with it
    lda tmp1
    sta bank,x
    inx
    cpx nbands
    bcs @spreaded
    tya
    adc #B_SIZE
    tay
    lda (bands),y
    cmp #KEEP
    beq @spread
@spreaded:
    ldx which
    jmp @next

recolour:
    ldx ncycles
    beq @none
    dex
@cycle:
    dec cy_left,x
    beq @step
@next:
    dex
    bpl @cycle
@none:
    rts
@step:
    txa
    asl a
    tay
    lda (cycles),y
    sta ptr1
    iny
    lda (cycles),y
    sta ptr1+1
    ldy #$02
    lda (ptr1),y
    sta cy_left,x
    dey
    inc cy_step,x
    lda cy_step,x
    cmp (ptr1),y
    bcc @in
    lda #$00
    sta cy_step,x
@in:
    sta tmp1
    asl a
    adc tmp1
    adc #$03
    tay
    stx which
    sty tmp1
    ldy #$00
    lda (ptr1),y
    asl a
    asl a
    tax
    ldy tmp1
    lda (ptr1),y
    sta _pc_pal+1,x
    iny
    lda (ptr1),y
    sta _pc_pal+2,x
    iny
    lda (ptr1),y
    sta _pc_pal+3,x
    lda #$01
    sta _pc_pal_dirty
    ldx which
    jmp @next
