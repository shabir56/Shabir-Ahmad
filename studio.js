/* The studio: a small 3D scene that is also its own source code.
   - pose(frame) puts every letter where it belongs on that frame, 30 frames to the second.
   - The robot was made, rigged and animated in Meshy; here it gets a face and something to do.
   - Each picture is drawn twice: once lit, once as wireframe over this file's code.
     A mask decides which one shows, so moving the pointer looks underneath the render.
   The page works without this file: see .no-studio in style.css. */
import * as T from './vendor/three.min.js?v=11';

const root = document.documentElement;
const TOUCH = matchMedia('(pointer: coarse)').matches;         /* phones and tablets: lighter materials, never a blurry picture */
const still = () => root.dataset.motion === 'off';             /* the switch in the header */
const FPS = 30, WIPE = [34, 66], LOOP = [174, 288], REST = 206, INK = 0x10163a;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const spring = (u, amount) => u < 0 ? 0 : amount * Math.exp(-.2 * u) * Math.cos(.62 * u);

/* Letter outlines, taken from Recursive (casual, heaviest weight). Units: 1000 to the em. */
const GLYPHS = {
  S: { w: 600, d: 'M 345 720 Q 396 720 432 707 Q 468 694 496 665 Q 530 631 550 590 Q 569 549 569 499 L 569 398 Q 552 393 531 390 Q 510 387 484 387 Q 416 387 388 406 Q 359 426 359 459 Q 359 468 360 478 Q 360 487 361 497 Q 361 503 361 508 Q 353 509 343 509 Q 321 509 303 502 Q 285 495 272 484 Q 260 474 253 462 Q 246 449 246 437 L 246 434 Q 246 425 249 418 Q 252 411 262 405 Q 273 399 294 393 L 390 365 Q 446 349 482 326 Q 517 304 538 278 Q 558 253 566 228 Q 574 204 574 184 L 574 175 Q 574 108 539 65 Q 504 22 442 1 Q 380 -20 300 -20 Q 241 -20 196 -14 Q 151 -7 120 8 Q 88 22 67 44 Q 46 67 36 101 Q 26 135 26 184 Q 26 201 27 216 Q 28 230 30 243 Q 32 256 34 266 L 40 266 Q 99 234 162 214 Q 224 194 297 194 Q 326 194 346 196 Q 367 198 379 204 L 379 206 Q 373 215 364 222 Q 356 228 344 234 Q 333 240 319 244 L 225 272 Q 173 288 136 306 Q 100 324 78 346 Q 57 368 47 394 Q 37 421 37 454 L 37 467 Q 37 520 60 566 Q 83 611 124 646 Q 166 681 222 700 Q 278 720 345 720 Z' },
  A: { w: 650, d: 'M 3 280 L 40 280 Q 41 288 43 296 Q 50 347 60 396 Q 71 445 84 490 Q 98 534 114 573 Q 130 612 148 644 Q 165 677 184 700 Q 216 705 246 708 Q 275 710 306 710 Q 374 710 420 696 Q 465 683 495 651 Q 525 619 548 563 Q 566 518 580 464 Q 595 411 606 352 Q 616 294 623 232 Q 630 171 633 110 Q 635 63 636 41 Q 637 19 638 0 Q 620 -3 592 -6 Q 563 -8 538 -8 Q 489 -8 462 -2 Q 436 5 426 22 Q 416 40 414 71 Q 413 86 412 100 L 247 100 Q 245 52 244 0 Q 222 -4 198 -6 Q 174 -8 151 -8 Q 100 -8 73 1 Q 46 10 36 32 Q 27 53 27 89 Q 27 104 27 119 Q 15 134 10 161 Q 3 190 3 232 Z M 261 280 L 294 280 Q 323 280 348 272 Q 373 265 395 240 L 400 242 Q 394 297 387 346 Q 377 404 364 452 Q 350 501 334 539 Q 333 540 332 541 L 326 541 Q 325 538 323 535 Q 304 493 290 438 Q 276 384 266 317 Q 263 299 261 280 Z' },
  h: { w: 600, d: 'M 170 -7 Q 126 -7 96 4 Q 66 16 50 41 Q 35 66 35 106 L 35 610 Q 35 653 32 691 Q 29 729 20 750 Q 33 753 46 756 Q 59 758 73 759 Q 87 760 100 760 Q 157 760 191 744 Q 225 727 240 688 Q 255 650 255 584 L 255 427 L 261 427 Q 273 458 291 484 Q 309 509 332 527 Q 355 545 380 554 Q 406 564 432 564 Q 456 564 480 546 Q 503 527 522 496 Q 542 466 554 430 Q 565 393 565 356 L 565 140 Q 565 98 569 63 Q 573 28 582 0 Q 555 -5 530 -8 Q 506 -10 475 -10 Q 426 -10 394 4 Q 361 19 344 48 Q 328 76 328 118 Q 328 134 333 168 Q 338 203 348 250 Q 357 296 369 349 Q 365 351 356 352 Q 348 354 339 354 Q 326 354 312 350 Q 299 346 286 336 Q 274 327 265 312 Q 259 304 255 293 L 255 0 Q 242 -2 228 -4 Q 214 -6 200 -6 Q 185 -7 170 -7 Z' },
  a: { w: 600, d: 'M 552 350 L 552 188 L 556 188 Q 564 188 572 192 Q 579 196 584 200 L 590 200 Q 592 195 594 180 Q 595 166 595 149 Q 595 103 585 70 Q 575 36 560 21 Q 544 4 524 -3 Q 503 -10 479 -10 Q 455 -10 430 2 Q 406 13 385 34 Q 364 55 351 84 Q 350 86 349 89 L 342 89 Q 331 61 310 38 Q 290 16 259 3 Q 228 -10 185 -10 Q 133 -10 96 10 Q 59 31 40 68 Q 20 104 20 152 L 20 161 Q 20 193 35 224 Q 50 254 75 278 Q 100 303 131 318 Q 162 332 195 332 Q 238 332 271 326 Q 304 321 330 312 Q 334 310 339 308 Q 340 316 341 324 Q 343 335 346 346 Q 350 356 354 364 Q 337 370 318 374 Q 299 377 279 379 Q 259 381 237 381 Q 207 381 178 378 Q 148 374 119 368 Q 90 361 60 351 L 54 351 Q 50 369 48 386 Q 47 402 47 422 Q 47 452 52 475 Q 57 498 73 514 Q 90 531 114 542 Q 137 553 178 558 Q 220 562 291 562 Q 344 562 391 544 Q 438 527 474 497 Q 510 467 531 429 Q 552 391 552 350 Z M 233 191 Q 233 176 239 170 Q 245 165 263 165 Q 285 165 302 168 Q 319 170 336 177 Q 337 178 338 178 L 338 221 Q 329 222 320 223 Q 300 225 282 225 Q 270 225 259 224 Q 248 224 237 222 Q 235 215 234 208 Q 233 201 233 193 Z' },
  b: { w: 600, d: 'M 218 0 Q 209 -2 198 -4 Q 187 -5 176 -6 Q 165 -6 153 -6 Q 125 -6 98 6 Q 71 17 53 48 Q 35 80 35 140 L 35 605 Q 35 644 32 680 Q 29 717 18 750 Q 25 752 34 754 Q 43 756 53 758 Q 63 759 73 760 Q 83 760 90 760 Q 149 760 186 744 Q 224 727 242 689 Q 260 651 260 586 L 260 439 L 266 439 Q 285 476 308 504 Q 331 531 359 546 Q 387 562 420 562 Q 452 562 480 546 Q 508 531 528 504 Q 549 476 560 440 Q 572 404 572 364 L 572 356 Q 572 248 560 177 Q 547 106 524 65 Q 501 24 470 7 Q 438 -10 399 -10 Q 366 -10 339 4 Q 312 19 292 41 Q 273 63 261 87 L 254 87 Q 254 85 254 84 Q 250 68 245 54 Q 240 39 234 26 Q 227 13 218 0 Z M 260 168 Q 276 165 295 165 Q 308 165 318 172 Q 329 180 336 206 Q 343 231 343 284 L 343 291 Q 343 310 342 326 Q 341 342 339 356 Q 335 358 328 359 Q 322 360 315 360 Q 302 360 287 351 Q 273 342 260 326 Z' },
  i: { w: 350, d: 'M 81 118 L 81 335 L 75 335 Q 74 333 73 332 Q 72 330 70 330 Q 69 329 68 328 Q 66 328 64 328 Q 48 328 34 366 Q 20 404 20 465 Q 20 497 23 517 Q 26 537 31 556 Q 37 557 44 558 Q 51 559 58 560 Q 66 560 73 560 Q 80 561 86 561 L 97 561 Q 186 561 230 550 Q 275 540 290 522 Q 304 504 304 483 L 304 175 Q 304 141 305 110 Q 306 78 310 50 Q 314 23 321 0 Q 294 -5 272 -8 Q 249 -10 218 -10 Q 145 -10 113 22 Q 81 54 81 118 Z M 39 782 Q 53 784 68 786 Q 84 788 99 790 Q 114 791 129 792 Q 144 792 157 792 Q 222 792 266 775 Q 309 758 309 713 L 309 635 Q 295 631 280 628 Q 264 624 249 622 Q 234 619 219 618 Q 204 617 191 617 Q 127 617 83 634 Q 39 651 39 696 Z' },
  r: { w: 450, d: 'M 255 0 Q 242 -2 228 -4 Q 214 -6 200 -6 Q 185 -7 170 -7 Q 129 -7 102 -4 Q 76 0 62 9 Q 47 18 41 34 Q 35 51 35 76 L 35 410 Q 35 453 32 488 Q 29 522 23 550 Q 39 554 55 556 Q 71 558 88 559 Q 106 560 126 560 Q 174 560 202 545 Q 231 530 243 494 Q 255 458 255 395 L 262 395 Q 270 459 286 496 Q 301 533 320 549 Q 340 565 359 565 Q 371 565 380 561 Q 390 557 398 549 Q 415 533 424 497 Q 432 461 432 408 Q 432 391 432 376 Q 431 362 430 349 Q 428 336 426 324 Q 425 311 422 299 L 416 299 Q 402 306 388 309 Q 375 312 354 312 Q 334 312 314 306 Q 295 301 276 290 Q 265 283 255 274 Z' },
  m: { w: 850, d: 'M 832 0 Q 817 -3 800 -6 Q 782 -8 764 -9 Q 747 -10 728 -10 Q 678 -10 646 2 Q 615 14 601 40 Q 587 67 587 109 Q 587 133 588 154 Q 588 176 590 198 Q 591 219 593 242 Q 595 264 598 290 Q 601 315 605 345 Q 601 347 595 348 Q 589 350 582 350 Q 571 350 560 348 Q 550 346 540 342 Q 538 341 536 340 L 536 0 Q 528 -1 514 -2 Q 501 -4 484 -4 Q 466 -5 444 -5 Q 395 -5 365 4 Q 335 14 322 35 Q 308 56 308 91 Q 308 111 309 133 Q 310 155 312 179 Q 314 203 317 230 Q 320 257 323 286 Q 326 316 329 347 Q 327 348 324 348 Q 320 349 317 350 Q 314 350 310 350 Q 299 350 286 347 Q 273 344 259 338 Q 257 337 255 336 L 255 0 Q 246 -2 235 -4 Q 224 -5 211 -6 Q 198 -6 182 -6 Q 167 -7 150 -7 Q 117 -7 94 -2 Q 72 3 59 12 Q 46 22 40 36 Q 35 51 35 70 L 35 410 Q 35 452 32 487 Q 28 522 20 550 Q 28 552 38 554 Q 48 555 60 556 Q 71 558 84 559 Q 96 560 110 560 Q 150 560 178 553 Q 205 546 222 530 Q 239 513 247 486 Q 254 461 255 427 L 261 427 Q 275 467 299 496 Q 323 526 354 543 Q 384 560 416 560 Q 442 560 464 544 Q 485 529 502 502 Q 518 475 527 441 Q 529 434 530 427 L 536 427 Q 550 465 572 495 Q 595 525 624 542 Q 652 560 683 560 Q 706 560 730 544 Q 754 529 774 502 Q 795 476 808 442 Q 820 409 820 373 L 820 140 Q 820 98 823 64 Q 826 29 832 0 Z' },
  d: { w: 600, d: 'M 198 562 Q 228 562 253 552 Q 278 541 298 523 Q 319 505 334 481 L 340 481 L 340 646 Q 340 675 337 699 Q 334 723 325 750 Q 334 752 344 754 Q 355 755 366 756 Q 378 758 390 759 Q 401 760 412 760 Q 463 760 497 744 Q 531 728 548 690 Q 565 651 565 584 L 565 106 Q 565 77 568 52 Q 571 27 578 0 Q 569 -2 560 -4 Q 551 -5 542 -6 Q 533 -7 524 -8 Q 515 -8 506 -8 Q 451 -8 414 8 Q 377 25 359 59 Q 346 81 342 112 L 335 112 Q 329 78 308 50 Q 288 23 256 6 Q 224 -10 183 -10 Q 147 -10 118 6 Q 89 21 68 49 Q 46 77 34 113 Q 23 149 23 189 L 23 197 Q 23 304 35 374 Q 47 445 70 486 Q 93 527 126 544 Q 158 562 198 562 Z M 340 383 Q 336 384 331 385 Q 319 387 305 387 Q 291 387 279 380 Q 267 372 260 346 Q 252 321 252 268 L 252 261 Q 252 242 252 226 Q 253 210 254 196 Q 260 194 266 193 Q 273 192 280 192 Q 292 192 305 199 Q 318 206 331 223 Q 335 230 340 238 Z' }
};

/* Sharpness: starts at the best the screen can show. If the device cannot keep up it may drop a little,
   but never below the point where a photo looks soft. The first moments, while things load, do not count. */
class Pace {
  constructor() {
    const d = devicePixelRatio || 1; this.max = Math.min(d, TOUCH ? 2.5 : 2); this.min = Math.min(this.max, TOUCH ? 2 : 1.5);
    this.ratio = this.max; this.n = -90; this.sum = 0;
  }
  note(dt) {                                                    /* true when the size should change */
    if (dt > 1000) { return false; }
    if (++this.n <= 0) { return false; } this.sum += dt; if (this.n < 60) { return false; }
    const slow = this.sum / this.n > 27; this.n = this.sum = 0;
    if (slow && this.ratio > this.min) { this.ratio = Math.max(this.min, this.ratio - .25); return true; }
    return false;
  }
}

/* ---------- Looking underneath: lit picture + source picture + mask ---------- */
const wireMaterial = (color, step) => new T.ShaderMaterial({
  uniforms: { uColor: { value: new T.Color(color) }, uStep: { value: step }, uBase: { value: new T.Color(0x1b2358) } },
  vertexShader: `#include <common>
    #include <skinning_pars_vertex>
    varying vec3 vP, vN, vW;
    void main() {
      #include <beginnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      vP = position; vN = normal; vW = normalize(normalMatrix * objectNormal); gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.);
    }`,
  fragmentShader: `varying vec3 vP, vN, vW; uniform vec3 uColor, uBase; uniform float uStep;
    void main() {
      vec3 g = vP / uStep, w = fwidth(g), n = abs(normalize(vN));
      vec3 l = 1. - smoothstep(w * .6, w * 1.7, abs(fract(g - .5) - .5));
      l *= 1. - smoothstep(.75, .95, n);
      float line = max(max(l.x, l.y), l.z), face = .55 + .45 * abs(vW.z);
      gl_FragColor = vec4(mix(uBase * face, uColor, line * .92), 1.);
    }`
});

class XRay {
  constructor(renderer, paper) {
    this.r = renderer;
    const target = () => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: TOUCH ? 2 : 4 });
    this.lit = target(); this.src = target();
    this.mat = new T.ShaderMaterial({
      depthTest: false, depthWrite: false, transparent: true, blending: 0,
      uniforms: {
        uLit: { value: this.lit.texture }, uSrc: { value: this.src.texture }, uMask: { value: null }, uPaper: { value: paper },
        uFront: { value: 2 }, uRimW: { value: 5 }, uRim: { value: new T.Color(0xffd84a) }, uAspect: { value: 1 }, uInk: { value: new T.Color(INK) }
      },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `varying vec2 vUv; uniform sampler2D uLit, uSrc, uMask, uPaper; uniform float uFront, uAspect, uRimW; uniform vec3 uRim, uInk;
        void main() {
          vec4 lit = texture2D(uLit, vUv), src = texture2D(uSrc, vUv), code = texture2D(uPaper, vUv);
          float slant = vUv.x + (vUv.y - .5) * .16;
          float wipe = (slant - uFront) * uAspect * 6.;
          vec2 at = vec2(vUv.x, 1. - vUv.y), px = 1. / vec2(textureSize(uMask, 0)); float seen = 0.;
          for (int i = 0; i < 9; i++) { seen += texture2D(uMask, at + (vec2(mod(float(i), 3.), floor(float(i) / 3.)) - 1.) * px).r / 9.; }
          float m = max(clamp(wipe + .5, 0., 1.), seen), w = fwidth(m) + .0015, away = (m - .5) / w;    /* pixels from the edge */
          float on = smoothstep(-.7, .7, away), rim = smoothstep(-uRimW - .7, -uRimW + .7, away) * (1. - on);
          vec3 under = mix(uInk, code.rgb, code.a); under = mix(under, src.rgb, src.a);
          vec4 c = mix(lit, vec4(under, 1.), on);
          gl_FragColor = mix(c, vec4(uRim, 1.), rim);
          #include <colorspace_fragment>
        }`
    });
    this.scene = new T.Scene(); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), this.mat));
  }
  size(w, h) { if (TOUCH) { w = Math.round(w * .75); h = Math.round(h * .75); } this.lit.setSize(w, h); this.src.setSize(w, h); this.mat.uniforms.uRimW.value = 2.5 * Math.min(devicePixelRatio || 1, 2); this.mat.uniforms.uAspect.value = w / h; }
  draw(scene, camera, mask, front, paper) {
    const u = this.mat.uniforms, r = this.r;
    u.uMask.value = mask; u.uFront.value = front; if (paper) { u.uPaper.value = paper; }
    const plain = front >= 1.4 && !mask.userData.warm;
    if (plain || !this.ready) {                                 /* nothing to look under: draw straight to the screen, at full sharpness */
      camera.layers.set(0); r.setRenderTarget(null); r.clear(); r.render(scene, camera);
      if (plain && this.ready) { if (this.used) { this.used = false; this.lit.dispose(); this.src.dispose(); } return; }
      this.ready = true;
    }
    this.used = true;
    camera.layers.set(0); r.setRenderTarget(this.lit); r.clear(); r.render(scene, camera);
    {
      const auto = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
      camera.layers.set(1); r.setRenderTarget(this.src); r.clear(); r.render(scene, camera);
      r.shadowMap.autoUpdate = auto;
    }
    r.setRenderTarget(null); r.render(this.scene, this.cam);
  }
}

/* The mask: a coarse sheet that remembers where the pointer has been and slowly forgets. */
class Trail {
  constructor(w, h) {
    this.w = w; this.h = h; this.heat = new Float32Array(w * h); this.bytes = new Uint8Array(w * h);
    this.tex = new T.DataTexture(this.bytes, w, h, T.RedFormat, T.UnsignedByteType);
    this.tex.minFilter = this.tex.magFilter = T.LinearFilter; this.tex.unpackAlignment = 1; this.tex.needsUpdate = true;
    this.hold = null;                                         /* cells that must stay readable */
  }
  press(x, y, rx, ry) {                                        /* all 0..1 */
    const { w, h, heat } = this;
    for (let j = Math.max(0, Math.floor((y - ry) * h)); j < Math.min(h, (y + ry) * h); j++) {
      for (let i = Math.max(0, Math.floor((x - rx) * w)); i < Math.min(w, (x + rx) * w); i++) {
        const dx = ((i + .5) / w - x) / rx, dy = ((j + .5) / h - y) / ry, d = Math.sqrt(dx * dx + dy * dy), k = j * w + i;
        if (d < 1) { heat[k] = Math.max(heat[k], Math.min(1, (1 - d) * 1.7)); }
      }
    }
    this.tex.userData.warm = true;
  }
  cool(dt) {
    if (!this.tex.userData.warm) { return; }
    const f = Math.pow(.99915, dt); let max = 0;
    for (let k = 0; k < this.heat.length; k++) {
      let v = this.heat[k] * f; if (v < .3) { v *= .9; } if (this.hold && this.hold[k]) { v = 0; }
      this.heat[k] = v; this.bytes[k] = v * 255; if (v > max) { max = v; }
    }
    this.tex.userData.warm = max > .05; this.tex.needsUpdate = true;
  }
}

/* A sheet with this file's own code on it, coloured the way an editor would. */
function codeSheet(w, h, lines, size, x0, clear) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  if ('fontVariationSettings' in c.style) { c.style.fontVariationSettings = '"MONO" 1'; }
  g.font = `500 ${size}px ui-monospace, "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace`;
  const word = /(\/\*.*?\*\/|\/\/.*$)|('[^']*'|`[^`]*`)|\b(const|let|return|if|for|function|new|of|class|this)\b|\b(\d+\.?\d*|\.\d+)\b|([A-Za-z_]\w*)(?=\()/g;
  const cw = g.measureText('m').width, rows = Math.ceil(h / (size * 1.6));
  for (let r = 0; r < rows; r++) {
    const line = lines[r % lines.length], y = (r + 1) * size * 1.6;
    g.fillStyle = '#4b5698'; g.fillText(String(r + 1).padStart(3), x0, y);
    let at = 0; const put = (s, col) => { g.fillStyle = col; g.fillText(s, x0 + cw * (5 + at), y); at += s.length; };
    let m, i = 0; word.lastIndex = 0;
    while ((m = word.exec(line))) {
      put(line.slice(i, m.index), '#aab4e6');
      put(m[0], m[1] ? '#66719f' : m[2] ? '#b5e655' : m[3] ? '#ff8a66' : m[4] ? '#ffd84a' : '#86d2ff');
      i = m.index + m[0].length;
    }
    put(line.slice(i), '#aab4e6');
  }
  if (clear) { g.clearRect(...clear); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
const sourceOf = (...parts) => parts.map(p => p.toString()).join('\n\n').split('\n').map(l => l.replace(/^ {2}/, ''));

/* ---------- Building blocks ---------- */
function plastic(color, extra) { return TOUCH ? new T.MeshStandardMaterial({ color, roughness: .42, ...extra }) : new T.MeshPhysicalMaterial({ color, roughness: .5, clearcoat: .45, clearcoatRoughness: .12, ...extra }); }

function solid(geometry, color, wire = '#ffd84a', step = .1, extra) {
  const m = new T.Mesh(geometry, color.isMaterial ? color : plastic(color, extra));
  m.castShadow = m.receiveShadow = true;
  const under = new T.Mesh(geometry, wireMaterial(wire, step)); under.layers.set(1); m.add(under);
  return m;
}

function letterShapes(d) {
  const path = new T.ShapePath(), a = d.split(' '); let i = 0;
  const n = () => +a[i++] / 1000;
  while (i < a.length) {
    const c = a[i++];
    if (c === 'M') { path.moveTo(n(), n()); }
    else if (c === 'L') { path.lineTo(n(), n()); }
    else if (c === 'Q') { path.quadraticCurveTo(n(), n(), n(), n()); }
    else if (c === 'C') { path.bezierCurveTo(n(), n(), n(), n(), n(), n()); }
  }
  return path.toShapes();
}

function studioLight(scene, renderer, sky) {
  const env = new T.PMREMGenerator(renderer).fromScene(new T.RoomEnvironment(), .04).texture;
  scene.environment = env; scene.environmentIntensity = .2;
  const fill = new T.HemisphereLight(0xffffff, sky, .95), key = new T.DirectionalLight(0xfff6ea, 2);
  key.castShadow = true; scene.add(fill, key, key.target);
  return key;
}

/* ---------- The robot ---------- */
const ROBOT = new Promise((done, fail) => new T.GLTFLoader().load(new URL('./assets/robot/robot.glb', import.meta.url).href, done, undefined, fail));

class Robot {
  constructor(file) {
    this.body = T.cloneRig(file.scene); this.root = new T.Group(); this.root.add(this.body); this.root.updateMatrixWorld(true);
    const skins = []; this.body.traverse(o => { if (o.isSkinnedMesh) { skins.push(o); } });
    skins.forEach(m => {
      m.material = plastic(0xffffff, { map: m.material.map, roughness: .4 }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
      const under = new T.SkinnedMesh(m.geometry, wireMaterial('#86d2ff', .05)); under.bind(m.skeleton, m.bindMatrix); under.layers.set(1); under.frustumCulled = false; m.parent.add(under);
    });
    const bone = n => this.body.getObjectByName('mixamorig' + n);
    this.head = bone('Head'); this.spine = bone('Spine1');

    /* a face, on the empty screen */
    const glow = new T.MeshBasicMaterial({ color: 0x8ff3ff }), face = this.face = new T.Group();
    const pill = (w, h) => { const r = w / 2, s = new T.Shape(); s.absarc(0, h / 2 - r, r, 0, Math.PI); s.absarc(0, r - h / 2, r, Math.PI, Math.PI * 2); return new T.ShapeGeometry(s, 16); };
    const smile = (r, t, a) => new T.TorusGeometry(r, t, 6, 24, a);
    this.eyes = [-1, 1].map(d => {
      const eye = new T.Group(), open = new T.Mesh(pill(.034, .062), glow), glad = new T.Mesh(smile(.022, .006, Math.PI), glow);
      glad.position.y = -.008; eye.add(open, glad); eye.position.set(d * .06, .012, 0); eye.rotation.y = d * .09; face.add(eye); return { eye, open, glad };
    });
    const mouth = new T.Mesh(smile(.024, .0045, Math.PI * .8), glow); mouth.rotation.z = Math.PI * 1.1; mouth.position.set(0, -.036, 0); face.add(mouth);
    face.traverse(o => { if (o.isMesh) { o.layers.enable(1); } });
    this.pin(this.head, face, 0, .635, .154);

    /* a badge that says what he is made of */
    const c = document.createElement('canvas'); c.width = 128; c.height = 96; const g = c.getContext('2d');
    g.fillStyle = '#ffd23c'; g.fillRect(0, 0, 128, 96); g.strokeStyle = '#10163a'; g.lineWidth = 11; g.lineCap = g.lineJoin = 'round';
    [[[42, 28], [20, 48], [42, 68]], [[86, 28], [108, 48], [86, 68]], [[72, 22], [56, 74]]].forEach(l => { g.beginPath(); l.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); });
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const badge = solid(new T.RoundedBoxGeometry(.135, .1, .024, 3, .011), 0xffd23c, '#ffd84a', .02), print = new T.Mesh(new T.PlaneGeometry(.112, .08), new T.MeshBasicMaterial({ map: tex }));
    print.position.z = .0126; print.layers.enable(1); badge.add(print); this.pin(this.spine, badge, 0, .345, .118);

    this.mixer = new T.AnimationMixer(this.body); this.act = {};
    file.animations.forEach(a => { this.act[a.name] = this.mixer.clipAction(a, this.body); });
    const wave = file.animations.find(a => a.name === 'wave');
    this.act.idle = this.mixer.clipAction(T.AnimationUtils.subclip(wave, 'idle', 128, 159, 30), this.body);
    this.act.idle.setLoop(T.LoopPingPong, Infinity).timeScale = .55;
    ['wave', 'dance'].forEach(n => { this.act[n].setLoop(T.LoopOnce, 1); this.act[n].clampWhenFinished = true; });
    this.mixer.addEventListener('finished', () => this.go('idle', .35));
    this.look = [0, 0]; this.aim = [0, 0]; this.age = 0; this.now = null; this.go('idle', 0);
  }
  pin(bone, thing, x, y, z) {                                   /* put a thing where it belongs on the resting body, then let the bone carry it */
    thing.position.copy(bone.worldToLocal(new T.Vector3(x, y, z)));
    thing.quaternion.copy(bone.getWorldQuaternion(new T.Quaternion()).invert()); bone.add(thing);
  }
  go(name, fade = .25) {
    if (this.now === name) { return; }
    const next = this.act[name], last = this.act[this.now];
    next.reset().setEffectiveWeight(1).play(); if (last) { fade ? next.crossFadeFrom(last, fade) : last.stop(); }
    this.now = name;
  }
  freeze(name, time) { this.mixer.stopAllAction(); this.now = null; this.go(name, 0); this.act[name].time = time; this.mixer.update(0); this.express(name !== 'idle', 0); }
  express(glad, blink) { this.eyes.forEach(({ open, glad: g }) => { open.visible = !glad; g.visible = glad; open.scale.y = 1 - blink * .9; }); }
  update(dt) {
    this.age += dt; this.mixer.update(dt);
    const busy = this.now === 'dance' || this.now === 'wave', k = 1 - Math.exp(-dt * 6), t = this.age % 3.7;
    [0, 1].forEach(i => { this.look[i] += ((busy ? 0 : clamp(this.aim[i], -1, 1)) - this.look[i]) * k; });
    this.head.quaternion.multiply(TURN.setFromEuler(new T.Euler(this.look[1] * .32, this.look[0] * .6, 0)));
    this.face.children.forEach(e => { if (e.userData.x === undefined) { e.userData.x = e.position.x; e.userData.y = e.position.y; } e.position.x = e.userData.x + this.look[0] * .022; e.position.y = e.userData.y - this.look[1] * .014; });
    this.express(busy, t < .16 ? Math.sin(t / .16 * Math.PI) : 0);
  }
}
const TURN = new T.Quaternion();

/* ---------- The hero ---------- */
function hero() {
  const box = document.getElementById('hero'), canvas = document.getElementById('scene');
  const title = document.getElementById('hero-title'), rows = [...title.children], words = document.getElementById('hero-words');
  const card = document.getElementById('portrait'), spot = document.getElementById('robot-spot');

  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.setClearColor(0, 0);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, 1, 200);
  const xray = new XRay(renderer, null), trail = new Trail(112, 64);
  const key = studioLight(scene, renderer, 0x86d2ff);
  key.shadow.mapSize.set(TOUCH ? 1024 : 2048, TOUCH ? 1024 : 2048); key.shadow.radius = TOUCH ? 3 : 5; key.shadow.bias = -.0006; key.shadow.normalBias = .02;

  const wall = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ roughness: 1 }));
  wall.receiveShadow = true; scene.add(wall);

  /* letters */
  const name = new T.Group(); scene.add(name);
  const letters = [];
  ['Shabir', 'Ahmad'].forEach((text, row) => {
    let x = 0;
    [...text].forEach((ch, i) => {
      const g = new T.Group(); g.userData = { ch, row, i, x: x + GLYPHS[ch].w / 2000, order: letters.length };
      letterShapes(GLYPHS[ch].d).forEach(shape => {
        const geo = new T.ExtrudeGeometry(shape, { depth: .2, bevelEnabled: true, bevelThickness: .045, bevelSize: .028, bevelOffset: -.012, bevelSegments: 6, curveSegments: 14 });
        geo.translate(-GLYPHS[ch].w / 2000, 0, -.1); geo.computeBoundingBox();
        const m = solid(geo, row ? 0xffffff : 0xff4a1c, row ? '#ffffff' : '#ff8a66', .05); g.add(m);
        const top = geo.boundingBox.max.y;
        if (ch === 'i' && geo.boundingBox.min.y > .5) { g.userData.dot = m; }
        g.userData.top = Math.max(g.userData.top || 0, top);
      });
      name.add(g); letters.push(g); x += GLYPHS[ch].w / 1000;
    });
  });
  const upper = letters.filter(l => l.userData.row === 0);

  /* ball */
  const skin = document.createElement('canvas'); skin.width = 256; skin.height = 128;
  const sg = skin.getContext('2d'); sg.fillStyle = '#ffd23c'; sg.fillRect(0, 0, 256, 128); sg.fillStyle = '#2b49ff'; sg.fillRect(0, 50, 256, 28);
  const skinTex = new T.CanvasTexture(skin); skinTex.colorSpace = T.SRGBColorSpace;
  const ball = solid(new T.SphereGeometry(1, 40, 28), plastic(0xffffff, { map: skinTex }), '#ffd84a', .25);
  const ballHold = new T.Group(); ballHold.add(ball); scene.add(ballHold);
  const arc = new T.Group(); scene.add(arc);                 /* its path, visible only underneath */
  const bead = new T.SphereGeometry(1, 8, 6), beadMat = new T.MeshBasicMaterial({ color: 0xffd84a });

  /* portrait */
  const frame = new T.Group(); scene.add(frame);
  const slab = solid(new T.RoundedBoxGeometry(1.1, 1.1, .16, 6, .075), 0xffd23c, '#ffd84a', .08); frame.add(slab);
  const face = new T.Mesh(new T.PlaneGeometry(.98, .98), new T.MeshBasicMaterial({ color: 0xffffff }));
  face.position.z = .0815; frame.add(face);
  const print = new T.Mesh(face.geometry, new T.MeshBasicMaterial({ color: 0x7f9dff })); print.layers.set(1); print.position.z = .003; face.add(print);
  const photo = card.querySelector('img');
  new T.TextureLoader().load(photo.currentSrc || photo.src, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; [face, print].forEach(m => { m.material.map = t; m.material.needsUpdate = true; }); wake(); });

  /* robot: runs in along the bottom edge, says hello, then watches the ball or the pointer */
  let bot = null, home = [0, 0, 1], ran = 0, facing = 0, idle = 0, held = 0;
  ROBOT.then(file => { bot = new Robot(file); scene.add(bot.root); bot.root.visible = false; wake(); }).catch(() => box.classList.add('no-robot'));
  spot.addEventListener('click', () => { if (bot && !still()) { bot.go('dance'); wake(); } });
  const board = solid(new T.CylinderGeometry(.3, .27, .06, 48), 0xffd23c, '#ffd84a', .06); board.visible = board.castShadow = false; scene.add(board);   /* where there is no edge to stand on he rides this */
  const RUN = 1.7;
  function direct(dt) {
    if (!bot) { return; }
    const me = bot.root; me.scale.setScalar(home[2]);
    if (still()) { me.visible = true; board.position.x = home[0]; me.position.set(home[0], home[1], F * .3); me.rotation.y = -.3; bot.look = [0, 0]; bot.freeze('wave', 1.45); ran = RUN; facing = -.3; idle = 0; return; }
    if (at < 58 && !ran) { board.position.x = 99; return; }
    me.visible = true;
    if (ran < RUN) {
      if (!ran) { bot.go(board.visible ? 'idle' : 'run', 0); facing = board.visible ? -.7 : -Math.PI / 2; }
      ran = Math.min(RUN, ran + dt); const t = ran / RUN, far = W / 200 + home[2] * .5 - home[0];
      me.position.set(home[0] + far * (1 - t * (1.6 - .6 * t)), home[1], F * .3); bot.act.run.timeScale = 1.15 - .35 * t; board.position.x = me.position.x;
      if (ran === RUN) { bot.go('wave', .3); }
    } else { me.position.set(home[0], home[1], F * .3); board.position.x = home[0]; }
    if (ran > RUN - .18) { facing += (-.3 - facing) * (1 - Math.exp(-dt * 7)); }
    me.rotation.y = facing;
    if (bot.now === 'idle') { idle += dt; if (idle > 13) { idle = 0; bot.go(++held % 2 ? 'dance' : 'wave'); } } else { idle = 0; }
    const p = ballAt(at), sx = mouse[0] ? mouse[0] * W / 200 : p.x, sy = mouse[0] ? -mouse[1] * H / 200 : p.y;
    bot.aim = [(sx - home[0]) / 5 + .35, (home[1] + home[2] * .63 - sy) / 3.2];
    bot.update(dt);
  }

  let W = 1, H = 1, U = 1, F = 1, hops = [], at = still() ? REST : 0, clock = null, raf = null, seen = true;
  const pace = new Pace();
  let mouse = [0, 0], look = [0, 0], prev = null, blocks = [], paper = null;
  const px = (x, y) => [(x - W / 2) / 100, (H / 2 - y) / 100];

  function layout() {
    const b = box.getBoundingClientRect(); W = b.width; H = canvas.clientHeight;
    const h = H / 100; camera.aspect = W / H; camera.userData.z = h / 2 / Math.tan(13 * Math.PI / 180);
    camera.updateProjectionMatrix();
    F = parseFloat(getComputedStyle(title).fontSize) / 100;
    rows.forEach((el, row) => {
      const r = el.getBoundingClientRect(), base = (r.top + r.bottom) / 2 - b.top + F * 100 * .35, [x, y] = px(r.left - b.left, base);
      letters.filter(l => l.userData.row === row).forEach(l => { l.userData.home = [x + l.userData.x * F, y]; });
    });
    const c = card.getBoundingClientRect(), [cx, cy] = px(c.left + c.width / 2 - b.left, c.top + c.height / 2 - b.top);
    frame.userData = { x: cx, y: cy, s: c.width / 100 };
    wall.scale.set(W / 100 * 1.8, h * 1.8, 1); wall.position.z = -F * .46;
    const s0 = spot.getBoundingClientRect(), [rx] = px(s0.left + s0.width / 2 - b.left, 0), near = 1 - F * .3 / camera.userData.z,   /* he stands closer to the camera than the page does */
    floor = h / 2 - (s0.bottom - b.top) / 100; home = [rx * near, (floor + .08) * near, s0.height / 100 * near];
    board.visible = floor > -h / 2 + .3; board.position.set(home[0], home[1] - home[2] * .035, F * .3); board.scale.setScalar(home[2]);
    key.position.set(-W / 100 * .32, h * .62, h * 1.05 + 3); key.target.position.set(0, 0, 0);
    const s = Math.max(W, H) / 100 * .62; Object.assign(key.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: .5, far: 60 }); key.shadow.camera.updateProjectionMatrix();
    U = F * .105; planHops(); planArc();

    /* where the words are, the render stays */
    const w = words.getBoundingClientRect(), hold = trail.hold = new Uint8Array(trail.w * trail.h);
    for (let j = 0; j < trail.h; j++) { for (let i = 0; i < trail.w; i++) {
      const x = (i + .5) / trail.w * W + b.left, y = (j + .5) / trail.h * H + b.top;
      if (x > w.left - 40 && x < w.right + 30 && y > w.top - 26 && y < w.bottom + 20) { hold[j * trail.w + i] = 1; }
    } }
    blocks = [...words.querySelectorAll('[data-wipe]')].map(el => { const r = el.getBoundingClientRect(); return [el, r.left - b.left, (r.top + r.bottom) / 2 - b.top]; });
    if (paper) { paper.dispose(); }
    paper = codeSheet(Math.round(W * 1.5), Math.round(H * 1.5), sourceOf(pose, poseLetter, poseBall), W < 700 ? 17 : 21, 24,
      [0, (w.top - b.top - 14) * 1.5, (w.right - b.left + 24) * 1.5, (w.height + 34) * 1.5]);
    size(); wake();
  }
  function size() {
    const d = pace.ratio;
    renderer.setPixelRatio(d); renderer.setSize(W, H, false);
    xray.size(Math.round(W * d), Math.round(H * d));
  }

  /* The ball lands on every letter of the first name, then falls off the end. */
  function planHops() {
    const tops = upper.map(l => [l.userData.home[0], l.userData.home[1] + l.userData.top * F + U]);
    hops = [[tops[0][0] - F * .95, tops[0][1] + F * .1], ...tops, [tops[5][0] + F * .75, -H / 200 - 1]];
  }
  function ballAt(f) {
    const span = LOOP[1] - LOOP[0], u = (((f - 60) % span) + span) % span / span * 7, n = Math.min(6, Math.floor(u)), t = u - n;
    const a = hops[n], b = hops[n + 1], up = n === 6 ? F * .3 : F * .24, x = mix(a[0], b[0], t);
    const y = n === 6 ? a[1] + t * 4 * up - t * t * (4 * up + a[1] - b[1]) : mix(a[1], b[1], t) + 4 * up * t * (1 - t);
    return { x, y, n, t, frames: t * span / 7 };
  }
  function planArc() {
    arc.clear();
    for (let f = 60; f < 174; f += 1) {
      const p = ballAt(f), m = new T.Mesh(bead, beadMat); m.layers.set(1);
      m.position.set(p.x, p.y, F * .12); m.scale.setScalar(U * (p.t < .07 ? .3 : .09)); arc.add(m);
    }
  }

  function poseBall(f) {
    const p = ballAt(f), hit = f < 60 ? 1 : p.frames;
    const squash = p.n > 0 && hit < 2.4 ? .38 * (1 - hit / 2.4) : 0;
    const stretch = .22 * Math.abs(p.t - .5) * 2;
    ballHold.visible = f >= 60;
    ballHold.position.set(p.x, p.y - squash * U, F * .12);
    ballHold.scale.set(U * (1 + squash * .6 - stretch * .4), U * (1 - squash + stretch), U * (1 + squash * .6));
    ball.rotation.set(.35, 0, -(f - 60) * .16);
  }

  function poseLetter(letter, f) {
    const me = letter.userData, start = 2 + me.order * 3.2, fall = 13;
    const t = clamp((f - start) / fall), land = f - start - fall;
    const drop = (1 - t * t) * (H / 100);              // falls faster and faster
    let squash = spring(land, .42);                    // then gives, and settles
    let hop = 0;
    if (me.row === 0 && f >= 60) {
      const p = ballAt(f), step = (LOOP[1] - LOOP[0]) / 7;
      const since = ((p.n - (me.i + 1) + 7) % 7) * step + p.frames;
      squash += spring(since, .3);                     // the ball lands here
      hop = Math.max(0, .34 * Math.sin(Math.min(1, since / 13) * Math.PI)) * (since < 13 ? 1 : 0);
    }
    const y = 1 - squash + (t < 1 && t > 0 ? .28 * t : 0), wide = 1 / Math.sqrt(y);
    letter.position.set(me.home[0], me.home[1] + drop, -F * .14);
    letter.scale.set(F * wide, F * y, F * wide);
    letter.rotation.z = (1 - t) * (me.i % 2 ? .35 : -.35);
    if (me.dot) { me.dot.position.y = hop * .55; }
  }

  function pose(f) {
    letters.forEach(letter => poseLetter(letter, f));
    poseBall(f);
    const me = frame.userData, t = clamp((f - 22) / 26), sway = (f - 60) / 114 * Math.PI * 2;
    const turn = (1 - ease(t)) * Math.PI * 2 + .1 * Math.sin(sway);
    frame.position.set(me.x, me.y + .05 * Math.sin(sway), F * .12);
    frame.scale.setScalar(me.s * .9 * clamp(ease(t) * 1.1 - spring(f - 48, .06), .001, 2));
    frame.rotation.set(-look[1] * .22, turn + look[0] * .35, .035);
  }

  /* ---------- Every frame ---------- */
  function tick(now) {
    raf = null;
    if (clock !== null && now - clock < 13) { wake(); return; }              /* 60 frames a second are enough on a 120 Hz screen */
    const dt = clock === null ? 16 : Math.min(now - clock, 100);
    if (clock !== null && pace.note(now - clock)) { size(); }
    clock = now;
    const off = still();
    if (off) { at = REST; mouse = [0, 0]; look = [0, 0]; } else { at += dt / 1000 * FPS; if (at >= LOOP[1]) { at = LOOP[0] + (at - LOOP[1]) % (LOOP[1] - LOOP[0]); } }
    look[0] += (mouse[0] - look[0]) * .08; look[1] += (mouse[1] - look[1]) * .08;
    trail.cool(off ? 9999 : dt); direct(dt / 1000);
    render();
    if (seen && !document.hidden && !off) { wake(); }
    else { clock = null; if (off && pace.ratio < pace.max) { pace.ratio = pace.max; size(); render(); } }
  }
  function render() {
    pose(at);
    const z = camera.userData.z; camera.position.set(look[0] * z * .075, -look[1] * z * .045 + z * .012, z); camera.lookAt(0, 0, 0);
    const front = mix(-.14, 1.2, ease(clamp((at - WIPE[0]) / (WIPE[1] - WIPE[0]))));
    xray.draw(scene, camera, trail.tex, at >= WIPE[1] ? 2 : front, paper);
    blocks.forEach(([el, x, y]) => { el.style.setProperty('--front', ((front - (.5 - y / H) * .16) * W - x).toFixed(1) + 'px'); });
    box.classList.toggle('rendered', at >= WIPE[1]);
  }
  function wake() { if (raf === null) { raf = requestAnimationFrame(tick); } }

  const peek = e => {
    if (still()) { return; }
    const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    if (e.pointerType !== 'touch') { mouse = [x * 2 - 1, y * 2 - 1]; }
    const r = Math.max(95, Math.min(170, W * .11)), from = prev && e.timeStamp - prev[2] < 140 ? prev : [x, y], n = Math.max(1, Math.ceil(Math.hypot((x - from[0]) * W, (y - from[1]) * H) / 30));
    for (let i = 1; i <= n; i++) { trail.press(mix(from[0], x, i / n), mix(from[1], y, i / n), r / W, r / H); }
    prev = [x, y, e.timeStamp]; wake();
  };
  ['pointermove', 'pointerdown'].forEach(type => box.addEventListener(type, peek, { passive: true }));
  box.addEventListener('pointerleave', () => { mouse = [0, 0]; wake(); });
  canvas.addEventListener('webglcontextlost', () => { root.classList.remove('studio'); root.classList.add('no-studio'); });
  document.addEventListener('visibilitychange', () => { clock = null; wake(); });
  new IntersectionObserver(en => { seen = en[0].isIntersecting; clock = null; if (seen) { wake(); } }).observe(box);

  function dye() { wall.material.color.set(getComputedStyle(root).getPropertyValue('--sky').trim()); wake(); }
  addEventListener('themechange', dye); dye(); addEventListener('motionchange', () => { clock = null; wake(); });
  layout();
  let was = ''; const fit = () => { const now = box.clientWidth + 'x' + box.clientHeight; if (now !== was) { was = now; layout(); } };
  new ResizeObserver(fit).observe(box);
  document.fonts.ready.then(layout);
}

/* ---------- Small objects: one per service and interest, and two more jobs for the robot ---------- */
const B = (w, h, d, r, c, wire, x = 0, y = 0, z = 0) => { const m = solid(new T.RoundedBoxGeometry(w, h, d, 4, r), c, wire, .14); m.position.set(x, y, z); return m; };
const wave = (t, a = 0) => .5 - .5 * Math.cos((t + a) * Math.PI * 2);
const hold = t => ease(clamp(wave(t) * 1.7 - .35));                 /* rests at both ends */

const OBJECTS = {
  /* an app coming apart into its layers */
  android(g) {
    const body = B(1.5, 2.9, .2, .1, 0x10163a, '#86d2ff'), glass = B(1.36, 2.72, .06, .03, 0xffffff, '#fff', 0, 0, .1);
    const parts = [B(1.2, .42, .1, .05, 0xff4a1c, '#ff8a66', 0, 1, .2), B(.56, .62, .1, .05, 0xffd23c, '#ffd84a', -.32, .38, .2), B(.56, .62, .1, .05, 0x35b36b, '#b5e655', .32, .38, .2),
      B(1.2, .3, .1, .05, 0x86d2ff, '#86d2ff', 0, -.18, .2), B(1.2, .3, .1, .05, 0x86d2ff, '#86d2ff', 0, -.56, .2), B(.36, .36, .14, .07, 0x2b49ff, '#86d2ff', .42, -1.04, .22)];
    g.add(body, glass, ...parts);
    g.scale.setScalar(1.22);
    return t => { const k = hold(t); g.rotation.set(-.12, -.62 + k * .16, .06); parts.forEach((p, i) => { p.position.z = .19 + k * (.35 + i * .13); }); };
  },
  /* a finished build lifted out of its box */
  publish(g) {
    const card = 0xe0a060, w = '#ffd84a', side = [[0, 0, .9, 0], [0, 0, -.9, 0], [.9, 0, 0, 1], [-.9, 0, 0, 1]];
    side.forEach(([x, y, z, r]) => { const m = B(1.88, 1.1, .08, .03, card, w, x, -.9, z); m.rotation.y = r * Math.PI / 2; g.add(m); });
    g.add(B(1.8, .08, 1.8, .03, card, w, 0, -1.42, 0));
    const flaps = side.map(([x, , z, r]) => { const h = new T.Group(); h.position.set(x, -.36, z); h.rotation.y = Math.atan2(x, z); const f = B(1.8, .75, .06, .03, 0xf0b878, w, 0, .37, 0); h.add(f); g.add(h); return h; });
    const icon = new T.Group(), a = B(1.12, 1.12, .34, .16, 0x2b49ff, '#86d2ff'); icon.add(a);
    const up = new T.Shape(); [[0, .36], [.34, 0], [.13, 0], [.13, -.34], [-.13, -.34], [-.13, 0], [-.34, 0]].forEach((p, i) => i ? up.lineTo(...p) : up.moveTo(...p));
    const arrow = solid(new T.ExtrudeGeometry(up, { depth: .06, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }), 0xffffff, '#fff', .1); arrow.position.z = .16; icon.add(arrow); g.add(icon);
    return t => { const k = hold(t); g.rotation.set(.32, .55, 0); flaps.forEach(f => { f.rotation.x = .25 + clamp(k * 3) * 1.6; f.rotation.order = 'YXZ'; }); icon.position.y = mix(-.75, .85, clamp(k * 1.3 - .3)); icon.rotation.y = -.55 + clamp(k * 1.3 - .3) * Math.PI * 2; };
  },
  /* a clapperboard */
  animation(g) {
    const slate = B(2.7, 1.75, .16, .08, 0x10163a, '#86d2ff', 0, -.42, 0), stripe = (w, m) => { for (let i = 0; i < 5; i++) { const s = new T.Shape(), x = -1.2 + i * .52; [[x, -.13], [x + .24, -.13], [x + .38, .13], [x + .14, .13]].forEach((p, j) => j ? s.lineTo(...p) : s.moveTo(...p)); const q = solid(new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false }), w, '#fff', .1); q.position.z = .1; m.add(q); } };
    const low = B(2.7, .32, .2, .05, 0x232c66, '#fff', 0, .62, 0); stripe(0xffffff, low);
    const hinge = new T.Group(); hinge.position.set(-1.28, .82, 0); const top = B(2.7, .32, .2, .05, 0x232c66, '#fff', 1.28, .14, 0); stripe(0xffffff, top); hinge.add(top);
    const s = new T.Shape(); s.moveTo(-.3, -.36); s.lineTo(.38, 0); s.lineTo(-.3, .36);
    const tri = solid(new T.ExtrudeGeometry(s, { depth: .06, bevelSize: .06, bevelThickness: .04, bevelSegments: 4 }), 0xffd23c, '#ffd84a', .1); tri.position.set(0, -.45, .1);
    g.add(slate, low, hinge, tri); g.position.y = -.42;
    return t => { const f = (t * 3 % 1) * 45, open = f < 22 ? ease(f / 22) : f < 25 ? 1 - Math.pow((f - 22) / 3, 2) : 0, hit = f >= 25 ? spring(f - 25, .16) : 0; hinge.rotation.z = open * .62; g.rotation.set(.08, -.42, .05); g.scale.set(.96 + hit * .5, .96 - hit, .96); tri.scale.setScalar(1 + hit * 1.3); };
  },
  /* one page, every screen: the window changes width and the blocks find their place */
  web(g) {
    const win = B(1, 2.3, .16, .07, 0xffffff, '#fff'), bar = B(1, .34, .18, .07, 0x10163a, '#86d2ff', 0, .98, .02);
    const dots = [0xff4a1c, 0xffd23c, 0x35b36b].map(c => { const m = solid(new T.SphereGeometry(.07, 16, 12), c, '#fff', .05); m.position.set(0, .98, .12); return m; });
    const a = B(1, 1, .12, .05, 0xff4a1c, '#ff8a66', 0, 0, .12), b = B(1, 1, .12, .05, 0x2b49ff, '#86d2ff', 0, 0, .12), c = B(1, 1, .12, .05, 0xffd23c, '#ffd84a', 0, 0, .12);
    g.add(win, bar, a, b, c, ...dots);
    const put = (m, x, y, w, h) => { m.position.x = x; m.position.y = y; m.scale.set(w, h, 1); };
    return t => {
      const k = hold(t), w = mix(3.3, 1.35, k), l = -w / 2 + .14, inner = w - .28;
      win.scale.x = w; bar.scale.x = w; dots.forEach((d, i) => { d.position.x = -w / 2 + .2 + i * .2; });
      put(a, mix(l + inner * .3, 0, k), mix(-.17, .4, k), mix(inner * .6, inner, k), mix(1.7, .62, k));
      put(b, mix(l + inner * .82, 0, k), mix(.27, -.26, k), mix(inner * .35, inner, k), mix(.8, .5, k));
      put(c, mix(l + inner * .82, 0, k), mix(-.62, -.79, k), mix(inner * .35, inner, k), mix(.8, .4, k));
      g.rotation.set(-.1, .38, -.03);
    };
  },
  /* a rubab */
  rubab(g) {
    const pts = (r => r.map(([x, y]) => new T.Vector2(x, y)))([[.001, -1.5], [.34, -1.44], [.6, -1.2], [.68, -.92], [.6, -.62], [.43, -.4], [.45, -.2], [.42, .05], [.24, .3], [.15, .5], [.13, 1.1], [.12, 1.34], [.001, 1.36]]);
    const wood = solid(new T.LatheGeometry(pts, 40), 0xa8541e, '#ff8a66', .12), skin = solid(new T.CylinderGeometry(.5, .5, .04, 40), 0xfff1d8, '#fff', .12);
    wood.scale.z = .55; skin.rotation.x = Math.PI / 2; skin.position.set(0, -.93, .34); g.add(wood, skin);
    const bridge = B(.4, .07, .1, .03, 0x5a2a10, '#ffd84a', 0, -1.1, .4); g.add(bridge);
    const strings = [-.09, -.03, .03, .09].map(x => { const s = solid(new T.CylinderGeometry(.009, .009, 2.3, 6), 0xffe9a8, '#ffd84a', .2); s.position.set(x, .06, .37); s.rotation.x = .1; g.add(s); return s; });
    g.scale.setScalar(1.18);
    [0, 1, 2].forEach(i => [-1, 1].forEach(d => { const p = solid(new T.CylinderGeometry(.03, .045, .36, 12), 0x10163a, '#86d2ff', .08), k = solid(new T.SphereGeometry(.075, 16, 12), 0xff4a1c, '#ff8a66', .06); p.rotation.z = Math.PI / 2; p.position.set(d * .26, 1.22 - i * .24 - (d > 0 ? .1 : 0), 0); k.position.set(d * .45, p.position.y, 0); g.add(p, k); }));
    return t => { g.rotation.set(-.1, -.35 + .25 * Math.sin(t * Math.PI * 2), .32); strings.forEach((s, i) => { s.position.z = .37 + .012 * Math.sin(t * 260 + i); }); };
  },
  /* a cube with one more dimension than we can picture */
  tesseract(g) {
    const v = [], edges = []; for (let i = 0; i < 16; i++) { v.push([i & 1, i >> 1 & 1, i >> 2 & 1, i >> 3 & 1].map(b => b * 2 - 1)); }
    const geo = new T.CylinderGeometry(.045, .045, 1, 10), up = new T.Vector3(0, 1, 0), P = v.map(() => new T.Vector3()), d = new T.Vector3();
    for (let i = 0; i < 16; i++) { for (let b = 0; b < 4; b++) { const j = i ^ (1 << b); if (j > i) { const m = solid(geo, b === 3 ? 0xffd23c : i & 8 ? 0xff4a1c : 0xffffff, '#ffd84a', .1); g.add(m); edges.push([i, j, m]); } } }
    const knots = v.map(() => { const m = solid(new T.SphereGeometry(.09, 18, 14), 0xffffff, '#fff', .06); g.add(m); return m; });
    return t => {
      const a = t * Math.PI, c = Math.cos(a), s = Math.sin(a);
      v.forEach((p, i) => { const x = p[0] * c - p[3] * s, w = p[0] * s + p[3] * c, k = 1.75 / (2.9 - w); P[i].set(x * k, p[1] * k, p[2] * k); knots[i].position.copy(P[i]); knots[i].scale.setScalar(k * 1.1); });
      edges.forEach(([i, j, m]) => { d.subVectors(P[j], P[i]); m.position.addVectors(P[i], P[j]).multiplyScalar(.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(up, d.normalize()); });
      g.rotation.set(.38, .5, 0);
    };
  },
  /* a planet, its ring and its moon */
  planet(g) {
    const c = document.createElement('canvas'); c.width = 16; c.height = 256; const x = c.getContext('2d');
    ['#ff4a1c', '#ff7a3c', '#ffd23c', '#ff7a3c', '#ffe9a8', '#ff4a1c', '#ff9a4c', '#ffd23c', '#ff4a1c'].forEach((f, i) => { x.fillStyle = f; x.fillRect(0, i * 29, 16, 29); });
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const body = solid(new T.SphereGeometry(1, 48, 32), plastic(0xffffff, { map: tex }), '#ff8a66', .16);
    const ring = solid(new T.TorusGeometry(1.62, .17, 12, 90), 0x86d2ff, '#86d2ff', .16); ring.rotation.x = Math.PI / 2; ring.scale.z = .22;
    const moon = solid(new T.SphereGeometry(.2, 24, 18), 0xffffff, '#fff', .08); g.add(body, ring, moon);
    return t => { const a = t * Math.PI * 2; moon.position.set(Math.cos(a) * 1.62, .34 * Math.sin(a * 2) + .1, Math.sin(a) * 1.62); body.rotation.y = a; g.rotation.set(.38, 0, .3); };
  },
  /* walks from the end of the heading along the edge of the next colour, as far as you have scrolled */
  walker(g, it) {
    let bot = null, x = null, turn = 0, rest = 9; ROBOT.then(f => { bot = new Robot(f); bot.root.scale.setScalar(4.5); g.add(bot.root); it.done = false; });
    return (t, dt) => {
      if (!bot) { return; }
      const r = it.el.getBoundingClientRect(), half = 2.42 * r.width / r.height, p = clamp((innerHeight - r.bottom) / (innerHeight - r.height - 40)), text = document.createRange(); text.selectNodeContents(document.getElementById('projects-title'));
      const end = half - 2.1, to = mix(Math.min(end, (text.getBoundingClientRect().right - r.left) / r.height * 4.84 - half + 1.8), end, p);
      bot.root.position.y = -2.34;
      if (still()) { bot.root.position.x = end; bot.root.rotation.y = -.35; bot.look = [0, 0]; bot.freeze('idle', .2); x = null; return; }
      if (x === null) { x = to; }
      const step = clamp(to - x, -9 * dt, 9 * dt), speed = Math.abs(step) / Math.max(dt, .001); x += step; rest = speed > .4 ? 0 : rest + dt;
      if (rest < .15) { bot.go(speed > 6 ? 'run' : 'walk', .2); bot.act.walk.timeScale = clamp(speed / 3.2, .6, 2); turn = step >= 0 ? 1.35 : -1.35; } else { bot.go('idle', .3); turn = -.2; }
      bot.root.position.x = x; bot.root.rotation.y += (turn - bot.root.rotation.y) * (1 - Math.exp(-dt * 9)); bot.aim = [0, 0]; bot.update(dt);
    };
  },
  /* waits beside the address, waves when you arrive, dances when you ask */
  greeter(g, it) {
    let bot = null, met = false, since = 0; ROBOT.then(f => { bot = new Robot(f); bot.root.scale.setScalar(4.15); bot.root.position.y = -2.34; bot.root.rotation.y = -.3; g.add(bot.root); it.done = false; });
    it.el.addEventListener('click', () => { if (bot && !still()) { bot.go('dance'); } });
    return (t, dt) => {
      if (!bot) { return; }
      if (still()) { bot.look = [0, 0]; bot.freeze('wave', 1.45); return; }
      since += dt; if (!met && since > .5) { met = true; bot.go('wave'); }
      const r = it.el.getBoundingClientRect(); bot.aim = POINTER ? [(POINTER[0] - r.left - r.width / 2) / 420 + .35, (POINTER[1] - r.top - r.height * .4) / 420] : [-.2, 0];
      bot.update(dt);
    };
  }
};
let POINTER = null; addEventListener('pointermove', e => { POINTER = e.pointerType === 'touch' ? null : [e.clientX, e.clientY]; }, { passive: true });

function objects() {
  const spots = [...document.querySelectorAll('canvas[data-object]')]; if (!spots.length) { return; }
  const canvas = document.createElement('canvas'), renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.autoClear = false; renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const xray = new XRay(renderer, null), env = new T.PMREMGenerator(renderer).fromScene(new T.RoomEnvironment(), .04).texture;
  let raf = null, last = null, size = [0, 0]; const pace = new Pace();
  const items = spots.map(el => {
    const scene = new T.Scene(), g = new T.Group(), camera = new T.PerspectiveCamera(24, 1, 1, 60); camera.position.z = 11.4;
    scene.environment = env; scene.environmentIntensity = .2; scene.add(g, new T.HemisphereLight(0xffffff, 0x99aaff, 1.05));
    const key = new T.DirectionalLight(0xfff3e0, 2.1); key.position.set(-3, 5, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 4; key.shadow.normalBias = .02; key.shadow.bias = -.0006;
    Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); scene.add(key);
    const make = OBJECTS[el.dataset.object], person = make.length > 1, it = { el, scene, camera, g, t: 0, wipe: person ? 2 : -.15, seen: false, trail: new Trail(48, 48), paper: null, source: sourceOf(person ? Robot : make) };
    it.move = make(g, it);
    it.trail.tex.userData.warm = false;
    ['pointermove', 'pointerdown'].forEach(type => el.addEventListener(type, e => { if (still()) { return; } const b = el.getBoundingClientRect(), r = 85; it.trail.press((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, r / b.width, r / b.height); wake(); }, { passive: true }));
    new IntersectionObserver(en => { it.seen = en[0].isIntersecting; if (it.seen) { wake(); } }, { rootMargin: '-12% 0px' }).observe(el);
    return it;
  });
  function show(it, dt) {
    const el = it.el, d = pace.ratio, w = Math.max(2, Math.round(el.clientWidth * d)), h = Math.max(2, Math.round(el.clientHeight * d));
    if (el.width !== w || el.height !== h || !it.paper) {
      el.width = w; el.height = h; if (!it.paper || Math.abs(it.pw - el.clientWidth) > 4) { if (it.paper) { it.paper.dispose(); } it.pw = el.clientWidth; it.paper = codeSheet(Math.round(el.clientWidth * 1.5), Math.round(el.clientHeight * 1.5), it.source, 18, 14); }
      it.camera.aspect = w / h; it.camera.fov = w / h < 1 ? 2 * Math.atan(Math.tan(.21) / (w / h)) * 180 / Math.PI : 24; it.camera.updateProjectionMatrix();
    }
    if (size[0] !== w || size[1] !== h) { size = [w, h]; renderer.setPixelRatio(1); renderer.setSize(w, h, false); xray.size(w, h); }
    const off = still(); if (!off) { it.t += dt / 6000; it.wipe = Math.min(2, it.wipe + dt / 1300); }
    it.trail.cool(off ? 9999 : dt); it.move(off ? .5 : it.t, dt / 1000);
    renderer.clear(); xray.draw(it.scene, it.camera, it.trail.tex, off || it.wipe > 1.2 ? 2 : it.wipe, it.paper);
    const c = el.getContext('2d'); c.clearRect(0, 0, w, h); c.drawImage(canvas, 0, 0); it.done = true;
  }
  function tick(now) {
    raf = null; if (last !== null && now - last < 13) { wake(); return; }
    const dt = last === null ? 16 : Math.min(now - last, 100);
    if (last !== null) { pace.note(now - last); }
    last = now;
    const live = items.filter(it => it.seen); live.forEach(it => { if (!still() || !it.done) { show(it, dt); } });
    if (live.length && !document.hidden && !still()) { wake(); } else { last = null; }
  }
  function wake() { if (raf === null) { raf = requestAnimationFrame(tick); } }
  document.addEventListener('visibilitychange', wake); const again = () => { items.forEach(it => { it.done = false; }); wake(); };
  addEventListener('resize', again); addEventListener('motionchange', again); ROBOT.then(() => setTimeout(again, 50)).catch(() => {});
}

try {
  if (!document.createElement('canvas').getContext('webgl2')) { throw new Error('WebGL 2 is not available'); }
  hero(); root.classList.add('studio'); objects();
} catch (e) { console.warn(e); root.classList.remove('studio'); root.classList.add('no-studio'); }
