/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */

/* With PROFILE 1 the picture is tinted from MARK(n) on, n from 0 to 7: a band of lines for each part of a frame. */

#ifndef PROFILE_H
#define PROFILE_H

#include "pcart.h"
#include "tune.h"

#if PROFILE
#define MARK(tint) (*(volatile unsigned char *)0x2001 = pc_ppu_mask | (tint) << 5)
#else
#define MARK(tint)
#endif

#endif
