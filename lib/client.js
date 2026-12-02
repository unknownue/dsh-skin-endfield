window.__ModuleLoader__.load({ id: "dsh-skin-endfield", factory: (require) => { var module = { exports: {} }; var exports = module.exports;
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
//#region \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
		key = keys[i];
		if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
			get: ((k) => from[k]).bind(null, key),
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
//#endregion
let react = require("react");
react = __toESM(react, 1);
//#region src/settings.ts
/**
* Durable settings schema for the skin, shared by both halves.
*
* The Host half exports it as `Config` (every field `.volatile()`), which is what
* makes the entry settings-backed in dsh 0.1.7; the browser half reads the same
* resolved section through `ctx.configForms.get(namespace)`. One definition, so
* the two cannot drift.
*
* `settings` is a plain module with no dependencies so the browser bundle can
* import it without pulling anything Node-only into the client closure.
*/
/**
* The Host settings namespace this skin owns.
*
* Must equal the profile entry id (dsh-settings keys sections by `entry.options.id`,
* and the bundle patch declares this plugin's row as `- id: skin-endfield`).
* The old `dsh-skin-endfield` value was the package name, which only worked under
* 0.1.6's section-merge document.
*/
const SKIN_SETTINGS_NAMESPACE = "skin-endfield";
/**
* The values the skin ships with. Any schema default below must match one.
*
* Two colour settings, because the skin remaps two different families of the
* shell's palette and they answer different questions:
*   - `accent` repaints the shell's *brand/status* family, which the skin had
*     hardcoded to the game's mint. It is the loud one: the send button, the
*     module icon on an active workspace, the "Preview" badge, links and the
*     composer caret. `scripts/probe-green.mjs` was written to find exactly which
*     elements these are on the live GUI.
*   - `tint` is the skin's own chartreuse focus/selection outline, which is
*     deliberately not a shell token (see decor.ts section 11).
*/
const SKIN_SETTINGS_DEFAULTS = {
	/** The shell's brand/status family: button fills, module icons, badges, links. */
	accent: "#00FFA2",
	/** Accent used for the selection/focus outline and its bloom. */
	tint: "#D0E94F",
	/**
	* Whether the composer card and the message bubble keep their filled surface.
	*
	* `false` is the flat reading: the corner brackets, a hairline frame and the
	* canvas do the work where a grey panel used to be. Kept as a setting, not a
	* constant, because it is a taste call with no right answer — the fill is what
	* makes those two read as panels, and dropping it is what makes them read as
	* part of the page.
	*/
	surfaceFill: false,
	/** Strength of the outer bloom, 0 disables it (the outline stays). */
	bloom: .28,
	/** 0 gives right angles; a positive value re-rounds the flattened surfaces. */
	cornerRadius: 0,
	/** Endfield's `//` marker on tool-block headers and section headings. */
	labelPrefix: true,
	/**
	* The three ambient effects, each independent and each OFF by default.
	*
	* They are separate switches rather than one "effects" toggle because they answer
	* different questions and do not have to travel together: the top-bar light is a
	* chrome treatment on the shell's own bar, the page mark is an image printed on the
	* transcript panel, and the dot block is a bounded piece of print in its
	* upper-right corner. Any subset is a legitimate configuration.
	*
	* OFF by default on purpose: this layer paints on top of (or behind) content the
	* shell owns, so a fresh install must look exactly like the skin without them. A
	* user opts in per effect.
	*/
	headerLight: false,
	/** The image printed on the transcript panel. */
	mark: false,
	/** The halftone block in the transcript's upper-right corner. */
	dotBlock: false,
	/**
	* How the mark is set, and where it is pinned.
	*
	* `horizontal` prints the image the way it was drawn; `vertical` turns it a quarter turn and
	* sets it down the right-hand margin, which is what a wordmark wants. The anchor is one of the
	* panel's four corners; the geometry for each combination is in decor.ts 18b, and the rotated
	* cases are computed rather than nudged by hand.
	*/
	markOrientation: "horizontal",
	markAnchor: "top-right",
	/**
	* How strongly the mark prints, and how large it is set.
	*
	* It paints over the transcript's own canvas (the canvas is opaque, so a print underneath it is
	* simply invisible -- measured in scripts/probe-decal-live.mjs), which is why the opacity is the
	* knob between "watermark" and "stain" and why 0.12 is the value that ships.
	*/
	markOpacity: .12,
	/** Multiplier on the mark's long side: 1 is 46% of the panel, about 600px. */
	markScale: 1,
	/**
	* Which drawing to print when no custom image is set.
	*
	* `skin` is the page mark the skin ships as its default (the full lockup); the other three are
	* the same family drawn at other proportions — the lettering alone, the stamp, and the two
	* composed. All four are this repository's own drawings.
	*/
	markPlate: "skin",
	/**
	* A custom image, as the URL the host half serves it from, or empty for "use the plate".
	*
	* The settings page uploads a picked file through `/skin-endfield/user/upload`, and the host
	* writes it into the user's own data directory (outside this repository), so the value stored
	* here is a small URL and never a megabyte of base64 in the settings document.
	*/
	markImage: ""
};
/**
* A `#RRGGBB` colour. Rejecting anything else matters because the value is
* written straight into a CSS custom property: a malformed colour would otherwise
* silently break every surface the skin paints with it.
*/
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
/** Coerce an arbitrary stored value into a usable colour, falling back on the default. */
function safeHex(value, fallback) {
	return typeof value === "string" && HEX_COLOR.test(value.trim()) ? value.trim().toUpperCase() : fallback;
}
/** Coerce an arbitrary stored value into a usable tint, falling back on the default. */
function safeTint(value) {
	return safeHex(value, SKIN_SETTINGS_DEFAULTS.tint);
}
/** Coerce an arbitrary stored value into a usable accent, falling back on the default. */
function safeAccent(value) {
	return safeHex(value, SKIN_SETTINGS_DEFAULTS.accent);
}
/** `#RRGGBB` to an `r, g, b` triple for rgba() composition. */
function tintChannels(tint) {
	const hex = safeTint(tint).slice(1);
	return [
		parseInt(hex.slice(0, 2), 16),
		parseInt(hex.slice(2, 4), 16),
		parseInt(hex.slice(4, 6), 16)
	];
}
/** The two ways the mark can be set. */
const MARK_ORIENTATIONS = ["horizontal", "vertical"];
/** The panel corners a mark can be pinned to. */
const MARK_ANCHORS = [
	"top-right",
	"top-left",
	"bottom-right",
	"bottom-left"
];
/** Coerce a stored value into a known orientation. */
function safeMarkOrientation(value) {
	return typeof value === "string" && MARK_ORIENTATIONS.includes(value) ? value : SKIN_SETTINGS_DEFAULTS.markOrientation;
}
/** Coerce a stored value into a known anchor. */
function safeMarkAnchor(value) {
	return typeof value === "string" && MARK_ANCHORS.includes(value) ? value : SKIN_SETTINGS_DEFAULTS.markAnchor;
}
/** How wide the mark is set, as a share of the panel, at scale 1. */
const MARK_WIDTH_SHARE = .46;
/**
* Where the mark's artwork and the user's uploads are served from, named once for both halves.
*
* Two routes rather than one because they are two different things: the drawings that ship with
* the skin are read-only files inside the package, while an uploaded image lives in the user's
* data directory and is written by the host at the user's request. Keeping them apart is what
* lets the GET side of each be a five-line guard.
*/
const PLATE_ROUTE = "/skin-endfield/logo";
const PAGE_MARK_URL = `${PLATE_ROUTE}/endfield-decal.png`;
const USER_UPLOAD_PATH = `/skin-endfield/user/upload`;
/** Uploads are capped so one picture cannot fill the settings of a machine. */
const UPLOAD_MAX_BYTES = 2097152;
const UPLOAD_TYPES = {
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/webp": "webp",
	"image/gif": "gif"
};
/**
* The plate set: three drawings that ship with the skin, plus the mark it prints by default.
*
* All of them are authored in this repository (`assets/logo/*.svg`) and rendered to PNG by
* `node scripts/make-decal.mjs --svg ... --height ...`. They differ in composition, not in
* subject: the page mark (`endfield-decal.svg`) is a full lockup, the wordmark is the lettering
* alone, the badge is the stamp, and the lockup composes badge and wordmark as two background
* layers.
*/
const PLATE_DIR = "plates";
const PLATES = {
	wordmark: {
		files: ["wordmark.png"],
		label: "Wordmark (wide)",
		aspect: 1342 / 200
	},
	badge: {
		files: ["badge.png"],
		label: "Badge (stamp)",
		aspect: 265 / 300
	},
	lockup: {
		files: ["badge.png", "wordmark.png"],
		label: "Lockup (badge + wordmark)",
		aspect: 4
	}
};
/** The plates a user can pick: the page mark that ships as the default, or one of the three. */
const MARK_PLATES = ["skin", ...Object.keys(PLATES)];
/**
* The page mark's own aspect ratio, read from the PNG that actually ships.
*
* This is the one number the stylesheet needs and cannot derive: the box a mark is drawn in is its
* ratio applied to the long side. Each drawn plate carries its ratio next to its own rule; the page
* mark's lives here, because it is the CSS default and the base rule needs it before any class is
* armed.
*
* So this is a MIRROR of `assets/logo/endfield-decal.png`, and the asset check compares the two:
* `node scripts/make-decal.mjs --check` reads the dimensions back out of the PNG's IHDR. That guard
* earns its line because this file is no longer rendered from `endfield-decal.svg` -- it is composed
* from the two source plates by `scripts/compose-lockup.mjs`, and running the old `pnpm decal:render`
* would put the SVG's own 624x113 back. The ratio would then be wrong and the check fails, instead of
* the mark quietly printing in the wrong box.
*/
const PAGE_MARK_ASPECT = 1344 / 357;
/** The two files a lockup composes, named here so the stylesheet and the settings page agree. */
const PLATE_WORDMARK_FILE = PLATES.wordmark.files[0];
const PLATE_BADGE_FILE = PLATES.badge.files[0];
/** Coerce a stored value into a known plate. An unknown plate falls back to the shipped one. */
function safeMarkPlate(value) {
	return typeof value === "string" && MARK_PLATES.includes(value) ? value : SKIN_SETTINGS_DEFAULTS.markPlate;
}
/**
* Coerce a stored value into a usable custom image.
*
* Only a path under our own upload route is accepted, and that is a guard rather than a
* restriction for its own sake: the value goes straight into a CSS `url()`, so anything else
* (`http://…`, `data:…`, a `file:` path) would make the skin fetch or read whatever a hand-edited
* settings document asked for. An empty string means "no custom image, use the plate".
*/
function safeMarkImage(value) {
	if (typeof value !== "string") return "";
	const trimmed = value.trim();
	return trimmed.startsWith(`/skin-endfield/user/`) && !trimmed.includes("..") ? trimmed : "";
}
/**
* The root class that arms one plate, spelled here rather than in the stylesheet module.
*
* Three places need it to agree — the settings path that toggles it, the decor sheet that keys
* the rule on it, and the live check that arms it by hand — and a class name is exactly the kind
* of string that gets renamed in two of the three.
*/
const PLATE_CLASS_PREFIX = "endfield-plate-";
const plateClass = (plate) => `${PLATE_CLASS_PREFIX}${plate}`;
const PLATE_CLASSES = MARK_PLATES.map(plateClass);
/** The root class that turns the mark a quarter turn, the four that pin it, and the custom-image one. */
const MARK_VERTICAL_CLASS$1 = "endfield-mark-vertical";
const MARK_CUSTOM_CLASS = "endfield-mark-custom";
const markAnchorClass = (anchor) => `endfield-mark-${anchor}`;
/** Coerce a stored mark opacity into 0..1. */
function safeMarkOpacity(value) {
	return typeof value === "number" && Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : SKIN_SETTINGS_DEFAULTS.markOpacity;
}
/** Coerce a stored mark scale into 0.4..1.8. Below that the mark stops being readable. */
function safeMarkScale(value) {
	return typeof value === "number" && Number.isFinite(value) ? Math.min(1.8, Math.max(.4, value)) : SKIN_SETTINGS_DEFAULTS.markScale;
}
/**
* The resolved settings as the browser half will actually apply them.
*
* Takes `unknown` because the value arrives from a settings document a human can
* edit, and every field is validated rather than trusted: a bad number or a
* non-string tint falls back to the default instead of reaching a CSS property.
*/
function normalizeSkinSettings(section) {
	const raw = section !== null && typeof section === "object" ? section : {};
	const bloom = typeof raw.bloom === "number" && Number.isFinite(raw.bloom) ? Math.min(1, Math.max(0, raw.bloom)) : SKIN_SETTINGS_DEFAULTS.bloom;
	const cornerRadius = typeof raw.cornerRadius === "number" && Number.isFinite(raw.cornerRadius) ? Math.min(24, Math.max(0, Math.round(raw.cornerRadius))) : SKIN_SETTINGS_DEFAULTS.cornerRadius;
	return {
		accent: safeAccent(raw.accent),
		tint: safeTint(raw.tint),
		surfaceFill: raw.surfaceFill === void 0 ? SKIN_SETTINGS_DEFAULTS.surfaceFill : raw.surfaceFill === true,
		bloom,
		cornerRadius,
		labelPrefix: raw.labelPrefix === void 0 ? SKIN_SETTINGS_DEFAULTS.labelPrefix : raw.labelPrefix !== false,
		headerLight: raw.headerLight === void 0 ? SKIN_SETTINGS_DEFAULTS.headerLight : raw.headerLight === true,
		mark: raw.mark === void 0 ? SKIN_SETTINGS_DEFAULTS.mark : raw.mark === true,
		dotBlock: raw.dotBlock === void 0 ? SKIN_SETTINGS_DEFAULTS.dotBlock : raw.dotBlock === true,
		markOrientation: safeMarkOrientation(raw.markOrientation),
		markAnchor: safeMarkAnchor(raw.markAnchor),
		markOpacity: safeMarkOpacity(raw.markOpacity),
		markScale: safeMarkScale(raw.markScale),
		markPlate: safeMarkPlate(raw.markPlate),
		markImage: safeMarkImage(raw.markImage)
	};
}
//#endregion
//#region src/client/decor.ts
/**
* Endfield / Arknights: Endfield visual decor.
*
* Scope discipline: the shell's components use CSS Modules with hashed class
* names, so nothing here may reference a class. Everything is expressed through
* (a) design tokens, (b) the shell's documented data attributes, and (c) the
* few element/role selectors that are part of the DOM contract.
*
* What this layer adds beyond the colour tokens:
*   - right angles everywhere (the system has no rounded panels), including the
*     composer and the whole code/tool block family, which the shell rounds
*     to 22px / 12px through three different mechanisms (see section 1)
*   - 1px hairlines instead of soft shadows
*   - diamond markers for list items (the game marks nodes with diamonds)
*   - the `//` prefix on section headings and the dashed engineering rule
*   - CMYK colour-bar accents on selection / active states
*   - a 45 degree hatch for the selected row, straight from the official CSS
*   - hero "overlay" surfaces get the technical frame + corner brackets
*
* Deliberately avoided: anything that could restyle icon fonts (the shell
* renders glyph icons with icon fonts / ligatures, so an element-wide
* `font-family` override breaks them). Text faces are set via `--dsw-font-family`.
*/
const endfieldDecor = `
/* ── 1. right angles ───────────────────────────────────────────────────── */
/* Selectors stay rooted at body so the skin never outranks the shell's own
   rules by accident, and so the guardrail test can prove the scope.

   Why this needs CSS rather than a token: the shell exposes no radius token
   (there is no --dsw-*-radius*), so radii are literal px values in component
   styles. The shell does feed --dsw-corner-shape into a global corner-shape
   declaration, whose default is superellipse(1.5); a radius of 0 with that
   shape still reads as a soft rounded box, so the flattened surfaces below
   pin corner-shape to round to guarantee a true 90 degree corner. (The shell
   itself sets corner-shape: round on some circular controls for the same
   reason.) */

/* Form controls and the roles the shell uses for surfaces. */
body :is(input, textarea, select, button, [role="button"], [role="tab"], [role="menuitem"],
         [role="dialog"], [role="menu"], [role="listbox"], [role="tooltip"], [role="tabpanel"]) {
  border-radius: 0;
  corner-shape: round;
}
/* The one place the game does use a pill: small status tags. */
body :is([data-tone], [data-state]) {
  border-radius: 2px;
}

/* ── 1b. the composer: square by contract, not by guesswork ────────────── */
/* The composer's card is a plain div (the shell's own class sets
   border-radius: 22px) and carries data-composer-card, which is a declared
   hook rather than a hashed class. Its seat is squared too so no rounding
   survives on the wrapper. */
body :is([data-composer-card], [data-composer-seat], [data-composer-input]) {
  border-radius: 0;
  corner-shape: round;
}
/* The workspace-armed composer paints its dashed "you can drop here" outline
   with a mask whose embedded SVG hardcodes rx=22; without this the dashed
   outline stays visibly rounded while the box is square. */
body [data-composer-card]::after {
  border-radius: 0;
}

/* ── 1c. code: the whole block family, via the shell's own variables ───── */
/* The shell styles every tool/terminal block from one variable family
   (terminal, code-block, diff, read, search, web), defaulting each to 12px.
   Overriding the variables is what keeps this future-proof: a new block kind
   that reads the same variable is squared for free, with no per-kind selector.

   The declaration goes on "body *", not "body": the terminal block declares
   --dsl-terminal-radius: 12px ON THE ELEMENT ITSELF (its own class rule), so
   a variable set on body is shadowed by that rule and the block stays rounded.
   A "body *" rule is one class-equivalent more specific, so it wins on the
   element outright. (Verified in scripts/verify-corners-live.mjs. Note: the
   guardrail in verify-client.mjs text-scans for priority-forcing declarations,
   so do not spell that keyword out anywhere in this file, comments included.)

   The value is a variable rather than a literal 0 so the Skin settings page can
   re-round these surfaces without regenerating this stylesheet. */
body * {
  --dsl-terminal-radius: var(--endfield-corner-radius);
  --dsl-code-block-border-radius: var(--endfield-corner-radius);
  --dsl-diff-radius: var(--endfield-corner-radius);
  --dsl-read-radius: var(--endfield-corner-radius);
  --dsl-search-radius: var(--endfield-corner-radius);
  --dsl-web-radius: var(--endfield-corner-radius);
}
body :is(pre, code, kbd, samp),
body :is([data-terminal], [data-read], [data-search], [data-diff], [data-web]) {
  border-radius: 0;
  corner-shape: round;
}
/* Inline code carries a literal border-radius: 6px from the shell's markdown
   sheet, with no CSS variable to reach it, so it needs an explicit rule.

   Measured, not derived: on the real page the generic selector below is the
   one that matches and takes effect; a dotted .markdown-prefixed spelling
   matches nothing there, because the rendered element carries no markdown
   ancestor. The :not() chain is what buys the specificity (hand-counting this
   against the shell's own rule gave wrong predictions twice, so treat the
   selector as empirical and re-measure before changing it).

   Caveat on record: the live app renders inline code rarely, so this path is
   verified against the app's own DOM contract rather than a long observation.
   If inline code still looks rounded, that is this rule and not a rebuild. */
body :not(pre) > code:not(pre > code):not(pre > * > code) {
  border-radius: 0;
  corner-shape: round;
}
/* The banner rows re-declare the radius themselves, so square them explicitly. */
body :is([data-terminal], [data-read], [data-search], [data-diff], [data-web]) > * {
  border-top-left-radius: 0;
  border-top-right-radius: 0;
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

/* ── 1d. wide surfaces the shell leaves rounded ─────────────────────────── */
/* Popovers (20–24px), toasts, dropdown cards and chips. Deliberately NOT a
   blanket star-selector rule: avatars, status dots and the composer's
   progress ring are true circles and must stay circles. */
body :is([data-dockkit-dock-zone], [data-dockkit-drop-zones], [data-dockkit-strip-scroll], [data-submission-echo]) {
  border-radius: 0;
  corner-shape: round;
}

/* ── 1e. the user message bubble ───────────────────────────────────────── */
/* The bubble is NOT in the shell's own CSS: the chat package ships its own
   runtime stylesheet and rounds it to 22px, and it is addressed by a CSS-module
   class (Sixlwa_bubble) whose prefix is build-generated. There is no data
   attribute or role to hang off, so this matches on the stable half of the
   module class name instead, verified against a real session (exactly one match,
   and its parent is the user stack).

   The tooltip exclusion is load-bearing, not defensive. This comment used
   to claim the form "skips the plain one-hashed tooltip class, which lacks the
   underscore prefix" — MEASURED FALSE, and it cost a real bug. The shell's
   hover tooltip bubble is rendered with the bundle class _bubble_1nw3t_1, so
   it DOES contain "_bubble" (minified CSS-module names are _<name>_<hash>_<n>,
   prefix and all). Section 14 then gave that same element a relative position
   and a 1px border, which stopped a fixed-position overlay from being an
   overlay: it became a flex item of the sidebar's logo row, shrank the brand
   button by 120px, dragged the control out from under the pointer, killed the
   :hover that had opened the tooltip, and restarted — a 2Hz layout oscillation
   on every control with a tooltip. scripts/verify-tooltip-stability-live.mjs
   now asserts the tooltip stays out of flow in those rows. */
body [class*="_bubble"]:not([role='tooltip']) {
  border-radius: 0;
  corner-shape: round;
}

/* ── 2. hairlines instead of soft elevation on flat surfaces ───────────── */
body :is([role="menu"], [role="listbox"]) {
  border: 1px solid var(--dsw-alias-border-l2);
  box-shadow: none;
}
body [role="tooltip"] {
  border: 1px solid var(--dsw-alias-border-l2);
  box-shadow: none;
  letter-spacing: 0.02em;
  /* The square silhouette this element used to get as a side effect of being
     caught by the bubble rules. Re-declared here, on the shell's own hook, so the
     language survives without dragging the overlay back into the bubble family:
     geometry only, never position. */
  border-radius: 0;
  corner-shape: round;
}

/* ── 3. diamond markers ────────────────────────────────────────────────── */
/* The containing block for the marker pseudo-elements is given only where the item is in normal
   flow, same as the overlay rule in section 6: declaring position unconditionally is what broke the
   composer's model menu (it overrode the shell's own positioning on a portalled surface). A menu item
   is far less likely to position itself, but the guard is the same and costs nothing. */
body :is(ul[role="list"], [role="menu"]) > li:where([style*="position: static"]),
body [role="menuitem"]:where([style*="position: static"]) {
  position: relative;
}
body :is(ul[role="list"], [role="menu"]) > li::marker {
  color: var(--dsw-alias-brand-primary);
}

/* ── 4. selection: signal yellow ink on the dark canvas ────────────────── */
body ::selection {
  background: var(--dsw-alias-brand-primary);
  color: #191919;
}

/* ── 5. the 45 degree hatch from the official CSS (selected rows) ──────── */
body [role="option"][aria-selected="true"],
body [role="menuitemcheckbox"][aria-checked="true"] {
  background-image: repeating-linear-gradient(
    -45deg,
    rgba(255, 250, 0, 0.14),
    rgba(255, 250, 0, 0.14) 3px,
    transparent 3px,
    transparent 6px
  );
}

/* ── 6. technical frame + corner brackets on overlay surfaces ──────────── */
body :is([role="dialog"], [role="menu"], [role="listbox"])::before,
body :is([role="dialog"], [role="menu"], [role="listbox"])::after {
  content: "";
  position: absolute;
  width: 10px;
  height: 10px;
  pointer-events: none;
  border: 0 solid var(--dsw-alias-brand-primary);
}
body :is([role="dialog"], [role="menu"], [role="listbox"])::before {
  top: -1px;
  left: -1px;
  border-top-width: 2px;
  border-left-width: 2px;
}
body :is([role="dialog"], [role="menu"], [role="listbox"])::after {
  right: -1px;
  bottom: -1px;
  border-right-width: 2px;
  border-bottom-width: 2px;
}
/* The brackets above are position:absolute, so the surface needs a containing block -- but NOT by
   overriding the shell's positioning. These overlays are portalled and position themselves (the
   composer's model menu measured 250x90 at z-index 1100); forcing position:relative dropped it into
   the document flow and put it at y=1643 on a 905px viewport, i.e. off screen. So the containing
   block is applied ONLY where the overlay is in normal flow already. An overlay that positions
   itself is left untouched, and its brackets still land right because an absolutely positioned
   pseudo-element can hang off any positioned ancestor.
   :where() keeps the attribute check at zero specificity, so this cannot outrank shell rules. */
body :is([role="dialog"], [role="menu"], [role="listbox"]):where([style*="position: static"]) {
  position: relative;
}

/* ── 7. section headings: the // prefix and the dashed rule ────────────── */
body :is(h1, h2, h3) {
  text-transform: none;
  letter-spacing: -0.01em;
}
body :is(h1, h2, h3)::before {
  content: var(--endfield-prefix, "//");
  margin-inline-end: 0.4em;
  color: var(--dsw-alias-brand-primary);
  font-weight: 700;
  letter-spacing: 0;
}
body :is(h1, h2) {
  border-bottom: 2px dashed var(--dsw-alias-border-l2);
  padding-bottom: 0.3em;
}

/* ── 8. inline code / code blocks: flat, hairline, no rounding ─────────── */
/* Radius is handled in 1c (including the shell's --dsl-* radius variables);
   this adds the structure the game gives a technical readout: a hairline and
   square brackets around the inline span, so code reads as a filed artefact
   rather than a rounded chip. */
body pre {
  border: 1px solid var(--dsw-alias-border-l1);
}
body :not(pre) > code {
  border: 1px solid var(--dsw-alias-border-l2);
  border-inline-start-width: 2px;
  border-inline-start-color: var(--dsw-alias-brand-primary);
  padding-inline: 0.35em;
}

/* ── 9. scrollbars: thin, squared, signal yellow on hover ──────────────── */
/* The width stays the shell's own 5px. --dsh-scrollbar-width is a layout
   contract, not a style value: shell surfaces do arithmetic with it to sit
   beside the bar -- the closest is the workspace list's
   padding-right: calc(var(--dsh-sidebar-inline-padding) - var(--dsh-scrollbar-width) - 2px)
   -- so re-declaring it moves their geometry instead of the bar's look. An
   earlier revision set it to 10px; measured in a fixture against the shipped
   rules, that padding then computes to -4px and is dropped (rendered 0)
   where 5px gives the intended 1px, and every reserved gutter grows with it. */
body ::-webkit-scrollbar {
  width: var(--dsh-scrollbar-width);
  height: var(--dsh-scrollbar-width);
}
body ::-webkit-scrollbar-thumb {
  border-radius: 0;
}
@supports not selector(::-webkit-scrollbar) {
  body, body * {
    scrollbar-width: thin;
  }
}

/* ── 9a. the sidebar column's own bar ─────────────────────────────────── */
/* The column viewport is the one scroller the shell deliberately keeps
   bar-less: expanded, SidebarRoot.module.css switches it off twice (its
   scrollbar-width, and its ::-webkit-scrollbar pseudo-element), and .quietBars
   rebinds the thumb to transparent whenever the pointer is outside the column
   -- so a tall sidebar scrolls its navigation away with nothing to grab. That
   is a defensible call for the shell's own chrome; this layer's call is that the
   bar should exist, and answer the pointer that comes looking for it.

   Both overrides have to out-specify the shell's
   .root:not(.collapsed) .scrollArea rule (0,3,0), and this sheet does not
   escalate by importance, so the weight comes from the selector itself. The
   hook is the shell's own data-sidebar-scrollport attribute (set only on the
   expanded viewport), plus the scrollArea class fragment and the same :not()
   the shell's selector carries; that lands on (0,3,1) and wins by one element.

   The thumb pair is rebound on the VIEWPORT, not on .root: a custom property
   declared on an element beats the one inherited from an ancestor whatever the
   selectors' weights, so this one declaration reaches the whole column -- the
   session list's own bar included. The REST state is ink-free on purpose:
   keeping the bar's geometry and hit target while painting nothing is what makes
   reveal-on-demand possible without a layout change, and sidebar-scrollbar.ts
   owns the reveal (pointer on the strip, or scrolling plus one linger window).
   When revealed it takes the l1 pair rather than the l2 pair SidebarRoot picked
   for this surface: l2 is the elevated, transient value and this skin keeps it
   low (0.14 alpha), which suits a bar shown on demand and is too faint for one
   that is always there. Hover is unchanged: the tint, like every other bar. */
body [data-sidebar-scrollport][class*='scrollArea']:not([class*='collapsed']) {
  scrollbar-width: auto;
  --dsh-scrollbar-thumb: transparent;
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l1);
}
body [data-sidebar-scrollport][class*='scrollArea']:not([class*='collapsed'])::-webkit-scrollbar {
  display: block;
}
/* Revealed: the pointer is on the bar's strip, or the column (or its session
   list) scrolled within the linger window. The attribute hook inside :is() is
   also what lifts this rule above the ink-free one above -- (0,4,1) against
   (0,3,1) -- so the thumb token can be swapped back on. */
body [data-sidebar-scrollport][class*='scrollArea']:not([class*='collapsed']):is([data-endfield-bar-hover], [data-endfield-scrolling]) {
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l1);
}

/* ── 10. tags / badges ─────────────────────────────────────────────────── */
/* No text-transform here, deliberately. An earlier version uppercased
   [data-tone] / [data-state] leaves, on the theory that the game labels its
   tags in caps. In practice the shell also puts those attributes on containers
   of real content, so file paths, code and prompt text rendered SHOUTING --
   a cosmetic rule fighting readability. The hook is broad and its meaning is
   not "this is a label", so the safe answer is to style nothing here.
   Letter-spacing is kept: it reads as a label without rewriting the glyphs. */
body :is([data-tone], [data-state]):not(:has(p, pre, ul, ol, table)) {
  letter-spacing: 0.02em;
}

/* ── 11. focus / selection: the chartreuse signature ───────────────────── */
/* The treatment that most reads as "Endfield": in-game every focused or
   selected item gets a ~2px chartreuse outline plus a soft outer bloom. It was
   measured across six screen families (ability matrix, gear slots, market,
   theme list, mission board, settings), so it is treated here as the skin's
   single interactive signature rather than a per-component style.

   Deliberately NOT palette tokens: the outline lives in the decor layer so the
   semantic aliases keep their official-yellow meaning. The split is on purpose
   anyway -- big solid areas keep the official signal yellow, while this small
   accent bloom takes the greener game value (#D0E94F .. #E6F35B as sampled
   from frames, which run cooler than the website's #FFFA00).

   The colour is a SETTING, and the shell's own brand/status family is a separate
   one. Both are read through custom properties, so this layer has no fixed hue:
   --endfield-focus is the outline above, and --endfield-accent is the family the
   palette remaps (send button, module icon, status glyphs) -- the decor layer
   only needs the latter where it paints an accent the tokens cannot reach.

   These are defaults, not fixed values: the Skin settings page writes
   --endfield-accent / --endfield-focus / --endfield-focus-bloom /
   --endfield-corner-radius onto documentElement, which wins over anything
   declared here. The fallbacks are the shipped defaults, so a deployment with no
   settings service still paints the full skin. */
body {
  --endfield-accent: #00FFA2;
  --endfield-accent-ink: #191919;
  --endfield-focus: #D0E94F;
  --endfield-focus-bloom: rgba(208, 233, 79, 0.28);
  --endfield-corner-radius: 0px;
  /* The switchable // marker. A custom property is used for the toggle rather
     than a root-level attribute selector because every rule in this layer stays
     rooted at body; that invariant is what lets the guardrail prove the scope,
     and reaching for html to read a flag would trade it away for a boolean. */
  --endfield-prefix: "//";
}
/* The skin's own root class, added by the settings path (SURFACE_CLASS there).
   A CLASS on html is the one scope nothing in the shell competes for: its elevation
   rule matches body descendants, so a declaration of ours on the body element is outranked on
   the way down, and one on body descendants merely ties it and loses on document order.
   Declaring under html.endfield loses nothing -- the skin adds the class itself, so
   documentElement stays the only element this layer touches. */
html.endfield {
  /* Default shadow for the two surfaces in hand, written out rather than referenced:
     the shell re-declares the elevation family on every descendant, so a value that
     still names its tokens resolves against whatever redefinition is in force at the
     element that reads it. The settings path overrides this property per the
     surfaceFill setting. */
  --endfield-surface-shadow: 0 0 0 .5px #4D4D4D, 0 4px 16px 0 #00000008, 0 0 24px 0 #00000008;
  /* The hairline that frames the composer and the bubble when their fill is off;
     with a fill it reads as a normal border, which is why it is always on rather
     than tied to the setting. */
  --endfield-frame: rgba(217, 217, 217, 0.14);
  /* The flat plate that marks the current tab: the theme's inverted neutral, so it is white
     in the dark appearance and near-black in the light one. */
  --endfield-plate: var(--dsw-alias-label-primary-inverted, #FFFFFF);
  /* The ink ON that plate. Both come from the same shell pair, so they stay mutually
     inverted: measured, --dsw-alias-label-primary is #F2F2F2 in the dark appearance, which
     on the white plate is light-on-light and unreadable. */
  --endfield-plate-ink: var(--dsw-alias-label-primary-foreground, #191919);
  /* The tinted band the unit row sits on. The frame separates its band from the canvas by
     value alone, with no rule, so this replaces the header's border-bottom. */
  --endfield-band: color-mix(in srgb, var(--dsw-alias-bg-base) 55%, #2E2E2E);
}
body :focus-visible {
  outline: 2px solid var(--endfield-focus);
  outline-offset: 1px;
  box-shadow: 0 0 0.75rem var(--endfield-focus-bloom);
}
/* Selected rows/options carry the same signal as focus. The shell exposes these
   as ARIA state, so no component knowledge is needed. */
body :is([role="option"][aria-selected="true"], [aria-checked="true"], [aria-current="page"]) {
  outline: 2px solid var(--endfield-focus);
  outline-offset: -2px;
  box-shadow: 0 0 0.75rem var(--endfield-focus-bloom);
}
/* A control filled with the accent needs ink that is legible ON the accent; the
   shell hardcodes white there, which only holds for its own mid-blue. The ink is
   derived from the accent's contrast (see colors.ts) rather than assumed. One
   element class, matched on its "_primary" fragment: the composer send button is
   the only accent-filled control in the shell, and the rest of that control has
   to stay addressable, so this sets "color" only -- no size, no shape. */
body button[class*='_primary'] {
  color: var(--endfield-accent-ink, #191919);
}

/* ── 12. code / tool blocks: technical readout chrome ──────────────────── */
/* The game renders machine output as a bracketed readout, not a soft card:
   square corners (done in 1c), a hairline, corner brackets, and a prefixed
   header. The blocks are addressable through the shell's own data attributes,
   and the shell clips them (overflow: hidden), so the brackets sit inside. */
body :is([data-terminal], [data-read], [data-search], [data-diff], [data-web]) {
  position: relative;
  border: 1px solid var(--dsw-alias-border-l1);
}
body :is([data-terminal], [data-read], [data-search], [data-diff], [data-web])::before,
body :is([data-terminal], [data-read], [data-search], [data-diff], [data-web])::after {
  content: "";
  position: absolute;
  width: 8px;
  height: 8px;
  pointer-events: none;
  border: 0 solid var(--dsw-alias-brand-primary);
  z-index: 2;
}
body :is([data-terminal], [data-read], [data-search], [data-diff], [data-web])::before {
  top: 0;
  left: 0;
  border-top-width: 2px;
  border-left-width: 2px;
}
body :is([data-terminal], [data-read], [data-search], [data-diff], [data-web])::after {
  right: 0;
  bottom: 0;
  border-right-width: 2px;
  border-bottom-width: 2px;
}
/* The banner rows (read / search / diff / web) are pure labels, so they carry the
   prefix. No text-transform either: a first row is frequently a command line or a
   file path, and uppercasing those makes them harder to read, not more
   "technical".

   The TERMINAL block is deliberately NOT in this list. Its first row is not a
   label: it is the shell's own run header -- the run-state label plus the state
   dot (running / done / failed) plus the "$ cwd command" line. A "//" there lands
   immediately to the left of that indicator and reads as a second, competing
   state marker, which is how it was reported. The shell already names that row,
   so the prefix has nothing to add. Gated by the same variable toggle as the
   heading marker. */
body :is([data-read], [data-search], [data-diff], [data-web]) > *:first-child::before {
  content: var(--endfield-prefix, "//");
  margin-inline-end: 0.45em;
  color: var(--dsw-alias-brand-primary);
  font-weight: 700;
  letter-spacing: 0;
}

/* ── 13. shell chrome: sidebar ─────────────────────────────────────────── */
/* Modelled on the game's mail screen (assets/in-game-frames/22-item-detail-
   orange-head.jpg). What transfers from it is not the orange -- it is the
   STRUCTURE of a two-column readout: a hairline column divider, a ruled column
   header, a LEFT TYPE BAR marking the row in hand, a diamond on that row, and
   each group sitting on its own field.

   Two distinctions the shell makes available WITHOUT a class name, both taken
   from the live DOM (see scripts/inspect-shell-dom.mjs):
     - a workspace name is [role=treeitem] carrying projectRow, a session row is
       [role=treeitem] carrying sessionRow. Role alone would not separate them --
       there are 98 treeitems and the first of them is a workspace.
     - the active session is the sessionRow with aria-selected=true.
   The class *fragment* is used only as a discriminator between two groups that
   already share a role; no full hashed name appears here. */

body [data-slot='sidebar'] {
  border-inline-end: 1px solid var(--dsw-alias-border-l1);
}

/* Column header: label treatment only. There is deliberately NO rule under it:
   an earlier revision put a dashed line here, which read as chrome competing
   with the per-workspace title rules below. */
body [data-slot='sidebar.workspaces'] [class*='sectionLabel'] {
  letter-spacing: 0.08em;
  color: var(--dsw-alias-label-secondary);
}
/* Square the column header and every sidebar row. Both carry a radius from the
   shell's own workspace stylesheet -- measured at 12px on the section header and
   8px on the rows (WorkspaceBrowser.module.css / Rows.module.css) -- and a
   rounded block inside a squared column is the one shape that reads as a
   leftover, not as a choice. */
body [data-slot='sidebar.workspaces'] [class*='sectionHeader'],
body [data-slot='sidebar.workspaces'] [class*='projectRow'],
body [data-slot='sidebar.workspaces'] [class*='sessionRow'] {
  border-radius: 0;
  corner-shape: round;
}

/* ── 13a. one field per workspace ──────────────────────────────────────── */
/* Each workspace sits in its own wrapper (a groupSection, measured as a direct
   child of the tree -- 15 of them, one per workspace), and that wrapper is an
   ancestor of BOTH the workspace name and that workspace's session rows. So the
   field variable is declared there once and inherits to everything inside.

   Numbering must be on the wrapper, not on the name row: the name row is the
   only element in its own subtree, so it is child 1 of everything and every
   :nth-child on it matched, which made all fifteen fields identical (measured).

   The field is NEUTRAL GREY, not hue. An earlier revision tinted each workspace
   with a brand colour; the intent was "slightly lighter than the canvas, so
   groups separate", and hue was doing work nobody asked for -- brand colour is
   reserved for interaction. So the ring is five steps of white over the dark
   canvas. The steps were then darkened on request: the first set sat around
   0.022..0.062 and read as panels rather than as a ground, so the ring now runs
   0.010..0.026 -- still a step above the canvas, but only just, which is what
   separates the groups without turning the rail into a stack of cards.

   The steps are deliberately small and even, and the ring repeats past five
   workspaces. A per-workspace unique shade would need numbering persisted at
   runtime (a daemon, and it would have to survive reloads) for a difference the
   eye can barely resolve at these levels. */
body [data-slot='sidebar.workspaces'] [class*='groupSection'] {
  --endfield-field: transparent;
  /* The gap between groups is part of the separation: a field that butts
     straight against the next one cannot show where a group begins. */
  margin-block: 3px;
}
body [data-slot='sidebar.workspaces'] [class*='groupSection']:nth-child(5n + 1) {
  --endfield-field: rgba(255, 255, 255, 0.01);
}
body [data-slot='sidebar.workspaces'] [class*='groupSection']:nth-child(5n + 2) {
  --endfield-field: rgba(255, 255, 255, 0.014);
}
body [data-slot='sidebar.workspaces'] [class*='groupSection']:nth-child(5n + 3) {
  --endfield-field: rgba(255, 255, 255, 0.018);
}
body [data-slot='sidebar.workspaces'] [class*='groupSection']:nth-child(5n + 4) {
  --endfield-field: rgba(255, 255, 255, 0.022);
}
body [data-slot='sidebar.workspaces'] [class*='groupSection']:nth-child(5n + 5) {
  --endfield-field: rgba(255, 255, 255, 0.026);
}
/* Paint the field on the wrapper itself, so the whole group reads as one block
   rather than only its title row. */
body [data-slot='sidebar.workspaces'] [class*='groupSection'] {
  background-color: var(--endfield-field);
}
/* The workspace name must not add a second, darker field inside the group: it
   paints the same value so the group looks continuous. */
body [role='tree'] [role='treeitem'][class*='projectRow'] {
  background-color: var(--endfield-field);
}

/* ── 13b. the workspace name ───────────────────────────────────────────── */
/* No border on the title. An earlier revision ruled it off (dashed, then a
   darker solid hairline); on request that outline is gone entirely, because the
   grouping is already carried by the field and the gap between fields, and a
   line on top of a field reads as a box rather than as a separator. The title
   itself now only takes the stronger type colour, so it still reads as a
   heading rather than as one more row. */
body [role='tree'] [role='treeitem'][class*='projectRow'] {
  position: relative;
  background-color: var(--endfield-field);
  color: var(--dsw-alias-label-primary);
}
/* The expanded workspace is the one in hand. It is marked by TEXT WEIGHT, not by
   an outline: an inset ring lived here and it was reported, correctly, as a
   border on the workspace title. Measured with the inspector in
   scripts/inspect-shell-dom.mjs, that ring was the ONLY edge left on any of the
   fifteen rows -- the other fourteen were already flat. A heading should not
   also be a box. */
body [role='tree'] [role='treeitem'][class*='projectRow'][aria-expanded='true'] {
  color: var(--dsw-alias-label-primary);
  font-weight: 500;
}

/* ── 13c. the active session ───────────────────────────────────────────── */
/* Only the session in hand gets the bar; the rest stay quiet.
   An earlier revision barred every row, which read as 98 competing markers and
   said nothing about which one was active -- the user asked for it to be
   limited to the workspace names and the active session, and that is right.
   The trailing diamond that used to live here is REMOVED, by request: it sat
   4px from the row's right edge, which is exactly where the shell puts a
   session's time label, so the two landed on top of each other and the marker
   read as a stray asterisk beside the timestamp rather than as a state mark.
   The left-edge bar already says which session is in hand, and it says it
   without competing for the row's right-hand column. */
body [role='tree'] [role='treeitem'][class*='sessionRow'] {
  position: relative;
}
body [role='tree'] [role='treeitem'][class*='sessionRow'][aria-selected='true'] {
  background-color: var(--endfield-field, transparent);
}
body [role='tree'] [role='treeitem'][class*='sessionRow'][aria-selected='true']::before {
  content: '';
  position: absolute;
  inset-block: 3px;
  inset-inline-start: -4px;
  width: 2px;
  background: var(--endfield-focus);
  box-shadow: 0 0 0.5rem var(--endfield-focus-bloom);
}


/* ── 13d. conversation header ──────────────────────────────────────────── */
/* NO RULE HERE, deliberately -- nothing to remove.
   The slot this block used to target, [data-slot='conversation.session.header'], is a
   'display: contents' wrapper: measured, its own box is 0x0, so a border on it paints
   nothing at all. The visible hairline belongs to the real <header> inside it (2px
   min-height 76px), which the shell already draws at .5px/--dsw-alias-border-l3. The
   rule that lived here was therefore dead CSS that read as if it were doing work; the
   real chrome is styled in section 15, anchored on the element that has a box. */

/* ── 14. corner brackets on the two elements in hand ───────────────────── */
/* The same 10px bracket the settings dialog carries, brought to the two surfaces
   a user is actually working in: the composer card and the message bubble it
   produces. Settings/overlay chrome sits at the edge of attention; these two are
   where attention already is, so the frame reads as "this is live" rather than as
   more decoration. Feedback was that the settings page looked right and the
   composer looked plain -- this closes that gap with one treatment, not two.

   Targets are measured, not guessed (scripts/probe-composer-dom.mjs):
     - [data-composer-card] is the element that FRAMES the input: it is the
       bordered, filled surface the user sees as the box, and it is already
       position:relative with both pseudo-elements free. The input area
       ([data-composer-input]) is a 1256x36 strip INSIDE it, so bracketing both
       would put two brackets a few pixels apart on the same corner. The card is
       the input box; it gets the bracket.
     - the bubble is a hashed class, so it is matched by the same substring
       fragment technique section 13 uses, and its own rule declares neither a
       pseudo-element nor a position.
     - the bubble therefore NEEDS an explicit position. A first version of this
       section omitted it on the theory that the bubble was inline-block and would
       behave as its own containing block; measured, it resolves to display:block,
       so its ::after escaped to the nearest positioned ancestor and rendered
       1200px away from the bubble (offset 1278,7535 in
       scripts/probe-bracket-live.mjs). add relative, and keep measuring: this is
       exactly the failure the geometry assertion in that probe exists to catch.
       The change is safe to apply because it only makes the bubble a containing
       block for DESCENDANTS, which must already have been resolving against an
       outer box -- i.e. none of them were positioned inside it to begin with.

   Colour is --endfield-focus, not the brand yellow: these two elements are the
   focus/selection family (the outline, the active session bar), and the brand
   yellow is deliberately reserved for the solid brand blocks elsewhere.

   The FILL is a separate decision and lives in the palette (the surfaceFill setting), because
   it is a theme token the shell reads (--dsw-specific-input-major / -bubble).
   With the fill off, the hairline below is what keeps the surface readable at all:
   the brackets mark the corners, the hairline marks the box, and the canvas shows
   through the middle. Without it an empty composer is two right angles floating in
   space, which reads as a rendering bug rather than as a flat style.

   Every [_bubble] selector below carries the tooltip exclusion for the reason
   spelled out in section 1e: the shell's tooltip bubble is a _bubble_* class too,
   and dressing it as a message surface (border, brackets, position) is what turned
   a fixed overlay into an in-flow flex item and made hovered controls oscillate. */
body [data-composer-card][class],
body [class*='_bubble']:not([role='tooltip'])[class] {
  border: 1px solid var(--endfield-frame, var(--dsw-alias-border-l1));
  /* The shadow is the second half of the fill removal, and the half that is easy to
     miss: with the fill off, a soft drop shadow still makes an empty surface read as
     a raised panel.
     The value the settings path writes on documentElement reaches this card by plain
     inheritance, so the only job here is to read the property and to win the
     cascade. Two measured traps shaped this rule:
       - the fallback must not mention the shell's elevation tokens. The shell
         declares that family in a body-plus-body-star rule, so a reference resolves
         against whatever redefinition is in force at the element -- measured as the
         full soft shadow after the settings path had written the flat value;
       - the trailing [class] is what settles precedence against the card's own
         class rule, which otherwise wins purely on document order. It costs nothing:
         both elements always carry a class. */
  box-shadow: var(--endfield-surface-shadow,
    0 0 0 .5px #4D4D4D, 0 4px 16px 0 #00000008, 0 0 24px 0 #00000008);
}
body [data-composer-card]::before,
body [data-composer-card]::after,
body [class*='_bubble']:not([role='tooltip'])::before,
body [class*='_bubble']:not([role='tooltip'])::after {
  content: '';
  position: absolute;
  width: var(--endfield-bracket, 10px);
  height: var(--endfield-bracket, 10px);
  pointer-events: none;
  border: 0 solid var(--endfield-focus);
  z-index: 3;
}
body [data-composer-card]::before,
body [class*='_bubble']:not([role='tooltip'])::before {
  top: 2px;
  left: 2px;
  border-top-width: 2px;
  border-left-width: 2px;
}
body [data-composer-card]::after,
body [class*='_bubble']:not([role='tooltip'])::after {
  right: 2px;
  bottom: 2px;
  border-right-width: 2px;
  border-bottom-width: 2px;
}
/* The containing block for the bubble's brackets. See the note above: it is NOT a
   no-op, the measured display is block. And it is the single most damaging rule in
   this layer when it reaches the wrong element -- see section 1e for the measured
   tooltip oscillation it caused. */
body [class*='_bubble']:not([role='tooltip']) {
  position: relative;
}
/* No bloom on these two, by request. A focus-time glow lived here (gated on
   :has(:focus-visible) so only the active element carried it); it was reported as
   glow and removed rather than tuned down.

   On a FILLED surface a glow reads as depth and the brackets read as the accent on
   top of it. On the flat surface these two now have -- no fill, one hairline -- the
   same glow reads as a halo: there is nothing for it to sit on, so it just muddies
   the hairline's edges. The one property that was here is gone rather than set to
   none, so nothing is left to reintroduce it by accident. Note the brackets still
   get the focus signal from section 11: the focus-visible rule there outlines the focused
   element itself, which is what a user actually needs to see. */

/* ── 14b. the composer band is opaque ───────────────────────────────────── */
/* The shell's composer SEAT (the sticky wrapper the card sits in, hooked as
   [data-composer-seat]) paints exactly ONE thing: a 36px top fade — a
   linear-gradient from a fully transparent color-mix of --dsw-alias-bg-base to
   the opaque --dsw-alias-bg-base at 36px — so content scrolling up out of the
   view area dissolves into the canvas instead of hitting a hard edge.

   Measured with an active session (a scratch probe, since deleted): the seat
   resolves to a linear-gradient at position sticky / z-index 7. The band's
   bottom coincides with the card in the common shape (the card's top edge is the
   seat's own top edge, so the fade is spent inside the card's upper third), and
   in the rich shape — a workspace or progress row stacked above the card — it is
   exactly the gap above it. Both readings are the same defect from the user's
   side: the card is transparent by design (the surfaceFill setting is off), so
   the text still dissolving through the band was read as the input box's own
   upper half being see-through, rather than as a fade behind it.

   With the fill off there is nothing else painting that band, so the transcript
   shows through at full strength until the 36px stop. This rule replaces the
   gradient with the canvas colour itself: the seat paints one opaque colour for
   its WHOLE height, so the message list crops at the seat's own top edge and
   nothing shows between the last message and the composer. That is the flat
   reading this skin already uses everywhere else (its readout blocks separate by
   a hairline, not by a shadow), and it is the only reading in which the composer
   area is fully opaque. The price, on record: the "there is more content below"
   affordance the fade provided is gone — the crop is a hard edge now, which is
   what the request for full opacity asks for.

   Notes on how it is allowed to win, because both traps cost a round:
     - the shell spells its own cascade as an active-phase ancestor plus the seat's
       module class, on BOTH the root and the embedded body, so a bare
       "body [data-composer-seat]" loses on specificity. The declared
       data-attribute ancestor in the selector below is what buys the precedence —
       and it is a hook, not a hashed class.
     - the trailing [class] follows section 14's measured reason (see the
       box-shadow note above): the seat also carries its module class, and the
       class is what settles order against it.
     - the gradient is REPLACED, not overpainted: an opaque background-color alone
       would sit UNDER the shell's gradient and change nothing. Hence a gradient
       whose two stops are the same opaque colour — the value stays a token, so one
       declaration still covers both appearances.

   The card's own fill is NOT touched here -- that is the surfaceFill setting's
   call, and a user who wants the card opaque too already has a switch for it. */
body [data-phase] [data-composer-seat][class] {
  background-image: linear-gradient(
    var(--dsw-alias-bg-base, #191919) 0,
    var(--dsw-alias-bg-base, #191919) 100%
  );
}

/* ── 14c. the queue dock: the strip of messages waiting for the next turn ── */
/* While a turn runs, anything the user sends lands in a queue and the shell paints
   it as a docked panel directly above the composer card. Its own label is
   "{n} queued messages" (measured in the running composition:
   dsh-client-ui-conversation, the QueueDock module next to the composer's sheet),
   and out of the box it is a rounded translucent plate with pill-shaped icon
   buttons -- none of which is this skin's language.

   Everything below is scoped to the dock's declared hook, [data-queue-dock]. That
   hook is what makes this section legal under the layer's rule against hashed
   classes: the dock wrapper's module class is build-generated, but the wrapper
   carries the attribute. The parts INSIDE it are reached structurally on purpose --
   role-hooked where the shell gives one, a bare element selector otherwise, and a
   fragment like [class*='status'] only where the element has no better handle. The
   strip is a numbered list, so its shape is more stable than any class name.

   The reading: a waiting item's left edge carries the accent -- the same mark the
   sidebar gives the active session, and the one place this skin says "this row is
   live" -- and the count line takes the caption voice the top bar's unit row uses. */
body [data-queue-dock] {
  position: relative;
}
/* The plate: square, one hairline, no shadow. The shell rounds only its top
   corners (its bottom edge meets the composer card), so squaring it is a one-line
   claim rather than a redesign. The hairline is the same property the composer card
   reads, so the two surfaces cannot drift apart. */
body [data-queue-dock] > div {
  border: 1px solid var(--endfield-frame, var(--dsw-alias-border-l1));
  border-bottom: none;
  border-radius: 0;
  corner-shape: round;
  box-shadow: none;
}
/* The count line and the chevron that expands the list. The header is a real
   button (it toggles the list), so it is squared and its label moves into the
   caption voice. */
body [data-queue-dock] > div > button {
  border-radius: 0;
  corner-shape: round;
  gap: 8px;
}
body [data-queue-dock] > div > button > span {
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 12px;
}
/* One waiting message. A hairline between rows instead of the shell's inset
   shadow: the same device the sidebar uses between sessions.
   The [class] on the row rules is load-bearing, not decoration. The shell
   separates rows with a two-class rule (its row class plus the adjacent-row
   class), which out-ranks anything this layer can write with element selectors
   alone -- measured: the inset shadow survived a plain li + li rule and the
   divider ended up drawn twice, once as a real border and once as that shadow. */
body [data-queue-dock] li[class] {
  border-radius: 0;
  corner-shape: round;
  position: relative;
}
body [data-queue-dock] li[class] + li[class] {
  border-top: 1px solid var(--dsw-alias-border-l1);
  box-shadow: none;
}
body [data-queue-dock] li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 2px;
  height: 16px;
  margin-top: -8px;
  background: var(--endfield-focus);
}
/* The row actions (steer / edit / remove) become the skin's square icon buttons,
   and the sending status joins the caption voice above. */
body [data-queue-dock] li button {
  border-radius: 0;
  corner-shape: round;
}
body [data-queue-dock] li [class*='status'] {
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 11px;
}
/* The inline editor, squared and framed like the composer's own field. */
body [data-queue-dock] input {
  border-radius: 0;
  corner-shape: round;
  border-color: var(--endfield-frame, var(--dsw-alias-border-l1));
}
/* Attachment chips and thumbnails inside a waiting message: same square treatment
   the composer's own attachments get. */
body [data-queue-dock] [class*='file'],
body [data-queue-dock] [class*='thumb'] {
  border-radius: 0;
  corner-shape: round;
}
body [data-queue-dock] [class*='fileName'],
body [data-queue-dock] [class*='fileSize'] {
  font-size: 11px;
}

/* ── 15. the two top bars: conversation header + right pane strip ───────── */
/* First, a correction about how many bars there are. Measured (scripts/inspect-bars.mjs):
   there is NO separate outer app top bar. The 76px band that spans the width right of
   the sidebar -- brand, breadcrumbs, actions, utilities, corner, tabs -- is ONE element,
   <header class=..._header>, and it is both the app's top bar and the conversation
   header. The brand row above the sidebar and the table of contents below it are part
   of the SIDEBAR, not a bar. So "the top bars" is two real surfaces:
     1. that <header> (role-hooked as [data-slot='conversation.session.header']'s child);
     2. the right pane's own tab strip, '[role=tablist][data-dockkit-strip]', which is a
        second component with its own idiom (28px pills, 12px radius, no underline).
   Everything below is anchored on 'role' / 'aria-*' / 'data-*' hooks wherever they
   exist, and on the component's class prefix only where they do not -- the same rule
   section 13 follows for the sidebar rows.

   What comes from the reference material rather than from taste
   (docs/design-reference/01-visual-language.md, 02-ui-inventory.md):
     - the game's own breadcrumb is a SLASH form: the JP build reads '//A / B / C', the
       EN build 'A > B > C', and the website 'A - B'. The shell already renders the
       separator as a literal "/" (measured in its own markup), so the reference's slash
       form is what this completes: a leaf crumb carries the endfield '//' marker.
     - the in-game settings screen is the one place a tab is drawn as a SOLID square
       rather than an underline (assets/in-game-frames/16-settings-audio.jpg: selected =
       bright square with a dark symbol). That is what the active tab becomes below.
     - the game's current-location marker is a short accent rule under a label
       (02-ui-inventory '// 谷地通道'), which is what the leaf crumb gets: a rule the
       width of its own text, not of the whole chip.

   Colour discipline, and this matters because the accent is a setting the user owns:
     - the ACTIVE TAB keeps using --dsw-alias-state-business-primary, i.e. whatever
       accent is configured. Measured live it was rgb(146,201,255) because the configured
       accent is blue -- hardcoding the game's yellow here would have contradicted the
       user's own colour choice and read as a bug.
     - the endfield flourishes -- the '//' marker, the crumb rule, the baseline hairline
       -- use --endfield-focus, the skin's own selection family, which is what section 11
       already reserves for exactly this. */

/* 15a/15b/15c. The band, per 12-blueprint-grid.jpg, one line tall, with its divider back.
   Measured basis, all in scripts/probe-header-flow.mjs / probe-header-widths.mjs:
     - SHAPE CORRECTION (2026-10-31, shell 0.2.2-alpha.2): the header is a GRID, not a block:
       'grid-template-columns: auto minmax(0,1fr)' with the title in column 2 and the tab row
       spanning row 2 ('grid-column: 1/-1'). The old rule here forced 'display:flex', which
       dropped every grid placement: the title row became a flex item squeezed between the
       absolute-free wrappers and measured 0x60 (its columns collapsed), while the tab wrapper
       stayed in flow and ate 1224px of the same row -- the band grew to 82px, the title
       vanished, and the breadcrumb plugin latched into icon-only mode because its row was
       overflowing. Keep the shell's grid; flatten row 2 by taking the tab wrapper out of flow
       (see the '_tabs' rule below). Everything the old comment measured still holds once the
       grid is kept: the band is flex:0 0 auto in the column, 44px = 10px top padding + a 31px
       row + 3px slack, and the divider is the band's only edge;
     - the units must be centred against the HEADER, not against the leftover space. Auto margins
       centre between the neighbours, and the neighbours are unequal, which measured out as the
       units sitting ~166px right of the header's centre. The right-alignment lives in the unit
       rule ('15d') and is unaffected by the grid change;
     - the divider returns, inset at both ends so it clears the sidebar column and the right edge.
       The frame's band is otherwise a flat tint, so the divider is the band's ONLY edge. */
body header[class*='_header'] {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  grid-template-rows: auto;
  align-items: center;
  gap: 0;
  /* The divider sits 12px below the title row's baseline: the band's own padding-bottom, NOT a
     taller min-height. Raising min-height would push the row down with it (the row sits at the top
     of a flex column with align-items:center, held up by padding-top), whereas padding-bottom only
     moves the line. 40 + 12 = 52px band, with an unchanged 28px content box. */
  min-height: 40px;
  padding-bottom: 12px;
  border-bottom: none;
  position: relative;
}
/* The tab row is its own grid row in the shell ('grid-column: 1/-1', row 2). The skin's band is
   ONE line tall, so the wrapper leaves the grid: it becomes an overlay spanning the band, which is
   also the positioning context the unit row ('15d') expects, and it lets pointer events through so
   the title underneath stays clickable. The wrapper is right-aligned: the 'viewsMoreAnchor' chip
   rides along after the units, and the reserved right padding is the air the band's own control
   cluster needs (measured: cluster starts at 1457, band content box ends at 1556 -> 99px reserved
   for it + 16px of air = 115px).

   NO WRAP, EVER (2026-11-11). The shell declares 'flex-wrap: wrap' on this wrapper AND on the
   tablist inside it, and the skin had never overridden either. That is invisible while the row fits
   in the space the cap in 15d leaves it, and becomes the reported defect the moment it does not:
   the units fold onto a second line that is painted BELOW the 52px band (the wrapper is an
   absolute overlay, so the band cannot grow to contain it) -- measured on a 900px band: CHAT /
   TRAJECTORY on one line, FILES / TASKS / PAPERS on a second one hanging over the transcript.
   The row is a navigation strip; it keeps one line at every width and yields width elsewhere
   (see 15d's cap floor and 15d-narrow below).

   The wrapper is also the CONTAINER the narrow-window rules query: it is the element whose inline
   size IS the space the unit row has (band minus the reserved right cluster), which is the quantity
   the units actually compete for -- a viewport media query would be wrong the moment the sidebar
   collapses or the right pane opens. 'container-type' is safe on this element specifically: it is an
   absolutely positioned overlay with a definite size ('inset: 0'), so inline-size containment cannot
   change its own width, and everything it contains is either flex content or absolutely positioned
   marks. */
body header[class*='_header'] [class*='_tabs'] {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: nowrap;
  gap: 0;
  width: auto;
  margin: 0;
  padding: 0 115px 0 0;
  pointer-events: none;
  z-index: 2;
  container-type: inline-size;
}
body header[class*='_header'] [class*='_tabs'] > * {
  pointer-events: auto;
}
/* The band is ONE line, so the title cluster and the unit row share it: the cluster is capped
   short of the units (measured on a 1304px band: the units row starts at 1097, so the cluster
   may reach 1081) and the control cluster is pushed to the right edge by an auto margin instead
   of by whatever flex sizing the shell gives it. Without the cap the action chips (the preset
   chip, the agent-team chip, the background-job chip) ran underneath the unit row's opaque band
   background and were cut mid-word; without the auto margin the leftover space collected to the
   right of the corner button once the cluster stopped growing. The 480px reserve is units (310)
   + more-anchor (34) + air (16) + control cluster (115) + slack (21) -- what the right side costs
   at the shipped view count. ':has()' cannot measure a sibling's width, so the constant lives
   here with its derivation rather than being discovered by a reader at debug time.
   This cap is the CHIPS' backstop -- the ancestor-crumb row and every narrow window; the title's
   own allowance is 15c-quater below. The units figure is the three-unit row it was first measured
   on: a five-unit row measures 464.7px, and 15c-quater subtracts that measurement itself rather
   than raising this constant, because raising it would clamp the title earlier at narrow widths. */
body header[class*='_header'] [class*='titleCluster'] {
  flex: 0 1 auto;
  max-width: calc(100% - 496px);
}
body header[class*='_header'] [class*='headerUtilities'] {
  margin-left: auto;
}

/* 15c-quater. the session title's 220px budget, and the band's spare room above it.

   THE CAP IS THE SHELL'S, NOT THIS SKIN'S. DSH 0.2.2-rc.1 ships the rule
     .crumb { max-width: 220px; text-overflow: ellipsis; white-space: nowrap;
              overflow: hidden; display: inline-block; padding: 4px 8px }
   inside ConversationRoot.module.css (a CSS-module string the plugin injects as its own style
   element), and the CURRENT title is a span.crumb.crumbCurrent -- a span, so the stock UA's
   content-box applies and 220px is the TEXT box: the painted chip is 236px. Nothing in the shell
   makes that cap configurable (audited across every served client bundle of the release: no token,
   no setting, no storage key, no JS width), so a long title ellipsizes at 220px no matter how much
   of the row is empty. Measured on a live 0.2.2-rc.1 GUI with the skin loaded (the isolated
   probe host below): a 302px title showed 220px -- 82px hidden -- while the row still had ~600px
   of blank space before the view-tab row. The skin is the only side we own, so the fix is here.

   THE FORMULA. The title keeps the shell's 220px as its FLOOR and may take whatever is left before
   the right-hand furniture: 100cqw is the title row (the shell already declares
   container-type: inline-size on it -- re-declared below so the formula cannot silently fall back
   to the viewport if a shell build drops that), and 900px is the measured cost of everything the
   title's text box may not cross, derived on the running 0.2.2-rc.1 GUI at a 1592px title row:
       crumb's own padding          8 + 8
     + titleCluster gap             10
     + the action-chip cluster      228   (AGENT TEAM / Standard mode / the refresh control)
     + air                          16
     + view-tab side               115   (the control-cluster reserve this file puts on '_tabs')
                                 +  34   (the more-views anchor)
                                 + 464.7 (a five-unit row, measured live)
     = 883.7, rounded up to 900 -> the title stops ~16px short of the tab row at five units and
   ~100px short at the four units this profile ships; a 34-character title that used to clip at
   220px now renders whole (measured: text box 669px of a 692px budget at a 1592px row).

   WHY NOT max-width: none. That spelling is the tempting one and it is the wrong budget: without
   this rule the title may grow until the titleCluster cap ('calc(100% - 496px)', 15c) stops the
   chips, and at five units that cap is ~118px past the view-tab row's left edge -- the chips land
   on the tab row's opaque band. The 496px reserve is load-bearing for the CHIPS; the title needs its
   own measured budget, which is what this rule is.

   WHY :only-child. The budget assumes the title owns the crumb line, which is the top-level
   conversation: the shell renders exactly one crumbSeg there (measured live: 1), and the crumb
   layer is the nav the shell itself renders. A subagent conversation puts its ancestor sessions in
   front of the title as extra segments (each its own 220px crumb), so the title no longer owns the
   line and the shell's cap stays -- the cluster cap governs that row, exactly as before.

   Narrow windows keep today's behaviour to the pixel: below a 1120px title row the formula
   resolves under 220px and the max() floor hands the shell's cap back, so the title is clipped by
   the same rules (and by 15c's cluster squeeze below ~1000px) as before this block.

   FAIL-SAFE ACROSS SHELL UPGRADES. The rule sits inside a container query on purpose. 100cqw needs
   the title row to BE the query container -- the shell's own declaration, re-stated above. If a
   future shell renames this row's local class, both declarations disappear together, and a bare
   cqw would silently resolve against the VIEWPORT, i.e. allow the title (viewport - 900) px, some
   328px more than the row actually has, pushing the chips into the view-tab row. A container query
   with no eligible container is false, so the rule goes inert instead and the shell's own 220px cap
   is what renders -- the pre-fix behaviour, never a broken band. Everything else in this block
   degrades the same way: an unmatched crumb name means the shell keeps its cap. */
body header[class*='_header'] [class*='titleRow'] {
  /* The shell's own declaration; re-stated because the title rule below is written in cqw and the
     query needs a container of a known width. Inline-size containment is safe here: the row's width
     comes from the header grid's minmax(0,1fr) column, never from its contents. */
  container-type: inline-size;
}
@container (min-width: 0px) {
  body header[class*='_header'] [class*='crumbs'] > [class*='crumbSeg']:only-child [class*='crumbCurrent'] {
    max-width: max(220px, calc(100cqw - 900px));
  }
}

body header[class*='_header']::after {
  content: '';
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 0;
  height: 1px;
  /* Brighter than border-l1: this was reported as hard to see. border-l3 (#424242) is the value
     the shell itself used for this line before the skin replaced it. */
  background: var(--dsw-alias-border-l3);
  pointer-events: none;
}
/* The title column keeps the whole row and pushes the controls to the right edge, where they
   were before the one-line change. It carries no decoration of its own: the mark reviewed out of
   the title zone (a 3px accent bar on this row's left edge) is replaced by the slash prefix below,
   which belongs to the title TEXT rather than to the box around it. */
body header[class*='_header'] [class*='titleRow'] {
  flex: 1 1 auto;
  min-width: 0;
  position: relative;
  border-bottom: none;
}
/* The title's "///" prefix, built out of the markdown-heading device in section 7: the same brand
   token and the same 700 weight, so the two read as one system.
   Three deliberate differences, each with a reason:
     - three slashes rather than the // marker;
     - a LARGER font size, declared rather than inherited. Inherited it would be the crumb's own
       14px and would read as part of the title; the mark is meant to stand out from it. Setting it
       explicitly also means a change to the crumb's size cannot silently shrink the mark;
     - 0.2em of gap. A single slash leans away from the text and needed only 0.1em, but three of them
       form a dense block, so the separator space comes back -- still short of the heading's 0.4em.
   It mounts on the crumb, not on the row: the crumb is the element that carries the session name
   and owns the max-width + ellipsis, so the prefix sits inside the text that truncates -- exactly
   as a markdown heading's prefix is part of its own text. */
body header[class*='_header'] [class*='crumbCurrent']::before {
  content: var(--endfield-title-slash, "///");
  font-size: 18px;
  margin-inline-end: 0.2em;
  color: var(--dsw-alias-brand-primary);
  font-weight: 700;
  letter-spacing: 0;
}
body header[class*='_header'] [class*='titleCluster'] {
  min-width: 0;
}


/* The current-location rule: a short accent line under the leaf crumb.
   This is the one flourish the section's own header comment promised and did not
   have -- "the game's current-location marker is a short accent rule under a
   label (02-ui-inventory '// 谷地通道'), which is what the leaf crumb gets" --
   so what follows implements that sentence rather than inventing a new idea.

   Measured room for it, on the running GUI: the crumb is 184x29 at y=11 with 4px
   of vertical padding (so the text box is y=15..35), while the band's own divider
   sits at the band's bottom edge, y=52. The 17px of clearance is what makes a rule
   directly under the text possible without touching the divider.

   Three measured reasons for the spelling:
     - it rides the ::after slot. The crumb's ::before is taken by the /// marker
       (section 15), and ::after is free -- verified live, content "none" -- so no
       second element has to be invented.
     - the relative position on the crumb is what makes the rule follow the CRUMB
       instead of the row: the crumb is the element that carries the session name,
       its 220px cap and its ellipsis, so the rule lands on the text that actually
       truncates (and therefore on what is really on screen).
     - the width is the text box, i.e. the element's own width minus its 8px side
       padding. A rule the width of the whole chip would measure the chip rather than
       the label, which is the distinction the reference note draws. On a title short
       enough not to truncate this is exactly the text width; past the 220px cap the
       text has reached the box's edge, so the rule simply stops with it.

   Colour: a LIGHT NEUTRAL, by request -- the rule was drawn in --endfield-focus
   (chartreuse) first, and a grey reads as a quiet marker rather than a second accent
   competing with the /// marker and the unit row a few pixels to its right. It is
   --dsw-alias-label-tertiary, the shell's own text-grey (#999999 in the dark
   appearance, #666666 in the light one): a rule under a label is doing text-like
   work, so it borrows the text ramp, and it keeps working if a user re-points their
   accent or the skin's focus colour. Measured against the crumb's own ink it is
   slightly lighter (#999 vs #D9D9D9), i.e. the rule recedes behind the text the way a
   marker under a label should.
   The lighter-still alternative, if this ever reads as too present, is
   --dsw-alias-border-l4; it was passed over because in the light appearance that
   token is DARKER than the crumb's own text (#B3B3B3 on #666666), which would flip
   the rule's weight between the two appearances. */
body header[class*='_header'] [class*='crumbCurrent'] {
  position: relative;
}
body header[class*='_header'] [class*='crumbCurrent']::after {
  content: '';
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 1px;
  height: 2px;
  background: var(--dsw-alias-label-tertiary);
  pointer-events: none;
}

/* 15c-bis. The same two flourishes on the breadcrumb plugin's session crumb.
   2026-10-31, shell 0.2.2-alpha.2: the breadcrumb plugin (dsh-better-session-topbar, shipped as
   dsh-better-session-title up to 1.3.x) hides the shell's own 'nav[class*=crumbs]' and renders the
   title inside its own '.bst-crumbs' layer,
   so the two rules above now target a subtree the plugin takes out of layout, and the visible
   title carried neither the /// mark nor the location rule. Re-anchored on two things the plugin
   itself declares rather than on its private layout: the documented '.bst-crumbs' class contract,
   and the 'data-bst-crumb="ws" | "session-<id>"' attributes its buttons carry. Only the LAST crumb
   in the chain is the current session (a subagent session renders its ancestors before it), so
   the chain position decides, not the attribute value. */
body header[class*='_header'] .bst-crumbs .bst-crumb:last-of-type > [data-bst-crumb] {
  position: relative;
}
body header[class*='_header'] .bst-crumbs .bst-crumb:last-of-type > [data-bst-crumb]::before {
  content: var(--endfield-title-slash, "///");
  font-size: 18px;
  margin-inline-end: 0.2em;
  color: var(--dsw-alias-brand-primary);
  font-weight: 700;
  letter-spacing: 0;
}
body header[class*='_header'] .bst-crumbs .bst-crumb:last-of-type > [data-bst-crumb]::after {
  content: '';
  position: absolute;
  /* The button's own 6px inline padding, then the 14px chevron and its 5px gap. */
  left: 6px;
  right: 25px;
  bottom: 1px;
  height: 2px;
  background: var(--dsw-alias-label-tertiary);
  pointer-events: none;
}
/* The crumb buttons keep the shell's own 220px cap rather than the plugin's 180px: the band has
   the room (the cluster is capped 496px short of the band's right edge, which leaves the title
   ~300px before it starts eating the action chips), and a session title is the one thing in this
   bar that must be readable, not folded at the first opportunity. */
body header[class*='_header'] .bst-crumbs .bst-crumb-btn {
  max-width: 220px;
}
/* The workspace crumb keeps the skin's text ramp; the plugin colours it with the shell's
   label-primary, which would make two crumbs shout equally. */
body header[class*='_header'] .bst-crumbs .bst-crumb:not(:last-of-type) > [data-bst-crumb] {
  color: var(--dsw-alias-label-tertiary);
}
/* The breadcrumb layer must not absorb the band's squeeze.
   The plugin watches its own row with a ResizeObserver and, when a crumb's text is squeezed below
   ~80px, collapses that crumb to icon-only and latches the decision until the top bar grows by
   180px ('update()' in its client.js: rowOverflow / text.clientWidth < ICONIC_TEXT_FLOOR, recovery
   only on 'header.clientWidth >= at + 180'). The band caps the title cluster (15c) so the action
   chips stop short of the unit row; if the crumb layer were allowed to shrink inside that cap it
   would hit the floor on EVERY load at this width and stay icon-only -- the session title would
   never be readable, which is the bug this whole section was re-anchored for. Keeping the layer at
   its natural size sends the overflow to the cluster's own clip/fade instead, where the secondary
   chips are what get cut, not the title. */
body header[class*='_header'] .bst-crumbs {
  flex-shrink: 0;
}
/* The action chips are the band's overflow budget: they keep their natural width and single line
   and let the title cluster's own clip/fade cut the tail, instead of each chip squeezing its own
   label onto two lines (measured: at the shipped chip count a capped cluster squeezed them into
   14px-tall two-line blobs). The title and the workspace crumb are never the things that give. */
body header[class*='_header'] [class*='headerActions'] [data-slot] > * {
  flex-shrink: 0;
  white-space: nowrap;
}

/* 15c-ter. the action cluster is square by contract, including the controls a plugin re-dresses.

   dsh-better-session-topbar 1.5.4 (the breadcrumb plugin, 15c-bis) also tags and re-dresses the
   three native controls beside the crumb layer -- the Agent Team button, the subagent count and
   the background-job count -- through its own 'button[data-bst-chip]' rule, which sets
   'border-radius: var(--dsw-radius-md)'. That selector has the SAME specificity as section 1's
   blanket form-control rule (an element plus one attribute each), so the winner is decided by
   insertion order and the plugin, injected last, takes it: measured on the live band
   (2026-11-01, shell 0.2.2-alpha.2), 'Background jobs (4)' came back 12px while the other two
   chips -- which 19a squares on their own anchors -- came back 0px. One rounded box in an
   otherwise square band is the one shape the system does not have.

   The rule is anchored on the shell's DECLARED slot, not on the plugin's attribute: the action
   slot is a documented contract (dsh-client-ui-conversation's slots.d.ts), so it squares every
   control that rides in it -- including ones a later revision adds -- rather than the three that
   happen to be tagged today. */
body header[class*='_header'] [data-slot='conversation.session.header.actions'] :is(button, [role='button'], [role='tab']) {
  border-radius: 0;
  corner-shape: round;
}


/* The hover tooltip inside the top bar's split control must not take part in the layout.
   Measured cause of a hover flicker: the bubble is an 88px flex sibling of the control's two buttons,
   so showing it widens the row, which slides the button out from under the pointer, which ends the
   hover, which hides the bubble, which slides the button back -- a loop, recorded as the wrapper
   oscillating 52px <-> 140px across 40 frames with the button's :hover flipping with it.
   A tooltip is an overlay, so absolute positioning is both the fix and the correct semantics; the
   wrapper already establishes the containing block via this skin's own tooltip treatment. */
body header[class*='_header'] [class*='_split'] [class*='bubble'] {
  position: absolute;
}

/* 15d. the unit row, right-aligned against the band. */
body header[class*='_header'] [role='tablist'] {
  /* FLOW, not absolute (2026-10-31). The shell made the tab row its own grid row in 0.2.2, and
     the '_tabs' wrapper (15c) takes it out of that row and right-aligns it over the band, so the
     row itself is a normal flex child again. The old absolute spelling is worth recording because
     it is what the last three revisions were tuned against: it anchored to the wrapper's padding
     box with 'right: 151px' (measured on a 1304px band with the control cluster at x 1449) and
     'top: 50%; translate: 0 -50%'. Both offsets are gone -- the wrapper now reserves the right
     cluster ('padding-right: 115px') and centres the row vertically, so the same 16px of air and
     the same vertical centring hold without a magic constant here.

     RIGHT-ALIGNED BY REQUEST: the two properties that used to centre it -- left: 50% +
     transform: translateX(-50%), under a heading that read "centred against the band" -- parked
     a 472px row in the middle of a 1304px band with a wide empty gap on either side. They stay
     gone. */
  position: relative;
  /* Not a percentage: the column is 1304px with the pane closed and 591px with it open, so 60% of
     it was 355px -- narrower than the row's natural 472px, which made the row WRAP and the tabs
     vanish for the wrong reason. Reserving 220px per side measures the space the title and the
     controls actually occupy. Kept through the right-alignment change: with the row anchored to
     the right, this reservation is what still stops it growing across the title.

     THE FLOOR (2026-11-11). A flat '100% - 440px' reserve is measured at the shipped band widths
     (1304-1584), and below them it is the ONLY thing that binds -- the band is not actually out of
     room, the cap just keeps taking 440px. Measured with the shell's own row (472px for the five
     shipped units, scripts/probe-tabs-narrow.mjs): the cap starts squeezing at band 1075 and
     reaches zero at band 603, i.e. it takes more width than the title itself is allowed
     ('titleCluster' is capped at '100% - 496px'). So the reserve gets a floor: the row may keep
     347px even when the band is small, and only gives it up when the band cannot host it at all
     ('100% - 34px' leaves the 'viewsMoreAnchor' its measured 22 + 12 margin).
     347 is not a taste number, it is the title's own clearance: the band's content box is W-48 and
     the wrapper's is S = W-163; the title cluster's cap ends at W-544 and the row's right edge sits
     at W-143, so row + 34px anchor may occupy 347px before the row crosses the title's cap. So the
     floor can never push the row further into the title than the flat reserve did, and it is 5px
     wider than the narrow-chrome row measures (342, at 15d-narrow) -- that slack is what keeps the
     shrink off: a fraction of a pixel over and the ellipsis on '.tabLabel' turns "CHAT" into
     "CH...", measured in the first cut of this fix with the floor at 341. */
  max-width: max(min(347px, calc(100% - 34px)), calc(100% - 440px));
  /* The shell declares 'flex-wrap: wrap' here as well; see 15c for the measured consequence. */
  flex-wrap: nowrap;
  min-width: 0;
  margin: 0;
  padding: 0;
  gap: 0;
  right: auto;
  top: auto;
  translate: none;
  background: var(--endfield-band, color-mix(in srgb, var(--dsw-alias-bg-base) 55%, #2E2E2E));
}
/* The shell's "more views" chip rides after the units inside the same row. It is in flow now, so
   it needs the air the old absolute row got for free from the measured offset. */
body header[class*='_header'] [class*='viewsMoreAnchor'] {
  margin-left: 12px;
}

body header[class*='_header'] [role='tab'] {
  /* 'role' repeated purely to out-rank the shell's own class rule: an attribute selector ties a
     class, and the shell's sheet may land later in document order. */
  display: flex;
  align-items: center;
  justify-content: center;
  /* The icon column. Measured on the live row (widths Chat 78, Trajectory 123, Files 77, Tasks 82,
     Papers 91), the gap between the mark's right edge and the first glyph of the label is ~4px:
     the mark ends at ~35px and the ink starts at ~40px. An earlier revision tried to widen it by
     moving the mark back into the padding, and that is recorded here because the numbers did not
     behave: computed offsets and the painted pixels disagreed by a constant 12px (the label's
     column and the mark's containing block anchor differently), so the "18px gap" that the change
     was supposed to buy never appeared on screen. Reverted rather than left in on trust — the
     spacing is tight by design and the label column is what keeps it readable. */
  padding: 6px 16px 6px 30px;
  /* Shell 0.2.2-alpha.2 enlarged the unit's HIT area: its own rule is now
     'min-height:35px; margin:-10px calc(-1 * var(--dsh-tab-hit-inline)) 0' with the inline padding
     moved onto that variable. The skin's unit is a 28px box by design ("当前单元 28px 高，与其余相同"),
     so both shell metrics have to be left out of it:
       - min-height 35 grew every unit by 7px and pushed the active unit's top line up against the
         window edge (unit box y=4..39 in a 52px band, i.e. centred on 21.5 instead of 26);
       - the -10px inline margins pulled each box 20px into its neighbour, so the inter-unit
         separator (this file's '::before', anchored at the tab's inline start) landed INSIDE the
         previous unit's box -- measured on the live row: a hairline slicing the last letter of
         CHAT / TRAJECTORY / TASKS.
     With both reset the unit is 28px again, the row centres in the band (y=12..40) and the
     separator sits exactly in the gap between two labels. 2(border) + 4 + 16 + 6 = 28 stays true for
     the active unit, and 1 + 5 + 16 + 6 = 28 for a hovered one, so neither state changes height. */
  min-height: 28px;
  margin: 0;
  box-sizing: border-box;
  line-height: 16px;
  position: relative;
  border: none;
  border-radius: 0;
  background: none;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  corner-shape: round;
  /* One line, and the unit is allowed to be the thing that gives (2026-11-11). 'white-space' keeps
     a bare text label from folding inside a squeezed unit -- the shell's own '.tabLabel' span
     already declares it, but this rule must not depend on the shell wrapping its label in a span
     (the skin's mark is absolutely positioned precisely because the label is usually a bare text
     node). 'min-width: 0' is what lets the flex item shrink below its content: buttons default to
     'min-width: auto' (= min-content), so without it a squeezed row OVERFLOWS the cap instead of
     trimming, and the ellipsis the shell puts on '.tabLabel' can never engage. This is the LAST
     resort -- the row only shrinks once the narrow treatment below has already given up its
     decoration, and the floor in 15d is sized so that the shipped five units never have to. */
  white-space: nowrap;
  min-width: 0;
}
/* An inactive unit answers the pointer by previewing the line it will get: the same brand yellow at
   55%, one pixel instead of two. The ACTIVE unit is excluded -- it already carries the full line.
   Three earlier values are on record because each was reported in turn, all of them fills this one
   replaces: the shell's --dsw-alias-interactive-bg-hover (0.08 white) composited to #2C2C2C over
   the #222222 band, ten steps of mean channel and invisible on a dark canvas; a 0.22 white wash,
   38 steps; and finally the accent plate itself, which previewed the click exactly but made a
   hover louder than the selection once the selection became a line. The invariant survives the
   change of form: what the pointer shows is what the click produces, at a lighter weight. */
body header[class*='_header'] [role='tab']:hover:not([aria-selected='true']),
body header[class*='_header'] [role='tab']:focus-visible:not([aria-selected='true']) {
  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #FFFA00) 55%, transparent);
  padding-top: 5px;
}
/* The unit's icon: a small diamond outline, the system's node primitive (05 图形元素). Placed
   absolutely so the label keeps its position -- a tab's label is a bare text node, so an
   in-flow icon would push it.
   This is the piece that actually buys the label its gap, and it is worth reading the arithmetic:
   an absolutely positioned box is placed from the PADDING edge, so left: 24px with 16px of
   inline padding lands the mark 10px from the tab's border box. Keeping the label's own start
   the same as before (16 + 24 = 40, up from 16 + 30 = 46) only trims the label a little; what
   changed is where the mark sits relative to it -- the mark's right edge moved from x25 (or x30
   for the widest one) to x20, so the air between the mark and the first letter goes from 4-6px
   to 9px. */
body header[class*='_header'] [role='tab']::after {
  content: '';
  position: absolute;
  left: 13px;
  top: 50%;
  width: 6px;
  height: 6px;
  margin-top: -3px;
  border: 1px solid currentColor;
  transform: rotate(45deg);
  opacity: 0.75;
}
/* The inter-unit separator. A rendered one reports content "" ; the unit right after the plate
   carries none, so the plate reads as a gap in the row. */
body header[class*='_header'] [role='tab'] + [role='tab']::before {
  content: '';
  position: absolute;
  inset-inline-start: 0;
  top: 50%;
  height: 16px;
  width: 1px;
  margin-top: -8px;
  background: var(--dsw-alias-border-l2);
}
/* The current unit: a yellow line along its top edge, and no fill.
   THIS REPLACES A PLATE, by request. What was here: background: state-business-primary (the
   user's accent, measured rgb(146,201,255)) with the contrast-derived ink on the label, so the
   selected unit read as a filled button. The ask was a yellow top line instead, so the fill and
   the ink swap are gone -- and the ink swap is the part that had to go with it: #191919 on the
   band would have been unreadable, and the label now simply keeps the row's own colour.

   It is a BORDER rather than a pseudo-element line, and that is a layout decision worth stating:
   the tab's ::after is its icon, and its ::before is the inter-unit hairline for every unit after
   the first, so a pseudo-element line would have to fight the separator or delete it. A top border
   belongs to the box, spans it exactly, and costs nothing to keep aligned. The 2px are paid for out
   of the padding (6 -> 4), so the unit keeps its 28px height and the row does not shift by a pixel.

   The colour is the BRAND yellow the rest of this skin already marks things with (the /// title
   prefix uses the same token, measured #FFFA00), not the user's accent. That is a deliberate
   reversal of the old comment's rule -- "the active tab keeps using whatever accent is
   configured" -- because the request named the colour: a line the user cannot choose is the point
   here, and the accent still owns the plates and the focus ring. */
body header[class*='_header'] [role='tab'][aria-selected='true'] {
  border-top: 2px solid var(--dsw-alias-brand-primary, #FFFA00);
  padding-top: 4px;
  /* The shell colours the current unit's label with the user's accent (measured rgb(146,201,255)).
     With the plate gone that left the unit carrying TWO accents -- a yellow line above a blue
     label -- so the label goes back to the row's own text ramp and the line is the only mark.
     It is label-primary rather than the inactive units' label-secondary, which is what keeps the
     current unit readable as current once the fill is no longer doing that job. */
  color: var(--dsw-alias-label-primary);
}
/* Hovering an inactive unit PREVIEWS the line: the same colour, half the weight, at 55% -- a
   preview rather than an approximation, which is the invariant the earlier plate shared with this
   one (hover and click used to be the same fill; they are now the same line, thinner). */
body header[class*='_header'] [role='tab']:hover:not([aria-selected='true']),
body header[class*='_header'] [role='tab']:focus-visible:not([aria-selected='true']) {
  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #FFFA00) 55%, transparent);
  padding-top: 5px;
}

/* The unit icons: the two named units get their own silhouette, the rest keep the diamond. */
body header[class*='_header'] [role='tab']:nth-of-type(1)::after {
  /* Chat: a filled speech block, cut with clip-path -- the tail is the bottom-left corner. */
  width: 8px;
  height: 7px;
  margin-top: -3.5px;
  border: 0;
  background: currentColor;
  transform: none;
  clip-path: polygon(0 0, 100% 0, 100% 100%, 34% 100%, 20% 82%, 0 82%);
}
body header[class*='_header'] [role='tab']:nth-of-type(2)::after {
  /* Trajectory: three dots descending left to right -- a route. */
  width: 9px;
  height: 7px;
  margin-top: -3.5px;
  border: 0;
  transform: none;
  background-image: radial-gradient(circle at 50% 50%, currentColor 0 1.1px, transparent 1.2px);
  background-size: 4.5px 3.5px;
  background-position: 0 2px;
  background-repeat: repeat-x;
  opacity: 0.9;
}

/* 15d-narrow. When the band cannot host the row at full width, the units give up their DECORATION
   before their labels.

   The rule the cap in 15d implements is "the row may not eat the title", and every unit carries
   46px of inline chrome (30 for the mark's column + 16 of label air) against labels of 35-81px --
   with the five shipped units that is 230px of decoration for 241px of text. Under 912px of
   wrapper width (band ~1075px, i.e. a ~1355px window with the sidebar out) the full row no longer
   fits in the space the cap leaves it, and the choice is: ellipsize every label, or drop the
   marks. The marks are the decoration, the labels are the navigation, so the marks go. Inline
   padding drops 46 -> 20px, which measures the shipped row at 342px; the floor in 15d (347) is
   sized just above that, so the five units keep their whole labels from band 1075 down to band 539
   (wrapper 376 -- the width at which the cap's '100% - 34px' term drops under the row's 342). Below
   that the cap takes over and the labels ellipsize -- still on one line -- from about the point
   where the shell's 'visibleViewLimit' has already begun folding views into the "more" menu, so in
   practice the row is lighter than 342 there anyway.

   Queried on the '_tabs' wrapper, not on the viewport: the wrapper's inline size is the band minus
   the reserved right cluster, so it tracks the sidebar collapsing and the right pane opening, both
   of which change the band without changing the window. 925 sits 13px above the measured break
   point of the FULL row (S = 912.4, from the row's measured 471.55 against 'S - 440'): below it the
   cap starts to bite, above it the row is untouched and the wide chrome stays. That cushion is
   deliberate: the row's width is set by its LABELS, and the label font is a settings-owned variable
   (the skin's stack is declared inside '@layer endfield-skin' precisely so the shell's font
   settings or 'dsh-font' can take it over), so a different family can measure a few percent wider.
   Without the cushion that would show up as an ellipsized 'TRAJECTO...' at the very widths this
   treatment exists to fix.

   What does NOT change here: the 28px unit height, the mark's separator hairline ('::before'),
   the active line ('border-top') and the hover preview. Only the icon column and the label air
   move, so the row stays vertically identical to the wide state and the band stays 52px. */
@container (max-width: 925px) {
  body header[class*='_header'] [role='tab'] {
    padding-inline: 10px;
  }
  /* 'content: none', not a display hiding: this is the skin's OWN mark, and the guardrail in
     scripts/verify-client.mjs reserves the one allowed display hiding for the pane-open tab row.
     Generating no box is also the more precise statement -- there is no icon here, rather than an
     icon that is hidden. */
  body header[class*='_header'] [role='tab']::after {
    content: none;
  }
}

/* With the right pane open, the conversation's tab row goes away: the pane brings its own strip and
   the conversation column is squeezed to 591px, so the two rows compete for the same job.
   The state hook: the frame element carries data-rightbar-collapsed="true" while the pane is CLOSED
   and drops the attribute when it opens, so "open" is the ABSENCE of it. Nothing else in the tree
   distinguishes the two states -- the pane's own node exists either way, and reports
   visibility:visible while parked off screen (all three attempts are recorded in
   scripts/probe-pane-attr-hunt.mjs). Keying on a declared data-* hook rather than a hashed class is
   what keeps this standing when the shell is rebuilt. */
body:not(:has([data-rightbar-collapsed])) header[class*='_header'] [role='tablist'],
body:not(:has([data-rightbar-collapsed])) header[class*='_header'] [class*='viewsMoreAnchor'] {
  display: none;
}

/* 15e. the right pane's strip: the same mechanism at 28px -- squared units, one plate for the
   current one. */
body [role='tablist'][data-dockkit-strip] {
  gap: 0;
}
body [role='tablist'][data-dockkit-strip] [class*='_tab_'] {
  border-radius: 0;
  corner-shape: round;
}
body [role='tablist'][data-dockkit-strip] [class*='_tabActive_'] {
  background: var(--dsw-alias-state-business-primary);
  color: var(--endfield-accent-ink, #191919);
  font-weight: 600;
}
/* 15e. the right pane's strip: the same mechanism at 28px -- squared units, one flat plate for
   the current one. No accent, matching the frame's discipline. */
body [role='tablist'][data-dockkit-strip] {
  gap: 0;
}
body [role='tablist'][data-dockkit-strip] [class*='_tab_'] {
  border-radius: 0;
  corner-shape: round;
}
body [role='tablist'][data-dockkit-strip] [class*='_tabActive_'] {
  background: var(--endfield-plate, #FFFFFF);
  color: var(--endfield-plate-ink, #191919);
  font-weight: 600;
}
/* 15e. the right pane's strip: the same mechanism at 28px -- text labels, a hairline between
   them, and a flat block for the current one. No accent, matching the reference's discipline
   (its bar carries no accent at all). */
body [role='tablist'][data-dockkit-strip] {
  gap: 0;
}
body [role='tablist'][data-dockkit-strip] [class*='_tab_'] {
  border-radius: 0;
  corner-shape: round;
}
body [role='tablist'][data-dockkit-strip] [class*='_tabActive_'] {
  background: var(--endfield-plate, #FFFFFF);
  color: var(--endfield-plate-ink, #191919);
  font-weight: 600;
}

/* ── 16. the deliverable summaries at the end of a turn ────────────────── */
/* A turn that touched files closes with two surfaces (both from
   dsh-client-ui-deliverables, whose data attributes are what this section hangs
   on -- its module class names are build-generated and are not referenced):

     [data-changed-files]   the "changed files" card: a header with a solid tile,
                            a path plus added/deleted counts, up to three file
                            rows, and a fold toggle;
     [data-presented-file]  the grid of files the agent declared as deliverables.

   Out of the box both are rounded cards on the shell's blue-grey statics
   (--dsw-static-neutral-850/800, resolved through their own --changes-fill /
   --deliverable-fill variables) with a 10px radius. Nothing here is wrong, but
   none of it is this skin's language either: the skin separates surfaces with
   hairlines rather than fills, squares its corners, and never paints a solid
   accent tile the size of a button.

   The Tile is the clearest case, so it is written out: the shell paints a 36px
   link-blue square with a white glyph -- the only saturated block of that size in
   the whole transcript. Here it becomes the skin's node primitive: a 9px outline
   diamond in the accent, with the glyph itself hidden, which is how the same
   signal (this row leads somewhere) is drawn everywhere else in this layer. The
   glyph is hidden by SIZE, not by display or visibility, so the icon's box stays in
   the layout and the header does not reflow. */
body [data-changed-files] {
  border: 1px solid var(--endfield-frame, var(--dsw-alias-border-l1));
  border-radius: 0;
  corner-shape: round;
  position: relative;
}
body [data-changed-files] > *:first-child {
  border-radius: 0;
  corner-shape: round;
  background: transparent;
  gap: 10px;
}
/* The tile is a flex item of the header, so its own width/height would be
   stretched away by the default align-items on that row: measured 44x23 for a
   9x9 declaration. flex: none plus an explicit centre is what keeps the node
   the size it is meant to be. The glyph inside is hidden by SIZE rather than by
   display, so the icon's box stays in the layout and the header does not reflow. */
body [data-changed-files] > *:first-child > span:first-child {
  flex: none;
  align-self: center;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--endfield-focus);
  background: none;
  color: var(--endfield-focus);
  width: 9px;
  height: 9px;
  border-radius: 0;
  transform: rotate(45deg);
}
body [data-changed-files] > *:first-child > span:first-child > * {
  width: 0;
  height: 0;
  overflow: hidden;
}
/* The stat line: the skin's caption voice, but without text-transform -- the
   counts are already letters ("+12 / -3"), and uppercasing them would shout
   numbers that are meant to be read, not announced. */
body [data-changed-files] > *:first-child > span:last-child {
  letter-spacing: 0.08em;
}
/* The rows: the same treatment the sidebar gives a session row -- a hairline
   between, and an accent bar at the left edge of the one under the pointer. */
body [data-changed-files] ul {
  border-top: 1px solid var(--dsw-alias-border-l1);
}
body [data-changed-files] li {
  border-radius: 0;
  corner-shape: round;
  position: relative;
}
body [data-changed-files] li + li {
  border-top: 1px solid var(--dsw-alias-border-l1);
}
body [data-changed-files] li:hover::before,
body [data-changed-files] li:focus-within::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 2px;
  height: 14px;
  margin-top: -7px;
  background: var(--endfield-focus);
}
/* The fold toggle closes the card: it is the last child of the card, so the top
   border belongs to whichever element ends up there. */
body [data-changed-files] > *:last-child {
  border-radius: 0;
  corner-shape: round;
}
/* The deliverables grid. The shell's card here is 60px tall with a 40px icon
   frame; the skin keeps the geometry (it is a comfortable target) and squares the
   corners, but replaces the filled icon frame with the same hairline frame the
   composer's own surfaces use. The card's own children, in the shell's order: the
   full-size preview button, the icon frame, then the body. */
body [data-presented-file] {
  border-radius: 0;
  corner-shape: round;
  background: transparent;
  position: relative;
}
body [data-presented-file] > span {
  border-radius: 0;
  corner-shape: round;
  background: transparent;
}
body [data-presented-file] > div,
body [data-presented-file] > div > *,
body [data-presented-file] > div > * > * {
  border-radius: 0;
  corner-shape: round;
}
/* The little open/chevron split at the card's right edge: two square halves
   sharing a hairline, instead of a rounded pill. */
body [data-presented-file] > div > span {
  border-radius: 0;
  corner-shape: round;
}
body [data-presented-file] > div > span > button {
  border-radius: 0;
  corner-shape: round;
}
/* ── 17. the to-do dock: the agent's task list above the composer ──────── */
/* While a turn runs and the agent has recorded a task list, the shell mounts a
   panel into the same input dock the queue strip uses. It carries
   data-testid="todo-panel" -- a deliberate test hook rather than a generated
   class, which is what lets this section exist under the layer's rule against
   hashed names. The module classes inside it are not referenced; the parts are
   reached structurally (button / ul / li), exactly as the queue dock's are.

   Out of the box it is a 12px-rounded plate on --dsw-specific-tip, i.e. a raised
   card, which is the one shape this skin does not use for a working surface.

   What the reference supplies here, rather than taste:
     - the game's progress/loading motif is a small rotating SQUARE
       (01-visual-language.md 6.3 lists the diamond spin among the motions a skin
       may use). That replaces the shell's spinner, so the running item animates in
       the game's own idiom instead of with a generic ring.
     - the task-row language in 02-ui-inventory: a row is a label plus a title
       plus a status badge, and status is encoded TWICE -- by colour and by shape.
       Both are kept: the glyph keeps its state colour (which already resolves to
       this skin's accent and error red through the palette) and gains a status bar
       whose fill differs per state.
     - 01-visual-language.md 7 records the game's own block prefix and counter
       forms; the header takes the prefix, the way every heading in this layer does.
   The 6-10px row radius that same document measures is NOT applied here: this
   layer squares its rows throughout (sidebar, queue strip, changed-files list), and
   one rounded row family inside an otherwise square skin is the shape that reads as
   leftover. */
body [data-testid='todo-panel'] {
  border: 1px solid var(--endfield-frame, var(--dsw-alias-border-l1));
  border-radius: 0;
  corner-shape: round;
  /* The band tint rather than the shell's raised grey: the strip is chrome attached
     to the composer, and a working surface in this skin sits at canvas value with a
     hairline around it. */
  background: var(--endfield-band, #2E2E2E);
  box-shadow: none;
  position: relative;
  overflow: hidden;
}
/* ── the header: a section label, not a card title ─────────────────────── */
body [data-testid='todo-panel'] > div {
  gap: 6px;
  padding: 6px 12px;
}
body [data-testid='todo-panel'] button {
  border-radius: 0;
  corner-shape: round;
  gap: 8px;
}
/* The panel's own name, in the caption voice its siblings use (the queue strip's
   count line, the top bar's unit row), plus the block prefix the reference's
   section headings carry. This is the ONE place the skin injects a glyph into a
   text node, so the reason is worth recording: the shell renders that title as a
   bare string with no hook to style separately, and the prefix is this layer's
   standing way of saying "section". It rides the same labelPrefix setting that
   turns the // marker off elsewhere. */
body [data-testid='todo-panel'] button > span:nth-child(2) {
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 12px;
}
body [data-testid='todo-panel'] button > span:nth-child(2)::before {
  content: var(--endfield-prefix, '//');
  margin-inline-end: 0.45em;
  color: var(--dsw-alias-brand-primary);
  font-weight: 700;
}
/* The counts read as a readout: tabular figures so "1 · 1 · 3" does not shift when
   a number changes width, and a touch of tracking to separate the groups. */
body [data-testid='todo-panel'] button > span:nth-child(3) {
  letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums;
}
/* ── the list: hairline rows, one status mark each ─────────────────────── */
body [data-testid='todo-panel'] ul {
  gap: 0;
}
body [data-testid='todo-panel'] li {
  border-radius: 0;
  corner-shape: round;
  position: relative;
  padding: 3px 0;
}
body [data-testid='todo-panel'] li + li {
  border-top: 1px solid var(--dsw-alias-border-l1);
  box-shadow: none;
}
/* The status mark: a 2px bar at the row's left edge -- the same device the sidebar
   gives the active session and the queue strip gives a waiting message. */
body [data-testid='todo-panel'] li::before {
  content: '';
  position: absolute;
  left: -6px;
  top: 50%;
  width: 2px;
  height: 14px;
  margin-top: -7px;
  background: var(--dsw-alias-label-caption);
}
body [data-testid='todo-panel'] li[data-status='completed']::before {
  background: var(--dsw-alias-state-success-primary);
}
body [data-testid='todo-panel'] li[data-status='in_progress']::before {
  background: var(--endfield-focus);
  box-shadow: 0 0 0.5rem var(--endfield-focus-bloom);
}
/* A finished row recedes, the row being worked on comes forward. This is the one
   status distinction that survives greyscale, so the panel does not depend on the
   glyph colours alone to be readable. */
body [data-testid='todo-panel'] li[data-status='completed'] > span:last-child {
  color: var(--dsw-alias-label-caption);
}
body [data-testid='todo-panel'] li[data-status='in_progress'] > span:last-child {
  color: var(--dsw-alias-label-primary);
}
/* ── the running item's glyph: the game's rotating square ──────────────── */
/* The shell spins this glyph with its own 1s keyframes; this override re-times it
   (2.4s -- a quiet worker rather than a progress spinner) and changes what spins
   from a ring to the square the reference's loading mark uses. The shorthand is
   re-declared wholesale rather than patched, because it is what carries the timing
   and the iteration count. */
body [data-testid='todo-panel'] li[data-status='in_progress'] [class*='glyph'] {
  animation: endfield-todo-mark 2.4s linear infinite;
}
body [data-testid='todo-panel'] li[data-status='in_progress'] [class*='glyph'] > * {
  transform: rotate(45deg);
}
@keyframes endfield-todo-mark {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* ── 18. the three ambient effects ─────────────────────────────────────── */
/* Three INDEPENDENT page treatments, each off by default and each enabled by a class the
   settings path adds to <html>:
        html.endfield-header-light   an ambient light inside the top bar
        html.endfield-mark           the wordmark in the transcript's right margin
        html.endfield-dots           the halftone block in its upper-right corner
   A class per effect, not a variable: these are whole blocks of chrome that either exist
   or not, and each needs its own pseudo-element and geometry.

   THREE ZONES, NO OVERLAP. The canvas is divided so no combination of the three can
   collide, which is the property that makes them safe to switch on in any subset:

        ┌──────────────────────────────────────────┐
        │  ambient light -- the top bar, y 0..52   │
        ├──────────────────────────────────────────┤
        │                                          │
        │   transcript: NO decoration of ours      │
        │                                       M  │
        │                                       A  │  wordmark, vertical,
        │                                       R  │  right margin
        │                                       K  │
        │                        ▓▓▓▓▓ dot block   │  halftone, upper-right
        └──────────────────────────────────────────┘

   The mark and the block are the two things in the transcript's right margin, and since the
   block moved up they now share a corner rather than opposite ends: the mark's strip runs
   down from the top-right of the transcript PANEL, and the block sits in that same corner,
   flush to the right edge, so the two overlap. Measured on the real panel in a 1584px window:
   panel 1304x853, mark ink x 1533..1552 / y 75..271, block x 1193..1584 / y 52..197. Their
   paint order is set by z-index (block 3 over mark 2) rather than left to tree order, because
   the transcript's own subtree otherwise paints over the stroke -- 18b has the numbers, and
   the same note records why 2 is the value that earns its line and 4 does not.

   The effects are NOT part of the skin's colour system and were reviewed against the
   reference as page treatments rather than as chrome. What they must not do is change how
   content reads: none of them paints over a card, a code block or the composer, and the
   light in the top bar is confined to the bar. */

/* ── 18a. the top bar: an ambient light with a vertical falloff ─────────── */
/* Measured history, because each attempt failed differently:
     - a full-height wash across the bar read as "过于明显";
     - a radial pool centred outside the bar read as a plain gradient;
     - moving it onto the header hook made it verifiable at all -- the header is a SIBLING
       of the transcript (root > header + body > scrollBody > content), so nothing painted
       on the transcript cell can reach it and a preview of the transcript alone showed
       nothing. The hook is [data-slot='conversation.session.header'], whose first element
       child is the real header, so a ::before at z-index 0 sits behind the bar's own
       controls rather than over them.

   The ramp is VERTICAL and its stops are the effect: brightest ON the top edge, the canvas
   value again by the bottom edge, so the bar reads as lit from above and shaded along its
   underside. The horizontal reach is a MASK, kept separate on purpose -- the gradient
   controls how the light decays down the bar, the mask controls how far along it reaches,
   and neither has to be re-tuned when the other changes. The mask stops at 30%, so the
   unit tabs and the corner controls are untouched. */
html.endfield-header-light [data-slot='conversation.session.header'] {
  position: relative;
}
html.endfield-header-light [data-slot='conversation.session.header']::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background-image: linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.2) 0%,
    rgba(255, 255, 255, 0.11) 42%,
    rgba(255, 255, 255, 0.04) 74%,
    rgba(0, 0, 0, 0) 100%
  );
  background-repeat: no-repeat;
  -webkit-mask-image: linear-gradient(to right, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.55) 12%, rgba(0, 0, 0, 0) 30%);
  mask-image: linear-gradient(to right, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.55) 12%, rgba(0, 0, 0, 0) 30%);
}

/* ── 18b. the transcript: the page mark, an image printed on the panel ──── */
/* ONE IMAGE, FOUR KNOBS. The mark is a picture -- one of the four drawings that ship with the skin
   or an image the user uploaded -- and the settings decide which corner it hangs in, whether it is
   turned a quarter turn, how large it is and how strongly it prints. It used to have a second
   rendering (outline type set vertically, with an editable word in it); that went when the image
   arrived, and what stayed is the geometry, which is the part that was measured.

   The hook is the transcript PANEL, and the mark is aimed at its margin for a measured reason: the
   right margin is the one column of the conversation that holds no prose (the tool cards all end
   well short of it), so a light mark and light body text do not sit on top of each other. A mark
   that runs wherever the text runs was measured as painted -- 571 lit pixels in one row against the
   baseline's 0 -- while remaining invisible.

   THE HOOK IS THE PANEL, NOT THE SCROLLER, and that is the fix for this effect's own
   measured failure. It used to hang off [data-conversation-scroll]::after, which is the
   transcript's SCROLL CONTAINER: an absolutely positioned box is carried by its
   containing block's scroll offset, and that container is always scrolled in a real
   session (measured: 853px tall, scrollHeight 6498, scrollTop 5645 = the tail), so an ink
   box starting at y 74 lands at y -5571 -- about 5600px above the panel, zero overlap
   with the clip rect. Pixel-diff in the mark's own column, mark on against mark off:
   1713 px changed at scrollTop 0, 0 px at mid-scroll, 0 px at the tail. The ink was always
   there; it was scrolled out of sight. That is also why the first reading of it ("the
   scroll container's overflow: auto clips the ink") looked right: setting overflow:
   visible makes the element non-scrollable, which resets its scroll position to 0 and
   brings the top of the content back into view -- an artefact of the cure, not the disease.
   scripts/probe-mark-visibility.mjs is the instrument that separates the two, and it prints
   both the geometry and the per-scroll-position pixel counts.

   [data-conversation-content] is the scroller's PARENT -- the transcript panel, 1304x853,
   whose own scroll is 0 in every state -- and it is the same non-scrolling hook the
   halftone block sits on (18c), so the two now occupy the corner they were designed to
   share rather than one of them scrolling away from it. ::before because the block owns
   this hook's ::after: sharing it was measured and rejected (the block's geometry survives
   from its own rule while content is overridden, which repainted the whole corner --
   2818 px in the block's zone at the tail). The position: relative below is insurance
   rather than a fix: the shell already positions this hook (measured with every effect
   class off), and 18c declares it the same way.

   z-index 2 lifts the stroke above the transcript's own painting, which is the difference
   between being legible and being mud: measured in the mark's column at the tail, 1541 px
   changed with no z-index against 1744 px with it. The block keeps its 3, i.e. the ground
   stays on top of the stroke -- and the ordering question an earlier revision could not
   settle now can be: 2 and 4 read identically (1744 px, 1045 of them over the block, 699
   clear of it), so a 1.4px stroke at 34% is not measurably muted by a dot screen whose ink
   is 0.22-0.55 alpha. The minimal lift is the one that earns its line.

   The ink is on the hairline ramp (--dsw-alias-border-l4 is too dark in the light
   appearance; a literal white at low alpha was measured against the dark canvas as the
   value that holds), and the text comes from --endfield-mark-text, written by the
   settings path as an already-quoted, already-escaped CSS string.
 */
html.endfield-mark [data-conversation-content] {
  position: relative;
}
/* 18b-i. the mark: one image, printed on the panel. */
/* A page mark is a print on the page, and the honest version of that here is: it paints OVER the
   transcript's own canvas, because there is nothing else it can paint on. The first attempt put it
   UNDER the content (z-index -1), which is what "a print on the page" sounds like, and it
   contributed exactly 0 pixels: the transcript paints an OPAQUE canvas (#191919) inside the panel,
   and a negative-z-index pseudo-element is covered by it -- measured both ways in
   scripts/probe-decal-live.mjs (z -1 -> 0 px changed, z 0 -> 8735 px at opacity 0.08 and 10560 px
   at 0.12). So the mark sits at z-index 0: above the canvas and the in-flow prose, still below the
   halftone block (3) and the composer's opaque band (7, sticky) -- the two surfaces the effects are
   not allowed to touch. What it does touch is the prose it crosses, which is why the default
   opacity is 0.12 and why this effect has its own switch.

   The artwork is a raster image (assets/logo/*.png, generated from the SVG sources in the same
   directory by scripts/make-decal.mjs) because the drawings set type in Michroma: an SVG used as a
   CSS background-image cannot load a webfont, so the letterforms have to be baked in. Every one of
   them is pure grey with alpha -- the generator fails the build if a rendered pixel is tinted -- so
   the skin, not the asset, decides how it reads. An uploaded image is painted the same way, through
   --endfield-mark-image; it does not have to be grey, and it is the user's business if it is not.

   WHERE IT SITS is four settings, not one: which drawing, whether it is turned a quarter turn, how
   big it is, and which corner it hangs in. The base rule is the default combination (the shipped
   page mark, horizontal, scale 1, top-right at y 214 -- below the block that owns y 52..197, and
   clear of the composer's band from y 774). The rules below compose the other combinations from the
   same box, and the vertical ones are computed from the aspect ratio rather than nudged by hand:
   rotating about the centre keeps the centre, so the offsets have to be reduced by half the
   difference between the long and short sides. --endfield-mark-aspect is a NUMBER for that reason
   (CSS can divide by a number, not by an aspect-ratio spelling), published by the settings path
   from the plate's arithmetic or measured from an uploaded image once it loads. */
html.endfield-mark [data-conversation-content] {
  position: relative;
}
html.endfield-mark [data-conversation-content]::before {
  --mark-aspect: ${PAGE_MARK_ASPECT.toFixed(3)};
  --mark-long: calc(${MARK_WIDTH_SHARE * 100}% * var(--endfield-mark-scale, 1));
  --mark-short: calc(var(--mark-long) / var(--mark-aspect));
  content: '';
  position: absolute;
  right: 40px;
  top: 214px;
  z-index: 0;
  width: var(--mark-long);
  aspect-ratio: var(--mark-aspect);
  background-image: url('${PAGE_MARK_URL}');
  background-repeat: no-repeat;
  background-position: center;
  background-size: contain;
  opacity: var(--endfield-mark-opacity, 0.12);
  pointer-events: none;
  user-select: none;
}

/* 18b-ii. the four drawings, and an uploaded image.
   Each drawing carries its OWN ratio as --mark-aspect, and the box is that ratio applied to the
   long side -- so the badge prints as a stamp rather than being stretched into the page mark's
   wide band. The ratio is a local property rather than a global one for exactly that reason: a
   single published value would be right for the drawing that happened to be selected when it was
   written and wrong for the other three. */
html.endfield-plate-wordmark [data-conversation-content]::before {
  --mark-aspect: ${PLATES.wordmark.aspect.toFixed(3)};
  background-image: url('${PLATE_ROUTE}/${PLATE_DIR}/${PLATE_WORDMARK_FILE}');
}

html.endfield-plate-badge [data-conversation-content]::before {
  --mark-aspect: ${PLATES.badge.aspect.toFixed(3)};
  --mark-long: calc(15% * var(--endfield-mark-scale, 1));
  background-image: url('${PLATE_ROUTE}/${PLATE_DIR}/${PLATE_BADGE_FILE}');
}

html.endfield-plate-lockup [data-conversation-content]::before {
  --mark-aspect: 4;
  background-image:
    url('${PLATE_ROUTE}/${PLATE_DIR}/${PLATE_BADGE_FILE}'),
    url('${PLATE_ROUTE}/${PLATE_DIR}/${PLATE_WORDMARK_FILE}');
  background-size: auto 84%, auto 46%;
  background-position: left center, right center;
  background-repeat: no-repeat, no-repeat;
}

/* An uploaded image replaces whichever drawing was selected: same box, same knobs, the user's ink.
   Its ratio is MEASURED (by the settings path, once the image loads) rather than known, which is
   the one case where the value has to arrive through a custom property. */
html.endfield-mark-custom [data-conversation-content]::before {
  --mark-aspect: var(--endfield-mark-aspect, ${PAGE_MARK_ASPECT.toFixed(3)});
  background-image: var(--endfield-mark-image, url('${PAGE_MARK_URL}'));
  background-size: contain;
  background-position: center;
}

/* 18b-iii. the four corners, horizontal. */
html.endfield-mark-top-left [data-conversation-content]::before {
  left: 40px;
  right: auto;
}

html.endfield-mark-bottom-right [data-conversation-content]::before {
  top: auto;
  bottom: 150px;
}

html.endfield-mark-bottom-left [data-conversation-content]::before {
  left: 40px;
  right: auto;
  top: auto;
  bottom: 150px;
}

/* 18b-iv. turned a quarter turn: vertical, then the same four corners.
   The rotation is about the box's centre, so the footprint becomes short-wide instead of
   long-high -- and every offset has to move by half the difference between the two sides for the
   footprint (not the box) to land where the anchor says. The long side is 40% rather than 46% here
   because the space between the block and the composer is 570px tall, and a 600px strip would run
   under the composer's band. */
html.endfield-mark-vertical [data-conversation-content]::before {
  --mark-long: calc(40% * var(--endfield-mark-scale, 1));
  --mark-short: calc(var(--mark-long) / var(--mark-aspect));
  transform: rotate(90deg);
  transform-origin: center;
}

html.endfield-mark-vertical.endfield-mark-top-right [data-conversation-content]::before {
  right: calc(40px + (var(--mark-short) - var(--mark-long)) / 2);
  top: calc(214px + (var(--mark-long) - var(--mark-short)) / 2);
}

html.endfield-mark-vertical.endfield-mark-top-left [data-conversation-content]::before {
  left: calc(40px - (var(--mark-long) - var(--mark-short)) / 2);
  right: auto;
  top: calc(214px + (var(--mark-long) - var(--mark-short)) / 2);
}

html.endfield-mark-vertical.endfield-mark-bottom-right [data-conversation-content]::before {
  right: calc(40px + (var(--mark-short) - var(--mark-long)) / 2);
  top: auto;
  bottom: calc(150px - (var(--mark-long) - var(--mark-short)) / 2);
}

html.endfield-mark-vertical.endfield-mark-bottom-left [data-conversation-content]::before {
  left: calc(40px - (var(--mark-long) - var(--mark-short)) / 2);
  right: auto;
  top: auto;
  bottom: calc(150px - (var(--mark-long) - var(--mark-short)) / 2);
}

/* The end of 18b. Section 18c picks the corner back up. */

/* ── 18c. the transcript: the halftone block, upper-right corner ──────────── */
/* The screen is the recipe that was signed off as "点阵可以": a 6px pitch with the dots
   inset in their cells, at a weight given by a brightness ramp rather than by one flat
   value, so the tile lightens toward its corner and keeps its ink at the far end.

   MOVED to the top-right by request (it used to hang off the bottom-right), and FLUSH to
   the right edge -- also by request: an earlier revision held it 52px back to clear the
   wordmark's column, and that gap was visible as a strip of empty margin in the corner the
   preset is supposed to fill.

     1. THE WORDMARK SHARES THE CORNER, and the two now overlap rather than being kept apart.
        An attempt to ORDER them (lifting the mark to z-index 4 so its 1.4px stroke would not
        be multiplied by the fading ground beneath it) was REVERTED: the pixel-difference
        instrument in verify-page-effects showed the mark contributing exactly nothing either
        way in this deployment -- 0 of 6420 pixels changed in its own column when its class is
        switched on, with the block off as well as on -- so that change could not be shown to
        do what it claimed. The overlap that remains is the price of a flush corner, and the
        mark's own rendering is a separate question from the block's position.

        THAT QUESTION IS NOW SETTLED, and the answer is in 18b: the mark contributed nothing
        because it was scrolled out of sight, not because of the ordering. With the mark on the
        panel hook it paints at every scroll position, lifting it to z-index 2 measurably helps
        (1541 -> 1744 px changed in its column at the tail), and 2 against 4 is the same
        reading to the pixel (1744 px, 1045 over the block, 699 clear of it). So the ground is
        NOT visibly muting the stroke, and this block keeps z-index 3 over the mark's 2.

     2. BOTH AXES GET A RAMP, as asked: the ink is strongest at the top-right corner and
        falls off leftward and downward. The two ramps are separate mask layers, composed
        so they MULTIPLY (mask-composite: intersect) -- which is what a corner falloff
        needs: both layers are 1 at the corner, so the corner stays at full strength and
        the decay only accumulates outward. A chained single gradient (one direction at a
        time) would have made the corner the weakest point instead; that is the mistake
        this comment exists to prevent.
        The stops: 62% of the block's width covers the fade across, because the block is
        ~30% of a ~1300px column (measured 391px of 1304); vertically 0.9 at the top edge,
        0.42 at 38%, 0.1 at 74%, zero at the bottom, against the block's own 145px height
        (17% of an 853px transcript).

   The block still paints over nothing that matters: it is anchored to the transcript's own
   top-right corner, the words in the transcript never reach that margin, and the composer
   below keeps its opaque strip. */
html.endfield-dots [data-conversation-content] {
  position: relative;
}
html.endfield-dots [data-conversation-content]::after {
  content: '';
  position: absolute;
  left: auto;
  right: 0;
  top: 0;
  bottom: auto;
  width: 30%;
  height: 17%;
  z-index: 3;
  pointer-events: none;
  background-image:
    radial-gradient(circle at 50% 50%, rgba(217, 217, 217, 0.55) 0 0.85px, transparent 0.9px),
    radial-gradient(circle at 50% 50%, rgba(217, 217, 217, 0.22) 0 0.85px, transparent 0.9px);
  background-size: 6px 6px, 6px 6px;
  background-repeat: repeat, repeat;
  background-position: right top, right top;
  -webkit-mask-image:
    linear-gradient(to left, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.55) 34%, rgba(0, 0, 0, 0) 62%),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.42) 38%, rgba(0, 0, 0, 0.1) 74%, rgba(0, 0, 0, 0) 100%);
  mask-image:
    linear-gradient(to left, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.55) 34%, rgba(0, 0, 0, 0) 62%),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.42) 38%, rgba(0, 0, 0, 0.1) 74%, rgba(0, 0, 0, 0) 100%);
  -webkit-mask-composite: source-in;
  mask-composite: intersect;
}

/* ── 19. the band's popovers: agent team, subagent catalogue, background jobs ── */
/* The band's control cluster carries three buttons that open a panel: the Agent Team button
   (dsh-experimental-client-ui-agent-team) and the subagent descendant count
   (dsh-client-ui-subagent, a package that arrived with the upgrade to dsh 0.2) open on HOVER,
   and the background-job count (dsh-client-ui-jobs) opens on CLICK and dismisses on an outside
   pointer. All three are portalled to <body> (the job list became a portal too in shell 0.2.2,
   see 19e) and all three are CSS-Modules components whose class names are build-generated, so
   each shipped in the shell's own idiom: a 12px / 16px rounded plate of --dsw-specific-menu
   floating on --dsw-elevation-prominent.

   THE PART THAT IS A DEFECT RATHER THAN A DIFFERENCE. The Agent Team panel paints its
   background on its OWN ::before, and section 6 of this layer already puts a 10px corner
   bracket on the ::before of every [role=dialog] -- which that panel is. Measured on the
   live page (scripts/probe-topbar-panels.mjs): that pseudo-element came back 10x10px at
   inset -1px, carrying the bracket's yellow border, over a 320x166 panel that had NO fill
   of its own. The transcript underneath showed straight through the panel and ran under
   its own labels, so this section has to move that fill onto the element itself; squaring
   a rounded plate would not have been the whole fix.

   The hooks, in the order this layer prefers them (no hashed class is referenced):
     [data-team-action]      the Agent Team wrapper: a declared attribute, and its only
                             <button> child is the trigger;
     [data-team-panel]       the Agent Team panel: declared attribute, role=dialog, so
                             section 6's brackets already reach it;
     [aria-haspopup='tree']  the subagent trigger. The count button and the lineage
                             switcher in a subagent conversation's header share this ARIA
                             contract, so one selector covers both;
     body > *:has(> [role='tree'])
                             the subagent catalogue box. It carries no data attribute and
                             no role of its own, but the package gives its list role=tree
                             and portals the box to <body>, so the surface is the body-level
                             element that CONTAINS that tree. Measured: exactly one match
                             with the catalogue open and none with it closed -- the sidebar's
                             own Sessions tree is a [role=tree] as well, but it sits deep
                             inside the layout and this selector cannot reach it. A looser
                             one would be a licence to restyle the file tree, so the
                             containment is the guard, not a convenience.
     button[aria-expanded]:not([aria-haspopup]):not([data-bst-crumb])
                             the background-job trigger. Of the band's aria-expanded buttons this
                             is the one that carries no aria-haspopup at all (the others declare
                             menu / dialog / tree), so the ABSENCE of that attribute is the hook
                             -- no localized aria-label is involved. The crumb exclusion comes
                             from the breadcrumb plugin (15c-bis): since 1.5.4 it labels its own
                             crumb buttons aria-expanded as well (their workspace / session
                             dropdowns), and the skin's mark then painted on the crumbs too --
                             measured, hovering a crumb drew the trigger's 1px yellow line.
                             [data-bst-crumb] is the plugin's own declared hook, the same one
                             15c-bis already anchors the title flourishes on;
     [data-menu-material]:has(> ul[class*='_menuBody'])
                             the job popover itself. Since shell 0.2.2 dsh-client-ui-jobs
                             renders it through the primitives' MenuSurface, which portals it
                             to <body> and declares the plate as
                             div[data-menu-material='translucent'] -- with the list as that
                             element's DIRECT child. The containment is what keeps the rule off
                             every other floating menu the same primitive renders (a context
                             menu, the model picker): they are section 2's business. The ul's
                             CSS-Modules class keeps its local name across rebuilds, so the
                             suffix is stable even though the hash prefix is not -- the same
                             reading this file already does for [class*='_header'].

   What the panels become, all of it devices this layer already uses elsewhere:
     - the surface keeps the palette's OWN menu fill (--dsw-specific-menu, which the skin
       remaps per appearance) and swaps the elevation for one hairline, the way section 2
       already treats menus and listboxes;
     - section 6's corner brackets are brought to the catalogue too, since it has no role;
     - tiles and rows are square with hairlines instead of elevation rings;
     - the member in hand (the tile carrying the "Current chat" tag) gets the same 2px left
       bar as the sidebar's active session, and hover PREVIEWS that bar at half weight --
       the invariant 15d states for the unit row;
     - the Agent Team trigger speaks the band's label voice (uppercase at positive
       tracking), which is the reference's own small-Latin-label rule (02-ui-inventory 7).

   Four measurements behind the choices above, all from the live page:
     - the shell declares --dsw-alias-* on <body>, never on <html>, so a --dsw-* reference
       inside an html.endfield declaration cannot resolve. --endfield-band (declared there)
       therefore always falls back at its use sites, and would have been the wrong colour
       for a floating panel in the light appearance anyway. It is for chrome attached to
       the canvas (the composer band, the docks), not for an overlay, so the panels keep
       --dsw-specific-menu instead.
     - --dsw-alias-border-l2 and --dsw-specific-menu are the SAME value in the dark column
       (#35373C), so the usual hairline token would be invisible on these two surfaces.
       The frame is --dsw-alias-border-l3, the step the shell itself strokes menu material
       with.
     - dsh 0.2 added a radius token family (--dsw-radius-xs 4px .. --dsw-radius-panel 28px).
       The subagent catalogue reads it for its menu, rows, click areas and buttons, so that
       whole panel squares by re-declaring the family on its anchor. The Agent Team panel
       uses literal px in its own sheet and needs a rule per element. Both are pinned to 0
       rather than to --endfield-corner-radius on purpose: that setting's stated scope is
       the composer, the code blocks and the message bubbles, and every other panel in this
       layer (queue strip, to-do dock, deliverable cards) is square by contract.
     - shell 0.2.2's MenuSurface paints the plate on an INNER layer, not on the surface
       element: the surface carries 'data-menu-material' and is transparent, an absolutely
       positioned child paints '--dsw-menu-surface-fill' through
       '--dsw-menu-backdrop-filter', and the 16px radius comes from 'border-radius:
       var(--dsw-radius-lg)' on the surface itself (the primitives' own surface rule).
       So the skin re-points those two variables on the surface
       instead of painting over them; painted-over, the blur layer would still composite
       for nothing behind an opaque field. */

/* 19a. the two triggers. The OPEN panel is marked with the current unit's line, at the
   same two weights the unit row uses: 1px at 55% while the pointer is on it, the full 2px
   once the panel is open. The line is painted INSIDE the box (an inset shadow) rather than
   as a border, and that is a layout decision: these two controls share the band with the
   shell's own buttons, so a 2px border would re-centre their label and the row's controls
   would disagree by a pixel about where the baseline is. The unit row pays its line out of
   padding because a tab box belongs to this layer; these do not.

   Only the Agent Team trigger is uppercased. Its label is a fixed localized word, while
   the subagent trigger shares its markup with the lineage switcher -- in a subagent
   conversation that same button renders a session TITLE, and this layer never shouts a
   title (the conversation crumb keeps its own case in 15c). So the subagent trigger takes
   the line and keeps its text. */
body [data-team-action] > button {
  border-radius: 0;
  corner-shape: round;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}
body header[class*='_header'] [aria-haspopup='tree'] {
  border-radius: 0;
  corner-shape: round;
}
body [data-team-action] > button:hover,
body header[class*='_header'] [aria-haspopup='tree']:hover {
  box-shadow: inset 0 1px 0 0 color-mix(in srgb, var(--dsw-alias-brand-primary, #FFFA00) 55%, transparent);
}
/* aria-expanded is written by both packages, and a hover-opened panel reports it too, so
   the open state is the same mark whether the pointer or the keyboard opened it. Keyboard
   focus keeps section 11's ring instead of being replaced by this line. */
body [data-team-action] > button[aria-expanded='true'],
body header[class*='_header'] [aria-haspopup='tree'][aria-expanded='true'] {
  box-shadow: inset 0 2px 0 0 var(--dsw-alias-brand-primary, #FFFA00);
  color: var(--dsw-alias-label-primary);
}

/* 19b. the two surfaces: an opaque working surface that floats over the transcript, so the
   fill is the palette's menu value rather than the canvas, and the frame is one hairline
   instead of the shell's 0.5px stroke plus two wide drop shadows. */
body [data-team-panel],
body > *:has(> [role='tree']) {
  background: var(--dsw-specific-menu, #35373C);
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 0;
  corner-shape: round;
  box-shadow: none;
}
/* The fill layer both packages paint on ::before is switched off, which is what lets the
   surface own its paint -- and, on the dialog, what frees that pseudo-element to be the
   bracket it already was. Its backdrop filter goes with the fill: behind an opaque field
   it can only cost a compositing pass. */
body [data-team-panel]::before,
body > *:has(> [role='tree'])::before {
  background: none;
  backdrop-filter: none;
  border-radius: 0;
}
/* The catalogue's top-left bracket rides that emptied pseudo-element, the way the dialog's
   does in section 6. Its bottom-right partner is drawn below: the catalogue is not a
   [role=dialog], so section 6 cannot reach it. */
body > *:has(> [role='tree'])::before {
  content: '';
  position: absolute;
  top: -1px;
  left: -1px;
  width: 10px;
  height: 10px;
  pointer-events: none;
  border: 0 solid var(--dsw-alias-brand-primary);
  border-top-width: 2px;
  border-left-width: 2px;
}
body > *:has(> [role='tree'])::after {
  content: '';
  position: absolute;
  right: -1px;
  bottom: -1px;
  width: 10px;
  height: 10px;
  pointer-events: none;
  border: 0 solid var(--dsw-alias-brand-primary);
  border-right-width: 2px;
  border-bottom-width: 2px;
}

/* 19c. the Agent Team panel's contents. */

/* The panel's section labels take the caption voice its sibling panels use (the queue
   strip's count line, the to-do panel's title), on top of the // prefix every heading in
   this layer already carries. Counts are tabular, so a changing number cannot shift the
   label beside it. */
body [data-team-panel] h3 {
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
/* One member tile: a hairline in place of the shell's elevation stroke, the palette's own
   field fill, and square corners. The [class] is load-bearing rather than decoration: the
   shell paints the tile's hover with a two-class-plus-pseudo rule
   (.member:not(:disabled):hover), which out-ranks an attribute-and-elements selector --
   the same precedence trap section 14c records for the queue strip's rows. */
body [data-team-panel] section > div > button[class] {
  border: 1px solid var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-layer-2);
  box-shadow: none;
  border-radius: 0;
  corner-shape: round;
  position: relative;
}
body [data-team-panel] section > div > button[class]:hover,
body [data-team-panel] section > div > button[class]:focus-visible {
  box-shadow: none;
}
/* The member in hand. NOT :disabled: the package disables the current member, a FAILED one
   and a provisioning one alike, so the only honest signal is the "Current chat" tag -- a
   declared [data-tone] hook, not a class. */
body [data-team-panel] section > div > button:has([data-tone])::after {
  content: '';
  position: absolute;
  inset-block: 6px;
  inset-inline-start: -1px;
  width: 2px;
  background: var(--endfield-focus);
  box-shadow: 0 0 0.5rem var(--endfield-focus-bloom);
}
/* Hovering another member previews that bar at half weight: what the pointer shows is what
   the click produces, at a lighter weight (15d). A focused tile is a tile the keyboard is
   about to open, so it previews too. */
body [data-team-panel] section > div > button[class]:not(:has([data-tone])):hover::after,
body [data-team-panel] section > div > button[class]:not(:has([data-tone])):focus-visible::after {
  content: '';
  position: absolute;
  inset-block: 6px;
  inset-inline-start: -1px;
  width: 2px;
  background: color-mix(in srgb, var(--endfield-focus) 55%, transparent);
}
/* The panel's own error and status lines become bracketed readouts: a 2px bar of their own
   ink at the left edge, the device the sidebar gives the active session and the queue strip
   gives a waiting message. The colour is left alone on purpose -- the palette already routes
   the error family to the shell red, so a failure is red and a notice is grey without this
   rule having to say which is which. */
body [data-team-panel] [role='alert'],
body [data-team-panel] [role='status'] {
  border-inline-start: 2px solid currentColor;
  padding-inline-start: 8px;
}
/* A shared task is a filed artefact, not a raised card: hairline, no fill, square. This is
   the one part of this section that could not be OBSERVED live -- no session reachable in
   this deployment had shared tasks -- so it claims geometry only, and it reads the card by
   the element the package actually renders (<article>, one per task) rather than by a
   structural guess about divs. */
body [data-team-panel] article {
  border: 1px solid var(--dsw-alias-border-l1);
  background: none;
  border-radius: 0;
  corner-shape: round;
}
/* The task's state chip, in the caption voice: the card's first row is its title row, and
   the chip is that row's span (the title itself is its <strong>). Same provenance as the
   card rule above. */
body [data-team-panel] article > div:first-child > span {
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 11px;
}
/* The panel scrolls, it does not hand the wheel to the transcript behind it, and its
   gutter is reserved so the roster cannot shift sideways as the list grows. */
body [data-team-panel] > div {
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
}

/* 19d. the subagent catalogue. The box itself is styled in 19b, together with the Agent
   Team panel, because the two share one surface treatment. */

/* The shell's radius family, re-declared on the anchor. The catalogue is the first shell
   surface built entirely from --dsw-radius-* tokens -- the menu, its rows, their click
   areas and the two icon buttons -- so one declaration squares the whole panel, including
   parts a future revision adds. Same technique as section 1c, and for the same reason: a
   variable reaches descendants that a selector has to enumerate. */
body > *:has(> [role='tree']) {
  --dsw-radius-xs: 0;
  --dsw-radius-sm: 0;
  --dsw-radius-md: 0;
  --dsw-radius-lg: 0;
  --dsw-radius-xl: 0;
  --dsw-radius-panel: 0;
}
/* The child conversation in hand. The package marks it aria-current -- not aria-selected,
   which section 11 already outlines, and not the "page" value that rule also requires --
   so the bar is written for that hook. It goes on the row's ::after and not its ::before:
   the shell draws the nested-tree elbow connector with the row's ::before, and the marker
   must not eat it. */
body > *:has(> [role='tree']) [role='treeitem'][aria-current] {
  position: relative;
}
body > *:has(> [role='tree']) [role='treeitem'][aria-current]::after {
  content: '';
  position: absolute;
  inset-block: 8px;
  inset-inline-start: 0;
  width: 2px;
  background: var(--endfield-focus);
  box-shadow: 0 0 0.5rem var(--endfield-focus-bloom);
}
/* The panel clips (overflow: hidden), so the +1px focus ring section 11 gives every focused
   element loses its outer pixel on the first and last row. Pulling the ring inside costs
   nothing and keeps the keyboard's position readable. */
body > *:has(> [role='tree']) [role='treeitem']:focus-visible {
  outline-offset: -2px;
}
/* The tree's own connectors, drawn by the shell as 0.5px borders in --dsw-alias-border-l2 --
   which, on this surface, is the exact colour they are painted on (both #35373C in the dark
   column), so today they are invisible and the hierarchy has no line at all. Lifted one step
   to the token the shell strokes menu material with.
   The three elements that carry them are read from the package's source rather than from a
   live capture: a branch renders [role=group][aria-busy], one wrapper div per child, and the
   elbow on the row. No session in this deployment had a loadable child catalogue, so the
   expansion could not be produced for measurement -- this rule is a colour claim on
   selectors the package declares, and the live check reports it as unreachable rather than
   as passing. */
body > *:has(> [role='tree']) [role='group']::before,
body > *:has(> [role='tree']) [role='group'] > div:has(> [role='treeitem'])::before,
body > *:has(> [role='tree']) [role='group'] > div > [role='treeitem']::before {
  border-color: var(--dsw-alias-border-l3);
}
body > *:has(> [role='tree']) [role='group'][aria-busy='true']::before {
  content: none;
}
/* The catalogue's error and notice rows carry no attribute at all, so they are read off
   their shape inside the tree: the error row is the only one at its level holding a button
   that is not itself a row, and the notice row is the only one that is nothing but text.
   Same readout treatment as the panel's own alert and status lines above. */
body > *:has(> [role='tree']) :is([role='tree'], [role='group']) > div:has(> button):not([role='treeitem']),
body > *:has(> [role='tree']) :is([role='tree'], [role='group']) > div:not(:has(*)) {
  border: 1px solid var(--dsw-alias-border-l1);
  border-inline-start-width: 2px;
  border-inline-start-color: currentColor;
}
/* The catalogue scrolls inside a clipped box, so the wheel is contained and the gutter is
   reserved -- the same pair of claims the Agent Team panel's scroller makes in 19c. */
body > *:has(> [role='tree']) [role='tree'] {
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
}
/* Left structurally alone, on purpose: the rows' label/summary type is already the
   palette's own ramp, their metrics column already carries font-variant-numeric:
   tabular-nums, and the hover wash is the shell's interactive token, which the palette
   owns. Re-declaring any of them here would only be a weaker second copy of what the
   skin's tokens already say. */

/* 19e. the background-job popover. The one of the three that opens on CLICK (a pinned surface
   rather than a hover one).

   RE-ANCHORED ON SHELL 0.2.2 (2026-11-01). The list is no longer a 'ul' inside the band: the
   package now renders it through the primitives' MenuSurface, which createPortal()s it to
   <body>. The plate is a div[data-menu-material='translucent'] whose FILL is not a background
   on that div at all -- an absolutely positioned inner layer paints
   --dsw-menu-surface-fill through --dsw-menu-backdrop-filter, and the radius is the surface's
   own 'border-radius: var(--dsw-radius-lg)'. Measured before this section was adapted:
   500x160, border-radius 16px, the shell's 0.5px elevation stroke plus two drop shadows, a
   translucent blur -- the one large rounded rectangle in an otherwise square band, which is
   what got reported. The old anchors (a list hanging off the trigger inside the header, its
   ::before/::after brackets, the 'ul > li' content rules) could not match the portalled
   surface, so the whole panel kept the shell's idiom.

   The trigger's mark below is unchanged and still lives in the BAND; only the panel moved. */

/* The trigger takes the same mark as the other two: the unit row's line, 1px at 55% while the
   pointer is on it and the full 2px once the list is open. Its TEXT is left alone -- the label
   is a live count ("1 background job running"), i.e. content rather than a fixed label word,
   which is the same reason the subagent trigger keeps its case in 19a.

   Two exclusions are load-bearing, and both are here because a control that only SATISFIED the
   attribute test picked the line up:
     - :not([data-bst-crumb]) -- the breadcrumb plugin's crumb buttons are aria-expanded too
       (their own workspace / session dropdowns; see the hook list at the top of this section),
       and the mark painted on them: measured, hovering a crumb drew the 1px yellow line. The
       exclusion is the plugin's own declared attribute, the same hook 15c-bis anchors on;
     - :not(ul *) -- kept from the in-band era. The list is portalled now, so its folds are no
       longer descendants of the header and cannot be nominated at all; the guard costs nothing
       and still holds if a revision renders the list in place again (it is what the first
       version of this rule needed: with the list in the band, every fold drew the line). */
body header[class*='_header'] button[aria-expanded]:not([aria-haspopup]):not([data-bst-crumb]):not(ul *):hover {
  box-shadow: inset 0 1px 0 0 color-mix(in srgb, var(--dsw-alias-brand-primary, #FFFA00) 55%, transparent);
}
body header[class*='_header'] button[aria-expanded]:not([aria-haspopup]):not([data-bst-crumb]):not(ul *)[aria-expanded='true'] {
  box-shadow: inset 0 2px 0 0 var(--dsw-alias-brand-primary, #FFFA00);
  color: var(--dsw-alias-label-primary);
}
/* The panel. Anchored on the shell's material attribute plus the containment of the list this
   package renders: [data-menu-material] is what MenuSurface declares, and '> ul[class*='_menuBody']'
   is that package's list (a CSS-Modules class keeps its local name, so the suffix is stable
   across a rebuild even though the hash prefix is not -- the same reading this file already
   does for [class*='_header'] and [class*='_tabs']). The containment matters: the material
   attribute also marks every other floating menu the shell paints, and those are section 2's
   business -- a bare [data-menu-material] rule here would repaint them all.

   THE FILL IS RE-POINTED, not painted over, because it does not live on this element: the
   surface is transparent and an inner layer draws --dsw-menu-surface-fill with
   --dsw-menu-backdrop-filter behind the content (z-index:-1 inside the surface's own stacking
   context). Overriding the two variables on the anchor keeps that layer doing its job and lets
   'border-radius: inherit' carry the squared radius onto it. The radius family is re-declared
   here for the reason 19d states: one declaration squares the list's own box, every row tint,
   the chevron box, the stop button and the section toggles, instead of enumerating them.

   NO BRACKETS, on purpose. The package's rule on this surface is 'overflow: hidden', so a
   pseudo-element at -1px would be clipped away -- measured as declared, painted as nothing,
   which is the kind of green check this file keeps deleting. The frame plus the palette's own
   menu fill is the whole treatment here. */
body [data-menu-material]:has(> ul[class*='_menuBody']) {
  --dsw-radius-xs: 0;
  --dsw-radius-sm: 0;
  --dsw-radius-md: 0;
  --dsw-radius-lg: 0;
  --dsw-radius-xl: 0;
  --dsw-radius-panel: 0;
  --dsw-menu-surface-fill: var(--dsw-specific-menu, #35373C);
  --dsw-menu-backdrop-filter: none;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 0;
  corner-shape: round;
  box-shadow: none;
}
/* The list's two kinds of section header -- the plain label (aria-hidden, no controls) and the
   one carrying the fold and Clear buttons. Both are list items, so they are read off what they
   contain rather than off a class: a header holds buttons as DIRECT children, a job item holds
   none (its controls sit inside the row line). The caption voice, and a hairline between
   sections where the shell draws a 0.5px one. */
body [data-menu-material]:has(> ul[class*='_menuBody']) > ul > li[aria-hidden='true'],
body [data-menu-material]:has(> ul[class*='_menuBody']) > ul > li:has(> button) {
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 11px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
body [data-menu-material]:has(> ul[class*='_menuBody']) > ul > li:first-child {
  border-top: none;
}
/* The two small controls on a job's row -- the chevron box and the stop button -- are stroked in
   --dsw-alias-border-l2, which on this surface is the fill's own value (the same collision 19b
   records), so both are re-stroked one step up. The stop button is reached by its own declared
   hook. The chevron box has none, and it is NOT a sibling of the row button as its module sheet
   suggests: measured, it sits INSIDE it (li > div > button > span). Read structurally instead:
   the one span in the list whose child is an icon. */
body [data-menu-material]:has(> ul[class*='_menuBody']) [data-kill-state],
body [data-menu-material]:has(> ul[class*='_menuBody']) button > span:has(> svg) {
  border-color: var(--dsw-alias-border-l3);
}
/* The panel scrolls, it does not hand the wheel to the transcript behind it, and its gutter is
   reserved so the rows cannot shift sideways as a running job grows into a finished one. */
body [data-menu-material]:has(> ul[class*='_menuBody']) > ul {
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
}
/* A live job's row carries the shell's own tint plus a state dot; this layer only squares the
   tint (the radius family does that) and leaves the dot as the state mark. Its output panel is
   a [data-terminal] block, which section 12 already frames and squares.
   Left structurally alone, on purpose: the rows' label/summary type is already the palette's own
   ramp, their metrics column already carries font-variant-numeric: tabular-nums, and the hover
   wash is the shell's interactive token, which the palette owns. */

/* ── 20. the file preview that opens from the transcript's cards ────────── */
/* Hovering the code-file icon on a "changed files" card -- or any row of that card -- opens a
   preview of that file. dsh-client-ui-deliverables renders it through the primitives' HoverCard
   with variant "preview", so it is PORTALLED (a fixed-position box at z-index 100) and its wrapper is a
   primitives module class this layer must not name. The wrapper therefore gets the same
   containment anchor section 19 uses for the subagent catalogue: the body-level element that
   CONTAINS the deliverables' own declared attribute [data-changes-hover-preview]. Measured:
   exactly one such element while the preview is open, none while it is closed.
   Out of the box it is a 16px-rounded plate on --dsw-alias-bg-layer-1 with the shell's elevation
   stroke plus two drop shadows. It becomes the section 19b overlay treatment -- square, one
   hairline, no elevation, and section 6's bracket pair (the wrapper has no role for section 6 to
   reach, so the pair is written here) -- but NOT the section 19b FILL.

   THE FILL IS LEFT ALONE, and that is a correction with a measurement behind it. The first version
   of this rule painted the card in --dsw-specific-menu (#35373C) like the band's popovers, which
   read as "a lighter grey plate with washed-out code" -- reported as the background not matching.
   The reason is structural rather than taste: this card EXPANDS the changed-files card, and that
   card (dsh-client-ui-deliverables, .card) is painted on --dsw-alias-bg-layer-1, measured
   rgb(31,31,34). The diff washes inside the preview (--dsw-alias-file-diff-*) are tuned against
   that same value, so a fill three steps lighter both breaks the pair and greys out every
   added/removed row. Keeping the shell's own fill also keeps it correct in the light appearance,
   where the palette's bg-layer-1 is #FFFFFF. The band's popovers are the opposite case: the shell
   itself paints those on --dsw-specific-menu, so there this layer keeps that value.

   THE FRAME IS THE STRONGEST HAIRLINE THE FAMILY HAS, because this card floats. Measured history,
   since two weaker frames were tried and both were reported: --endfield-frame (the token the inline
   card wears) came back rgba(217,217,217,0.14) -- about #3C3C3E over a #1F1F22 plate, i.e. WEAKER
   than the ring the shell had this card on before this layer touched it (a 0.5px #4D4D4D elevation
   stroke), which is exactly why it read as "no separation from the transcript". So the frame is
   --dsw-alias-border-l4 (#4D4D4D dark / #B3B3B3 light): the value the shell's own stroke used here,
   the value inside this layer's --endfield-surface-shadow, and one step above the border-l3 the
   band's popovers use -- those are menus INSIDE a bordered box, while this card sits directly on the
   transcript. A card that floats needs the separation an inline card gets from its position. */
body > *:has(> [data-changes-hover-preview]) {
  border: 1px solid var(--dsw-alias-border-l4);
  border-radius: 0;
  corner-shape: round;
  box-shadow: none;
}
body > *:has(> [data-changes-hover-preview])::before,
body > *:has(> [data-changes-hover-preview])::after {
  content: '';
  position: absolute;
  width: 10px;
  height: 10px;
  pointer-events: none;
  border: 0 solid var(--dsw-alias-brand-primary);
}
body > *:has(> [data-changes-hover-preview])::before {
  top: -1px;
  left: -1px;
  border-top-width: 2px;
  border-left-width: 2px;
}
body > *:has(> [data-changes-hover-preview])::after {
  right: -1px;
  bottom: -1px;
  border-right-width: 2px;
  border-bottom-width: 2px;
}
/* The path line at the top of the preview: the readout tracking this layer gives every caption,
   in the secondary ink. NOT uppercased -- it is a path, and shouting a path is the failure mode
   section 10 records for broad label rules. */
body > *:has(> [data-changes-hover-preview]) [data-changes-preview-path] {
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-secondary);
}
/* The note the diff body shows instead of rows (an empty diff, an oversized file): same
   tracking, so the two read as the same voice. The diff rows themselves are left alone: they
   are already square, their added/removed washes come from --dsw-alias-file-diff-*, which the
   palette owns, and the preview's own header already draws a border-l3 hairline. */
body > *:has(> [data-changes-hover-preview]) [data-diff-note] {
  letter-spacing: 0.02em;
}

/* ── 21. the plan-mode control at the composer ─────────────────────────── */
/* While plan mode is on, dsh-client-ui-plan seats a chip at the composer
   (the slot conversation.input.plan) that says so and leaves the mode when clicked. Out of the box
   it is a 28px pill FILLED with --dsw-alias-state-business-tertiary: a pale accent wash with the
   as its ink. Measured with the configured blue accent: fill rgb(219,237,255), ink rgb(146,201,255)
   -- a light, soft plate sitting on the dark composer, which is the one shape this layer does not
   use anywhere: a surface here is canvas plus a hairline, and the accent is ink or a line, never a
   wash (section 2 for the hairline rule, section 15d for what the accent owns).
   The anchor is a DECLARED slot name, so no module class is named: the seat is
   [data-slot='conversation.input.plan'] (measured chain: button > span.wrap > div[data-slot] >
   div.modes > div.tools > div.row > div.card > div.root > div[data-slot='conversation.composer.bar']).
   The chip becomes the skin's outlined label: square, no fill, one hairline in the accent, the
   accent as ink, and the caption voice the queue strip's count line and the to-do panel's title
   already speak (the label is a fixed word, so uppercasing it is the reference's small-Latin-label
   rule, not a rewrite of content). */
body [data-slot='conversation.input.plan'] button {
  background: none;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary, #00FFA2) 45%, transparent);
  border-radius: 0;
  corner-shape: round;
  color: var(--dsw-alias-state-business-primary, #00FFA2);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 12px;
}
/* Hover and keyboard focus PROMOTE the same hairline instead of bringing the shell's wash back:
   its own hover rule is a three-class selector, so it wins over a plain hover here and the pale
   fill would flash on every pass of the pointer. The click this chip performs LEAVES the mode, so
   the preview is the line at full strength rather than a state colour (15d's invariant, in the one
   form a chip can show it). */
body [data-slot='conversation.input.plan'] button:hover:not(:disabled),
body [data-slot='conversation.input.plan'] button:focus-visible {
  background: none;
  border-color: var(--dsw-alias-state-business-primary, #00FFA2);
}
/* The failure line the seat can carry (the toggle failing) keeps its semantic red; only the
   tracking joins the readout voice this layer gives every caption. */
body [data-slot='conversation.input.plan'] [class*='_error'] {
  letter-spacing: 0.02em;
}

/* ── 22. the card that takes the composer seat: a pending question / plan review ── */
/* dsh-client-ui-user-questions renders a pending question as a card that REPLACES the composer bar
   (the slot chain hands the composer seat to the question while it waits), and the plan-review
   approval card the same way. Both ship in the shell's idiom: 'border: 0', border-radius 20px
   (--dsw-radius-xl), fill --dsw-specific-input-major and box-shadow --dsw-elevation-panel, whose
   only frame is a 0.5px elevation stroke. Once the skin's surfaceFill is off, those two tokens
   resolve to a transparent fill and a #35373C hairline over a #191919 canvas, so the card has NO
   VISIBLE EDGE at all -- reported as "the question popup has no border".

   The skin's answer is the one it already gives the composer card this one stands in for (14): one
   1px --endfield-frame hairline, square corners, and the same switchable surface shadow (flat when
   the fill is off, so the hairline is the frame). The radius FAMILY is re-declared on the card for
   the reason 19d states: the option rows, the custom-answer block and the number badges all read
   --dsw-radius-*, so one declaration squares the whole interior instead of enumerating its parts.

   Anchored on the packages' own declared attributes -- data-question-key and data-plan-review-key
   are on the frame div, which exists exactly while such a card is pending -- plus the direct child
   <section> that holds the card. No hashed class is named.
   No corner brackets, unlike 14: those sit at the card's corners INSIDE the edge, and this card's
   corners carry content -- the question's eyebrow line and the plan review's full-bleed warning
   strip -- so a bracket there would overlap text rather than frame empty margin. */
body :is([data-question-key], [data-plan-review-key]) > section {
  --dsw-radius-xs: 0;
  --dsw-radius-sm: 0;
  --dsw-radius-md: 0;
  --dsw-radius-lg: 0;
  --dsw-radius-xl: 0;
  --dsw-radius-panel: 0;
  border: 1px solid var(--endfield-frame, var(--dsw-alias-border-l1));
  border-radius: 0;
  corner-shape: round;
  box-shadow: var(--endfield-surface-shadow,
    0 0 0 .5px #4D4D4D, 0 4px 16px 0 #00000008, 0 0 24px 0 #00000008);
}
`;
//#endregion
//#region src/client/colors.ts
/** `#RRGGBB` -> channels. Assumes an already-validated hex string. */
function hexToRgb(hex) {
	return {
		r: parseInt(hex.slice(1, 3), 16),
		g: parseInt(hex.slice(3, 5), 16),
		b: parseInt(hex.slice(5, 7), 16)
	};
}
/** Channels -> `#RRGGBB`, rounded and clamped. */
function rgbToHex(rgb) {
	const part = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
	return `#${part(rgb.r)}${part(rgb.g)}${part(rgb.b)}`.toUpperCase();
}
/** The `r, g, b` triple used to compose `rgba()` strings. */
function rgbTriple(rgb) {
	return `${rgb.r}, ${rgb.g}, ${rgb.b}`;
}
function rgbToHsl({ r, g, b }) {
	const rn = r / 255;
	const gn = g / 255;
	const bn = b / 255;
	const max = Math.max(rn, gn, bn);
	const min = Math.min(rn, gn, bn);
	const delta = max - min;
	const l = (max + min) / 2;
	if (delta === 0) return {
		h: 0,
		s: 0,
		l
	};
	const denominator = 1 - Math.abs(2 * l - 1);
	const s = denominator === 0 ? 0 : delta / denominator;
	let h;
	if (max === rn) h = (gn - bn) / delta % 6;
	else if (max === gn) h = (bn - rn) / delta + 2;
	else h = (rn - gn) / delta + 4;
	h *= 60;
	if (h < 0) h += 360;
	return {
		h,
		s,
		l
	};
}
function hueToChannel(p, q, t) {
	let tt = t;
	if (tt < 0) tt += 1;
	if (tt > 1) tt -= 1;
	if (tt < 1 / 6) return p + (q - p) * 6 * tt;
	if (tt < 1 / 2) return q;
	if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
	return p;
}
function hslToRgb({ h, s, l }) {
	if (s === 0) {
		const v = l * 255;
		return {
			r: v,
			g: v,
			b: v
		};
	}
	const q = l < .5 ? l * (1 + s) : l + s - l * s;
	const p = 2 * l - q;
	const hn = (h % 360 + 360) % 360 / 360;
	return {
		r: hueToChannel(p, q, hn + 1 / 3) * 255,
		g: hueToChannel(p, q, hn) * 255,
		b: hueToChannel(p, q, hn - 1 / 3) * 255
	};
}
/**
* Move a colour to a given lightness, keeping its hue and saturation.
*
* The saturation floor is what keeps a near-grey accent from turning into a
* slightly-different-grey on one side only: below ~0.5 the shade steps stop being
* perceptible, so the family would collapse while the primary stayed visible. The
* floor is also what decides the hue of a fully achromatic accent, where hue is
* undefined — the result is a deliberate saturated step rather than a muddy one.
*/
function toLightness(hex, lightness, saturationFloor = .5) {
	const { h, s } = rgbToHsl(hexToRgb(hex));
	return rgbToHex(hslToRgb({
		h,
		s: Math.max(s, saturationFloor),
		l: lightness
	}));
}
/**
* Move a colour to a target WCAG relative luminance, keeping its hue and
* saturation.
*
* Why luminance and not lightness, which would be far simpler: HSL lightness is
* not perceptually uniform across hue, so one fixed value lands in a different
* place for every colour. Measured on the light canvas, `toLightness(x, 0.32)`
* gives green ~3.0:1 but yellow only 2.8:1 and blue or magenta 7-11:1 — the same
* number, three very different legibility outcomes. Targeting luminance instead
* is what makes one derivation hold for every hue a user can pick.
*
* The lightness is found by bisection: hue and saturation are preserved, so the
* luminance is monotonic in lightness and the search is well behaved. 24 steps is
* a few more than uint8 needs, and costs nothing at settings-change rate.
*/
function toLuminance(hex, targetLuminance, saturationFloor = .5) {
	const { h, s } = rgbToHsl(hexToRgb(hex));
	const saturation = Math.max(s, saturationFloor);
	let low = 0;
	let high = 1;
	let candidate = toLightness(hex, targetLuminance, saturationFloor);
	for (let step = 0; step < 24; step++) {
		const mid = (low + high) / 2;
		candidate = rgbToHex(hslToRgb({
			h,
			s: saturation,
			l: mid
		}));
		if (relativeLuminance(candidate) > targetLuminance) high = mid;
		else low = mid;
	}
	return candidate;
}
/** A wash is a near-white tint in both appearances, so lightness is the right dial. */
const WASH_LIGHTNESS = .93;
/** ~7:1 against the #191919 canvas: the legibility floor for a dark step. */
const DARK_STEP_LUMINANCE = .55;
function accentScale(accent) {
	const dark = toLuminance(accent, DARK_STEP_LUMINANCE);
	return {
		base: accent,
		light: toLuminance(accent, .16),
		dark,
		lightHover: toLuminance(accent, .11),
		darkHover: toLuminance(accent, Math.min(.92, .67)),
		lightWash: toLightness(accent, WASH_LIGHTNESS),
		darkWash: toLightness(accent, WASH_LIGHTNESS),
		triple: rgbTriple(hexToRgb(accent))
	};
}
/** WCAG relative luminance of an opaque colour. */
function relativeLuminance(hex) {
	const channel = (v) => {
		const s = v / 255;
		return s <= .03928 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
	};
	const { r, g, b } = hexToRgb(hex);
	return .2126 * channel(r) + .7152 * channel(g) + .0722 * channel(b);
}
/** WCAG contrast ratio between two opaque colours, 1..21. */
function contrastRatio(a, b) {
	const la = relativeLuminance(a);
	const lb = relativeLuminance(b);
	const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
	return (hi + .05) / (lo + .05);
}
/**
* The ink to put on a solid accent fill.
*
* The shell's accent-filled controls hardcode `color: #fff` (the composer's send
* button among them), which is fine for the shell's own mid-blue and for the
* game's mint, but not for every hue a user may pick: a dark green or a navy
* would leave white ink fighting a bright colour, and a pale yellow would leave
* it unreadable. So the skin derives the ink instead of inheriting the literal.
*
* Contrast decides, not lightness -- a saturated yellow and a mid-blue can share
* a lightness and need opposite ink. `#191919` is the skin's own black rather
* than pure black, matching every other dark value in the palette.
*/
function accentInk(accent) {
	const black = "#191919";
	const white = "#FFFFFF";
	return contrastRatio(accent, black) >= contrastRatio(accent, white) ? black : white;
}
//#endregion
//#region src/client/palette.ts
const SIGNAL_YELLOW = "#FFFA00";
const SIGNAL_YELLOW_DEEP = "#E6E000";
/**
* The shell's own error red, kept as it ships: `--dsw-static-red-600` (#ec1313)
* for the light column and `--dsw-static-red-400` (#f25a5a) for the dark one —
* the exact values the base theme resolves `--dsw-alias-state-error-primary` to.
* Pinned here (rather than left un-overridden) so the semantic states are owned
* by this palette, and pinned to RED because an error has to read as one:
* `docs/design-reference/02-ui-inventory.md` §7-§8 already retired the earlier
* inference that magenta could carry this role — the game has no error red of
* its own, its "not enough" numbers are a warm red, and `#FF1AAC` is a web
* accent that "皮肤里不要把它当错误色". Everything else the skin paints stays
* black / yellow / mint; this red is the one hue outside that system, and it is
* borrowed precisely because a failure state must not look like decoration.
*/
const ERROR_RED = "#EC1313";
const ERROR_RED_DARK = "#F25A5A";
/**
* Backdrop blur for every stock modal mask (`--dsw-mask-blur`).
*
* DSH 0.1.7-rc.2 redefined that token from `blur(2px)` to `none` and 0.2.x kept
* it, so every mask the shell ships — the settings overlay (`.VOzbGW_mask` in
* `dsh-client-ui-settings-general`), `Modal`, `ImageLightbox`, and the account
* page's `filter: var(--dsw-mask-blur)` — is now tint-only with a sharp backdrop.
* Upstream the loss is subtle because the stock fill is 24% black on light and
* 50% on dark; in this skin it is total, because `--dsw-alias-bg-mask-1` is a 4%
* wash that on its own reads as no mask at all.
*
* The value travels through the token layer rather than a stylesheet: the theme
* presenter writes override tokens as INLINE custom properties on <body>
* (`ThemePresenter.apply` in `dsh-client-ui-layout`), and an inline declaration
* beats the theme sheet's `body { --dsw-mask-blur: none }` without `!important`
* and without betting on which stylesheet lands later. Both appearances take the
* same value — a blur carries no colour. Tune here; 40px is the shell's own menu
* material (`--dsw-menu-backdrop-filter`), which is far too heavy for a
* full-viewport mask.
*/
const MASK_BLUR = "blur(12px)";
/**
* The shell's own success green, for the one alias that carries meaning rather than
* brand — a diff's added line. Values are `--dsw-static-green-500` (light column) and
* `--dsw-static-green-400` (dark column) / `-400` for the soft step, i.e. exactly what
* stock DSH resolves `--dsw-alias-state-success-*` to.
*
* Pinned rather than left to the accent for the same reason the error family is: an
* accent-dyed "added" line stops reading as an addition. See the states note below.
*/
const SHELL_GREEN = "#22C55E";
const SHELL_GREEN_DARK = "#4ED17E";
/**
* A surface that the flat/panel setting owns: transparent when off, the given
* surface when on.
*
* `transparent` rather than a very dark grey on purpose. A near-canvas grey would
* still be a filled box — it would still paint over the canvas and still need a
* matching value in the other appearance — whereas `transparent` means the canvas
* itself shows through, so the setting needs no second colour and cannot drift.
*/
function surfaceToken(settings, light, dark) {
	return settings.surfaceFill ? {
		light,
		dark
	} : {
		light: "transparent",
		dark: "transparent"
	};
}
/**
* Build the token layer for one resolved settings section.
*
* A function, not a constant: the accent is a setting now, and the theme seam is
* re-layered from the same subscription that writes the CSS variables, so a
* colour change is a re-composition rather than a reload
* (`overrideTokens` replaces a source's whole layer and restacks it).
*
* @param settings - the normalised settings (see settings.ts).
* @returns the `--dsw-alias-*` overrides for both appearances.
*/
function endfieldTokens(settings) {
	const accent = accentScale(settings.accent);
	const accentLinkLight = toLuminance(settings.accent, .13);
	const accentInkLight = toLuminance(settings.accent, .08);
	const accentInkDark = toLuminance(settings.accent, .8);
	return {
		"--dsw-alias-bg-base": {
			light: "#F4F4F1",
			dark: "#191919"
		},
		"--dsw-alias-bg-layer-1": {
			light: "#FFFFFF",
			dark: "#1F1F22"
		},
		"--dsw-alias-bg-layer-2": {
			light: "#FFFFFF",
			dark: "#2A2A2A"
		},
		"--dsw-alias-bg-layer-3": {
			light: "#FAFAFA",
			dark: "#35373C"
		},
		"--dsw-alias-bg-overlay": {
			light: "#FFFFFF",
			dark: "#141414"
		},
		"--dsw-alias-bg-module-platform": {
			light: "#FFFFFF",
			dark: "#191919"
		},
		"--dsw-alias-bg-skeleton": {
			light: "#EDEDED",
			dark: "#2E2E2E"
		},
		"--dsw-alias-bg-mask-1": {
			light: "rgba(25,25,25,0.04)",
			dark: "rgba(255,255,255,0.04)"
		},
		"--dsw-alias-bg-mask-2": {
			light: "rgba(25,25,25,0.08)",
			dark: "rgba(255,255,255,0.08)"
		},
		"--dsw-alias-bg-mask-3": {
			light: "rgba(25,25,25,0.14)",
			dark: "rgba(255,255,255,0.14)"
		},
		"--dsw-alias-bg-multi-select": {
			light: `rgba(${accent.triple}, 0.28)`,
			dark: `rgba(${accent.triple}, 0.20)`
		},
		"--dsw-alias-bg-mask-drop": {
			light: "rgba(25,25,25,0.12)",
			dark: "rgba(0,0,0,0.45)"
		},
		"--dsw-alias-bg-mask-photo": {
			light: "rgba(25,25,25,0.60)",
			dark: "rgba(0,0,0,0.70)"
		},
		"--dsw-mask-blur": {
			light: MASK_BLUR,
			dark: MASK_BLUR
		},
		"--dsw-alias-border-l1": {
			light: "#E7E7E7",
			dark: "#2E2E2E"
		},
		"--dsw-alias-border-l2": {
			light: "#D9D9D9",
			dark: "#35373C"
		},
		"--dsw-alias-border-l2-darkmode-thin": {
			light: "#E7E7E7",
			dark: "#3A3A3A"
		},
		"--dsw-alias-border-l3": {
			light: "#CCCCCC",
			dark: "#424242"
		},
		"--dsw-alias-border-l4": {
			light: "#B3B3B3",
			dark: "#4D4D4D"
		},
		"--dsw-alias-border-inverted": {
			light: "#FFFFFF",
			dark: "#191919"
		},
		"--dsw-alias-border-inverted2": {
			light: "#FAFAFA",
			dark: "#141414"
		},
		"--dsw-alias-label-primary": {
			light: "#191919",
			dark: "#F2F2F2"
		},
		"--dsw-alias-label-primary-bluish": {
			light: "#191919",
			dark: "#FAFAFA"
		},
		"--dsw-alias-label-primary-dimmed": {
			light: "#424242",
			dark: "#D9D9D9"
		},
		"--dsw-alias-label-primary-inverted": {
			light: "#FFFFFF",
			dark: "#191919"
		},
		"--dsw-alias-label-primary-foreground": {
			light: "#FFFFFF",
			dark: "#000000"
		},
		"--dsw-alias-label-secondary": {
			light: "#424242",
			dark: "#D9D9D9"
		},
		"--dsw-alias-label-tertiary": {
			light: "#666666",
			dark: "#999999"
		},
		"--dsw-alias-label-caption": {
			light: "#7E7E7E",
			dark: "#7E7E7E"
		},
		"--dsw-alias-label-dimmed": {
			light: "#A6A6A6",
			dark: "#666666"
		},
		"--dsw-alias-brand-primary": {
			light: SIGNAL_YELLOW_DEEP,
			dark: SIGNAL_YELLOW
		},
		"--dsw-alias-brand-primary-invert": {
			light: "#191919",
			dark: "#191919"
		},
		"--dsw-alias-brand-text": {
			light: "#191919",
			dark: SIGNAL_YELLOW
		},
		"--dsw-alias-link": {
			light: accentLinkLight,
			dark: accent.dark
		},
		"--dsw-alias-state-success-primary": {
			light: SHELL_GREEN,
			dark: SHELL_GREEN_DARK
		},
		"--dsw-alias-state-success-secondary": {
			light: SHELL_GREEN_DARK,
			dark: SHELL_GREEN_DARK
		},
		"--dsw-alias-state-success-tertiary": {
			light: `rgba(${rgbTriple(hexToRgb(SHELL_GREEN))}, 0.16)`,
			dark: `rgba(${rgbTriple(hexToRgb(SHELL_GREEN_DARK))}, 0.16)`
		},
		"--dsw-alias-state-warn-primary": {
			light: "#B3A800",
			dark: SIGNAL_YELLOW
		},
		"--dsw-alias-state-warn-secondary": {
			light: "#8C8400",
			dark: "#FFF000"
		},
		"--dsw-alias-state-warn-tertiary": {
			light: "rgba(255,250,0,0.22)",
			dark: "rgba(255,250,0,0.16)"
		},
		"--dsw-alias-state-warn-label": {
			light: "#6B6500",
			dark: SIGNAL_YELLOW
		},
		"--dsw-alias-state-error-primary": {
			light: ERROR_RED,
			dark: ERROR_RED_DARK
		},
		"--dsw-alias-state-error-secondary": {
			light: ERROR_RED_DARK,
			dark: ERROR_RED_DARK
		},
		"--dsw-alias-state-business-primary": {
			light: accent.light,
			dark: accent.dark
		},
		"--dsw-alias-state-business-tertiary": {
			light: accent.lightWash,
			dark: accent.darkWash
		},
		"--dsw-alias-button-primary-fill": {
			light: SIGNAL_YELLOW_DEEP,
			dark: SIGNAL_YELLOW
		},
		"--dsw-alias-button-primary-hover": {
			light: "#F0EA00",
			dark: "#FFF000"
		},
		"--dsw-alias-button-primary-dimmed": {
			light: "rgba(230,224,0,0.45)",
			dark: "rgba(255,250,0,0.45)"
		},
		"--dsw-alias-button-contrast-fill": {
			light: "#191919",
			dark: "#FFFFFF"
		},
		"--dsw-alias-button-elevated-fill": {
			light: "#FFFFFF",
			dark: "#35373C"
		},
		"--dsw-alias-button-floating-fill": {
			light: "#FFFFFF",
			dark: "#2A2A2A"
		},
		"--dsw-alias-button-floating-hover": {
			light: "#FAFAFA",
			dark: "#424242"
		},
		"--dsw-alias-button-ghost-active-fill": {
			light: `rgba(${accent.triple}, 0.20)`,
			dark: `rgba(${accent.triple}, 0.14)`
		},
		"--dsw-alias-button-ghost-active-hover": {
			light: `rgba(${accent.triple}, 0.30)`,
			dark: `rgba(${accent.triple}, 0.22)`
		},
		"--dsw-alias-button-ghost-active-border": {
			light: accent.light,
			dark: accent.dark
		},
		"--dsw-alias-button-info-fill": {
			light: accent.light,
			dark: accent.dark
		},
		"--dsw-alias-button-info-hover": {
			light: accent.lightHover,
			dark: accent.darkHover
		},
		"--dsw-alias-button-tool-bar-fill": {
			light: "#EDEDED",
			dark: "#2A2A2A"
		},
		"--dsw-alias-button-tool-bar-fill-invisible": {
			light: "rgba(255,255,255,0)",
			dark: "rgba(42,42,42,0)"
		},
		"--dsw-alias-button-tool-bar-hover": {
			light: "#E4E4E4",
			dark: "#424242"
		},
		"--dsw-alias-interactive-bg-hover": {
			light: "rgba(25,25,25,0.06)",
			dark: "rgba(217,217,217,0.08)"
		},
		"--dsw-alias-interactive-bg-hover-accent": {
			light: `rgba(${accent.triple}, 0.20)`,
			dark: `rgba(${accent.triple}, 0.12)`
		},
		"--dsw-alias-interactive-bg-hover-danger": {
			light: "rgba(236,19,19,0.09)",
			dark: "rgba(242,90,90,0.18)"
		},
		"--dsw-alias-interactive-bg-hover-solid": {
			light: "#EDEDED",
			dark: "#2E2E2E"
		},
		"--dsw-alias-interactive-bg-active": {
			light: "rgba(25,25,25,0.10)",
			dark: "rgba(217,217,217,0.12)"
		},
		"--dsw-alias-markdown-code-block": {
			light: "#F4F4F1",
			dark: "#141414"
		},
		"--dsw-alias-markdown-code-block-banner": {
			light: "#EDEDED",
			dark: "#1F1F22"
		},
		"--dsw-alias-markdown-code-segment-selected": {
			light: SIGNAL_YELLOW_DEEP,
			dark: SIGNAL_YELLOW
		},
		"--dsw-alias-markdown-code-segment-unselected": {
			light: "#D9D9D9",
			dark: "#35373C"
		},
		"--dsw-alias-markdown-inline-code": {
			light: "rgba(25,25,25,0.07)",
			dark: "rgba(217,217,217,0.10)"
		},
		"--dsw-alias-markdown-placeholder": {
			light: "#A6A6A6",
			dark: "#666666"
		},
		"--dsw-alias-markdown-tag": {
			light: "rgba(255,250,0,0.24)",
			dark: "rgba(255,250,0,0.18)"
		},
		"--dsw-alias-markdown-citation": {
			light: accentInkLight,
			dark: accentInkDark
		},
		"--dsw-alias-scrollbar-bg-l1": {
			light: "rgba(25,25,25,0.18)",
			dark: "rgba(217,217,217,0.20)"
		},
		"--dsw-alias-scrollbar-bg-l2": {
			light: "rgba(25,25,25,0.12)",
			dark: "rgba(217,217,217,0.14)"
		},
		"--dsw-alias-scrollbar-hover-l1": {
			light: "rgba(25,25,25,0.32)",
			dark: "rgba(217,217,217,0.32)"
		},
		"--dsw-alias-scrollbar-hover-l2": {
			light: "rgba(25,25,25,0.24)",
			dark: "rgba(217,217,217,0.24)"
		},
		"--dsw-alias-toast-bg": {
			light: "#FFFFFF",
			dark: "#35373C"
		},
		"--dsw-alias-tooltip-bg": {
			light: "#191919",
			dark: "#191919"
		},
		"--dsw-specific-input-major": surfaceToken(settings, "#FFFFFF", "#2A2A2A"),
		"--dsw-specific-bubble": surfaceToken(settings, "#FFFFFF", "#2A2A2A"),
		"--dsw-specific-bubble-highlight": {
			light: "#F4F4F1",
			dark: "#35373C"
		},
		"--dsw-specific-menu": {
			light: "#FAFAFA",
			dark: "#35373C"
		},
		"--dsw-specific-sidebar-fill": {
			light: "#F4F4F1",
			dark: "#1F1F22"
		},
		"--dsw-specific-sidebar-nav-item-hover": {
			light: "#FAFAFA",
			dark: "#2A2A2A"
		},
		"--dsw-specific-sidebar-nav-item-active": {
			light: "#EDEDED",
			dark: "#35373C"
		},
		"--dsw-specific-sidebar-nav-item-active-accent": {
			light: "#E7E7E7",
			dark: "#35373C"
		},
		"--dsw-specific-selector": {
			light: "#FAFAFA",
			dark: "#35373C"
		},
		"--dsw-specific-tip": {
			light: "#FAFAFA",
			dark: "#35373C"
		},
		"--dsw-specific-login-input": {
			light: "#F4F4F1",
			dark: "#1F1F22"
		}
	};
}
/**
* Non-alias variables. These are declared on `:root` by the theme sheets, so a
* plain rule wins — no `!important` needed. The host half serves the vendored
* faces from `/skin-endfield/fonts/`.
*
* The `local()` source comes first on purpose: a machine that happens to have a
* face installed under the same family name gets it, everyone else gets the
* open-source stand-ins that ship here.
*
* ── why the two font variables are scoped declarations ──────────────────────
* `dsh-font` (a third-party plugin this profile ships) restyles the GUI by
* re-declaring these SAME two variables:
*
*     :root, body { --dsw-font-family: <picked>; }
*
* that is literally its documented mechanism. Both layers therefore write the
* same custom properties onto the same elements with the same specificity, so
* document order decides — and the skin's stylesheet lands after the plugin's
* (measured: dsh-font-style at head position 14, the skin's globals.css at 22).
* The result was a silently dead setting: choosing a font changed the plugin's
* own preview (it sets `fontFamily` inline, so its preview never reads the
* variable) while every transcript paragraph kept the skin's stack. `--ds-font-
* family-code` survived only because the skin happened not to declare it.
*
* The fix is a CASCADE LAYER, and the first attempt is worth recording because
* it looked right and measured wrong. The tempting value is:
*
*     --dsw-font-family: var(--dsw-font-family, var(--endfield-font-family))
*
* i.e. "the plugin's choice if it has one, else ours". That is a self-reference:
* the skin declares `--dsw-font-family` and also reads it, so the substitution
* graph closes on itself and CSS resolves the whole chain to the
* guaranteed-invalid value. Measured: the variable computed to EMPTY and the
* transcript fell back to the shell's own stack -- it dropped the plugin's
* choice AND the skin's stack. A second hop name does not help either, because
* the cycle survives any number of intermediate names.
*
* `@layer` gets the same outcome without a cycle, and without depending on order:
* a declaration in an unlayered rule always beats a layered one, whatever the
* document position of the sheets. So the skin's typography stays the default
* (nothing else declares these variables) while any plugin that re-declares them
* the way `dsh-font` does wins automatically — no coordination, no specificity
* bet, and no `!important` on a user's font choice. That the winning declaration
* does not have to sit later is the point: measured order is dsh-font's tag at
* head position 14 and this sheet at 22, and the fix does not rest on it.
*/
const endfieldGlobals = `
/* The layer name is the skin's own: a layer is global state, so it must not be a
   name a shell package might also use for its tokens. */
@layer endfield-skin {
  :root, body {
    --dsw-font-family:
      "HarmonyOS Sans SC", "HarmonyOS Sans",
      Jost, "Nunito Sans", Poppins, Montserrat,
      system-ui, -apple-system, "Segoe UI", "PingFang SC", "Hiragino Sans GB",
      "Microsoft YaHei", "Helvetica Neue", Helvetica, Arial, sans-serif;
    --ds-font-family-code:
      "JetBrains Mono", "IBM Plex Mono", "SF Mono", "Fira Code",
      Consolas, "Liberation Mono", Menlo, Courier, monospace;
  }
}
:root, body {
  /* Endfield is a right-angle system; the shell's default corner shape is a
     superellipse. Text inputs and tags opt back in below. */
  --dsw-corner-shape: initial;
}
`;
const endfieldFontFace = `
@font-face {
  font-family: "Jost";
  src: local("Jost"), url("/skin-endfield/fonts/jost-latin.woff2") format("woff2");
  font-weight: 300 700;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Michroma";
  src: local("Michroma"), url("/skin-endfield/fonts/michroma-latin.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "JetBrains Mono";
  src: local("JetBrains Mono"), url("/skin-endfield/fonts/jetbrains-mono-latin.woff2") format("woff2");
  font-weight: 400 700;
  font-style: normal;
  font-display: swap;
}
`;
//#endregion
//#region src/client/settings-apply.ts
/**
* Applies the durable skin settings: the theme token layer plus the CSS custom
* properties the decor sheet consumes.
*
* This is the single place where a stored value becomes a painted pixel, and it
* has to drive BOTH halves of the skin for the colour settings to mean anything:
*
*   - the shell's own components paint themselves from `--dsw-alias-*` tokens, so
*     a button fill or a status glyph can only be repainted by re-laying the
*     theme override (`ctx.theme.overrideTokens`);
*   - the decor layer paints its own chrome (outlines, the selection bar) from
*     `--endfield-*` properties, which do not belong in the theme registry.
*
* Two rules matter:
*
*   - The variables are set on `document.documentElement`, while the decor layer
*     declares them on `body`. `html` is the nearer ancestor of everything, so a
*     user value wins over the stylesheet default without either side needing to
*     out-specify the other.
*   - Values are normalised before they are written. A colour arrives from a text
*     field and a settings document that a human can edit, and a malformed colour
*     written into a custom property would break every surface the skin paints
*     rather than falling back.
*/
/** The consumers of these names are in `decor.ts`; keep the two lists in step. */
const ACCENT_VAR = "--endfield-accent";
const ACCENT_INK_VAR = "--endfield-accent-ink";
/**
* The deepest step of the accent family — the colour the filled plate uses.
*
* Exposed so decor chrome can paint the SAME colour the shell's own active surfaces
* paint, instead of a lookalike: the header's unit row previews its click with this
* on hover, and the click lands on a plate drawn from `state-business-primary`, which
* the palette derives from this very step. Publishing it here rather than deriving it
* again in CSS (a `color-mix` or a hand-tuned alpha) is what keeps the preview and the
* result from drifting apart when the accent moves.
*/
const ACCENT_DEEP_VAR = "--endfield-accent-deep";
const TINT_VAR = "--endfield-focus";
const BLOOM_VAR = "--endfield-focus-bloom";
const RADIUS_VAR = "--endfield-corner-radius";
const PREFIX_VAR = "--endfield-prefix";
/**
* The shadow of the two surfaces in hand, per the `surfaceFill` setting.
*
* Both sums are fully resolved to literals — no shell tokens survive in them — and
* that is the whole point. Measured, one level at a time:
*   - the shell declares the elevation FAMILY in a `body, body *` rule, so a value
*     that still names `--dsw-elevation-soft` resolves against the redefinition in
*     force wherever it is read;
*   - it also re-declares `--dsw-elevation-stroke-color` per surface (the card sets
*     its own #4D4D4D stroke), so even a self-contained sum that names THAT token
*     changes colour depending on which element resolves it. The flat value below
*     came out #35373C on the card — the shell's default stroke — instead of the
*     flat colour intended.
*
* The literals are `dsh-client-ui-theme`'s own resolved values, so switching the fill
* back on reproduces the stock card exactly:
*   soft = 0 0 0 .5px #4D4D4D, 0 4px 16px 0 #00000008, 0 0 24px 0 #00000008
*   flat = 0 0 0 .5px #35373C  (the 0.5px hairline alone, no drop shadow)
*/
const ELEVATION_STRONG = "0 0 0 .5px #4D4D4D, 0 4px 16px 0 #00000008, 0 0 24px 0 #00000008";
const ELEVATION_FLAT = "0 0 0 .5px #35373C";
/**
* Where the value is written: a class the skin adds to `<html>`.
*
* Not `documentElement`'s inline style, and not the decor's `body` block. The first
* loses for the body element itself, because the shell's elevation rule matches
* `body *` and therefore outranks a plain `body` declaration of ours; the second is
* re-declared by that same shell rule on every descendant. A CLASS selector matches
* `html` with no competing declaration anywhere in the shell — nothing in its sheets
* targets `html`, let alone a class — so the value lands and then inherits cleanly.
*/
const SURFACE_CLASS = "endfield";
/** Read by the decor layer as the box-shadow of the composer and the bubble. */
const SURFACE_VAR = "--endfield-surface-shadow";
/**
* One class per ambient effect, added to the same `<html>` element as SURFACE_CLASS.
*
* A class per effect rather than a CSS variable per effect, because these three are not
* values -- they are whole blocks of chrome that either exist or do not, and `decor.ts`
* expresses each as a `::before`/`::after` rule with its own geometry. A variable would
* have forced every rule to carry a `content` that toggles, which cannot be done without
* generating the stylesheet dynamically.
*
* The classes are added and removed INDIVIDUALLY, so the three are genuinely independent:
* turning one off leaves the other two exactly as they were.
*/
const HEADER_LIGHT_CLASS = "endfield-header-light";
const MARK_CLASS = "endfield-mark";
const DOT_BLOCK_CLASS = "endfield-dots";
/**
* The page mark: one image, and the four knobs that place it.
*
* The switch (`endfield-mark`) says a mark exists. The rest are classes because each one is a
* whole geometry rather than a value: which drawing prints, whether it is turned a quarter turn,
* and which corner it is pinned to. The mark's numbers (opacity, scale) are custom properties,
* because those really are values the stylesheet multiplies by.
*
* Exactly one plate class and one anchor class are on at a time (see `applySkinSettings`), so the
* stylesheet never has to resolve two competing placements.
*/
const MARK_VERTICAL_CLASS = MARK_VERTICAL_CLASS$1;
/** The mark's own numbers, and the artwork the stylesheet should paint. */
const MARK_OPACITY_VAR = "--endfield-mark-opacity";
const MARK_SCALE_VAR = "--endfield-mark-scale";
const MARK_IMAGE_VAR = "--endfield-mark-image";
/**
* The artwork's aspect ratio, as a plain NUMBER.
*
* A number rather than `aspect-ratio`'s `624 / 113` spelling, because the vertical placement
* divides by it: the short side is the long side over the aspect, and CSS can only divide by a
* number. It is published from the settings for a plate (whose ratio is known) and measured from
* the image itself for an upload.
*/
const MARK_ASPECT_VAR = "--endfield-mark-aspect";
/** The layer id the theme seam keys one override layer by. */
const TOKEN_SOURCE = "dsh-skin-endfield";
/**
* Measure whatever the mark is about to paint, so the stylesheet can divide by the ratio.
*
* Plates have a known ratio, so their value is published synchronously and nothing flashes. An
* uploaded image does not: it is measured once it loads, which is a fire-and-forget job because a
* missing or slow image must not hold up the rest of the settings. Until it resolves, the
* stylesheet's fallback ratio applies -- a slightly wrong box for a frame or two, never a blank
* mark, and never a layout that depends on the network.
*/
function publishMarkAspect(root, url) {
	if (url === null || typeof Image !== "function") return;
	const image = new Image();
	image.onload = () => {
		if (image.naturalWidth > 0 && image.naturalHeight > 0) root.style.setProperty(MARK_ASPECT_VAR, String(image.naturalWidth / image.naturalHeight));
	};
	image.onerror = () => {
		root.style.removeProperty(MARK_ASPECT_VAR);
	};
	image.src = url;
}
/**
* Set every skin variable from one settings section, and (when a theme service is
* reachable) re-lay the token overrides for the same values.
*
* `overrideTokens` replaces the whole layer owned by a source and restacks it on
* top, and its disposer is a no-op once a newer layer exists — so calling this on
* every settings change is the documented way to make the palette itself dynamic,
* not a leak. The returned disposer is still honoured on teardown, because the
* subscription this runs under tears down with the settings service.
*
* @param section - the raw settings section (validated here, never trusted).
* @param theme - the theme service, when the shell composed one.
* @returns the settings as they were applied.
*/
function applySkinSettings(section, theme) {
	const settings = normalizeSkinSettings(section);
	const root = document.documentElement;
	const [r, g, b] = tintChannels(settings.tint);
	root.classList.add(SURFACE_CLASS);
	root.style.setProperty(ACCENT_VAR, settings.accent);
	root.style.setProperty(ACCENT_INK_VAR, accentInk(settings.accent));
	root.style.setProperty(ACCENT_DEEP_VAR, accentScale(settings.accent).dark);
	root.style.setProperty(TINT_VAR, settings.tint);
	root.style.setProperty(BLOOM_VAR, `rgba(${r}, ${g}, ${b}, ${settings.bloom})`);
	root.style.setProperty(RADIUS_VAR, `${settings.cornerRadius}px`);
	root.style.setProperty(SURFACE_VAR, settings.surfaceFill ? ELEVATION_STRONG : ELEVATION_FLAT);
	root.style.setProperty(PREFIX_VAR, settings.labelPrefix ? "\"//\"" : "none");
	/**
	* The three ambient effects, each on its own class.
	*
	* `classList.toggle(name, force)` is deliberate: it adds when the setting is on,
	* REMOVES when it is off, and is idempotent -- so this function stays safe to call on
	* every settings change and cannot leave a stale class behind from a previous value.
	* The decor sheet gates each effect on its class, which means an effect that is off
	* contributes no rule at all rather than a rule that paints nothing.
	*/
	root.classList.toggle(HEADER_LIGHT_CLASS, settings.headerLight);
	root.classList.toggle(MARK_CLASS, settings.mark);
	root.classList.toggle(DOT_BLOCK_CLASS, settings.dotBlock);
	const custom = settings.mark && settings.markImage !== "";
	root.classList.toggle(MARK_CUSTOM_CLASS, custom);
	root.classList.toggle(MARK_VERTICAL_CLASS, settings.mark && settings.markOrientation === "vertical");
	for (const anchor of MARK_ANCHORS) root.classList.toggle(markAnchorClass(anchor), settings.mark && settings.markAnchor === anchor);
	for (const plate of MARK_PLATES) root.classList.toggle(plateClass(plate), settings.mark && !custom && settings.markPlate === plate);
	root.style.setProperty(MARK_OPACITY_VAR, String(settings.markOpacity));
	root.style.setProperty(MARK_SCALE_VAR, String(settings.markScale));
	if (custom) {
		root.style.setProperty(MARK_IMAGE_VAR, `url("${settings.markImage}")`);
		publishMarkAspect(root, settings.markImage);
	} else {
		root.style.removeProperty(MARK_IMAGE_VAR);
		root.style.removeProperty(MARK_ASPECT_VAR);
	}
	theme?.overrideTokens(TOKEN_SOURCE, endfieldTokens(settings));
	return settings;
}
/** Clear everything, so an unload leaves no trace on the root element. */
function clearSkinSettings() {
	const root = document.documentElement;
	root.classList.remove(SURFACE_CLASS);
	root.classList.remove(HEADER_LIGHT_CLASS);
	root.classList.remove(MARK_CLASS);
	root.classList.remove(MARK_CUSTOM_CLASS);
	root.classList.remove(MARK_VERTICAL_CLASS);
	for (const anchor of MARK_ANCHORS) root.classList.remove(markAnchorClass(anchor));
	for (const cls of PLATE_CLASSES) root.classList.remove(cls);
	root.classList.remove(DOT_BLOCK_CLASS);
	root.style.removeProperty(ACCENT_VAR);
	root.style.removeProperty(ACCENT_INK_VAR);
	root.style.removeProperty(ACCENT_DEEP_VAR);
	root.style.removeProperty(TINT_VAR);
	root.style.removeProperty(BLOOM_VAR);
	root.style.removeProperty(RADIUS_VAR);
	root.style.removeProperty(PREFIX_VAR);
	root.style.removeProperty(SURFACE_VAR);
	root.style.removeProperty(MARK_OPACITY_VAR);
	root.style.removeProperty(MARK_SCALE_VAR);
	root.style.removeProperty(MARK_IMAGE_VAR);
	root.style.removeProperty(MARK_ASPECT_VAR);
}
//#endregion
//#region src/client/settings-page.ts
/**
* The Skin settings page: the `settings.section` contribution.
*
* Registered through `ctx.slots` as a service rather than by importing
* `@deepseek-ai/dsh-client-ui-settings`. That is not a style choice — the client
* module system rejects any dynamic bundle that requires a package outside the
* platform baseline, so importing that package would abort the whole web boot.
* The slot ledger is therefore reached as a service, and the component is built
* with `react` from the static table.
*
* React is passed in rather than imported so this module has no value imports at
* all: it can then be rendered by a test harness with a stub, and the bundle's
* only external request stays the single `react` the entry point makes.
*
* The page edits one settings namespace. Every control writes immediately
* through the bound scope, so the effect on the skin is visible while the panel
* is open; there is no save step to get out of step with what is painted.
*/
/**
* Build the section component.
* @param React - the `react` module, supplied by the entry point.
* @returns a component the slot ledger can render.
*/
function createSkinSection(React) {
	const { createElement: h, useState, useEffect } = React;
	const read = (scope) => {
		if (!scope) return { ...SKIN_SETTINGS_DEFAULTS };
		const snapshot = scope.getSnapshot();
		const value = snapshot && typeof snapshot.value === "object" && snapshot.value !== null ? snapshot.value : {};
		return {
			accent: safeAccent(typeof value.accent === "string" ? value.accent : void 0),
			tint: safeTint(typeof value.tint === "string" ? value.tint : void 0),
			surfaceFill: value.surfaceFill === void 0 ? SKIN_SETTINGS_DEFAULTS.surfaceFill : value.surfaceFill === true,
			bloom: typeof value.bloom === "number" ? value.bloom : SKIN_SETTINGS_DEFAULTS.bloom,
			cornerRadius: typeof value.cornerRadius === "number" ? value.cornerRadius : SKIN_SETTINGS_DEFAULTS.cornerRadius,
			labelPrefix: value.labelPrefix === void 0 ? SKIN_SETTINGS_DEFAULTS.labelPrefix : value.labelPrefix !== false,
			headerLight: value.headerLight === void 0 ? SKIN_SETTINGS_DEFAULTS.headerLight : value.headerLight === true,
			mark: value.mark === void 0 ? SKIN_SETTINGS_DEFAULTS.mark : value.mark === true,
			dotBlock: value.dotBlock === void 0 ? SKIN_SETTINGS_DEFAULTS.dotBlock : value.dotBlock === true,
			markOrientation: safeMarkOrientation(value.markOrientation),
			markAnchor: safeMarkAnchor(value.markAnchor),
			markOpacity: safeMarkOpacity(value.markOpacity),
			markScale: safeMarkScale(value.markScale),
			markPlate: safeMarkPlate(value.markPlate),
			markImage: safeMarkImage(value.markImage)
		};
	};
	/** Shared chrome for one preference row. */
	const row = (label, hint, control) => h("div", {
		key: label,
		style: {
			display: "grid",
			gap: "4px",
			padding: "12px 0",
			borderBottom: "1px solid var(--dsw-alias-border-l1)"
		}
	}, h("div", { style: {
		fontSize: "13px",
		fontWeight: 500,
		color: "var(--dsw-alias-label-primary)"
	} }, label), h("div", { style: {
		fontSize: "12px",
		lineHeight: "18px",
		color: "var(--dsw-alias-label-tertiary)"
	} }, hint), h("div", { style: {
		marginTop: "6px",
		display: "flex",
		alignItems: "center",
		gap: "10px",
		flexWrap: "wrap"
	} }, control));
	const pill = (props) => h("button", {
		type: "button",
		onClick: props.onClick,
		disabled: props.disabled === true,
		title: props.title,
		style: {
			borderRadius: "0",
			border: "1px solid var(--dsw-alias-border-l2)",
			background: "var(--dsw-alias-bg-layer-1)",
			color: "var(--dsw-alias-label-primary)",
			font: "inherit",
			fontSize: "12px",
			padding: "5px 10px",
			cursor: props.disabled === true ? "default" : "pointer",
			opacity: props.disabled === true ? .5 : 1
		}
	}, props.children);
	/**
	* The rendered page for one scope. Built as a named nested component so the
	* outer call is a real React render: the hooks inside only ever run in React's
	* own call path. Invoking this as a plain function from a wrapper would run
	* hooks during the parent's render and break the Rules of Hooks.
	*/
	function SkinSettingsView(props) {
		const scope = props.scope;
		const [draft, setDraft] = useState(() => read(scope));
		const [error, setError] = useState(null);
		/** One line of feedback for the upload row: reading, uploading, done, or why it failed. */
		const [upload, setUpload] = useState("");
		useEffect(() => {
			if (!scope) return void 0;
			const sync = () => setDraft(read(scope));
			sync();
			return scope.subscribe(sync);
		}, [scope]);
		const commit = (field, value) => {
			setDraft((prev) => ({
				...prev,
				[field]: value
			}));
			if (!scope) {
				setError("No settings service is composed, so this page cannot persist anything.");
				return;
			}
			setError(null);
			Promise.resolve(scope.set(field, value)).catch((e) => {
				setError(e instanceof Error ? e.message : String(e));
				setDraft(read(scope));
			});
		};
		/**
		* One colour preference: a blind swatch, a native picker, a hex field and a
		* preview of the shades the value will be expanded into.
		*
		* The preview is not decoration. The stored value is ONE colour, but the skin
		* derives a light pair, a dark pair, a hover step and a wash from it (see
		* colors.ts), and those derived values are what most surfaces actually paint —
		* so the row shows them rather than pretending the field is the whole story.
		*/
		const colorRow = (field, label, hint, value, fallback, shades) => {
			const valid = HEX_COLOR.test(value);
			const picker = valid ? value : fallback;
			return row(label, hint, [
				h("span", {
					key: "swatch",
					style: {
						display: "inline-block",
						width: "22px",
						height: "22px",
						background: valid ? value : "transparent",
						border: "1px solid var(--dsw-alias-border-l2)",
						borderRadius: "0"
					}
				}),
				h("input", {
					key: "picker",
					type: "color",
					value: picker,
					onInput: (e) => commit(field, e.target.value.toUpperCase()),
					style: {
						width: "34px",
						height: "26px",
						padding: 0,
						border: "1px solid var(--dsw-alias-border-l2)",
						borderRadius: "0",
						background: "transparent",
						cursor: "pointer"
					}
				}),
				h("input", {
					key: "hex",
					type: "text",
					value,
					spellCheck: false,
					onInput: (e) => {
						const next = e.target.value.toUpperCase();
						setDraft((prev) => ({
							...prev,
							[field]: next
						}));
						if (HEX_COLOR.test(next)) commit(field, next);
					},
					style: {
						width: "96px",
						fontFamily: "var(--ds-font-family-code)",
						fontSize: "12px",
						padding: "5px 8px",
						borderRadius: "0",
						border: "1px solid var(--dsw-alias-border-l2)",
						background: "var(--dsw-alias-bg-layer-1)",
						color: "var(--dsw-alias-label-primary)"
					}
				}),
				valid ? null : h("span", {
					key: "bad",
					style: {
						fontSize: "12px",
						color: "var(--dsw-alias-state-error-primary)"
					}
				}, "expected #RRGGBB"),
				valid && shades ? h("span", {
					key: "shades",
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: "6px",
						marginLeft: "2px"
					}
				}, shades(value).map((s) => h("span", {
					key: s.label,
					title: `${s.label} ${s.color}`,
					style: {
						display: "inline-block",
						width: "14px",
						height: "14px",
						background: s.color,
						border: "1px solid var(--dsw-alias-border-l2)",
						borderRadius: "0"
					}
				}))) : null
			].filter(Boolean));
		};
		const accentRow = colorRow("accent", "Accent", "Repaints the shell's brand and status family: the send button, the module icon of an active workspace, badges, links and the composer caret. Default is the game's mint.", draft.accent, SKIN_SETTINGS_DEFAULTS.accent, (v) => {
			const scale = accentScale(v);
			return [
				{
					label: "light",
					color: scale.light
				},
				{
					label: "dark",
					color: scale.dark
				},
				{
					label: "hover",
					color: scale.darkHover
				},
				{
					label: "wash",
					color: scale.lightWash
				}
			];
		});
		const tintRow = colorRow("tint", "Focus outline", "Drives the selection and focus outline, and its bloom. Default is the game's chartreuse.", draft.tint, SKIN_SETTINGS_DEFAULTS.tint);
		const bloomRow = row("Bloom", "Strength of the glow around the outline. 0 keeps the outline and drops the glow.", [h("input", {
			key: "range",
			type: "range",
			min: 0,
			max: 1,
			step: .02,
			value: draft.bloom,
			onInput: (e) => commit("bloom", Number(e.target.value)),
			style: {
				width: "180px",
				accentColor: "var(--endfield-focus)"
			}
		}), h("span", {
			key: "val",
			style: {
				fontFamily: "var(--ds-font-family-code)",
				fontSize: "12px",
				color: "var(--dsw-alias-label-secondary)"
			}
		}, draft.bloom.toFixed(2))]);
		const radiusRow = row("Corner radius", "The skin flattens the composer, code blocks and message bubbles. 0 keeps them square; a positive value re-rounds them.", [h("input", {
			key: "num",
			type: "number",
			min: 0,
			max: 24,
			step: 1,
			value: draft.cornerRadius,
			onInput: (e) => commit("cornerRadius", Math.max(0, Math.min(24, Number(e.target.value) || 0))),
			style: {
				width: "72px",
				fontFamily: "var(--ds-font-family-code)",
				fontSize: "12px",
				padding: "5px 8px",
				borderRadius: "0",
				border: "1px solid var(--dsw-alias-border-l2)",
				background: "var(--dsw-alias-bg-layer-1)",
				color: "var(--dsw-alias-label-primary)"
			}
		}), h("span", {
			key: "px",
			style: {
				fontSize: "12px",
				color: "var(--dsw-alias-label-tertiary)"
			}
		}, "px")]);
		const surfaceRow = row("Panel fill", "The composer card and the message bubble. Off leaves the corner brackets and a hairline on the canvas instead of a filled panel.", [h("label", {
			key: "l",
			style: {
				display: "inline-flex",
				alignItems: "center",
				gap: "8px",
				fontSize: "12px",
				color: "var(--dsw-alias-label-secondary)",
				cursor: "pointer"
			}
		}, [h("input", {
			key: "cb",
			type: "checkbox",
			checked: draft.surfaceFill,
			onChange: (e) => commit("surfaceFill", e.target.checked),
			style: { accentColor: "var(--endfield-focus)" }
		}), h("span", { key: "s" }, "Keep the filled panel")])]);
		const prefixRow = row("Section marker", "Endfield prefixes section headings and tool-block headers with a double slash.", [h("label", {
			key: "l",
			style: {
				display: "inline-flex",
				alignItems: "center",
				gap: "8px",
				fontSize: "12px",
				color: "var(--dsw-alias-label-secondary)",
				cursor: "pointer"
			}
		}, [h("input", {
			key: "cb",
			type: "checkbox",
			checked: draft.labelPrefix,
			onChange: (e) => commit("labelPrefix", e.target.checked),
			style: { accentColor: "var(--endfield-focus)" }
		}), h("span", { key: "s" }, "Show //")])]);
		const missing = scope === void 0;
		/** One shape for every select on the page, so a new row cannot invent its own chrome. */
		const selectStyle = (enabled) => ({
			width: "240px",
			fontFamily: "var(--ds-font-family-code)",
			fontSize: "12px",
			letterSpacing: "0.06em",
			padding: "5px 8px",
			borderRadius: "0",
			border: "1px solid var(--dsw-alias-border-l2)",
			background: "var(--dsw-alias-bg-layer-1)",
			color: "var(--dsw-alias-label-primary)",
			opacity: enabled ? 1 : .5
		});
		/**
		* The mark's artwork, at the opacity in force, on the canvas colour.
		*
		* Painted as a background rather than an <img> on purpose: the artwork comes from the
		* plugin's own routes, and a route the running host half has not loaded yet answers 404. A
		* background that fails to load paints nothing; an <img> that fails to load shows a
		* broken-image glyph, which reads as "the page is broken" instead of "the host half needs a
		* restart". The lockup composes its two files here exactly as the stylesheet does.
		*/
		const markPreview = (draftView) => {
			const badge = `${PLATE_ROUTE}/${PLATE_DIR}/${PLATE_BADGE_FILE}`;
			const wordmark = `${PLATE_ROUTE}/${PLATE_DIR}/${PLATE_WORDMARK_FILE}`;
			const layers = draftView.markImage !== "" ? {
				backgroundImage: `url("${draftView.markImage}")`,
				backgroundSize: "contain",
				backgroundPosition: "left center",
				backgroundRepeat: "no-repeat"
			} : draftView.markPlate === "lockup" ? {
				backgroundImage: `url("${badge}"), url("${wordmark}")`,
				backgroundSize: "auto 84%, auto 46%",
				backgroundPosition: "left center, right center",
				backgroundRepeat: "no-repeat, no-repeat"
			} : {
				backgroundImage: `url("${draftView.markPlate === "skin" ? PAGE_MARK_URL : draftView.markPlate === "badge" ? badge : wordmark}")`,
				backgroundSize: "contain",
				backgroundPosition: "left center",
				backgroundRepeat: "no-repeat"
			};
			return h("span", {
				key: "preview",
				style: {
					display: "inline-block",
					width: "196px",
					height: "52px",
					padding: "4px 8px",
					boxSizing: "content-box",
					backgroundColor: "var(--dsw-specific-canvas, #191919)",
					border: "1px solid var(--dsw-alias-border-l1)",
					opacity: Math.max(draftView.markOpacity, .25),
					...layers
				}
			});
		};
		/**
		* One switch, for the three ambient effects.
		*
		* Each effect gets its own row rather than a multi-select, because they are unrelated
		* treatments in unrelated places: someone may want the print block and no wordmark.
		* The hint states the ZONE for each one, since the zone is what keeps an arbitrary
		* subset of the three from colliding.
		*/
		const effectRow = (field, label, hint, boxLabel) => row(label, hint, [h("label", {
			key: "l",
			style: {
				display: "inline-flex",
				alignItems: "center",
				gap: "8px",
				fontSize: "12px",
				color: "var(--dsw-alias-label-secondary)",
				cursor: "pointer"
			}
		}, [h("input", {
			key: "cb",
			type: "checkbox",
			checked: draft[field],
			onChange: (e) => commit(field, e.target.checked),
			style: { accentColor: "var(--endfield-focus)" }
		}), h("span", { key: "s" }, boxLabel)])]);
		const headerLightRow = effectRow("headerLight", "Top-bar light", "An ambient light inside the conversation top bar only: brightest at its top edge, falling to the canvas colour by its bottom edge, reach masked to the leading third. The transcript is not touched.", "Light the top bar");
		const markRow = effectRow("mark", "Page mark", "One image printed on the transcript panel. Pick the artwork, the orientation, the size, the opacity and the corner it hangs in below.", "Show the mark");
		const markOrientationRow = row("Orientation", "Horizontal prints the image the way it was drawn. Vertical turns it a quarter turn and sets it down the margin, which is what a wordmark wants.", [h("select", {
			key: "sel",
			value: draft.markOrientation,
			disabled: !draft.mark,
			onChange: (e) => commit("markOrientation", safeMarkOrientation(e.target.value)),
			style: selectStyle(draft.mark)
		}, MARK_ORIENTATIONS.map((value) => h("option", {
			key: value,
			value
		}, value === "horizontal" ? "Horizontal" : "Vertical (quarter turn)")))]);
		const markAnchorRow = row("Position", "Which corner of the transcript panel the mark hangs in. The default sits below the halftone block, which owns the panel’s top-right corner; the others leave the same 40px gutter.", [h("select", {
			key: "sel",
			value: draft.markAnchor,
			disabled: !draft.mark,
			onChange: (e) => commit("markAnchor", safeMarkAnchor(e.target.value)),
			style: selectStyle(draft.mark)
		}, MARK_ANCHORS.map((value) => h("option", {
			key: value,
			value
		}, value.replace("-", " "))))]);
		/**
		* The artwork: one of the four drawings, or the image the user uploaded.
		*
		* A custom image wins over the plate, so the plate select is disabled (rather than hidden)
		* while one is set: the choice is still visible, and "which drawing will I get back if I
		* clear the upload" stays answerable.
		*/
		const markArtworkRow = row("Artwork", "Four drawings ship with the skin. Uploading an image replaces whichever one is selected; clearing the upload brings it back.", [h("select", {
			key: "sel",
			value: draft.markPlate,
			disabled: !draft.mark || draft.markImage !== "",
			onChange: (e) => commit("markPlate", safeMarkPlate(e.target.value)),
			style: selectStyle(draft.mark && draft.markImage === "")
		}, [h("option", {
			key: "skin",
			value: "skin"
		}, "Page mark (full lockup)"), ...Object.entries(PLATES).map(([value, entry]) => h("option", {
			key: value,
			value
		}, entry.label))]), markPreview(draft)]);
		/**
		* A local image, uploaded through the host half and stored under the user's data directory.
		*
		* The file is read here and posted as a data URL; the host validates the type and the size,
		* writes it next to the other marks and answers with the URL that goes into the settings
		* document. That is why the stored value is small: a settings document is not a place to keep
		* a megabyte of base64.
		*/
		const uploadMarkImage = async (file) => {
			setUpload("reading…");
			try {
				if (file.size > 2097152) throw new Error(`that file is ${(file.size / 1048576).toFixed(1)} MB; the limit is ${(UPLOAD_MAX_BYTES / 1048576).toFixed(0)} MB`);
				const dataUrl = await new Promise((resolve, reject) => {
					const reader = new FileReader();
					reader.onload = () => resolve(String(reader.result));
					reader.onerror = () => reject(/* @__PURE__ */ new Error("the file could not be read"));
					reader.readAsDataURL(file);
				});
				setUpload("uploading…");
				const response = await fetch(USER_UPLOAD_PATH, {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({ dataUrl })
				});
				const body = await response.json().catch(() => ({}));
				if (!response.ok || typeof body.url !== "string") throw new Error(body.error ?? `the host refused the upload (${response.status})`);
				commit("markImage", body.url);
				setUpload(`using ${file.name}`);
			} catch (e) {
				setUpload(e instanceof Error ? e.message : String(e));
			}
		};
		const markImageRow = row("Custom image", `PNG, JPEG, WebP or GIF, up to ${(UPLOAD_MAX_BYTES / 1048576).toFixed(0)} MB. It is copied into the skin's own folder under your DSH data directory, so it survives a reload and never touches this repository.`, [
			h("input", {
				key: "file",
				type: "file",
				accept: Object.keys(UPLOAD_TYPES).join(","),
				disabled: !draft.mark,
				onChange: (e) => {
					const file = e.target.files?.[0];
					if (file !== void 0 && file !== null) uploadMarkImage(file);
				},
				style: {
					fontSize: "12px",
					color: "var(--dsw-alias-label-secondary)",
					opacity: draft.mark ? 1 : .5
				}
			}),
			draft.markImage === "" ? null : pill({
				children: "Use the drawing instead",
				disabled: !draft.mark,
				onClick: () => {
					commit("markImage", "");
					setUpload("");
				}
			}),
			upload === "" ? null : h("span", {
				key: "status",
				style: {
					fontSize: "12px",
					color: /refused|could not|limit|MB/.test(upload) ? "var(--dsw-alias-state-error-primary)" : "var(--dsw-alias-label-tertiary)"
				}
			}, upload)
		].filter(Boolean));
		const dotRow = effectRow("dotBlock", "Halftone block", "A 6px halftone screen in the transcript’s lower-right corner, with a brightness ramp from the corner outward. Bounded, so it never covers the transcript’s text.", "Show the block");
		const markScaleRow = row("Size", "Multiplier on the mark’s long side: 1 is 46% of the panel’s width (about 600px) horizontally, and 40% of its height when vertical.", [h("input", {
			key: "range",
			type: "range",
			min: .4,
			max: 1.8,
			step: .05,
			value: draft.markScale,
			disabled: !draft.mark,
			onInput: (e) => commit("markScale", safeMarkScale(Number(e.target.value))),
			style: {
				width: "180px",
				accentColor: "var(--endfield-focus)",
				opacity: draft.mark ? 1 : .5
			}
		}), h("span", {
			key: "val",
			style: {
				fontFamily: "var(--ds-font-family-code)",
				fontSize: "12px",
				color: "var(--dsw-alias-label-secondary)"
			}
		}, `${draft.markScale.toFixed(2)}x`)]);
		const markOpacityRow = row("Opacity", "How strongly the mark prints. It paints over the transcript, so this is the knob between \"watermark\" and \"stain\".", [h("input", {
			key: "range",
			type: "range",
			min: 0,
			max: .6,
			step: .01,
			value: draft.markOpacity,
			disabled: !draft.mark,
			onInput: (e) => commit("markOpacity", safeMarkOpacity(Number(e.target.value))),
			style: {
				width: "180px",
				accentColor: "var(--endfield-focus)",
				opacity: draft.mark ? 1 : .5
			}
		}), h("span", {
			key: "val",
			style: {
				fontFamily: "var(--ds-font-family-code)",
				fontSize: "12px",
				color: "var(--dsw-alias-label-secondary)"
			}
		}, draft.markOpacity.toFixed(2))]);
		return h("div", { style: {
			display: "grid",
			gap: "0",
			padding: "0 0 24px"
		} }, h("p", { style: {
			margin: "0 0 8px",
			fontSize: "12px",
			lineHeight: "18px",
			color: "var(--dsw-alias-label-tertiary)"
		} }, "Changes apply immediately and are stored in the Harness settings document."), missing ? h("p", { style: {
			margin: "0 0 8px",
			fontSize: "12px",
			color: "var(--dsw-alias-state-warn-primary)"
		} }, "No durable settings service is composed, so nothing here can be saved.") : null, accentRow, tintRow, surfaceRow, bloomRow, radiusRow, prefixRow, h("p", {
			key: "fx",
			style: {
				margin: "20px 0 0",
				fontSize: "12px",
				lineHeight: "18px",
				color: "var(--dsw-alias-label-tertiary)"
			}
		}, "Page effects — three independent treatments, each in its own zone. Off by default; any combination is safe."), headerLightRow, markRow, markArtworkRow, markImageRow, markOrientationRow, markAnchorRow, markScaleRow, markOpacityRow, dotRow, error ? h("p", { style: {
			margin: "10px 0 0",
			fontSize: "12px",
			color: "var(--dsw-alias-state-error-primary)"
		} }, `Save failed: ${error}`) : null, h("div", { style: {
			marginTop: "16px",
			display: "flex",
			gap: "8px"
		} }, pill({
			children: "Reset to defaults",
			disabled: missing,
			onClick: () => {
				commit("accent", SKIN_SETTINGS_DEFAULTS.accent);
				commit("tint", SKIN_SETTINGS_DEFAULTS.tint);
				commit("surfaceFill", SKIN_SETTINGS_DEFAULTS.surfaceFill);
				commit("bloom", SKIN_SETTINGS_DEFAULTS.bloom);
				commit("cornerRadius", SKIN_SETTINGS_DEFAULTS.cornerRadius);
				commit("labelPrefix", SKIN_SETTINGS_DEFAULTS.labelPrefix);
				commit("headerLight", SKIN_SETTINGS_DEFAULTS.headerLight);
				commit("mark", SKIN_SETTINGS_DEFAULTS.mark);
				commit("dotBlock", SKIN_SETTINGS_DEFAULTS.dotBlock);
				commit("markOrientation", SKIN_SETTINGS_DEFAULTS.markOrientation);
				commit("markAnchor", SKIN_SETTINGS_DEFAULTS.markAnchor);
				commit("markOpacity", SKIN_SETTINGS_DEFAULTS.markOpacity);
				commit("markScale", SKIN_SETTINGS_DEFAULTS.markScale);
				commit("markPlate", SKIN_SETTINGS_DEFAULTS.markPlate);
				commit("markImage", SKIN_SETTINGS_DEFAULTS.markImage);
			}
		})));
	}
	/**
	* The component handed to the slot ledger. The shell gives a settings section
	* no injected data face, so the scope is captured here and passed as an
	* ordinary prop — and `SkinSettingsView` is then rendered by React rather than
	* called, which is what keeps its hooks legal.
	*/
	return function SkinSectionScope(props) {
		return h(SkinSettingsView, {
			...props,
			scope: props.scope
		});
	};
}
//#endregion
//#region src/client/sidebar-scrollbar.ts
/**
* Reveal-on-demand for the sidebar column's scrollbar.
*
* The decor layer re-enables the bar the shell keeps hidden on this viewport
* (section 9a), but a strip that is painted at rest competes with the column's
* own rows: a rail of workspaces does not need a permanent grey stripe. This
* module keeps the BAR -- the geometry, the reserved track, the hit target --
* and makes only its ink conditional:
*
*   - the pointer is on the bar's strip. It is the whole strip, not the thumb:
*     the thumb is transparent at rest, so it cannot also be the only hit
*     target, or the first hover would have to land on an invisible 5px box at
*     an unknown y;
*   - the column, or the session list inside it, is scrolling -- and for one
*     linger window after the last scroll event, so the thumb does not blink
*     out from under a wheel gesture that pauses between notches.
*
* The shell already does something similar to the whole column (`.quietBars`,
* pointer-in-column, 2000ms linger). This is the narrower reading: the bar
* answers the pointer that is already on it, plus motion.
*
* Both states are attributes on the viewport element itself, because that is
* the element the decor rule keys on, and because React replaces it when the
* sidebar collapses or expands -- so the element is re-resolved per event
* instead of being captured. The listeners sit on the document: scroll does not
* bubble, and the column's inner scrollers must reach the same viewport.
*/
/** The shell's own hook for the expanded sidebar viewport (SidebarRoot.tsx). */
const VIEWPORT_SELECTOR = "[data-sidebar-scrollport]";
/** Set while the pointer is on the bar strip. The decor sheet keys the thumb on it. */
const HOVER_ATTRIBUTE = "data-endfield-bar-hover";
/** Set while the column or its list is scrolling; removed after the linger. */
const SCROLL_ATTRIBUTE = "data-endfield-scrolling";
/** How long the thumb stays drawn after the last scroll event. */
const SCROLL_LINGER_MS = 800;
/**
* Width of the hover strip, from the viewport's right edge inwards.
*
* Wider than the bar itself on purpose: the session list is inset from the
* column's edge (its own 5px bar sits about 6px inside), so an exactly-5px
* target would make the list's bar hover-unreachable, and the strip also has to
* absorb the couple of pixels between the viewport's edge and the column's.
*/
const HOVER_STRIP_PX = 12;
/**
* Floor between two lookups of the viewport while the sidebar is collapsed.
*
* The rail has no `data-sidebar-scrollport`, so a naive controller would run one
* document-wide selector on every pointermove just to keep finding nothing. The
* negative result is cached for this window; the scroll path never needs it (it
* resolves the viewport from the event target), so a late hover only ever costs
* a quarter second.
*/
const LOOKUP_INTERVAL_MS = 250;
/**
* Install the reveal controller.
* @returns a disposer that removes the listeners, the pending linger and both
* attributes, so an unload or an HMR reload leaves no marks behind.
*/
function installSidebarBarReveal() {
	if (typeof document === "undefined" || typeof document.addEventListener !== "function") return () => {};
	const state = {
		hovered: null,
		scrolling: null,
		timer: void 0
	};
	let cached = null;
	let lastLookup = 0;
	const viewport = () => {
		if (cached !== null && cached.isConnected) return cached;
		const now = Date.now();
		if (cached === null && now - lastLookup < LOOKUP_INTERVAL_MS) return null;
		lastLookup = now;
		const found = document.querySelector(VIEWPORT_SELECTOR);
		cached = found === null ? null : found;
		return cached;
	};
	const setHovered = (next) => {
		if (state.hovered === next) return;
		state.hovered?.removeAttribute(HOVER_ATTRIBUTE);
		state.hovered = next;
		next?.setAttribute(HOVER_ATTRIBUTE, "");
	};
	const stopLinger = () => {
		if (state.timer === void 0) return;
		clearTimeout(state.timer);
		state.timer = void 0;
	};
	const markScrolling = (area) => {
		if (state.scrolling !== area) {
			state.scrolling?.removeAttribute(SCROLL_ATTRIBUTE);
			state.scrolling = area;
		}
		area.setAttribute(SCROLL_ATTRIBUTE, "");
		stopLinger();
		state.timer = setTimeout(() => {
			state.timer = void 0;
			state.scrolling?.removeAttribute(SCROLL_ATTRIBUTE);
			state.scrolling = null;
		}, SCROLL_LINGER_MS);
	};
	const onScroll = (event) => {
		const target = event.target;
		if (target === null || typeof target.closest !== "function") return;
		const area = target.closest(VIEWPORT_SELECTOR);
		if (area === null) return;
		markScrolling(area);
	};
	const onPointerMove = (event) => {
		const area = viewport();
		if (area === null) {
			setHovered(null);
			return;
		}
		const rect = area.getBoundingClientRect();
		const insideY = event.clientY >= rect.top && event.clientY <= rect.bottom;
		const fromRight = rect.right - event.clientX;
		setHovered(insideY && fromRight >= -3 && fromRight <= HOVER_STRIP_PX ? area : null);
	};
	const onPointerLeave = () => setHovered(null);
	document.addEventListener("scroll", onScroll, true);
	document.addEventListener("pointermove", onPointerMove, { passive: true });
	document.addEventListener("pointerleave", onPointerLeave);
	return () => {
		document.removeEventListener("scroll", onScroll, true);
		document.removeEventListener("pointermove", onPointerMove);
		document.removeEventListener("pointerleave", onPointerLeave);
		stopLinger();
		state.hovered?.removeAttribute(HOVER_ATTRIBUTE);
		state.scrolling?.removeAttribute(SCROLL_ATTRIBUTE);
		state.hovered = null;
		state.scrolling = null;
		cached = null;
	};
}
//#endregion
//#region src/client/index.ts
/**
* Browser half of dsh-skin-endfield.
*
* Strategy: override design tokens through the official theme seam, then layer
* a small decor stylesheet on top. No component is replaced, no class name is
* referenced, and no Cordis service is provided — the whole skin is additive
* and unloads cleanly.
*
* Why `overrideTokens` and not `register`:
*   - `overrideTokens(source, tokens)` stacks a partial layer on top of the
*     user's *current* light/dark preference and is undone precisely on unload;
*   - `register({ id, colorScheme, tokens })` creates a third-party theme id
*     that never persists and never appears in the Appearance row.
*
* The only value import below is `react`, which the shell seeds in its static
* module table. Everything else the slot ledger and the settings scope need is
* reached as an injected *service*: the client module system rejects any bundle
* requiring a package outside that baseline, so importing the settings base
* package here would abort the whole web boot.
*
* The palette itself is settings-dependent, so the token layer is (re-)laid by
* the settings subscription below rather than once at apply time — a colour
* change is a re-composition, not a reload.
*/
const name = "dsh-skin-endfield";
/**
* Cordis services this bundle waits for. `slots` is the ledger the Skin settings
* page registers into, `configForms` is the settings-form service the palette
* reads its stored values from, and `theme` provides `ctx.theme`. All three are
* shipped by the shell's own composition, so listing them is a wiring statement,
* not a new dependency.
*
* 0.1.7 用 `configForms` 取代了已删除的 `settingsScope`；名字不换的话这个 entry
* 会永远 pending，而一个 pending 的 client entry 就让整个 web boot 拒绝挂载。
*/
const inject = [
	"theme",
	"slots",
	"configForms"
];
const PLUGIN_ID = "dsh-skin-endfield";
/**
* Every stylesheet must carry `data-plugin`, otherwise the HMR receiver cannot
* recognise it as ours and will not remove it on reload/disable. Sheets that
* belong to one logical unit also carry `data-plugin-css` for attribution.
*/
function injectStyle(name, css) {
	const tag = document.createElement("style");
	tag.dataset.plugin = PLUGIN_ID;
	tag.dataset.pluginCss = `${PLUGIN_ID}/${name}`;
	tag.textContent = css;
	document.head.appendChild(tag);
	return () => {
		tag.remove();
	};
}
function apply(ctx) {
	ctx.effect(() => injectStyle("fonts.css", endfieldFontFace), `${PLUGIN_ID}: fonts`);
	ctx.effect(() => injectStyle("globals.css", endfieldGlobals), `${PLUGIN_ID}: globals`);
	ctx.effect(() => injectStyle("decor.css", endfieldDecor), `${PLUGIN_ID}: decor`);
	ctx.effect(() => installSidebarBarReveal(), `${PLUGIN_ID}: sidebar scrollbar reveal`);
	const scope = ctx.configForms?.get(SKIN_SETTINGS_NAMESPACE);
	const applySection = (section) => applySkinSettings(section, ctx.theme);
	if (scope === void 0) {
		ctx.logger?.warn?.(`${PLUGIN_ID}: no settings scope — running on built-in defaults`);
		ctx.effect(() => {
			applySection(void 0);
			return clearSkinSettings;
		}, `${PLUGIN_ID}: default palette`);
	} else ctx.effect(() => {
		const read = () => {
			try {
				return scope.getSnapshot().value;
			} catch {
				return;
			}
		};
		const sync = () => applySection(read());
		sync();
		const unsubscribe = scope.subscribe(sync);
		return () => {
			unsubscribe();
			clearSkinSettings();
		};
	}, `${PLUGIN_ID}: settings -> palette + css variables`);
	const slots = ctx.slots;
	if (slots === void 0) {
		ctx.logger?.warn?.(`${PLUGIN_ID}: no slot ledger — the Skin settings page is not registered`);
		return;
	}
	const SkinSection = createSkinSection(react.default);
	const SkinSectionBound = (props) => react.default.createElement(SkinSection, {
		...props,
		scope
	});
	slots.inject("settings.section", () => slots.register({
		name: "settings.section",
		id: "skin-endfield",
		order: 60,
		label: () => "Endfield Skin"
	}, SkinSectionBound));
}
//#endregion
exports.apply = apply;
exports.inject = inject;
exports.name = name;

return module.exports; } });
//# sourceMappingURL=client.js.map