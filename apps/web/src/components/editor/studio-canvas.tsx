"use client";

import { draftMusic } from "./draft-music";
import { uploadId } from "@sayhello/engine/music";

import { isEditorialKey, type EditorialKey } from "@/lib/studio-sections";

// Canvas-First Studio: double-buffered iframe (0% nháy) + sửa chữ/ảnh trực tiếp tại chỗ.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { lunarText } from "@sayhello/engine/lunar";
import type { LivePreviewPayload } from "./live-preview";
import { readSceneIndex, type SceneEntry } from "./scene-index";
import { listDraftPhotos, putDraftPhoto } from "./photos/draft-photos";
import { observeCover, type CoverFrame } from "./photos/cover-fit";
import { framedBlob } from "./photos/frame-blob";
import { arrangeDraftPhotos, type PhotoPlacement } from "./draft-history";
import { compressImage, prepareDraftImage } from "./photos/image-tools";
import { uploadInvitePhotoForRole } from "./photos/use-photo-upload";
import {
  suggestionsForField,
  inlineLimits,
  type InlineEditSession,
  type InlineFieldKey,
} from "./studio-types";
import { WheelTimePicker } from "./wheel-time-picker";



const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type PhotoRole = "" | "hero" | "bride" | "groom" | "thanks";

type BridgeHints = {
  groom: string;
  bride: string;
  groomFull: string;
  brideFull: string;
  brideFirst: boolean;
  mainIndex: number;
  sampleSchedule: boolean;
  mainEventIso: string;
  separateCountdown: boolean;
  rsvpLead: string;
  thanks: string;
  letter: string;
  ceremonies: { eventTitle: string; venue: string; address: string }[];
  eventTitles: string[];
  venues: string[];
  addresses: string[];
};

type BufferState = {
  payload: LivePreviewPayload;
  guestPreview: boolean;
  slotId: number;
  html: string;
  key: string;
};

type StudioCanvasProps = {
  onCoverFrame: (frame?: CoverFrame) => void;
  onSections: (entries: SceneEntry[]) => void;
  destination: SceneEntry | null;
  placements?: PhotoPlacement[];
  setPlacements: (items: PhotoPlacement[], addedId: string, replacing: boolean) => void;
  starting: boolean;
  payload: LivePreviewPayload;
  defaultHost?: string;
  defaultVoice?: string;
  themeName: string;
  missingCount: number;
  onQuickEdit: () => void;
  structuralVersion: number;
  readOnly?: boolean;
  comparing?: boolean;
  onInlineCommit: (field: InlineFieldKey, value: string, eventIndex?: number) => void;
  onCoupleCommit?: (groom: string, bride: string) => void;
  onDateCommit?: (iso: string, eventIndex?: number) => void;
  studioRevision?: string;
  onPhotosUpdated?: () => void;
  onOpenSheet: (sheet: EditorialKey | "monogram" | "events" | "photos" | "bank" | "music", eventIndex?: number) => void;
  onOpenedChange?: (opened: boolean) => void;
  onUndoRequest?: () => void;
  onRedoRequest?: () => void;
  onInlineActiveChange?: (active: boolean) => void;
  coverSignal?: number;
  openSignal?: number;
  coupleSignal?: number;
  cancelSignal?: number;
};

function scaleCssLength(value: string, factor: number): string {
  if (!value || factor === 1) return value;
  const trimmed = value.trim();
  if (!trimmed.endsWith("px")) return value;
  const num = parseFloat(trimmed);
  if (!Number.isFinite(num)) return value;
  if (num === 0) return "0px";
  return `${num / factor}px`;
}

function buildBridgeScript(
  slotId: number,
  init: { opened: boolean; scrollY: number; anchor?: string; guest: string; hints: BridgeHints; readOnly?: boolean }
): string {
  const safe = JSON.stringify({ slotId, ...init }).replace(/</g, "\\u003c");
  return `<script data-sh-studio-bridge>(function(){
  var cfg = ${safe};
  var readOnly = Boolean(cfg.readOnly);
  var initialTopic = document.documentElement.dataset.topic || "";
  var nodeCounter = 0;
  var hoverEl = null;
  var hiddenNode = null;
  var nodesById = Object.create(null);
  var photosByKey = Object.create(null);
  var photoCounter = 0;
  var originalValues = Object.create(null);
  var inlineStartAt = 0;
  var inlineStartScrollY = 0;

  function post(payload){
    payload.slotId = cfg.slotId;
    try { window.parent.postMessage(payload, "*"); } catch(_){}
  }

  function collectFontLinks(){
    var links = [];
    var seen = Object.create(null);
    document.querySelectorAll('link[rel="stylesheet"]').forEach(function(link){
      var href = link.href || link.getAttribute("href") || "";
      if(href && !seen[href]){
        seen[href] = true;
        links.push(href);
      }
    });
    return links;
  }

  function resolveCssUrls(cssText, baseUrl){
    return cssText.replace(/url\\(([^)]+)\\)/g, function(full, raw){
      var clean = raw.trim().replace(/^['"]|['"]$/g, "");
      if(!clean || /^(data:|blob:|https?:)/i.test(clean)) return full;
      try { return 'url("' + new URL(clean, baseUrl).href + '")'; } catch(_){ return full; }
    });
  }

  // Thu thập toàn bộ @font-face (cả font cục bộ .woff2 như Invitation/Autograph!) để overlay không bao giờ đổi font hay tăng size
  function collectFontFaces(){
    var rules = [];
    var seen = Object.create(null);
    Array.prototype.forEach.call(document.styleSheets, function(sheet){
      var base = sheet.href || location.href;
      var list;
      try { list = sheet.cssRules; } catch(_){ return; }
      if(!list) return;
      Array.prototype.forEach.call(list, function(rule){
        if(rule.type === 5){
          var txt = resolveCssUrls(rule.cssText, base);
          if(!seen[txt]){ seen[txt] = true; rules.push(txt); }
        }
      });
    });
    return rules;
  }

  function pad2(n){ return String(n).padStart(2, "0"); }
  var WD = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  var EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function updateCountdownDom(iso, secondary){
    if(cfg.hints.separateCountdown && !secondary) return;
    var targetIso = iso.length === 16 ? iso + ":00+07:00" : iso;
    var ms = Date.parse(targetIso) - Date.now();
    document.querySelectorAll("[data-sh=countdown], .sh-cd").forEach(function(el){
      el.dataset.target = targetIso;
      if(Number.isNaN(ms) || ms <= 0) return;
      el.classList.remove("is-done");
      var vals = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60];
      el.querySelectorAll("[data-u]").forEach(function(b){
        var idx = Number(b.getAttribute("data-u"));
        if(Number.isFinite(idx) && vals[idx] !== undefined){
          b.textContent = pad2(vals[idx]);
        }
      });
    });
  }

  function updateCalendarDom(year, month, day){
    var total = new Date(Date.UTC(year, month, 0)).getUTCDate();
    var lead = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
    var safeDay = Math.max(1, Math.min(total, day));
    document.querySelectorAll(".sh-cal").forEach(function(fig){
      var cap = fig.querySelector("figcaption");
      if(cap) cap.textContent = "Tháng " + month + " năm " + year;
      var grid = fig.querySelector(".sh-cal-grid");
      if(!grid) return;
      var heads = Array.prototype.slice.call(grid.querySelectorAll("b"));
      grid.innerHTML = "";
      heads.forEach(function(b){ grid.appendChild(b); });
      for(var i = 0; i < lead; i++){
        grid.appendChild(document.createElement("span"));
      }
      for(var d = 1; d <= total; d++){
        var sp = document.createElement("span");
        if(d === safeDay){
          sp.className = "is-day";
          sp.setAttribute("aria-label", "Ngày cưới, " + safeDay + " tháng " + month);
          var ic = document.createElement("i");
          ic.textContent = String(d);
          sp.appendChild(ic);
        } else {
          sp.textContent = String(d);
        }
        grid.appendChild(sp);
      }
      fig.dataset.shYear = String(year);
      fig.dataset.shMonth = String(month);
      fig.dataset.shDay = String(safeDay);
    });
  }

  function updateDateTimeDom(iso, lunar, eventIndex, countdown){
    var dm = /^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2})/.exec(iso || "");
    if(!dm) return;
    var year = Number(dm[1]);
    var month = Number(dm[2]);
    var day = Number(dm[3]);
    var hour = Number(dm[4]);
    var minute = Number(dm[5]);
    var total = new Date(Date.UTC(year, month, 0)).getUTCDate();
    var safeDay = Math.max(1, Math.min(total, day));
    var wd = new Date(Date.UTC(year, month - 1, safeDay)).getUTCDay();
    var weekday = WD[wd] || "";
    var ngayDuStr = weekday + ", " + safeDay + " tháng " + month + " năm " + year;
    var ngayDuFullStr = weekday + ", ngày " + safeDay + " tháng " + month + " năm " + year;
    var ngaySoStr = pad2(safeDay) + " · " + pad2(month) + " · " + year;
    var gioStr = minute ? (hour + " giờ " + pad2(minute)) : (hour + " giờ");
    var mainIdx = Number.isFinite(cfg.hints.mainIndex) ? cfg.hints.mainIndex : 0;

    var secondary = Number.isInteger(eventIndex) && eventIndex !== mainIdx;
    if(secondary){
      mainIdx = eventIndex;
      if(countdown) updateCountdownDom(iso, true);
    } else {
    cfg.hints.mainEventIso = iso.slice(0, 16);
    updateCalendarDom(year, month, safeDay);
    updateCountdownDom(iso);

    // phong-thu [data-o=...]
    document.querySelectorAll('[data-o="ngay"]').forEach(function(el){ el.textContent = ngaySoStr; });
    document.querySelectorAll('[data-o="du"]').forEach(function(el){ el.textContent = ngayDuFullStr; });
    document.querySelectorAll('[data-o="thu"]').forEach(function(el){ el.textContent = weekday; });
    document.querySelectorAll('[data-o="gio"]').forEach(function(el){ el.textContent = gioStr; });
    document.querySelectorAll(".khoi-ngay").forEach(function(el){
      var spans = el.querySelectorAll("span");
      var b = el.querySelector("b");
      if(spans[0]) spans[0].textContent = weekday;
      if(b) b.textContent = String(safeDay);
      if(spans[1]) spans[1].innerHTML = "Tháng " + month + "<br>" + year;
    });
    }
    var mainBuu = (!secondary && document.querySelector(".buoi-o.chinh .buu-thiep")) ||
      document.querySelector('.buoi-o[data-ev="' + mainIdx + '"] .buu-thiep') ||
      (!secondary && document.querySelector(".buu-thiep"));
    if(mainBuu){
      var tb = mainBuu.querySelector(".tem b");
      var ts = mainBuu.querySelector(".tem small");
      if(tb) tb.textContent = pad2(safeDay);
      if(ts) ts.textContent = "Th. " + month;
      var gioEl = mainBuu.querySelector(".gio");
      if(gioEl) gioEl.textContent = gioStr;
      var thuEl = mainBuu.querySelector(".thu");
      if(thuEl) thuEl.textContent = ngayDuFullStr;
      var amEl = mainBuu.querySelector(".am");
      if(amEl && lunar) amEl.textContent = lunar;
    }

    // botanical-pressed-wildflower & paper-invitation
    if(!secondary) document.querySelectorAll(".bf-face-date").forEach(function(el){ el.textContent = ngayDuStr; });
    if(!secondary) document.querySelectorAll(".bf-date.is-main").forEach(function(el){
      var ps = el.querySelectorAll("p");
      if(ps[0]) ps[0].textContent = ngayDuStr;
      if(ps.length >= 3 && ps[1]) ps[1].textContent = gioStr;
    });
    var bfMainEv = document.querySelector('.bf-ev[data-ev="' + mainIdx + '"]') || (!secondary && document.querySelector(".bf-ev"));
    if(bfMainEv){
      var bfTime = bfMainEv.querySelector(".bf-ev-time");
      if(bfTime){
        bfTime.textContent = bfTime.textContent.indexOf("·") >= 0 ? (ngayDuStr + " · " + gioStr) : ngayDuStr;
      }
      var bfLunar = bfMainEv.querySelector(".bf-ev-lunar");
      if(bfLunar && lunar) bfLunar.textContent = lunar;
    }

    // stitch
    if(!secondary) document.querySelectorAll(".st-date").forEach(function(btn){
      var first = btn.querySelector("span");
      if(first) first.textContent = ngayDuStr;
      var nextP = btn.nextElementSibling;
      var hasLunar = nextP && nextP.tagName === "P";
      if(hasLunar && lunar) nextP.textContent = lunar;
      var nextStrong = hasLunar ? nextP.nextElementSibling : nextP;
      if(nextStrong && nextStrong.tagName === "STRONG"){
        var partsArr = (nextStrong.textContent || "").split(" · ");
        nextStrong.textContent = partsArr.length > 1 ? (gioStr + " · " + partsArr.slice(1).join(" · ")) : gioStr;
      }
    });
    var stEv = document.querySelector('#lich article[data-ev="' + mainIdx + '"]') || (!secondary && document.querySelector('#lich article[data-ev="0"]'));
    if(stEv){
      var stTime = stEv.querySelector("time");
      if(stTime) stTime.textContent = gioStr + " · " + ngayDuStr;
      if(lunar){
        for(var n = stEv.firstChild; n; n = n.nextSibling){
          if(n.nodeType === 3 && /Nhằm\\s+ngày|ngày\\s+\\d+\\s+tháng/i.test(n.nodeValue || "")){
            n.nodeValue = lunar;
            break;
          }
        }
      }
    }

    // hiyori-b
    var hyTopDate = !secondary && document.querySelector(".hy-top > p");
    if(hyTopDate && /^\\d{4}\\s*\\.\\s*\\d{2}\\s*\\.\\s*\\d{2}$/.test((hyTopDate.textContent || "").trim())){
      hyTopDate.textContent = year + " . " + pad2(month) + " . " + pad2(safeDay);
    }
    var hyMonth = !secondary && document.querySelector(".hy-month");
    if(hyMonth && EN_MONTHS[month - 1]) hyMonth.textContent = EN_MONTHS[month - 1];
    var hyEv = document.querySelector('#lich [data-ev="' + mainIdx + '"] .hy-row') || (!secondary && document.querySelector('#lich [data-ev="0"] .hy-row'));
    if(hyEv){
      var hyTime = hyEv.querySelector("time");
      if(hyTime) hyTime.textContent = gioStr;
      var hySmall = hyEv.querySelector("small");
      if(hySmall) hySmall.textContent = ngayDuStr;
    }
  }

  function parseCalState(fig){
    var cap = fig.querySelector("figcaption");
    var m = cap ? /Tháng\\s*(\\d+)\\s*năm\\s*(\\d{4})/i.exec(cap.textContent || "") : null;
    var cd = document.querySelector("[data-sh=countdown], .sh-cd");
    var tm = /^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2})/.exec(cfg.hints.mainEventIso || cd?.dataset.target || "");
    var year = m ? Number(m[2]) : (tm ? Number(tm[1]) : 2027);
    var month = m ? Number(m[1]) : (tm ? Number(tm[2]) : 1);
    var dayEl = fig.querySelector(".is-day");
    var day = dayEl ? Number((dayEl.textContent || "").trim()) : (tm ? Number(tm[3]) : 1);
    var hour = tm ? Number(tm[4]) : 9;
    var minute = tm ? Number(tm[5]) : 0;
    return { year: year, month: month, day: day, hour: hour, minute: minute };
  }

  function applyGuest(g){
    window.__sayhello?.applyGuest?.(g || "");
  }

  function fieldText(el){
    if(!el.querySelector("br")) return el.textContent || "";
    var copy = el.cloneNode(true);
    copy.querySelectorAll("br").forEach(function(br){ br.replaceWith("\\n"); });
    return copy.textContent || "";
  }

  var boundFields = new WeakMap();
  function classifyText(el){
    if(boundFields.has(el)) return boundFields.get(el);
    var text = fieldText(el).replace(/\\s+/g, " ").trim();
    if(!text || text.length > 800) return null;
    var low = text.toLowerCase();
    var h = cfg.hints;
    var eventCard = el.closest("[data-ev]");
    if(eventCard && !h.sampleSchedule && !el.closest("form")){
      var index = Number(eventCard.dataset.ev);
      var ceremony = h.ceremonies[index];
      if(!ceremony) return null;
      var labels = { eventTitle: "Tên buổi lễ", venue: "Địa điểm", address: "Địa chỉ" };
      var matches = Object.keys(labels).filter(function(key){
        return (ceremony[key] || "").normalize("NFC").trim().replace(/\\s+/g, " ").toLowerCase() === low.normalize("NFC");
      });
      if(matches.length !== 1) return null;
      return { field: matches[0], label: labels[matches[0]], multiline: false, eventIndex: index };
    }
    if(h.groom && low === h.groom.toLowerCase()) return { field: "groom", label: "Tên chú rể", multiline: false };
    if(h.bride && low === h.bride.toLowerCase()) return { field: "bride", label: "Tên cô dâu", multiline: false };
    var scene = el.closest("[data-scene],section[id]");
    var sKey = scene ? ((scene.getAttribute("data-scene") || "") + " " + (scene.id || "")).toLowerCase() : "";
    var copyFields = [
      { field: "rsvpLead", label: "Lời mời xác nhận", local: /rsvp|xac-nhan/.test(sKey) },
      { field: "thanks", label: "Lời cảm ơn", local: /thank|closing|cam-on/.test(sKey) },
      { field: "letter", label: "Lời nhắn", local: /letter|thu-ngo/.test(sKey) }
    ];
    var matches = copyFields.filter(function(item){
      return h[item.field] && h[item.field].replace(/\\s+/g, " ").trim().toLowerCase() === low;
    });
    var copy = matches.find(function(item){ return item.local; }) || matches[0];
    if(copy) return { field: copy.field, label: copy.label, multiline: true };
    if(h.eventTitles.some(function(t){ return t && low === t.toLowerCase(); })) return { field: "eventTitle", label: "Tên buổi lễ", multiline: false };
    if(h.venues.some(function(v){ return v && low === v.toLowerCase(); })) return { field: "venue", label: "Địa điểm", multiline: false };
    if(h.addresses.some(function(a){ return a && low === a.toLowerCase(); })) return { field: "address", label: "Địa chỉ", multiline: false };

    if(/rsvp/.test(sKey) && el.tagName === "P") return { field: "rsvpLead", label: "Lời mời xác nhận", multiline: true };
    if(/thank|closing/.test(sKey) && (el.tagName === "P" || el.tagName === "BLOCKQUOTE")) return { field: "thanks", label: "Lời cảm ơn", multiline: true };
    if(/letter/.test(sKey) && el.tagName === "P") return { field: "letter", label: "Lời nhắn", multiline: true };
    if(/event|venue|time|detail/.test(sKey) && /H[1-4]/.test(el.tagName)) return { field: "eventTitle", label: "Tên buổi lễ", multiline: false };
    return null;
  }

  function isCoupleHeading(el){
    if(!el || !cfg.hints.groom || !cfg.hints.bride) return false;
    var t = (el.textContent || "").replace(/\\s+/g, " ").toLowerCase();
    return t.indexOf(cfg.hints.groom.toLowerCase()) >= 0 && t.indexOf(cfg.hints.bride.toLowerCase()) >= 0 && t.length <= 90;
  }

  function isFullNamesParagraph(el){
    if(!el || el.tagName !== "P") return false;
    if(el.closest(".bf-intro") && el.previousElementSibling && el.previousElementSibling.classList.contains("bf-label")) return true;
    var txt = (el.textContent || "").replace(/\\s+/g, " ").trim();
    if(!txt || txt.length > 90 || txt.indexOf("&") < 0) return false;
    var low = txt.toLowerCase();
    if(cfg.hints.groomFull && cfg.hints.brideFull && low.indexOf(cfg.hints.groomFull.toLowerCase()) >= 0 && low.indexOf(cfg.hints.brideFull.toLowerCase()) >= 0) return true;
    if(el.closest("#loi-moi") && cfg.hints.groom && cfg.hints.bride && low.indexOf(cfg.hints.groom.toLowerCase()) >= 0 && low.indexOf(cfg.hints.bride.toLowerCase()) >= 0) return true;
    return false;
  }

  function isDecorativeImage(img){
    if(!img || !img.closest) return true;
    if(img.closest("[data-sh=fx],[data-sh=music],.sh-gate,[data-sh=qr],.photo-strip-thumbs,[data-clone='1'],.hoa,.sap,.bf-medallion,[aria-hidden='true']")) return true;
    var src = (img.getAttribute("src") || "").toLowerCase();
    if(src.indexOf("/art/") >= 0 || /^art\\//.test(src)) return true;
    return false;
  }

  function resolveOriginalStripImg(img){
    var cloneFig = img && img.closest ? img.closest('.photo-strip-track figure[data-clone="1"]') : null;
    if(!cloneFig) return img;
    var idx = cloneFig.getAttribute("data-photo-index");
    if(idx === null) return null;
    var orig = document.querySelector('.photo-strip-track figure[data-photo-index="' + idx + '"]:not([data-clone="1"]) img');
    return orig || null;
  }

  function detectPhotoRole(img){
    if(!img || !img.closest) return "";
    var explicit = img.getAttribute("data-role");
    if(explicit === "hero" || explicit === "bride" || explicit === "groom" || explicit === "thanks") return explicit;
    if(img.classList.contains("ss-end") || img.closest("#cam-on, .p-cam-on, .pb-cuoi, .bf-thanks-fig, .ss-end, .hy-end")){
      return "thanks";
    }
    var portraitCard = img.closest(".chan-dung, .nguoi, .sk-portrait, .sk-couple-grid figure, [data-portrait]");
    if(portraitCard){
      var labelNode = portraitCard.querySelector(".tieu-nho, .sk-kicker, .kicker, h3, figcaption");
      var hintText = ((labelNode ? labelNode.textContent : "") + " " + (img.getAttribute("alt") || "")).toLowerCase();
      if(/cô dâu|bride/.test(hintText) && !/chú rể|groom/.test(hintText)) return "bride";
      if(/chú rể|groom/.test(hintText)) return "groom";
      var fullCard = (portraitCard.textContent || "").toLowerCase();
      if(/cô dâu|bride/.test(fullCard) && !/chú rể|groom/.test(fullCard)) return "bride";
      if(/chú rể|groom/.test(fullCard)) return "groom";
    }
    if(img.closest(".hy-art, .pb-anh, .dau-bi, .bf-hero-wrap, .cn-scroll, .st-intro, [data-hero], #loi-moi, #sanh")){
      return "hero";
    }
    return "";
  }

  function mirrorPhotoToClones(img, url, oldSrc){
    if(!img || !url) return;
    var hyArt = img.closest(".hy-art");
    if(hyArt) hyArt.classList.add("photo");
    var stripFig = img.closest(".photo-strip-track figure[data-photo-index]");
    if(stripFig){
      var idx = stripFig.getAttribute("data-photo-index");
      if(idx !== null){
        document.querySelectorAll('.photo-strip-track figure[data-clone="1"][data-photo-index="' + idx + '"] img').forEach(function(cl){
          cl.removeAttribute("srcset");
          cl.src = url;
        });
        var thumbBtns = document.querySelectorAll(".photo-strip-thumbs button img");
        var thumbImg = thumbBtns[Number(idx)];
        if(thumbImg){
          thumbImg.removeAttribute("srcset");
          thumbImg.src = url;
        }
      }
    }
    if(oldSrc){
      document.querySelectorAll('[data-clone="1"] img, .photo-strip-thumbs img').forEach(function(cl){
        if(cl.getAttribute("src") === oldSrc || cl.src === oldSrc){
          cl.removeAttribute("srcset");
          cl.src = url;
        }
      });
    }
  }

  var PHOTO_WRAP_SELECTOR = ".sh-photo,.sh-gallery-item,[data-photo],.hy-art,.pb-anh,.pb-cuoi,.khung-anh,.anh,.chan-dung,.noi-anh,.con-tem,.thx-xen,.bf-hero-wrap,.bf-tile,.bf-thanks-fig,.cn-scroll";
  var EXCLUDED_EDIT_SELECTOR = '[data-sh=fx],[data-sh=music],[data-skip],.sh-quick-btn,#sh-quick,form input,form textarea,form button,form select,.hy-stamp,.hy-colors,.hy-answers,.hy-art small,.photo-strip-thumbs,.photo-strip-nav,[data-no-zoom],.cn-bloom button,canvas,.bf-scratch-ui,.bf-scratch-btn,[data-bf-ritual],.bf-answers,.bf-replay,.hoop,.st-patch button,[aria-hidden="true"],.sap,.hoa,.lua,.no,.pb-long,.pb-tui,.pb-nap,.dau-buu,.chi,.ngan,.pt-return';
  var DATE_CLICK_SELECTOR = '.st-date,.bf-date,.bf-ev-time,.bf-ev-lunar,.bf-face-date,.dau-noi,.mat-le,.khoi-ngay,.buu-thiep .gio,.buu-thiep .thu,.buu-thiep .tem';

  function isDateClickNode(raw){
    if(!raw || !raw.closest) return false;
    if(raw.closest("#lich [data-ev] .hy-row time,#lich [data-ev] .hy-row small")) return true;
    if(raw.closest(DATE_CLICK_SELECTOR)) return true;
    var p = raw.closest("p, time");
    if(p && p.previousElementSibling && p.previousElementSibling.classList && p.previousElementSibling.classList.contains("st-date")) return true;
    if(p && p.tagName === "TIME" && p.closest('#lich article[data-ev]')) return true;
    return false;
  }

  function editableTarget(raw){
    if(!raw || !raw.closest) return null;
    if(readOnly) return null;
    if(raw.closest(EXCLUDED_EDIT_SELECTOR)) return null;
    if(isDateClickNode(raw)) return null;
    // Cho phép chạm trực tiếp vào ảnh album dù nằm trong <button> / <a> mở lightbox
    if(raw.tagName === "IMG"){
      var resolvedImg = resolveOriginalStripImg(raw);
      return resolvedImg && !isDecorativeImage(resolvedImg) ? resolvedImg : null;
    }
    var photoWrap = raw.closest(PHOTO_WRAP_SELECTOR);
    if(photoWrap && !raw.closest('a,button,[role="button"],[data-sh="quick-open"]')){
      var img = photoWrap.querySelector("img");
      var resolvedWrapImg = resolveOriginalStripImg(img);
      if(resolvedWrapImg && !isDecorativeImage(resolvedWrapImg)) return resolvedWrapImg;
    }
    var protectedCouple = raw.closest(".doi, .ky, .ho-ten, .bf-names, #sanh h1, .st-names h1");
    if(protectedCouple) return protectedCouple;
    if(raw.closest('a,button,[role="button"],[data-sh="quick-open"]')) return null;
    // Không bao giờ mở ô gõ chữ trên lịch tháng, bộ đếm ngược hoặc vùng tên khách mời [data-guest]
    if(raw.closest(".sh-cal, .sh-cd, [data-sh=countdown], [data-guest]")) return null;
    var tag = (raw.tagName || "").toUpperCase();
    // Ưu tiên phần tử lá bên trong tiêu đề ghép (vd. "Minh", "Truc"), nhưng bỏ qua các span tách từng từ (.pt-tu) hoặc dấu "&"
    if((tag === "SPAN" || tag === "EM" || tag === "STRONG" || tag === "B" || tag === "I") && raw.children.length === 0){
      var isWordSplit = raw.classList && raw.classList.contains("pt-tu");
      var leafText = (raw.textContent || "").replace(/\\s+/g, " ").trim();
      if(!isWordSplit && leafText.length > 0 && leafText !== "&" && leafText !== "·" && leafText.length <= 120){
        return raw;
      }
    }
    var el = raw.closest("h1,h2,h3,h4,p,figcaption,blockquote");
    if(!el){
      var span = raw.closest("span,div");
      if(span && span.children.length === 0 && (span.textContent || "").trim().length > 0 && (span.textContent || "").trim().length <= 120){
        el = span;
      }
    }
    if(el && el.querySelector && el.querySelector("[data-guest]")) return null;
    return el;
  }

  function isGateBlocked(el){
    if(document.documentElement.classList.contains("sh-open")) return false;
    return !el.closest(".sh-gate,[data-scene=gate],#gate");
  }

  function clearHover(){
    if(hoverEl){ hoverEl.removeAttribute("data-sh-hover"); hoverEl = null; }
  }

  function rectPayload(el){
    var r = el.getBoundingClientRect();
    var cs = window.getComputedStyle(el);
    var lh = parseFloat(cs.lineHeight);
    var isWrapped = el.getClientRects().length > 1 || (lh > 0 && r.height > lh * 1.38);
    return {
      isWrapped: isWrapped,
      rect: { top: r.top, left: r.left, width: r.width, height: r.height },
      style: {
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        fontStyle: cs.fontStyle,
        fontVariant: cs.fontVariant,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        wordSpacing: cs.wordSpacing,
        textAlign: cs.textAlign,
        textTransform: cs.textTransform,
        textIndent: cs.textIndent,
        whiteSpace: cs.whiteSpace,
        wordBreak: cs.wordBreak,
        overflowWrap: cs.overflowWrap,
        boxSizing: cs.boxSizing,
        paddingTop: cs.paddingTop,
        paddingRight: cs.paddingRight,
        paddingBottom: cs.paddingBottom,
        paddingLeft: cs.paddingLeft,
        color: cs.color
      }
    };
  }

  function ensureInlineVisible(targetRatio){
    if(!hiddenNode) return;
    var r = hiddenNode.getBoundingClientRect();
    var vv = window.visualViewport;
    var vh = (vv && vv.height) || window.innerHeight || 760;
    var desiredRatio = typeof targetRatio === "number" ? targetRatio : 0.25;
    if(r.top < 12 || r.bottom > vh - 72){
      var delta = r.top - Math.max(40, Math.round(vh * desiredRatio));
      if(Math.abs(delta) > 4){
        inlineStartAt = performance.now();
        inlineStartScrollY = window.scrollY || 0;
        try {
          window.scrollBy({ top: delta, behavior: "smooth" });
        } catch(_){
          window.scrollBy(0, delta);
        }
      }
    }
    post({ type: "sh-studio:sync-rect", rect: rectPayload(hiddenNode).rect });
  }

  function assignNodeId(el){
    var id = el.getAttribute("data-sh-nid");
    if(!id){ id = "n" + (++nodeCounter); el.setAttribute("data-sh-nid", id); }
    nodesById[id] = el;
    return id;
  }

  function assignPhotoKey(img){
    var k = img.getAttribute("data-sh-pk");
    if(!k){ k = "p" + (++photoCounter); img.setAttribute("data-sh-pk", k); }
    photosByKey[k] = img;
    return k;
  }

  document.addEventListener("pointermove", function(ev){
    if(readOnly){ clearHover(); return; }
    var el = editableTarget(ev.target);
    if(el && isGateBlocked(el)) el = null;
    if(el && el.tagName !== "IMG" && !classifyText(el) && !isCoupleHeading(el) &&
       !isFullNamesParagraph(el) && !editorialField(ev.target) && !el.closest("[data-ev]")) el = null;
    if(el === hoverEl) return;
    clearHover();
    if(el){
      hoverEl = el;
      hoverEl.setAttribute("data-sh-hover", el.tagName === "IMG" ? "img" : "txt");
    }
  }, true);

  document.addEventListener("pointerleave", clearHover, true);

  document.addEventListener("keydown", function(e){
    if(!(e.metaKey || e.ctrlKey) || e.altKey) return;
    var ae = document.activeElement;
    var tag = ae && ae.tagName ? ae.tagName.toUpperCase() : "";
    if(tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (ae && ae.isContentEditable)) return;
    var k = (e.key || "").toLowerCase();
    if(k === "z" && !e.shiftKey){
      e.preventDefault();
      post({ type: "sh-studio:undo" });
    } else if((k === "z" && e.shiftKey) || (k === "y" && !e.shiftKey)){
      e.preventDefault();
      post({ type: "sh-studio:redo" });
    }
  });

  var editorialTargets = JSON.parse(document.getElementById("sh-editor-targets")?.textContent || "[]");
  function editorialField(raw) {
    if(!editorialTargets.length || raw.closest(EXCLUDED_EDIT_SELECTOR) ||
      raw.closest('img,button,a,form,summary,[role="button"],[data-guest],.sh-cal,.sh-cd,[data-sh=countdown]')) return;
    var scene = raw.closest("[data-scene]");
    if(!scene) return;
    var fields = editorialTargets.filter(function(t){ return t.scene === scene.dataset.scene; });
    if(!fields.length) return;
    if(scene.dataset.scene === "chuyen") return "story";
    if(scene.dataset.scene === "loi-nhan") return "privateNote";
    var text = (raw.textContent || "").replace(/\\s+/g, " ").trim();
    if(!text) return;
    var matched = fields.filter(function(t){
      return t.parts.some(function(part){
        var copy = part.replace(/\\s+/g, " ");
        return copy === text || (text.length >= 4 && copy.includes(text)) ||
          (copy.length >= 4 && text.includes(copy));
      });
    });
    if(matched.length === 1) return matched[0].key;
  }

  document.addEventListener("click", function(ev){
    if(readOnly) return;
    // Cho phép bấm mở bìa bình thường khi còn đóng
    if(!document.documentElement.classList.contains("sh-open")){
      return;
    }
    var rawEl = ev.target && ev.target.closest ? ev.target : null;
    // Tương tác trực tiếp trên lưới lịch tháng: chỉ đổi ngày được chọn, không mở ô gõ số
    if(rawEl){
      // Hiyori B nests individual program rows inside the main ceremony.
      var editorial = editorialField(rawEl);
      var eventCard = !editorial && rawEl.closest("[data-ev]");
      if(eventCard && !rawEl.closest("a,button,img,form,summary,[role=button],.sh-cal,.sh-cd,[data-sh=countdown]")){
        var index = Number(eventCard.dataset.ev);
        // A combined venue/address or date label cannot be saved as a single text field.
        var mainCard = index === cfg.hints.mainIndex;
        if(cfg.hints.sampleSchedule && !(mainCard && isDateClickNode(rawEl))){
          ev.preventDefault(); ev.stopPropagation();
          clearHover();
          post({ type: "sh-studio:open-sheet", sheet: "events", eventIndex: 0 });
          return;
        }
        if(!mainCard && !cfg.hints.sampleSchedule && isDateClickNode(rawEl)){
          ev.preventDefault(); ev.stopPropagation();
          clearHover();
          post({ type: "sh-studio:pick-datetime", eventIndex: index, iso: "" });
          return;
        }
        var target = editableTarget(rawEl);
        var fieldInfo = target && classifyText(target);
        var directField = fieldInfo && fieldInfo.eventIndex === index && !isDateClickNode(rawEl);
        if(Number.isInteger(index) && index >= 0 &&
           !directField && !(mainCard && (isDateClickNode(rawEl) || target && target.tagName === "IMG"))){
          ev.preventDefault(); ev.stopPropagation();
          clearHover();
          post({ type: "sh-studio:open-sheet", sheet: "events", eventIndex: index });
          return;
        }
      }
      var stamp = rawEl.closest(".hy-stamp,.st-tag,.dx-monogram,.sap-cuoi,.sap-vai");
      var field = stamp && !stamp.closest(".sh-gate,button,a,form,[role=button]") ? "monogram" : editorial;
      if(field){
        ev.preventDefault(); ev.stopPropagation();
        clearHover();
        post({ type: "sh-studio:open-sheet", sheet: field });
        return;
      }
      var cal = rawEl.closest(".sh-cal");
      if(cal){
        ev.preventDefault(); ev.stopPropagation();
        clearHover();
        var capClick = rawEl.closest("figcaption");
        var st = parseCalState(cal);
        if(capClick){
          var curIso = st.year + "-" + pad2(st.month) + "-" + pad2(st.day) + "T" + pad2(st.hour) + ":" + pad2(st.minute);
          post({ type: "sh-studio:pick-datetime", iso: curIso });
          return;
        }
        var dayCell = rawEl.closest(".sh-cal-grid > span");
        if(dayCell){
          var num = Number((dayCell.textContent || "").trim());
          if(num >= 1 && num <= 31){
            var nextIso = st.year + "-" + pad2(st.month) + "-" + pad2(num) + "T" + pad2(st.hour) + ":" + pad2(st.minute);
            updateCalendarDom(st.year, st.month, num);
            updateCountdownDom(nextIso);
            post({ type: "sh-studio:date-picked", iso: nextIso });
          }
        }
        return;
      }
      // Tương tác trực tiếp trên bộ đếm ngược hoặc thẻ ngày/giờ các mẫu: mở bộ lướt chuột chọn ngày/giờ
      var cdEl = rawEl.closest(".sh-cd, [data-sh=countdown]");
      if(cdEl){
        ev.preventDefault(); ev.stopPropagation();
        clearHover();
        if(cfg.hints.separateCountdown){ post({ type: "sh-studio:open-sheet", sheet: "events", countdown: true }); return; }
        var rawTarget = (cdEl.dataset.target || "").slice(0, 16) || cfg.hints.mainEventIso || "";
        post({ type: "sh-studio:pick-datetime", iso: rawTarget });
        return;
      }
      if(isDateClickNode(rawEl)){
        ev.preventDefault(); ev.stopPropagation();
        clearHover();
        post({ type: "sh-studio:pick-datetime", iso: cfg.hints.mainEventIso || "" });
        return;
      }
      // Mừng cưới trên phong-thu (.mail-gift) có <details>/<summary>: chuyển thẳng sang ngăn bank
      if(rawEl.closest(".mail-gift")){
        ev.preventDefault(); ev.stopPropagation();
        clearHover();
        post({ type: "sh-studio:open-sheet", sheet: "bank" });
        return;
      }
    }
    var el = editableTarget(ev.target);
    if(!el) return;
    if(isGateBlocked(el)) return;
    var scene = el.closest("[data-scene],section[id]");
    var sKey = scene ? ((scene.getAttribute("data-scene") || "") + " " + (scene.id || "")).toLowerCase() : "";
    if(/gift|bank|mung|qr/.test(sKey) && el.tagName !== "IMG"){
      ev.preventDefault(); ev.stopPropagation();
      post({ type: "sh-studio:open-sheet", sheet: "bank" });
      return;
    }
    if(el.tagName === "IMG"){
      ev.preventDefault(); ev.stopPropagation();
      var pk = assignPhotoKey(el);
      var role = detectPhotoRole(el);
      post({ type: "sh-studio:photo-pick", photoKey: pk, role: role, source: el.currentSrc || el.src });
      return;
    }
    // Bảo vệ các cụm tên đầy đủ (.ho-ten, .bf-intro, #loi-moi) qua ngăn lịch lễ / thông tin thêm
    if(el.closest(".ho-ten") || isFullNamesParagraph(el)){
      ev.preventDefault(); ev.stopPropagation();
      clearHover();
      post({ type: "sh-studio:open-sheet", sheet: "events" });
      return;
    }
    // Chạm cụm tên ghép (vd. Minh & Truc trong <h2> có <br> / <em>, .doi, .ky, .bf-names, #sanh h1, .st-names h1) → mở hộp 2 ô để giữ nguyên cấu trúc & font
    var coupleHead = el.closest("h1,h2,h3,.doi,.ky,.bf-names");
    var sameName = cfg.hints.groom && cfg.hints.groom === cfg.hints.bride &&
      (el.textContent || "").trim() === cfg.hints.groom;
    if(sameName || el.closest(".doi, .ky, .bf-names, #sanh h1, .st-names h1") || (coupleHead && isCoupleHeading(coupleHead))){
      ev.preventDefault(); ev.stopPropagation();
      clearHover();
      var tapped = collectNames().filter(function(item){ return rawEl.contains(item.node); });
      post({ type: "sh-studio:couple-edit", focus: tapped.length === 1 ? tapped[0].role : undefined });
      return;
    }
    var info = classifyText(el);
    if(!info) return;
    boundFields.set(el, info);
    ev.preventDefault();
    ev.stopPropagation();
    clearHover();
    var nid = assignNodeId(el);
    var text = fieldText(el).replace(/\\s+/g, " ").trim();
    var source = info.multiline && cfg.hints[info.field];
    if(source && source.replace(/\\s+/g, " ").trim() === text) text = source;
    if(!originalValues[nid]) originalValues[nid] = text;
    if(hiddenNode && hiddenNode !== el) hiddenNode.style.visibility = "";
    hiddenNode = el;
    el.style.visibility = "hidden";
    inlineStartAt = performance.now();
    inlineStartScrollY = window.scrollY || 0;
    var geom = rectPayload(el);
    post({
      type: "sh-studio:inline-edit",
      nodeId: nid,
      field: info.field,
      eventIndex: info.eventIndex,
      label: info.label,
      multiline: info.multiline,
      isWrapped: geom.isWrapped,
      text: text,
      rect: geom.rect,
      style: geom.style,
      fontLinks: collectFontLinks(),
      fontFaces: collectFontFaces()
    });
    ensureInlineVisible(0.25);
  }, true);

  function setNodeText(nid, text, field, prevText){
    var el = nodesById[nid];
    if(el){
      el.replaceChildren();
      text.split("\\n").forEach(function(line, i){
        if(i) el.append(document.createElement("br"));
        el.append(line);
      });
    }
    // Đồng bộ tên cô dâu/chú rể lặp lại nhiều chỗ trong thiệp 0ms
    if((field === "groom" || field === "bride") && prevText && prevText !== text){
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var tn;
      while((tn = walker.nextNode())){
        if(tn.parentElement && tn.parentElement !== el && tn.nodeValue && tn.nodeValue.trim() === prevText){
          tn.nodeValue = text;
        }
      }
    }
  }

  // Remember text nodes by role, so two identical first names stay independent.
  var nameNodes;
  function collectNames(){
    if(!nameNodes){
      nameNodes = [];
      var pairs = new Map();
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var node;
      while((node = walker.nextNode())){
        if(!node.parentElement || node.parentElement.closest("script,style,textarea,select")) continue;
        var value = node.nodeValue.trim();
        if(!value) continue;
        var role = value === cfg.hints.groom ? "groom" : value === cfg.hints.bride ? "bride" : "";
        if(!role) continue;
        var item = {node:node, role:role, initial:node.nodeValue};
        if(cfg.hints.groom !== cfg.hints.bride) nameNodes.push(item);
        else {
          // A lone identical name has no reliable role. Wait for the final render.
          var heading = node.parentElement.closest("h1,h2,.doi,.ky,.bf-names,.seam");
          if(!heading) continue;
          if(!pairs.has(heading)) pairs.set(heading, []);
          pairs.get(heading).push(item);
        }
      }
      for(var group of pairs.values()){
        if(group.length !== 2) continue;
        group[0].role = cfg.hints.brideFirst ? "bride" : "groom";
        group[1].role = cfg.hints.brideFirst ? "groom" : "bride";
        nameNodes.push(group[0], group[1]);
      }
    }
    return nameNodes;
  }
  function previewNames(message){
    collectNames().forEach(function(item){
      var value = message[item.role].trim();
      item.node.nodeValue = value ? item.initial.replace(item.initial.trim(), function(){return value;}) : item.initial;
    });
  }

  function finishHidden(){
    if(hiddenNode){ hiddenNode.style.visibility = ""; hiddenNode = null; }
  }

  window.addEventListener("scroll", function(){
    if(!hiddenNode) return;
    var now = performance.now();
    var curScrollY = window.scrollY || 0;
    if(now - inlineStartAt < 450){
      inlineStartScrollY = curScrollY;
      post({ type: "sh-studio:sync-rect", rect: rectPayload(hiddenNode).rect });
      return;
    }
    if(Math.abs(curScrollY - inlineStartScrollY) <= 24){
      post({ type: "sh-studio:sync-rect", rect: rectPayload(hiddenNode).rect });
      return;
    }
    finishHidden();
    post({ type: "sh-studio:cancel-inline" });
  }, { passive: true });

  if(window.visualViewport){
    window.visualViewport.addEventListener("resize", function(){
      if(hiddenNode) ensureInlineVisible(0.2);
    });
  }

  function revealOpenEffects(){
    document.querySelectorAll(".hy-wait").forEach(function(n){ n.classList.add("hy-in"); });
    document.querySelectorAll(".sh-cho").forEach(function(n){ n.classList.add("sh-hien"); });
    requestAnimationFrame(function(){
      try {
        window.dispatchEvent(new Event("scroll"));
        window.dispatchEvent(new Event("resize"));
        if(window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function"){
          window.ScrollTrigger.refresh();
        }
      } catch(_){}
    });
    setTimeout(function(){
      try {
        window.dispatchEvent(new Event("scroll"));
        if(window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function"){
          window.ScrollTrigger.refresh();
        }
      } catch(_){}
    }, 80);
  }

  window.addEventListener("message", function(ev){
    var m = ev.data;
    if(!m || typeof m !== "object") return;
    var ctx = window.__sayhello;
    if(m.type === "sh-studio:topic" && ctx && typeof ctx.setTopic === "function"){
      var ok = ctx.setTopic(m.topic || initialTopic);
      post({ type: "sh-studio:topic-result", ok: Boolean(ok), topic: m.topic || "", fontLinks: collectFontLinks(), fontFaces: collectFontFaces() });
    } else if(m.type === "sh-studio:guest"){
      applyGuest(m.guest || "");
    } else if(m.type === "sh-studio:open" && ctx && typeof ctx.open === "function"){
      var st = document.getElementById("sh-studio-instant");
      if(st) st.remove();
      openFromStudio(ctx);
      revealOpenEffects();
      post({ type: "sh-studio:opened" });
    } else if(m.type === "sh-studio:jump" && ctx && !readOnly){
      var section = document.getElementById(m.id);
      if(!section || !section.matches(".sh-scene[data-scene]")) return;
      if(!ctx.opened){
        openFromStudio(ctx);
        var cover = document.querySelector(".sh-gate");
        if(cover) cover.hidden = true;
        revealOpenEffects();
      }
      requestAnimationFrame(function(){
        section.scrollIntoView({ block: "start", behavior: "instant" });
        section.focus({ preventScroll: true });
      });
    } else if(m.type === "sh-studio:preview-names"){
      previewNames(m);
    } else if(m.type === "sh-studio:preview-text"){
      setNodeText(m.nodeId, m.text, m.field, m.prevText);
    } else if(m.type === "sh-studio:end-inline"){
      if(typeof m.text === "string") setNodeText(m.nodeId, m.text, m.field, m.prevText);
      finishHidden();
      void document.body.offsetHeight;
      post({ type: "sh-studio:inline-ended", nodeId: m.nodeId });
    } else if(m.type === "sh-studio:scroll-into-view"){
      if(hiddenNode) ensureInlineVisible(typeof m.targetTopRatio === "number" ? m.targetTopRatio : 0.22);
    } else if(m.type === "sh-studio:set-datetime" && typeof m.iso === "string"){
      updateDateTimeDom(m.iso, typeof m.lunar === "string" ? m.lunar : "", m.eventIndex, m.countdown);
    } else if(m.type === "sh-studio:readonly"){
      readOnly = Boolean(m.enabled);
      document.documentElement.classList.toggle("sh-readonly", readOnly);
      if(readOnly) clearHover();
    } else if(m.type === "sh-studio:set-photo"){
      var img = photosByKey[m.photoKey];
      if(!img && m.photoKey === "__fallback__"){
        var list = document.querySelectorAll(".hy-top .hy-art img, .pb-anh img, .bf-hero-wrap img, .cn-scroll img, .st-intro figure img, img");
        for(var k = 0; k < list.length; k++){
          if(!isDecorativeImage(list[k])){ img = list[k]; break; }
        }
      }
      if(img && m.url){
        var prevSrc = img.getAttribute("src") || img.src || "";
        img.removeAttribute("srcset");
        img.src = m.url;
        mirrorPhotoToClones(img, m.url, prevSrc);
      }
    }
  });

  function openFromStudio(ctx){
    // Botanical keeps its envelope paused until its own finish handler runs.
    var skip = document.querySelector(".bf-cover [data-skip]");
    if(skip && !ctx.opened) skip.click();
    if(!ctx.opened && typeof ctx.open === "function") ctx.open();
  }
  function openIfNeeded(ctx){
    if(cfg.opened){
      openFromStudio(ctx);
      document.documentElement.classList.remove("sh-locked");
      document.documentElement.classList.add("sh-open");
      var g = document.querySelector(".sh-gate,[data-scene=gate],#gate");
      if(g){ g.classList.add("is-open"); g.setAttribute("aria-hidden","true"); g.hidden = true; }
      revealOpenEffects();
      if(cfg.anchor && ctx.resumeAt) ctx.resumeAt(cfg.scrollY,cfg.anchor);
      else if(cfg.scrollY > 0){
        window.scrollTo({ top: cfg.scrollY, behavior: "instant" });
      }
    }
    if(typeof ctx.on === "function"){
      ctx.on("open", function(){ revealOpenEffects(); post({ type: "sh-studio:opened" }); });
    }
  }

  function readyLoop(tries){
    var ctx = window.__sayhello;
    if(ctx){
      applyGuest(cfg.guest);
      openIfNeeded(ctx);
      var emit = function(){
        requestAnimationFrame(function(){
          if(cfg.opened && !cfg.anchor && cfg.scrollY > 0) window.scrollTo({ top: cfg.scrollY, behavior: "instant" });
          post({
            type: "sh-studio:ready",
            opened: Boolean(ctx.opened || document.documentElement.classList.contains("sh-open")),
            fontLinks: collectFontLinks(),
            fontFaces: collectFontFaces()
          });
        });
      };
      if(document.fonts && document.fonts.ready){
        document.fonts.ready.then(emit).catch(emit);
      } else {
        emit();
      }
      return;
    }
    if(tries > 0) requestAnimationFrame(function(){ readyLoop(tries - 1); });
  }
  readyLoop(150);
})();</script>`;
}

function injectStudioHtml(
  rawHtml: string,
  slotId: number,
  init: { opened: boolean; scrollY: number; anchor?: string; guest: string; hints: BridgeHints; readOnly?: boolean }
): string {
  const instantCss = init.opened
    ? `<style id="sh-studio-instant">.sh-gate,[data-scene="gate"],#gate{display:none!important}html.sh-locked{overflow:auto!important}</style>`
    : "";
  const hoverCss = `<style id="sh-studio-hover">
html:not(.sh-readonly) [data-sh-hover="txt"]{outline:1.5px solid rgba(37,99,235,.78)!important;outline-offset:3px!important;border-radius:3px!important;cursor:text!important;}
html:not(.sh-readonly) [data-sh-hover="img"]{outline:2px solid rgba(37,99,235,.85)!important;outline-offset:-2px!important;cursor:pointer!important;}
html.sh-open:not(.sh-readonly) :is(.hy-stamp,.st-tag,.dx-monogram,.sap-cuoi,.sap-vai):not(.sh-gate *,button *,a *,form *,[role=button] *){cursor:pointer!important;pointer-events:auto!important;}
html.sh-open:not(.sh-readonly) .sh-cd{cursor:pointer!important;border-radius:10px!important;transition:box-shadow .15s ease!important;}
html.sh-open:not(.sh-readonly) .sh-cd:hover{box-shadow:0 0 0 1.5px rgba(37,99,235,.55)!important;}
html.sh-open:not(.sh-readonly) .sh-cal figcaption{cursor:pointer!important;border-radius:4px!important;transition:opacity .15s ease!important;}
html.sh-open:not(.sh-readonly) .sh-cal figcaption:hover{opacity:.72!important;}
html.sh-open:not(.sh-readonly) .sh-cal-grid > span:not(:empty){cursor:pointer!important;border-radius:50%!important;transition:background-color .14s ease!important;}
html.sh-open:not(.sh-readonly) .sh-cal-grid > span:not(:empty):not(.is-day):hover{background:rgba(37,99,235,.13)!important;}
html.sh-open:not(.sh-readonly) :is(.st-date,.bf-date.is-main,.bf-ev-time,.bf-ev-lunar,.buu-thiep .gio,.buu-thiep .thu,.buu-thiep .tem,.dau-noi,.mat-le,.khoi-ngay){cursor:pointer!important;}
</style>`;
  const bridge = buildBridgeScript(slotId, init);
  let out = rawHtml;
  if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, `${instantCss}${hoverCss}</head>`);
  if (/<\/body>/i.test(out)) out = out.replace(/<\/body>/i, `${bridge}</body>`);
  else out += `${instantCss}${hoverCss}${bridge}`;
  return out;
}

export function StudioCanvas({
  destination, onSections, onCoverFrame,
  placements,
  setPlacements,
  starting,
  payload,
  defaultHost,
  defaultVoice,
  themeName,
  structuralVersion,
  missingCount,
  onQuickEdit,
  readOnly = false,
  comparing = false,
  onInlineCommit,
  onCoupleCommit,
  onDateCommit,
  studioRevision, onPhotosUpdated,
  onOpenSheet,
  onOpenedChange,
  onUndoRequest,
  onRedoRequest,
  onInlineActiveChange,
  coverSignal = 0,
  openSignal = 0,
  coupleSignal = 0,
  cancelSignal = 0,
}: StudioCanvasProps) {
  const [buffers, setBuffers] = useState<[BufferState | null, BufferState | null]>([null, null]);
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const [error, setError] = useState("");
  const [stageWidth, setStageWidth] = useState(0);
  const [stageHeight, setStageHeight] = useState(0);
  const [visibleStage, setVisibleStage] = useState<{ top: number; bottom: number } | null>(null);
  const [inline, setInline] = useState<InlineEditSession | null>(null);
  const [couplePop, setCouplePop] = useState<{ groom: string; bride: string; focus?: "groom" | "bride" } | null>(null);
  const [datePicker, setDatePicker] = useState<{ iso: string; initialIso: string; eventIndex?: number } | null>(null);
  const [isCommitting, setIsCommitting] = useState(false);
  const [activeBoxWidth, setActiveBoxWidth] = useState(0);
  const [writingPanel, setWritingPanel] = useState(false);
  const [activeBoxHeight, setActiveBoxHeight] = useState(0);
  const [toneCycle, setToneCycle] = useState<Record<string, number>>({});
  const [dragOver, setDragOver] = useState(false);
  const [opened, setOpened] = useState(false);
  const [cueDismissed, setCueDismissed] = useState(() => {
    try { return localStorage.getItem("sayhello:hide-studio-hint") === "1"; }
    catch { return false; }
  });
  const [photoBanner, setPhotoBanner] = useState<{ text: string; needsAuth?: boolean } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRefs = useRef<[HTMLIFrameElement | null, HTMLIFrameElement | null]>([null, null]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inlineContainerRef = useRef<HTMLDivElement>(null);
  const inlineFieldRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const pendingPhotoInfoRef = useRef<{ photoKey: string; role: PhotoRole; photoId?: string } | null>(null);
  const activeSlotRef = useRef<0 | 1>(0);
  const lastThemeRef = useRef(payload.theme);
  const initialPaletteRef = useRef(payload.palette);
  const lastPaletteRef = useRef(payload.palette);
  const payloadRef = useRef(payload);
  const guestPreview = readOnly && !comparing && missingCount === 0;
  const requestVersion = useRef(0);
  const pendingSection = useRef<SceneEntry | null>(null);
  const editPosition = useRef<{ opened: boolean; scrollY: number } | null>(null);
  const hasAnyLoadedRef = useRef(false);
  const swapTimerRef = useRef<number | null>(null);
  const lastLiveTextRef = useRef<string>("");
  const inlineRef = useRef<InlineEditSession | null>(null);
  const committingRef = useRef(false);
  const committingNodeIdRef = useRef<string | null>(null);
  const commitTimerRef = useRef<number | null>(null);
  const suppressBlurRef = useRef(false);
  const focusedNodeIdRef = useRef<string | null>(null);
  const injectedFontsRef = useRef<Set<string>>(new Set());
  const photoUrlsByKeyRef = useRef<Map<string, string>>(new Map());
  const allObjectUrlsRef = useRef<Set<string>>(new Set());
  const draftBatchUrlsRef = useRef<[string[], string[]]>([[], []]);
  const stopCoverObserver = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => stopCoverObserver.current?.(), []);
  const heroIndexRef = useRef<[number, number]>([0, 0]);
  const draftIdsRef = useRef<[string[], string[]]>([[], []]);

  const syncFontLinks = useCallback((urls: unknown, fontFaces?: unknown) => {
    if (typeof document === "undefined") return;
    const applyFaceRules = (rules: string[]) => {
      const css = rules.join("\n");
      if (!css) return;
      let styleEl = document.getElementById("sh-studio-font-faces") as HTMLStyleElement | null;
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "sh-studio-font-faces";
        document.head.appendChild(styleEl);
      }
      if (styleEl.textContent !== css) {
        styleEl.textContent = css;
      }
    };

    if (Array.isArray(urls)) {
      const localCssUrls: string[] = [];
      for (const raw of urls) {
        if (typeof raw !== "string") continue;
        if (raw.includes("fonts.googleapis.com")) {
          if (injectedFontsRef.current.has(raw)) continue;
          injectedFontsRef.current.add(raw);
          const existing = Array.from(document.head.querySelectorAll('link[data-sh-studio-font="1"]')).some(
            (n) => (n as HTMLLinkElement).href === raw || n.getAttribute("href") === raw
          );
          if (existing) continue;
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = raw;
          link.setAttribute("data-sh-studio-font", "1");
          document.head.appendChild(link);
        } else if (raw.startsWith(window.location.origin) && raw.includes("/_e/")) {
          localCssUrls.push(raw);
        }
      }
      // Trích xuất @font-face (kể cả lồng trong @import) từ CSS cục bộ của mẫu thiệp cùng nguồn
      if (localCssUrls.length > 0) {
        const key = localCssUrls.join("|");
        if (!injectedFontsRef.current.has(`local:${key}`)) {
          injectedFontsRef.current.add(`local:${key}`);
          void (async () => {
            const seenCss = new Set<string>();
            const collected: string[] = [];
            const resolveUrls = (txt: string, base: string) =>
              txt.replace(/url\(([^)]+)\)/g, (full, rawVal: string) => {
                const clean = rawVal.trim().replace(/^['"]|['"]$/g, "");
                if (!clean || /^(data:|blob:|https?:)/i.test(clean)) return full;
                try { return `url("${new URL(clean, base).href}")`; } catch { return full; }
              });
            const walk = async (cssUrl: string) => {
              if (seenCss.has(cssUrl)) return;
              seenCss.add(cssUrl);
              const res = await fetch(cssUrl).catch(() => null);
              if (!res || !res.ok) return;
              const text = await res.text();
              const importRe = /@import\s+(?:url\()?['"]?([^'")\s]+)['"]?\)?\s*;/gi;
              let m: RegExpExecArray | null;
              while ((m = importRe.exec(text)) !== null) {
                try {
                  const childUrl = new URL(m[1], cssUrl).href;
                  if (childUrl.includes("fonts.googleapis.com")) {
                    if (!injectedFontsRef.current.has(childUrl)) {
                      injectedFontsRef.current.add(childUrl);
                      const link = document.createElement("link");
                      link.rel = "stylesheet";
                      link.href = childUrl;
                      link.setAttribute("data-sh-studio-font", "1");
                      document.head.appendChild(link);
                    }
                  } else if (childUrl.startsWith(window.location.origin)) {
                    await walk(childUrl);
                  }
                } catch { /* ignore */ }
              }
              const ffRe = /@font-face\s*\{[^}]*\}/gi;
              let fm: RegExpExecArray | null;
              while ((fm = ffRe.exec(text)) !== null) {
                collected.push(resolveUrls(fm[0], cssUrl));
              }
            };
            for (const u of localCssUrls) await walk(u);
            if (collected.length > 0) applyFaceRules(collected);
          })();
        }
      }
    }
    if (Array.isArray(fontFaces) && fontFaces.length > 0) {
      const valid = fontFaces.filter((r): r is string => typeof r === "string");
      if (valid.length > 0) applyFaceRules(valid);
    }
  }, []);

  const clearInlineSession = useCallback(() => {
    if (commitTimerRef.current !== null) {
      window.clearTimeout(commitTimerRef.current);
      commitTimerRef.current = null;
    }
    committingRef.current = false;
    committingNodeIdRef.current = null;
    suppressBlurRef.current = false;
    focusedNodeIdRef.current = null;
    setIsCommitting(false);
    setInline(null);
  }, []);

  useEffect(() => {
    payloadRef.current = payload;
  }, [payload]);

  useEffect(() => {
    activeSlotRef.current = activeSlot;
  }, [activeSlot]);

  useEffect(() => {
    inlineRef.current = inline;
  }, [inline]);

  const isInlineActive = inline !== null;
  useEffect(() => {
    onInlineActiveChange?.(isInlineActive);
  }, [isInlineActive, onInlineActiveChange]);

  useEffect(() => {
    const urls = allObjectUrlsRef.current;
    const byKey = photoUrlsByKeyRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
      urls.clear();
      byKey.clear();
      if (commitTimerRef.current !== null) {
        window.clearTimeout(commitTimerRef.current);
        commitTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      if (el.clientWidth > 0) setStageWidth(el.clientWidth);
      if (el.clientHeight > 0) setStageHeight(el.clientHeight);
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const readCurrentState = useCallback((): { opened: boolean; scrollY: number } => {
    const win = iframeRefs.current[activeSlotRef.current]?.contentWindow as
      | (Window & { __sayhello?: { opened?: boolean } })
      | null;
    if (!win) return { opened: false, scrollY: 0 };
    try {
      const openedNow = Boolean(win.__sayhello?.opened || win.document?.documentElement.classList.contains("sh-open"));
      const scrollY = openedNow ? Number(win.scrollY || win.document?.documentElement.scrollTop || 0) : 0;
      return { opened: openedNow, scrollY };
    } catch {
      return { opened: false, scrollY: 0 };
    }
  }, []);

  // Chỉ dựng lại HTML khi đổi mẫu / cấu trúc (không bao giờ dựng lại khi gõ chữ!)
  const loadIntoInactive = useCallback(
    async (options?: { forceResetCover?: boolean; signal?: AbortSignal }) => {
      const version = ++requestVersion.current;
      const p = payloadRef.current;
      const themeChanged = lastThemeRef.current !== p.theme;
      const query = new URLSearchParams(window.location.search);
      const resume = !hasAnyLoadedRef.current && !options?.forceResetCover &&
        query.get("mau") === p.theme && /^\d{1,7}$/.test(query.get("mo") || "");
      const current = readCurrentState();
      if (themeChanged) editPosition.current = null;
      if (readOnly && !editPosition.current && !themeChanged) editPosition.current = current;
      const prev =
        resume ? { opened: true, scrollY: Number(query.get("mo")) }
        : options?.forceResetCover || themeChanged || !hasAnyLoadedRef.current
          ? { opened: false, scrollY: 0 }
          : !readOnly && editPosition.current ? editPosition.current : current;

      try {
        const library = p.photoSlug ? [] : arrangeDraftPhotos(await listDraftPhotos(guestPreview), placements);
        const photos = library.filter(photo => !photo.hidden);
        if (options?.signal?.aborted || version !== requestVersion.current) return;
        const draftRoles = photos.map(({ role }) => role ? role[0] : "a").join("");
        const draftFocus = photos.map(({ focus }) => focus === 20 ? "t" : focus === 80 ? "b" : "c").join("");
        const res = await fetch("/api/xem-thu/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...p, studio: !guestPreview, guestPreview, draftRoles, draftFocus, draftNotes: photos.map(photo => photo.note || ""), hasDraftPhotos: library.length > 0 }),
          signal: options?.signal,
        });
        if (!res.ok) {
          const result = await res.json().catch(() => null);
          if (!options?.signal?.aborted && version === requestVersion.current) {
            setError(result?.error || "Chưa dựng được bản xem trước");
          }
          return;
        }
        let html = await res.text();
        const audioId = uploadId(p.music);
        const audio = await draftMusic(audioId);
        const blobs: Blob[] = [];
        for (const photo of photos) {
          if (options?.signal?.aborted || version !== requestVersion.current) return;
          blobs.push(await framedBlob(photo));
        }
        if (options?.signal?.aborted || version !== requestVersion.current) return;
        // A previous preview may have become active while the fetch was pending.
        const targetSlot: 0 | 1 = hasAnyLoadedRef.current ? (activeSlotRef.current === 0 ? 1 : 0) : 0;
        const urls = blobs.map(blob => URL.createObjectURL(blob));
        if (audioId) {
          const path = "/nhac/"+audioId+"/";
          const url = audio ? URL.createObjectURL(audio) : p.photoSlug ? "/api/thiep/"+encodeURIComponent(p.photoSlug)+path : "";
          if (audio) urls.push(url);
          html = html.replaceAll("/api/thiep/xem-thu"+path,url);
        }
        for (const old of draftBatchUrlsRef.current[targetSlot]) {
          URL.revokeObjectURL(old);
          allObjectUrlsRef.current.delete(old);
        }
        urls.forEach(url => allObjectUrlsRef.current.add(url));
        draftBatchUrlsRef.current[targetSlot] = urls;
        heroIndexRef.current[targetSlot] = Math.max(0, photos.findIndex(photo => photo.role === "hero"));
        draftIdsRef.current[targetSlot] = photos.map(photo => photo.id);
        const rawHtml = html.replace(/\/api\/thiep\/xem-thu\/anh\/draft-(\d+)\//g,
          (path, index) => urls[Number(index)] || path);
        lastThemeRef.current = p.theme;
        initialPaletteRef.current = p.palette;
        lastPaletteRef.current = p.palette;

        let serverHints: Partial<BridgeHints> | null = null;
        try {
          const hdr = res.headers.get("X-SH-Preview-Hints");
          if (hdr) serverHints = JSON.parse(decodeURIComponent(hdr)) as Partial<BridgeHints>;
        } catch { /* ignore */ }

        const mainIdx = p.events[p.main] ? p.main : 0;
        const mainIso = (p.events[mainIdx]?.date || serverHints?.mainEventIso || "").slice(0, 16);
        const hints: BridgeHints = {
          groom: p.groom.trim() || serverHints?.groom || "",
          bride: p.bride.trim() || serverHints?.bride || "",
          groomFull: (p.groomFull || "").trim(),
          brideFull: (p.brideFull || "").trim(),
          brideFirst: p.order === "bride-first",
          sampleSchedule: serverHints?.sampleSchedule === true,
          mainIndex: serverHints?.sampleSchedule && serverHints.mainIndex != null && serverHints.mainIndex >= 0
            ? serverHints.mainIndex : mainIdx,
          mainEventIso: mainIso,
          separateCountdown: p.events.some((event, index) => index !== mainIdx && event.countdown && event.date),
          rsvpLead: p.rsvpLead.trim() || serverHints?.rsvpLead || "",
          thanks: p.thanks.trim() || serverHints?.thanks || "",
          letter: (p.letter || "").trim() || serverHints?.letter || "",
          ceremonies: p.events.map(({ title, venue, address }) => ({ eventTitle: title, venue, address })),
          eventTitles: p.events.map((e) => e.title.trim()).filter(Boolean).length
            ? p.events.map((e) => e.title.trim()).filter(Boolean)
            : serverHints?.eventTitles || [],
          venues: p.events.map((e) => e.venue.trim()).filter(Boolean).length
            ? p.events.map((e) => e.venue.trim()).filter(Boolean)
            : serverHints?.venues || [],
          addresses: p.events.map((e) => e.address.trim()).filter(Boolean).length
            ? p.events.map((e) => e.address.trim()).filter(Boolean)
            : serverHints?.addresses || [],
        };
        const patched = injectStudioHtml(rawHtml, targetSlot, {
          opened: !!pendingSection.current || prev.opened,
          scrollY: pendingSection.current ? 0 : prev.scrollY,
          anchor: resume && !pendingSection.current ? query.get("moc") || undefined : undefined,
          guest: p.guest || "",
          hints,
          readOnly,
        });
        setError("");
        const key = `${targetSlot}-${version}`;
        // The previous transition may still be scheduled to discard this slot.
        if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
        setBuffers((cur) => {
          const next: [BufferState | null, BufferState | null] = [cur[0], cur[1]];
          next[targetSlot] = { slotId: targetSlot, html: patched, key, guestPreview, payload: p };
          return next;
        });
      } catch (e) {
        if (version !== requestVersion.current || options?.signal?.aborted || (e instanceof Error && e.name === "AbortError")) return;
        setError("Chưa tải được mẫu thiệp. Kiểm tra kết nối rồi thử lại.");
      }
    },
    [readCurrentState, placements, guestPreview, readOnly]
  );

  // Dựng lần đầu & khi cấu trúc thay đổi (double-buffer swap không nháy)
  const lastDestination = useRef<SceneEntry | null>(null);
  useEffect(() => {
    if (lastDestination.current === destination) return;
    lastDestination.current = destination;
    pendingSection.current = null;
    if (!destination || destination.gate || readOnly) return;
    const frame = iframeRefs.current[activeSlot];
    if (frame?.contentWindow && buffers[activeSlot]?.payload === payload) {
      frame.contentWindow.postMessage({ type: "sh-studio:jump", id: destination.id }, "*");
    } else {
      pendingSection.current = destination;
      void loadIntoInactive();
    }
  }, [destination, readOnly, activeSlot, buffers, payload, loadIntoInactive]);

  // History clones nested fields even on unrelated edits. Refresh only on content changes.
  const editorialContent = JSON.stringify([defaultHost, payload.wording, payload.voice, payload.rsvpLead, payload.thanks, payload.vows, payload.families, payload.guestbook, payload.wishMotion, payload.accounts, payload.groomFull, payload.brideFull]);
  useEffect(() => {
    const controller = new AbortController();
    const t = window.setTimeout(() => {
      void loadIntoInactive({ signal: controller.signal });
    }, hasAnyLoadedRef.current ? 120 : 0);
    return () => {
      window.clearTimeout(t);
      controller.abort();
    };
  }, [payload.theme, payload.effects, payload.fxPreset, payload.revealStyle, payload.video, payload.videoPoster, payload.music, payload.defaultMusic, payload.musicStart, payload.musicOptions, payload.photoRevision, payload.sectionLayout, payload.groomInitial, payload.brideInitial, payload.order, editorialContent, structuralVersion, loadIntoInactive]);

  // Xoá inline overlay khi đổi mẫu hoặc đổi cấu trúc
  const prevThemeForInlineRef = useRef(payload.theme);
  const prevStructForInlineRef = useRef(structuralVersion);
  useEffect(() => {
    if (
      prevThemeForInlineRef.current === payload.theme &&
      prevStructForInlineRef.current === structuralVersion
    ) {
      return;
    }
    prevThemeForInlineRef.current = payload.theme;
    prevStructForInlineRef.current = structuralVersion;
    clearInlineSession();
  }, [payload.theme, structuralVersion, clearInlineSession]);

  // Đổi bảng màu 0ms qua setTopic (nếu quay về mặc định từ HTML gốc có palette thì swap nền không nháy)
  useEffect(() => {
    if (!hasAnyLoadedRef.current) return;
    if (lastPaletteRef.current === payload.palette) return;
    if (!payload.palette && initialPaletteRef.current) {
      lastPaletteRef.current = "";
      void loadIntoInactive();
      return;
    }
    lastPaletteRef.current = payload.palette;
    iframeRefs.current[activeSlotRef.current]?.contentWindow?.postMessage(
      { type: "sh-studio:topic", topic: payload.palette },
      "*"
    );
  }, [payload.palette, loadIntoInactive]);

  useEffect(() => {
    if (!starting && !couplePop) return;
    const frame = iframeRefs.current[activeSlot]?.contentWindow;
    const names = { groom: payload.groom, bride: payload.bride };
    frame?.postMessage({ type: "sh-studio:preview-names", ...(couplePop ?? names) }, "*");
  }, [activeSlot, starting, couplePop, payload.groom, payload.bride]);

  const cancelCouple = () => {
    const { groom, bride } = payloadRef.current;
    iframeRefs.current[activeSlotRef.current]?.contentWindow?.postMessage(
      { type: "sh-studio:preview-names", groom, bride }, "*"
    );
    setCouplePop(null);
  };

  // Đổi tên khách thử 0ms
  useEffect(() => {
    if (!hasAnyLoadedRef.current) return;
    iframeRefs.current[activeSlotRef.current]?.contentWindow?.postMessage(
      { type: "sh-studio:guest", guest: payload.guest || "" },
      "*"
    );
  }, [payload.guest]);

  // Tín hiệu mở bìa / xem lại bìa từ dock
  const lastOpenSig = useRef(openSignal);
  const pendingOpen = useRef(false);
  useEffect(() => {
    if (openSignal === lastOpenSig.current) return;
    lastOpenSig.current = openSignal;
    pendingOpen.current = true;
    if (hasAnyLoadedRef.current) {
      iframeRefs.current[activeSlotRef.current]?.contentWindow?.postMessage({ type: "sh-studio:open" }, "*");
    }
  }, [openSignal]);

  const lastCoverSig = useRef(coverSignal);
  useEffect(() => {
    if (coverSignal === lastCoverSig.current) return;
    lastCoverSig.current = coverSignal;
    pendingOpen.current = false;
    clearInlineSession();
    void loadIntoInactive({ forceResetCover: true });
    setOpened(false);
    onOpenedChange?.(false);
  }, [coverSignal, loadIntoInactive, onOpenedChange, clearInlineSession]);

  const lastCoupleSig = useRef(coupleSignal);
  useEffect(() => {
    if (coupleSignal === lastCoupleSig.current) return;
    lastCoupleSig.current = coupleSignal;
    setCueDismissed(true);
    setCouplePop({
      groom: payloadRef.current.groom || "",
      bride: payloadRef.current.bride || "",
    });
  }, [coupleSignal]);

  // Tín hiệu huỷ inline edit từ nút Undo ngoài header
  const lastCancelSig = useRef(cancelSignal);
  useEffect(() => {
    if (cancelSignal === lastCancelSig.current) return;
    lastCancelSig.current = cancelSignal;
    const cur = inlineRef.current;
    if (cur && !committingRef.current) {
      iframeRefs.current[activeSlotRef.current]?.contentWindow?.postMessage(
        {
          type: "sh-studio:end-inline",
          nodeId: cur.nodeId,
          field: cur.field,
          prevText: lastLiveTextRef.current || cur.originalText,
          text: cur.originalText,
        },
        "*"
      );
    }
    clearInlineSession();
  }, [cancelSignal, clearInlineSession]);

  // Đồng bộ ngày giờ chính sang lịch & đếm ngược 0ms (kể cả khi Undo / Redo)
  function previewDate(iso: string) {
    const eventIndex = datePicker?.eventIndex;
    const countdown = eventIndex !== undefined && payload.events[eventIndex]?.countdown;
    iframeRefs.current[activeSlotRef.current]?.contentWindow?.postMessage(
      { type: "sh-studio:set-datetime", iso, lunar: lunarText(iso), eventIndex, countdown }, "*"
    );
  }
  function cancelDate() {
    if (datePicker) previewDate(datePicker.initialIso);
    setDatePicker(null);
  }
  const mainEventDate = (payload.events[payload.main] ?? payload.events[0])?.date || "";
  const lastSyncedDateRef = useRef(mainEventDate);
  useEffect(() => {
    if (!hasAnyLoadedRef.current || !mainEventDate || mainEventDate === lastSyncedDateRef.current) return;
    lastSyncedDateRef.current = mainEventDate;
    iframeRefs.current[activeSlotRef.current]?.contentWindow?.postMessage(
      { type: "sh-studio:set-datetime", iso: mainEventDate, lunar: lunarText(mainEventDate) },
      "*"
    );
  }, [mainEventDate]);

  // Khóa thao tác sửa ngay trong lúc dựng bản xem thử.
  useEffect(() => {
    iframeRefs.current[activeSlot]?.contentWindow?.postMessage(
      { type: "sh-studio:readonly", enabled: readOnly },
      "*"
    );
  }, [readOnly, activeSlot]);

  // Chỉ tự ẩn hướng dẫn chung. Gợi ý điền nhanh có nút tắt riêng.
  useEffect(() => {
    if (missingCount || cueDismissed || readOnly) return;
    const t = window.setTimeout(() => setCueDismissed(true), 4000);
    return () => window.clearTimeout(t);
  }, [missingCount, readOnly, cueDismissed]);

  // Lắng nghe message từ bridge
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      const m = ev.data;
      if (!m || typeof m !== "object") return;
      const slot = m.slotId as 0 | 1 | undefined;
      if ((slot !== 0 && slot !== 1) || ev.source !== iframeRefs.current[slot]?.contentWindow) return;
      if (m.type === "sh-studio:ready" && (slot === 0 || slot === 1)) {
        if (iframeRefs.current[slot]?.dataset.guestPreview !== String(guestPreview)) return;
        if (!readOnly) editPosition.current = null;
        hasAnyLoadedRef.current = true;
        activeSlotRef.current = slot;
        setActiveSlot(slot);
        const doc = iframeRefs.current[slot]?.contentDocument;
        if (doc && !readOnly) {
          onSections(readSceneIndex(doc));
          stopCoverObserver.current?.();
          const hero = heroIndexRef.current[slot];
          stopCoverObserver.current = observeCover(doc, draftBatchUrlsRef.current[slot][hero], draftIdsRef.current[slot][hero], onCoverFrame);
          const jump = pendingSection.current;
          if (jump) {
            pendingSection.current = null;
            const section = doc.getElementById(jump.id);
            if (section) {
              section.scrollIntoView({ block: "start", behavior: "instant" });
              section.focus({ preventScroll: true });
            }
          }
        }
        if (starting) {
          const { groom, bride } = payloadRef.current;
          iframeRefs.current[slot]?.contentWindow?.postMessage({ type: "sh-studio:preview-names", groom, bride }, "*");
        }
        if (m.opened) pendingOpen.current = false;
        else if (pendingOpen.current) {
          iframeRefs.current[slot]?.contentWindow?.postMessage({ type: "sh-studio:open" }, "*");
        }
        syncFontLinks(m.fontLinks, m.fontFaces);
        const nextOpened = Boolean(m.opened);
        setOpened(nextOpened);
        onOpenedChange?.(nextOpened);
        if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
        const other: 0 | 1 = slot === 0 ? 1 : 0;
        const outgoingKey = iframeRefs.current[other]?.dataset.bufferKey;
        swapTimerRef.current = window.setTimeout(() => {
          setBuffers((cur) => {
            // Never discard a new render that reused the outgoing slot.
            if (!outgoingKey || cur[other]?.key !== outgoingKey) return cur;
            const next: [BufferState | null, BufferState | null] = [cur[0], cur[1]];
            next[other] = null;
            return next;
          });
        }, 220);
        return;
      }
      if (slot !== activeSlotRef.current) return;
      if (m.type === "sh-studio:opened") {
        pendingOpen.current = false;
        setOpened(true);
        onOpenedChange?.(true);
      } else if (m.type === "sh-studio:topic-result") {
        syncFontLinks(m.fontLinks, m.fontFaces);
        if (!m.ok) void loadIntoInactive();
      } else if (m.type === "sh-studio:date-picked" && typeof m.iso === "string") {
        lastSyncedDateRef.current = m.iso;
        iframeRefs.current[activeSlotRef.current]?.contentWindow?.postMessage(
          { type: "sh-studio:set-datetime", iso: m.iso, lunar: lunarText(m.iso) },
          "*"
        );
        onDateCommit?.(m.iso);
      } else if (m.type === "sh-studio:pick-datetime" && typeof m.iso === "string") {
        setCueDismissed(true);
        if (m.eventIndex !== undefined) {
          const event = payloadRef.current.events[m.eventIndex];
          if (!Number.isInteger(m.eventIndex) || !event) return;
          if (!event.date) { onOpenSheet?.("events", m.eventIndex); return; }
          const iso = event.date.slice(0, 16);
          setDatePicker({ iso, initialIso: iso, eventIndex: m.eventIndex });
          return;
        }
        const startIso = m.iso.length >= 16 ? m.iso.slice(0, 16) : mainEventDate || "";
        setDatePicker({ iso: startIso, initialIso: startIso });
      } else if (m.type === "sh-studio:open-sheet") {
        if (!readOnly && slot === activeSlotRef.current &&
          (m.sheet === "monogram" || m.sheet === "bank" || m.sheet === "events" || isEditorialKey(m.sheet))) {
          const { events, main } = payloadRef.current;
          const index = m.countdown ? events.findIndex((e, i) => i !== main && e.countdown && e.date) : m.eventIndex;
          if (index !== undefined && (!Number.isInteger(index) || !events[index])) return;
          onOpenSheet(m.sheet, index);
        }
      } else if (m.type === "sh-studio:couple-edit") {
        setCueDismissed(true);
        // The rendered heading may contain demo names. Only edit the couple's own values.
        const { groom, bride } = payloadRef.current;
        setCouplePop({ groom, bride, focus: m.focus === "bride" || m.focus === "groom" ? m.focus : undefined });
      } else if (m.type === "sh-studio:undo") {
        onUndoRequest?.();
      } else if (m.type === "sh-studio:redo") {
        onRedoRequest?.();
      } else if (m.type === "sh-studio:inline-ended") {
        if (committingNodeIdRef.current && m.nodeId === committingNodeIdRef.current) {
          clearInlineSession();
        }
      } else if (m.type === "sh-studio:sync-rect" && m.rect) {
        setInline((cur) => {
          if (!cur) return cur;
          return { ...cur, rect: m.rect };
        });
      } else if (m.type === "sh-studio:cancel-inline") {
        clearInlineSession();
      } else if (m.type === "sh-studio:photo-pick") {
        setCueDismissed(true);
        const role =
          m.role === "hero" || m.role === "bride" || m.role === "groom" || m.role === "thanks"
            ? (m.role as PhotoRole)
            : "";
        pendingPhotoInfoRef.current = {
          photoId: draftIdsRef.current[slot][draftBatchUrlsRef.current[slot].indexOf(m.source)],
          photoKey: typeof m.photoKey === "string" && m.photoKey ? m.photoKey : "__fallback__",
          role,
        };
        fileInputRef.current?.click();
      } else if (m.type === "sh-studio:inline-edit") {
        if (m.eventIndex !== undefined && (!Number.isInteger(m.eventIndex) || !payloadRef.current.events[m.eventIndex])) return;
        if (commitTimerRef.current !== null) {
          window.clearTimeout(commitTimerRef.current);
          commitTimerRef.current = null;
        }
        committingRef.current = false;
        committingNodeIdRef.current = null;
        suppressBlurRef.current = false;
        focusedNodeIdRef.current = null;
        setIsCommitting(false);
        setCueDismissed(true);
        syncFontLinks(m.fontLinks, m.fontFaces);
        lastLiveTextRef.current = m.text;
        setActiveBoxWidth(m.rect?.width ?? 0);
        setVisibleStage(null);
        setWritingPanel(false);
        setActiveBoxHeight(m.rect?.height ?? 0);
        setInline({
          nodeId: m.nodeId,
          field: m.field,
          eventIndex: m.eventIndex,
          label: m.label,
          originalText: m.text,
          value: m.text,
          multiline: Boolean(m.multiline),
          isWrapped: Boolean(m.isWrapped),
          rect: m.rect,
          style: m.style,
          fontLinks: Array.isArray(m.fontLinks) ? m.fontLinks : undefined,
        });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [starting, readOnly, guestPreview, loadIntoInactive, onOpenSheet, onOpenedChange, onUndoRequest, onRedoRequest, onDateCommit, mainEventDate, syncFontLinks, clearInlineSession, onSections, onCoverFrame]);

  const startEndInline = useCallback(
    (session: InlineEditSession, textToApply: string, commitValue?: string) => {
      if (committingRef.current) return;
      committingRef.current = true;
      committingNodeIdRef.current = session.nodeId;
      suppressBlurRef.current = false;
      setIsCommitting(true);
      inlineFieldRef.current?.blur();

      if (commitTimerRef.current !== null) {
        window.clearTimeout(commitTimerRef.current);
      }
      commitTimerRef.current = window.setTimeout(() => {
        clearInlineSession();
      }, 100);

      iframeRefs.current[activeSlotRef.current]?.contentWindow?.postMessage(
        {
          type: "sh-studio:end-inline",
          nodeId: session.nodeId,
          field: session.field,
          prevText: lastLiveTextRef.current || session.originalText,
          text: textToApply,
        },
        "*"
      );
      if (commitValue && commitValue !== session.originalText) {
        onInlineCommit(session.field, commitValue, session.eventIndex);
      }
    },
    [onInlineCommit, clearInlineSession]
  );

  const commitInline = useCallback(
    (session: InlineEditSession, finalVal: string) => {
      const cleaned = session.multiline ? finalVal.trim() : finalVal.replace(/\s+/g, " ").trim();
      const textToApply = cleaned || session.originalText;
      const commitVal = cleaned && cleaned !== session.originalText ? cleaned : undefined;
      startEndInline(session, textToApply, commitVal);
    },
    [startEndInline]
  );

  const cancelInline = useCallback(
    (session: InlineEditSession) => {
      startEndInline(session, session.originalText, undefined);
    },
    [startEndInline]
  );

  const updateInlineValue = useCallback((nextVal: string) => {
    const cur = inlineRef.current;
    if (!cur || committingRef.current) return;
    const prevText = lastLiveTextRef.current || cur.originalText;
    lastLiveTextRef.current = nextVal;
    iframeRefs.current[activeSlotRef.current]?.contentWindow?.postMessage(
      {
        type: "sh-studio:preview-text",
        nodeId: cur.nodeId,
        field: cur.field,
        prevText,
        text: nextVal,
      },
      "*"
    );
    setInline((prev) => (prev && prev.nodeId === cur.nodeId ? { ...prev, value: nextVal } : prev));
  }, []);

  // Capture-phase window pointerdown for click-outside commit (excluding [data-sh-undo])
  useEffect(() => {
    if (!inline || isCommitting) return;
    const onWindowPointerDown = (ev: PointerEvent) => {
      if (committingRef.current) return;
      const cur = inlineRef.current;
      if (!cur) return;
      const target = ev.target as Element | null;
      if (target?.closest?.("[data-sh-undo]")) {
        suppressBlurRef.current = true;
        return;
      }
      if (inlineContainerRef.current && target && inlineContainerRef.current.contains(target)) {
        return;
      }
      commitInline(cur, cur.value);
    };
    const onWindowPointerUp = () => {
      if (suppressBlurRef.current) {
        window.setTimeout(() => {
          suppressBlurRef.current = false;
        }, 0);
      }
    };
    window.addEventListener("pointerdown", onWindowPointerDown, true);
    window.addEventListener("pointerup", onWindowPointerUp, true);
    window.addEventListener("pointercancel", onWindowPointerUp, true);
    return () => {
      window.removeEventListener("pointerdown", onWindowPointerDown, true);
      window.removeEventListener("pointerup", onWindowPointerUp, true);
      window.removeEventListener("pointercancel", onWindowPointerUp, true);
    };
  }, [inline, isCommitting, commitInline]);

  // Parent visualViewport resize detection for mobile virtual keyboard occlusion
  useEffect(() => {
    if (!inlineRef.current || isCommitting) return;
    const vv = window.visualViewport;
    if (!vv) return;
    const onVvResize = () => {
      const cur = inlineRef.current;
      const stageEl = stageRef.current;
      if (!cur || !stageEl || committingRef.current) return;
      const stageRect = stageEl.getBoundingClientRect();
      const top = Math.max(0, vv.offsetTop - stageRect.top);
      const bottom = Math.min(stageRect.height, vv.offsetTop + vv.height - stageRect.top);
      setVisibleStage({ top, bottom });
      const bottomInViewport = stageRect.top + (cur.rect.top + cur.rect.height);
      if (bottomInViewport > vv.offsetTop + vv.height - 64) {
        iframeRefs.current[activeSlotRef.current]?.contentWindow?.postMessage(
          { type: "sh-studio:scroll-into-view", targetTopRatio: 0.2 },
          "*"
        );
      }
    };
    onVvResize();
    vv.addEventListener("resize", onVvResize);
    vv.addEventListener("scroll", onVvResize);
    return () => {
      vv.removeEventListener("resize", onVvResize);
      vv.removeEventListener("scroll", onVvResize);
    };
  }, [inline?.nodeId, isCommitting, stageHeight]);

  // Programmatic focus without browser scroll jump
  useEffect(() => {
    if (!inline || isCommitting) {
      if (!inline) focusedNodeIdRef.current = null;
      return;
    }
    if (focusedNodeIdRef.current === inline.nodeId) return;
    const el = inlineFieldRef.current;
    if (!el) return;
    focusedNodeIdRef.current = inline.nodeId;
    el.focus({ preventScroll: true });
    try {
      const len = el.value.length;
      const sampleName = (inline.field === "groom" || inline.field === "bride") && !payloadRef.current[inline.field].trim();
      el.setSelectionRange(sampleName ? 0 : len, len);
    } catch {
      // ignore if unsupported
    }
  }, [inline, isCommitting]);

  // Compute zero-zoom scale & typography compensation
  const rawFontPx = inline ? Math.max(8, parseFloat(inline.style.fontSize) || 16) : 16;
  const minSafeFontPx = 16;
  const needsZoomFix = inline ? rawFontPx < minSafeFontPx : false;
  const inputFontPx = needsZoomFix ? minSafeFontPx : rawFontPx;
  const zoomFixScale = needsZoomFix ? rawFontPx / inputFontPx : 1;
  const useTextarea = Boolean(inline && (inline.multiline || inline.isWrapped));

  const visibleTop = visibleStage?.top ?? 0;
  const visibleBottom = visibleStage?.bottom ?? stageHeight;
  const visibleHeight = visibleBottom - visibleTop;
  // Keep the same textarea and selection when the styled copy outgrows the viewport.
  useIsomorphicLayoutEffect(() => {
    if (!inline || !useTextarea || isCommitting || writingPanel || visibleHeight <= 0) return;
    const top = inline.rect.top - visibleTop;
    const bottom = visibleHeight - top - Math.max(activeBoxHeight, inline.rect.height);
    if (top < 4 || bottom < 4 || Math.max(top, bottom) < 70) setWritingPanel(true);
  }, [inline, useTextarea, isCommitting, writingPanel, visibleTop, visibleHeight, activeBoxHeight]);

  // Auto-resize <textarea> height & expand narrow <input> horizontally on overflow
  useIsomorphicLayoutEffect(() => {
    if (!inline || isCommitting) return;
    const el = inlineFieldRef.current;
    if (!el) return;
    if (writingPanel) return;
    if (useTextarea && el instanceof HTMLTextAreaElement) {
      const measure = () => {
        const minLocalH = inline.rect.height / zoomFixScale;
        el.style.height = "auto";
        const nextLocalH = Math.max(minLocalH, el.scrollHeight);
        el.style.height = `${nextLocalH}px`;
        const nextBoxH = Math.max(inline.rect.height, nextLocalH * zoomFixScale);
        setActiveBoxHeight((prev) => (Math.abs(prev - nextBoxH) > 0.5 ? nextBoxH : prev));
      };
      measure();
      if (zoomFixScale !== 1) {
        const raf = window.requestAnimationFrame(measure);
        return () => window.cancelAnimationFrame(raf);
      }
    } else if (!useTextarea && el instanceof HTMLInputElement) {
      if (el.scrollWidth > el.clientWidth + 1) {
        const neededScaledW = Math.ceil(el.scrollWidth * zoomFixScale) + 2;
        const maxW = stageWidth - 16;
        const nextBoxW = Math.min(maxW, Math.max(inline.rect.width, neededScaledW));
        setActiveBoxWidth((prev) => (nextBoxW > prev + 0.5 ? nextBoxW : prev));
      }
    }
  }, [inline?.nodeId, inline?.value, inline?.rect.width, inline?.rect.height, useTextarea, zoomFixScale, isCommitting, writingPanel]);

  async function handlePickedFile(file: File | undefined) {
    const pending = pendingPhotoInfoRef.current;
    pendingPhotoInfoRef.current = null;
    if (!file || !file.type.startsWith("image/")) return;
    setPhotoBanner(null);
    const curPayload = payloadRef.current;
    const prepared = curPayload.photoSlug
      ? { file: await compressImage(file), analysis: { focus: undefined } }
      : await prepareDraftImage(file).catch((error: Error) => {
          setPhotoBanner({ text: error.message });
          return null;
        });
    if (!prepared) return;
    const { file: compressed, analysis } = prepared;
    const pk = pending?.photoKey || "__fallback__";
    const role: PhotoRole = pending ? pending.role : "hero";

    if (!curPayload.photoSlug) {
      try {
        const records = await listDraftPhotos();
        const photos = arrangeDraftPhotos(records, placements);
        const index = photos.findIndex(photo => photo.id === pending?.photoId);
        const id = crypto.randomUUID();
        // DOM keys restart at p1 on every render. Never use them to overwrite a stored file.
        await putDraftPhoto({
          ...analysis, preserved: true, original: compressed === file ? undefined : file, id, name: compressed.name, role: "", focus: analysis.focus ?? 50,
          order: (records.at(-1)?.order ?? -1) + 1, createdAt: Date.now(), blob: compressed,
        });
        if (payloadRef.current.theme === curPayload.theme) {
          const next: PhotoPlacement[] = photos.map(photo => ({
            ...photo, role: role && photo.role === role ? "" : photo.role,
          }));
          const previous = photos[index];
          const replacement: PhotoPlacement = {
            id, role: role || previous?.role || "", focus: analysis.focus ?? 50, pinned: true,
          };
          if (previous) {
            next[index] = replacement;
            next.push({ ...previous, role: "", hidden: true });
          } else next.push(replacement);
          setPlacements(next, id, Boolean(previous));
        }
        onPhotosUpdated?.();
      } catch {
        setPhotoBanner({ text: "Chưa lưu được ảnh. Hãy kiểm tra bộ nhớ và thử lại." });
      }
      return;
    }

    const prevUrl = photoUrlsByKeyRef.current.get(pk);
    if (prevUrl) {
      URL.revokeObjectURL(prevUrl);
      allObjectUrlsRef.current.delete(prevUrl);
    }
    const url = URL.createObjectURL(compressed);
    photoUrlsByKeyRef.current.set(pk, url);
    allObjectUrlsRef.current.add(url);
    iframeRefs.current[activeSlotRef.current]?.contentWindow?.postMessage(
      { type: "sh-studio:set-photo", photoKey: pk, url },
      "*"
    );

    const res = await uploadInvitePhotoForRole({
      studioRevision, slug: curPayload.photoSlug,
      theme: curPayload.theme,
      palette: curPayload.palette,
      blob: compressed,
      role,
    });
    if (!res.ok) {
      setPhotoBanner({ text: res.error, needsAuth: res.needsAuth });
      return;
    }
    if (res.photo.url) {
      iframeRefs.current[activeSlotRef.current]?.contentWindow?.postMessage(
        { type: "sh-studio:set-photo", photoKey: pk, url: res.photo.url },
        "*"
      );
      if (photoUrlsByKeyRef.current.get(pk) === url) {
        photoUrlsByKeyRef.current.delete(pk);
      }
      URL.revokeObjectURL(url);
      allObjectUrlsRef.current.delete(url);
    }
    onPhotosUpdated?.();
  }

  const speaker = payload.wording?.host || defaultHost;
  const voice = payload.voice || defaultVoice;
  const field = inline?.field;
  const suggestions = useMemo(() => field ? suggestionsForField(field, speaker, voice) : [], [field, speaker, voice]);

  function applyTone(tone: string, variants: string[]) {
    if (!inline || !variants.length || isCommitting) return;
    const key = inline.field + ":" + tone;
    let idx = (toneCycle[key] ?? 0) % variants.length;
    if (variants[idx] === inline.value) idx = (idx + 1) % variants.length;
    setToneCycle((c) => ({ ...c, [key]: idx + 1 }));
    updateInlineValue(variants[idx]);
    inlineFieldRef.current?.focus({ preventScroll: true });
  }

  const nameOrder: ("groom" | "bride")[] = payload.order === "bride-first" ? ["bride", "groom"] : ["groom", "bride"];
  const focusName = couplePop?.focus ?? nameOrder.find(role => !couplePop?.[role].trim()) ?? nameOrder[0];
  const boxWidth = inline ? Math.max(activeBoxWidth || inline.rect.width, inline.rect.width) : 0;
  const boxHeight = inline ? Math.max(activeBoxHeight || inline.rect.height, inline.rect.height) : 0;
  let boxLeft = inline ? inline.rect.left : 0;
  if (inline && boxWidth - inline.rect.width > 0.5) {
    const extraW = boxWidth - inline.rect.width;
    const align = inline.style.textAlign;
    if (align === "center") {
      boxLeft = inline.rect.left - extraW / 2;
    } else if (align === "right" || align === "end") {
      boxLeft = inline.rect.left - extraW;
    }
    boxLeft = Math.max(8, Math.min(boxLeft, stageWidth - 8 - boxWidth));
  }

  // Viewport-safe floating bar position
  const barTop = inline ? (inline.rect.top + boxHeight) + 10 : 0;
  const compactBar = stageWidth < 460 && suggestions.length > 0;
  const barMin = (visibleStage?.top ?? 0) + 6;
  const barMax = (visibleStage?.bottom ?? stageHeight) - 60;
  const preferredTop = inline && barTop > barMax ? inline.rect.top - 64 : barTop;
  const toolbarTop = writingPanel ? Math.max(barMin, barMax) : Math.max(barMin, Math.min(preferredTop, barMax));
  const panelHeight = Math.max(44, Math.min(240, visibleHeight - 84));
  const panelWidth = Math.min(540, stageWidth - 24);
  const panelStyle: React.CSSProperties = {
    position: "absolute", inset: 0, width: "100%", height: "100%",
    padding: "12px 16px", fontSize: 16, lineHeight: 1.5, whiteSpace: "pre-wrap",
    overflowY: "auto", overscrollBehavior: "contain", overflowWrap: "anywhere",
    background: "var(--studio-chrome-solid)", color: "var(--studio-ink)", borderRadius: 16,
  };

  const sharedFieldStyle: React.CSSProperties | undefined = inline
    ? {
        position: "absolute",
        top: 0,
        left: 0,
        width: `${boxWidth / zoomFixScale}px`,
        height: useTextarea ? undefined : `${boxHeight / zoomFixScale}px`,
        minHeight: useTextarea ? `${inline.rect.height / zoomFixScale}px` : undefined,
        boxSizing: "border-box",
        fontFamily: inline.style.fontFamily,
        fontSize: `${inputFontPx}px`,
        fontWeight: inline.style.fontWeight,
        fontStyle: inline.style.fontStyle,
        fontVariant: inline.style.fontVariant,
        lineHeight: scaleCssLength(inline.style.lineHeight, zoomFixScale),
        letterSpacing: scaleCssLength(inline.style.letterSpacing, zoomFixScale),
        wordSpacing: scaleCssLength(inline.style.wordSpacing, zoomFixScale),
        textAlign: inline.style.textAlign as React.CSSProperties["textAlign"],
        textTransform: inline.style.textTransform as React.CSSProperties["textTransform"],
        textIndent: scaleCssLength(inline.style.textIndent, zoomFixScale),
        whiteSpace: inline.multiline ? "pre-wrap" : useTextarea ? (inline.style.whiteSpace as React.CSSProperties["whiteSpace"]) : "nowrap",
        wordBreak: inline.style.wordBreak as React.CSSProperties["wordBreak"],
        overflowWrap: inline.style.overflowWrap as React.CSSProperties["overflowWrap"],
        paddingTop: scaleCssLength(inline.style.paddingTop, zoomFixScale),
        paddingRight: scaleCssLength(inline.style.paddingRight, zoomFixScale),
        paddingBottom: scaleCssLength(inline.style.paddingBottom, zoomFixScale),
        paddingLeft: scaleCssLength(inline.style.paddingLeft, zoomFixScale),
        color: inline.style.color,
        transform: zoomFixScale === 1 ? undefined : `scale(${zoomFixScale})`,
        transformOrigin: "top left",
      }
    : undefined;

  return (
    <div
      className="relative flex flex-1 items-center justify-center min-h-0 overflow-hidden"
      onDragOver={(e) => { e.preventDefault(); if (!readOnly) setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        if (readOnly) return;
        const f = e.dataTransfer.files?.[0];
        if (f) void handlePickedFile(f);
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-label="Chọn ảnh thay thế"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          void handlePickedFile(f);
        }}
      />

      <div
        ref={stageRef}
        onPointerDownCapture={() => {
          if (!missingCount && opened && !cueDismissed) setCueDismissed(true);
        }}
        className="relative h-full w-full overflow-hidden bg-[var(--studio-sheet)]"
      >
        {[0, 1].map((slot) => {
          const buf = buffers[slot as 0 | 1];
          if (!buf) return null;
          const isActive = activeSlot === slot && buf.guestPreview === guestPreview;
          return (
            <iframe
              key={buf.key}
              data-buffer-key={buf.key}
              data-guest-preview={String(buf.guestPreview)}
              ref={(node) => { iframeRefs.current[slot as 0 | 1] = node; }}
              srcDoc={buf.html}
              title={`Bản thảo ${themeName}`}
              aria-hidden={!isActive}
              inert={!isActive}
              className={`absolute left-0 top-0 origin-top-left border-0 transition-opacity duration-150 ${
                isActive ? "z-10 opacity-100 pointer-events-auto" : "z-0 opacity-0 pointer-events-none"
              }`}
              style={{ width: "100%", height: "100%" }}
            />
          );
        })}

        {buffers[activeSlot]?.guestPreview !== guestPreview && !error && (
          <div role="status" aria-label="Đang dựng thiệp" className="absolute inset-0 z-20 flex items-center justify-center bg-[var(--studio-sheet)]">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--studio-line-strong)] border-t-[var(--studio-ink)]" />
          </div>
        )}

        {error && !readOnly && buffers[activeSlot]?.payload.theme === payload.theme && !buffers[activeSlot]?.guestPreview ? (
          <div role="alert" className="absolute inset-x-2 top-2 z-20 mx-auto flex max-w-md items-center gap-2 rounded-xl border border-[var(--studio-line)] bg-[var(--studio-chrome-solid)] px-3 py-2 text-[13px] shadow-sm">
            <p className="flex-1">{error}<span className="block text-[var(--studio-muted)]">Đang hiển thị bản xem trước gần nhất.</span></p>
            <button type="button" onClick={() => void loadIntoInactive()} className="min-h-11 cursor-pointer px-1 font-medium underline underline-offset-4">Thử lại</button>
          </div>
        ) : error && (
          <div role="alert" className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[var(--studio-sheet)] p-6 text-center">
            <p className="text-[14px] text-[var(--studio-muted)]">{error}</p>
            <button
              type="button"
              onClick={() => void loadIntoInactive()}
              className="cursor-pointer rounded-full bg-[var(--studio-ink)] px-4 py-2 text-[13px] font-medium text-[var(--studio-bg)]"
            >
              Thử lại
            </button>
          </div>
        )}

        {readOnly && missingCount > 0 && !error && (
          <div className="absolute inset-x-0 top-3 z-20 flex justify-center">
            <button type="button" className="min-h-10 cursor-pointer rounded-full border border-[var(--studio-line)] bg-[var(--studio-chrome-solid)] px-4 text-[13px] shadow-sm"
              onClick={onQuickEdit}>Đang xem mẫu · Điền {missingCount} mục để xem thiệp thật</button>
          </div>
        )}
        {!cueDismissed && !inline && !couplePop && !datePicker && !photoBanner && !readOnly && !error && (
          <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center px-4">
            {missingCount ? (
              <div className="pointer-events-auto flex items-center rounded-full border border-[var(--studio-line)] bg-[var(--studio-chrome-solid)] text-[13px] shadow-sm">
                <button type="button" className="h-10 cursor-pointer pl-4 pr-2" onClick={onQuickEdit}>
                  Hoàn thiện nhanh · Còn {missingCount} mục
                </button>
                <button type="button" aria-label="Ẩn gợi ý" className="h-10 w-10 cursor-pointer text-lg" onClick={() => {
                  setCueDismissed(true);
                  try { localStorage.setItem("sayhello:hide-studio-hint", "1"); }
                  catch { /* Vẫn ẩn trong phiên hiện tại. */ }
                }}>×</button>
              </div>
            ) : <span className="rounded-full border border-[var(--studio-line)] bg-[var(--studio-chrome)] px-3 py-1 text-[13px] text-[var(--studio-muted)] shadow-sm backdrop-blur-md">
              Chạm chữ hoặc ảnh để sửa
            </span>}
          </div>
        )}

        {photoBanner && (
          <div
            role="alert"
            className="absolute inset-x-3 top-3 z-30 flex items-center justify-between gap-2 rounded-[12px] border border-[var(--studio-line)] bg-[var(--studio-chrome-solid)] px-3 py-2 text-[13px] text-[var(--studio-ink)] shadow-lg"
          >
            <span className="min-w-0 flex-1">{photoBanner.text}</span>
            {photoBanner.needsAuth && (
              <Link
                href="/dang-nhap/"
                className="inline-flex h-7 shrink-0 items-center rounded-full bg-[var(--studio-ink)] px-3 text-[13px] font-medium text-[var(--studio-bg)]"
              >
                Đăng nhập
              </Link>
            )}
            <button
              type="button"
              aria-label="Đóng thông báo"
              onClick={() => setPhotoBanner(null)}
              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[16px] text-[var(--studio-muted)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-ink)]"
            >
              ×
            </button>
          </div>
        )}

        {dragOver && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black/30 backdrop-blur-[2px]">
            <span className="rounded-full bg-white px-4 py-2 text-[13.5px] font-medium text-[#161616] shadow-lg">
              Thả ảnh để thay vào thiệp
            </span>
          </div>
        )}

        {/* Hộp 2 ô cho cụm tên ghép (giữ nguyên <br>, & và font chữ gốc) */}
        {couplePop && (
          <div
            className="absolute inset-0 z-40 flex items-center justify-center bg-black/25 p-3 backdrop-blur-[1px]"
            onPointerDown={cancelCouple}
          >
            <form
              onPointerDown={(e) => e.stopPropagation()}
              onKeyDown={e => {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                if (e.key === "Escape") { e.preventDefault(); cancelCouple(); }
                if (e.key === "Enter" && e.target instanceof HTMLInputElement && e.target.name === nameOrder[0]) {
                  e.preventDefault();
                  e.currentTarget.querySelectorAll("input")[1]?.focus();
                }
              }}
              onSubmit={(e) => {
                e.preventDefault();
                onCoupleCommit?.(couplePop.groom.trim(), couplePop.bride.trim());
                setCouplePop(null);
              }}
              className="w-[min(92vw,312px)] rounded-[14px] border border-[var(--studio-line)] bg-[var(--studio-chrome-solid)] p-4 text-[var(--studio-ink)] shadow-2xl"
            >
              <p className="mb-3 text-[14px] font-semibold">Tên hai bạn</p>
              <div className="flex flex-col gap-2.5">
                {nameOrder.map((role, index) => {
                  const label = role === "bride" ? "Cô dâu" : "Chú rể";
                  return <label key={role} className="grid gap-1 text-[13px]">{label}
                    <input
                      name={role}
                      autoFocus={role === focusName}
                      enterKeyHint={index === 0 ? "next" : "done"}
                      maxLength={30}
                      value={couplePop[role]}
                      onChange={e => {
                        const value = e.target.value;
                        setCouplePop(c => c ? { ...c, [role]: value } : c);
                      }}
                      placeholder={label}
                      className="h-11 w-full rounded-[8px] border border-[var(--studio-line)] bg-[var(--studio-input)] px-3 text-[16px] text-[var(--studio-ink)] outline-none focus:border-[var(--studio-ink)]"
                    />
                  </label>;
                })}
              </div>
              <div className="mt-3.5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={cancelCouple}
                  className="inline-flex h-11 cursor-pointer items-center rounded-full px-3 text-[13px] text-[var(--studio-muted)] hover:bg-[var(--studio-hover)]"
                >
                  Huỷ
                </button>
                <button
                  type="submit"
                  className="inline-flex h-11 cursor-pointer items-center rounded-full bg-[var(--studio-ink)] px-4 text-[13px] font-medium text-[var(--studio-bg)]"
                >
                  Áp dụng
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Bộ chọn ngày giờ dạng con lăn (mở khi bấm đếm ngược hoặc tiêu đề tháng) */}
        {datePicker && (
          <div
            className="absolute inset-0 z-40 flex items-center justify-center bg-black/25 p-3 backdrop-blur-[1px]"
            onPointerDown={cancelDate}
          >
            <WheelTimePicker
              value={datePicker.iso}
              onPreview={(nextIso) => {
                setDatePicker(cur => cur ? { ...cur, iso: nextIso } : cur);
                previewDate(nextIso);
              }}
              onCommit={(finalIso) => {
                if (datePicker.eventIndex === undefined) lastSyncedDateRef.current = finalIso;
                previewDate(finalIso);
                onDateCommit?.(finalIso, datePicker.eventIndex);
                setDatePicker(null);
              }}
              onCancel={cancelDate}
            />
          </div>
        )}

        {/* Overlay ô gõ chữ thật khớp từng pixel ngay vị trí vừa chạm */}
        {inline && (
          <div className={`absolute inset-0 z-30 ${isCommitting ? "pointer-events-none" : ""}`}>
            <div ref={inlineContainerRef} className="contents">
              <div
                className="pointer-events-none absolute left-0 top-0 origin-top-left"
                style={{ width: stageWidth, height: stageHeight }}
              >
                <div
                  className={
                    isCommitting
                      ? "pointer-events-none absolute overflow-visible rounded-[4px]"
                      : "pointer-events-auto absolute overflow-visible rounded-[4px] bg-white/10 outline outline-2 outline-[#2563EB] outline-offset-2 backdrop-blur-[2px]"
                  }
                  style={writingPanel ? {
                    top: toolbarTop - panelHeight - 10,
                    left: (stageWidth - panelWidth) / 2,
                    width: panelWidth, height: panelHeight, borderRadius: 16,
                  } : {
                    top: inline.rect.top,
                    left: boxLeft,
                    width: boxWidth,
                    minHeight: boxHeight,
                    height: "auto",
                  }}
                >
                  {useTextarea ? (
                    <textarea
                      ref={(node) => { inlineFieldRef.current = node; }}
                      aria-label={inline.label}
                      maxLength={inlineLimits[inline.field]}
                      value={inline.value}
                      readOnly={isCommitting}
                      onChange={(e) => updateInlineValue(e.target.value)}
                      onBlur={(e) => {
                        if (committingRef.current || suppressBlurRef.current) return;
                        const rel = e.relatedTarget as Element | null;
                        if (rel && (inlineContainerRef.current?.contains(rel) || rel.closest?.("[data-sh-undo]"))) {
                          return;
                        }
                        commitInline(inline, inline.value);
                      }}
                      onKeyDown={(e) => {
                        if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                        if (e.key === "Escape") { e.preventDefault(); cancelInline(inline); }
                        if (e.key === "Enter" && !e.shiftKey && (!inline.multiline || e.ctrlKey || e.metaKey)) { e.preventDefault(); commitInline(inline, inline.value); }
                      }}
                      style={writingPanel ? panelStyle : sharedFieldStyle}
                      className="m-0 resize-none overflow-hidden border-0 bg-transparent p-0 outline-none"
                    />
                  ) : (
                    <input
                      ref={(node) => { inlineFieldRef.current = node; }}
                      aria-label={inline.label}
                      maxLength={inlineLimits[inline.field]}
                      value={inline.value}
                      readOnly={isCommitting}
                      onChange={(e) => updateInlineValue(e.target.value)}
                      onBlur={(e) => {
                        if (committingRef.current || suppressBlurRef.current) return;
                        const rel = e.relatedTarget as Element | null;
                        if (rel && (inlineContainerRef.current?.contains(rel) || rel.closest?.("[data-sh-undo]"))) {
                          return;
                        }
                        commitInline(inline, inline.value);
                      }}
                      onKeyDown={(e) => {
                        if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                        if (e.key === "Escape") { e.preventDefault(); cancelInline(inline); }
                        if (e.key === "Enter") { e.preventDefault(); commitInline(inline, inline.value); }
                      }}
                      style={sharedFieldStyle}
                      className="m-0 border-0 bg-transparent p-0 outline-none"
                    />
                  )}
                </div>
              </div>

              {/* Thanh gợi ý nổi siêu gọn ngay dưới (hoặc trên) chữ vừa chạm */}
              {!isCommitting && (
                <div
                  role="group" aria-label="Chỉnh lời thiệp"
                  className={`pointer-events-auto absolute left-1/2 flex -translate-x-1/2 items-center justify-center rounded-full border border-[var(--studio-line)] bg-[var(--studio-chrome)] p-1 shadow-lg backdrop-blur-md ${compactBar ? "w-[calc(100%-12px)]" : "w-max gap-1"}`}
                  style={{ top: toolbarTop }}
                >
                  {suggestions.map((group) => (
                    <button
                      key={group.tone}
                      type="button"
                      onPointerDown={(e) => { e.preventDefault(); suppressBlurRef.current = true; }}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        suppressBlurRef.current = false;
                        applyTone(group.tone, group.variants);
                      }}
                      className={`inline-flex h-11 cursor-pointer items-center justify-center rounded-full text-[13px] leading-4 font-medium text-[var(--studio-ink)] transition-colors hover:bg-[var(--studio-hover)] ${compactBar ? "min-w-0 flex-1 px-1" : "px-2"}`}
                    >
                      {group.tone}
                    </button>
                  ))}
                  {(compactBar || inline.value !== inline.originalText) && (
                    <button
                      type="button"
                      onPointerDown={(e) => { e.preventDefault(); suppressBlurRef.current = true; }}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        suppressBlurRef.current = false;
                        updateInlineValue(inline.originalText);
                        inlineFieldRef.current?.focus({ preventScroll: true });
                      }}
                      disabled={inline.value === inline.originalText}
                      aria-label="Hoàn tác" title="Hoàn tác"
                      className="inline-flex h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full px-2 text-[13px] text-[var(--studio-muted)] hover:text-[var(--studio-ink)] disabled:opacity-40"
                    >
                      {compactBar ? <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-3" /></svg> : "Hoàn tác"}
                    </button>
                  )}
                  <button
                    type="button"
                    onPointerDown={(e) => { e.preventDefault(); suppressBlurRef.current = true; }}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      suppressBlurRef.current = false;
                      commitInline(inline, inline.value);
                    }}
                    className="inline-flex h-11 shrink-0 cursor-pointer items-center rounded-full bg-[var(--studio-ink)] px-3 text-[13px] font-medium text-[var(--studio-bg)]"
                  >
                    Xong
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
